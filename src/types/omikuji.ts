export type RarityTier = 'ultra' | 'rare' | 'special' | 'normal';

export type FortuneKey =
  | 'alpaca' | 'golden_fleece' | 'rainbow_cloud' | 'starry_pasture'
  | 'all_sheep_cried' | 'premium_fleece' | 'clover_meadow' | 'wolf_howl'
  | 'fluffy_tailwind' | 'perfect_sunshine' | 'lucky_bell' | 'sheep_oracle'
  | 'wool_day' | 'headwind_hill' | 'fluffy_alert' | 'escaped_sheep'
  | 'lost_lamb' | 'midnight_counting' | 'tangled_wool' | 'sky_shearing'
  | 'daikichi' | 'kichi' | 'chukichi' | 'suekichi' | 'kyo';

export interface FortuneEntry {
  key: FortuneKey;
  name: string;
  rarity: RarityTier;
  rarityLabel: '激レア' | 'レア' | '特殊' | '通常';
  /** 1〜10,000の一様乱数における下限（含む） */
  min: number;
  /** 1〜10,000の一様乱数における上限（含む） */
  max: number;
  /** 確率（%表記の数値、例: 0.1, 1.0, 17） */
  probPercent: number;
  /** 表示用確率ラベル */
  probLabel: string;
  /** 装飾用の朱印文字（1文字） */
  sealChar: string;
  /** 短い世界観タグ（図鑑の副題） */
  motif: string;
  caution?: boolean;
}

export interface UserOmikujiInput {
  name?: string;
  petName?: string;
  hobby?: string;
  note?: string;
}


/**
 * サーバー側（Express / Cloudflare Workers）へ送る共通リクエスト形式。
 * CodexがOpenAI APIへ移行する際もこの契約を維持する。
 */
export interface ImageGenerationRequest {
  fortuneKey: FortuneKey;
  userInput: UserOmikujiInput;
}

/**
 * 画像生成APIからのレスポンスをアプリ内部で統一的に扱う共通形式。
 * OpenAIの応答をこの型へ変換する。
 */
export interface ImageGenerationResult {
  ok: true;
  provider: 'openai';
  isMock: boolean;
  fortuneKey: FortuneKey;
  fortuneName: string;
  probLabel: string;
  rarity: RarityTier;
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp';
  base64Data: string;
  model?: string;
  remainingQuota?: number | null;
  limitQuota?: number | null;
  remainingPersonalQuota?: number | null;
  personalUsed?: number;
  personalLimit?: number;
}

export interface ImageGenerationError {
  ok: false;
  code:
    | 'DUPLICATE_REQUEST'
    | 'QUOTA_EXCEEDED'
    | 'RATE_LIMITED'
    | 'AUTH_ERROR'
    | 'BAD_REQUEST'
    | 'NETWORK_ERROR'
    | 'INVALID_RESPONSE'
    | 'SERVER_ERROR'
    | 'DISABLED';
  message: string;
  httpStatus?: number;
  remainingQuota?: number | null;
  limitQuota?: number | null;
  remainingPersonalQuota?: number | null;
  personalUsed?: number;
  personalLimit?: number;
}

export interface ServerStatus {
  liveEnabled: boolean;
  provider: 'openai' | 'unconfigured';
  model: string;
  totalUsed: number;
  maxTotal: number;
  remaining: number;
  remainingPersonalQuota: number;
  personalUsed: number;
  personalLimit: number;
}

export interface HistoryRecord {
  id: number;
  createdAt: number;
  fortuneKey: FortuneKey;
  fortuneName: string;
  probLabel: string;
  rarity: RarityTier;
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp';
  isMock: boolean;
  blob: Blob;
  thumbBlob: Blob | null;
}
