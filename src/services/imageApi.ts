import type {
  FortuneEntry,
  ImageGenerationError,
  ImageGenerationMode,
  ImageGenerationRequest,
  ImageGenerationResult,
  ServerStatus,
  UserOmikujiInput,
} from '../types/omikuji';
import { isAllowedImageMime, sanitizeUserInput } from '../core/sanitize';
import { generateMockOmikujiImage } from './mockImageGenerator';

/**
 * 公開時は VITE_API_BASE_URL に Cloudflare Workers のURLを設定する。
 * 未設定時は同一オリジン（開発時の Express server.ts）を利用する。
 */
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') ?? '';

let inFlightRequest = false;

export function isImageGenerationInFlight(): boolean {
  return inFlightRequest;
}

export async function fetchServerStatus(): Promise<ServerStatus | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/status`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<ServerStatus>;
    if (typeof data.liveEnabled !== 'boolean') return null;
    return {
      liveEnabled: data.liveEnabled,
      provider: data.provider ?? 'unconfigured',
      model: data.model ?? '',
      totalUsed: typeof data.totalUsed === 'number' ? data.totalUsed : 0,
      maxTotal: typeof data.maxTotal === 'number' ? data.maxTotal : 500,
      remaining: typeof data.remaining === 'number' ? data.remaining : 0,
    };
  } catch {
    return null;
  }
}

function mapHttpStatusToError(status: number, serverMessage?: string): ImageGenerationError {
  if (status === 409) return { ok: false, code: 'DUPLICATE_REQUEST', httpStatus: status, message: serverMessage || '受付済みです。再送しません。' };
  if (status === 429) {
    return {
      ok: false,
      code: 'QUOTA_EXCEEDED',
      httpStatus: status,
      message:
        serverMessage ||
        '現在、画像生成の利用上限または混雑のため一時的に停止しています。時間をおくか簡易おみくじをお楽しみください。',
    };
  }
  if (status === 401 || status === 403) {
    return {
      ok: false,
      code: 'AUTH_ERROR',
      httpStatus: status,
      message:
        serverMessage ||
        '画像生成サービスの認証を確認できませんでした。簡易おみくじは引き続きご利用いただけます。',
    };
  }
  if (status === 400) {
    return {
      ok: false,
      code: 'BAD_REQUEST',
      httpStatus: status,
      message: serverMessage || 'リクエスト内容を確認できませんでした。入力を短くするか空のままお試しください。',
    };
  }
  if (status === 503) {
    return {
      ok: false,
      code: 'DISABLED',
      httpStatus: status,
      message: serverMessage || '現在AI画像生成は停止中です。モック試作または簡易おみくじをご利用ください。',
    };
  }
  return {
    ok: false,
    code: 'SERVER_ERROR',
    httpStatus: status,
    message: serverMessage || `画像生成サーバーでエラーが発生しました（HTTP ${status}）。`,
  };
}

/**
 * 独立した画像生成API呼び出しモジュール。
 * - 重複リクエストを防止（inFlightRequestロック）
 * - 自動再試行は行わない
 * - すべてのレスポンスを ImageGenerationResult | ImageGenerationError に統一変換
 * - OpenAI移行時はバックエンド (/api/generate-image) 側のみ差し替え可能
 */
export async function requestOmikujiImage(
  fortune: FortuneEntry,
  rawInput: UserOmikujiInput,
  mode: ImageGenerationMode,
  options?: { simulateFailure?: boolean }
): Promise<ImageGenerationResult | ImageGenerationError> {
  if (inFlightRequest) {
    return {
      ok: false,
      code: 'DUPLICATE_REQUEST',
      message: '現在、おみくじ画像を生成中です。完了するまでお待ちください。',
    };
  }

  inFlightRequest = true;
  try {
    if (options?.simulateFailure) {
      await new Promise((resolve) => setTimeout(resolve, 650));
      return {
        ok: false,
        code: 'SERVER_ERROR',
        httpStatus: 503,
        message: '（失敗テスト）画像生成に失敗しました。自動再試行は行いません。同じ運勢のまま簡易おみくじで表示できます。',
      };
    }

    const userInput = sanitizeUserInput(rawInput);

    if (mode === 'mock') {
      return await generateMockOmikujiImage(fortune, userInput, 1200);
    }

    const body: ImageGenerationRequest = {
      fortuneKey: fortune.key,
      userInput,
    };

    // Browser quota identity contains no name or personal input. Fail closed if storage is unavailable.
    let clientId = localStorage.getItem('omikuji-2027-client-v1');
    if (!clientId || !/^[0-9a-f-]{36}$/i.test(clientId)) {
      clientId = crypto.randomUUID();
      localStorage.setItem('omikuji-2027-client-v1', clientId);
    }

    const response = await fetch(`${API_BASE_URL}/api/generate-image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Client-ID': clientId,
        'Idempotency-Key': crypto.randomUUID(),
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(200_000),
    });

    if (!response.ok) {
      let errMsg: string | undefined;
      try {
        const errJson = (await response.json()) as { error?: string; message?: string };
        errMsg = errJson.message || errJson.error;
      } catch {
        // non-JSON response
      }
      return mapHttpStatusToError(response.status, errMsg);
    }

    let json: Partial<ImageGenerationResult>;
    try {
      json = (await response.json()) as Partial<ImageGenerationResult>;
    } catch {
      return {
        ok: false,
        code: 'INVALID_RESPONSE',
        message: 'サーバーからの応答形式を読み取れませんでした（自動再試行はしません）。',
      };
    }

    if (!json.base64Data || !isAllowedImageMime(json.mimeType)) {
      return {
        ok: false,
        code: 'INVALID_RESPONSE',
        message: '応答に有効な画像データが含まれていませんでした（自動再試行はしません）。',
      };
    }

    return {
      ok: true,
      provider: json.provider ?? 'openai',
      isMock: Boolean(json.isMock),
      fortuneKey: fortune.key,
      fortuneName: fortune.name,
      probLabel: fortune.probLabel,
      rarity: fortune.rarity,
      mimeType: json.mimeType,
      base64Data: json.base64Data,
      model: json.model,
      remainingQuota: typeof json.remainingQuota === 'number' ? json.remainingQuota : null,
      limitQuota: typeof json.limitQuota === 'number' ? json.limitQuota : null,
    };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: '通信に失敗しました。接続環境をご確認のうえ、必要なら簡易おみくじをご利用ください（自動再試行はしません）。',
    };
  } finally {
    inFlightRequest = false;
  }
}
