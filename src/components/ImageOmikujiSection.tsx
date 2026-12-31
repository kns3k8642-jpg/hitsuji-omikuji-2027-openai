import { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw, Share2, ZoomIn } from 'lucide-react';
import type {
  FortuneEntry,
  ImageGenerationMode,
  ServerStatus,
  UserOmikujiInput,
} from '../types/omikuji';
import { INPUT_LIMITS, ALLOWED_IMAGE_MIMES, decodeBase64ToBlob } from '../core/sanitize';
import { rollFortune } from '../core/lottery';
import { requestOmikujiImage } from '../services/imageApi';
import { saveHistoryImage } from '../services/historyDb';
import { canShareFile, downloadBlob, shareBlobFile } from '../utils/fileActions';
import { PrayerStage } from './PrayerStage';
import type { LightboxPayload } from './LightboxModal';

const PRAYER_LINES = [
  '鈴を鳴らして福を呼んでいます…',
  '和紙を広げて墨をおろしています…',
  'ひつじが一年の気配をうかがっています…',
  'もうすぐ一枚の絵にまとまります…',
] as const;

export interface ActiveImageDisplay {
  blob: Blob;
  url: string;
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp';
  fortune: FortuneEntry;
  isMock: boolean;
  historyId?: number | null;
  fromHistory?: boolean;
}

interface ImageOmikujiSectionProps {
  serverStatus: ServerStatus | null;
  pendingFortune: FortuneEntry | null;
  onConsumePendingFortune: () => void;
  viewedImage: ActiveImageDisplay | null;
  onSetViewedImage: (img: ActiveImageDisplay | null) => void;
  onDiscoverFortune: (fortune: FortuneEntry) => void;
  onFallbackToSimple: (fortune: FortuneEntry) => void;
  onHistoryChanged: () => void;
  onOpenLightbox: (payload: LightboxPayload) => void;
  onQuotaUpdated: (remaining: number, limit: number) => void;
}

export function ImageOmikujiSection({
  serverStatus,
  pendingFortune,
  onConsumePendingFortune,
  viewedImage,
  onSetViewedImage,
  onDiscoverFortune,
  onFallbackToSimple,
  onHistoryChanged,
  onOpenLightbox,
  onQuotaUpdated,
}: ImageOmikujiSectionProps) {
  const [name, setName] = useState('');
  const [petName, setPetName] = useState('');
  const [hobby, setHobby] = useState('');
  const [note, setNote] = useState('');
  const [clearNotice, setClearNotice] = useState('');

  const [mode, setMode] = useState<ImageGenerationMode>('mock');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorState, setErrorState] = useState<{ message: string; fortune: FortuneEntry } | null>(null);
  const [forcedLabel, setForcedLabel] = useState<FortuneEntry | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const clearTimerRef = useRef<number | null>(null);
  const lockedRef = useRef(false);

  // サーバーでAI生成キーが有効なら案内表示（既定はAPIを消費しないモックモードのまま安全起動）
  const liveAvailable = Boolean(serverStatus?.liveEnabled);

  useEffect(() => {
    return () => {
      if (clearTimerRef.current !== null) window.clearTimeout(clearTimerRef.current);
    };
  }, []);

  const runGeneration = async (forcedFortune: FortuneEntry | null, simulateFailure = false) => {
    if (lockedRef.current) return;
    lockedRef.current = true;

    const fortune = forcedFortune ?? rollFortune();
    setForcedLabel(forcedFortune);
    setErrorState(null);
    onSetViewedImage(null);
    setIsGenerating(true);

    const userInput: UserOmikujiInput = { name, petName, hobby, note };
    try {
      const effectiveMode: ImageGenerationMode =
        mode === 'live' && !liveAvailable && !simulateFailure ? 'live' : mode;
      const res = await requestOmikujiImage(fortune, userInput, effectiveMode, {
        simulateFailure,
      });

      if (!res.ok) {
        setErrorState({ message: res.message, fortune });
        return;
      }

      if (typeof res.remainingQuota === 'number' && typeof res.limitQuota === 'number') {
        onQuotaUpdated(res.remainingQuota, res.limitQuota);
      }

      let blob: Blob;
      try {
        blob = decodeBase64ToBlob(res.base64Data, res.mimeType);
      } catch {
        setErrorState({
          message: '画像データの形式を確認できませんでした。同じ運勢のまま簡易おみくじで表示できます。',
          fortune,
        });
        return;
      }

      const url = URL.createObjectURL(blob);
      // 結果が出た瞬間に初めて図鑑解禁と運勢名を表示
      onDiscoverFortune(fortune);

      let savedId: number | null = null;
      try {
        savedId = await saveHistoryImage(fortune, blob, res.mimeType, res.isMock);
        onHistoryChanged();
      } catch {
        // 履歴保存失敗時も画像表示・保存は妨げない
      }

      onSetViewedImage({
        blob,
        url,
        mimeType: res.mimeType,
        fortune,
        isMock: res.isMock,
        historyId: savedId,
        fromHistory: false,
      });
    } finally {
      setIsGenerating(false);
      lockedRef.current = false;
    }
  };

  // 100連祈祷や図鑑から選ばれた運勢を再抽選なしで即座に画像化
  useEffect(() => {
    if (!pendingFortune) return;
    const target = pendingFortune;
    onConsumePendingFortune();
    void runGeneration(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingFortune]);

  const handleClearInputs = () => {
    setName('');
    setPetName('');
    setHobby('');
    setNote('');
    setClearNotice('入力欄をクリアしました。');
    if (clearTimerRef.current !== null) window.clearTimeout(clearTimerRef.current);
    clearTimerRef.current = window.setTimeout(() => setClearNotice(''), 2400);
    nameInputRef.current?.focus();
  };

  const ext = viewedImage ? ALLOWED_IMAGE_MIMES[viewedImage.mimeType] : 'png';
  const filename = viewedImage
    ? `hitsuji-omikuji-2027-${viewedImage.fortune.key}${viewedImage.isMock ? '-mock' : ''}.${ext}`
    : 'hitsuji-omikuji-2027.png';
  const shareable = viewedImage ? canShareFile(viewedImage.blob, filename, viewedImage.mimeType) : false;

  const isUltra = viewedImage?.fortune.rarity === 'ultra';
  const isSpecial = viewedImage?.fortune.rarity === 'special';

  return (
    <section
      id="image-omikuji"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-10 sm:px-6 md:py-14"
      aria-labelledby="image-section-heading"
    >
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wider text-[#b43427]">01. オリジナル原画生成</p>
          <h2 id="image-section-heading" className="mt-0.5 font-serif text-2xl font-bold text-[#1b2a47] sm:text-3xl">
            画像おみくじ
          </h2>
        </div>

        {/* 機能するモード切替タブ（モック / AI生成） */}
        <div
          role="group"
          aria-label="生成モード切替"
          className="inline-flex w-fit items-center gap-1 rounded-xl border border-[#d4c6aa] bg-[#ede4d0] p-1"
        >
          <button
            type="button"
            onClick={() => setMode('mock')}
            aria-pressed={mode === 'mock'}
            className={`min-h-[36px] whitespace-nowrap rounded-lg px-3.5 text-xs font-bold transition-colors ${
              mode === 'mock'
                ? 'bg-[#fcf8ee] text-[#1b2a47] shadow-sm'
                : 'text-[#586070] hover:text-[#1b2a47]'
            }`}
          >
            モック試作
          </button>
          <button
            type="button"
            onClick={() => setMode('live')}
            aria-pressed={mode === 'live'}
            className={`min-h-[36px] whitespace-nowrap rounded-lg px-3.5 text-xs font-bold transition-colors ${
              mode === 'live'
                ? 'bg-[#1b2a47] text-white shadow-sm'
                : 'text-[#586070] hover:text-[#1b2a47]'
            }`}
          >
            AI画像生成
          </button>
        </div>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
        {/* 左カラム：任意入力フォームと抽選ボタン */}
        <div className="rounded-2xl border border-[#d4c6aa] bg-[#fcf8ee] p-5 sm:p-6 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="font-serif text-lg font-bold text-[#1b2a47]">
              ひとこと添える（任意）
            </h3>
            <button
              type="button"
              onClick={handleClearInputs}
              className="min-h-[38px] whitespace-nowrap rounded-lg border border-[#c3b599] bg-white px-3 text-xs font-bold text-[#1b2a47] transition-colors hover:bg-[#ede4d0]"
            >
              入力をクリア
            </button>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="omikuji-name" className="mb-1 block text-xs font-bold text-[#1e2430]">
                名前
              </label>
              <input
                ref={nameInputRef}
                id="omikuji-name"
                type="text"
                maxLength={INPUT_LIMITS.name}
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="off"
                placeholder="例：はなこ"
                className="min-h-[44px] w-full rounded-lg border border-[#c9bba0] bg-white px-3 text-sm text-[#1e2430] placeholder:text-[#8f887a]"
              />
            </div>

            <div>
              <label htmlFor="omikuji-pet" className="mb-1 block text-xs font-bold text-[#1e2430]">
                ペットの名前
              </label>
              <input
                id="omikuji-pet"
                type="text"
                maxLength={INPUT_LIMITS.petName}
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                autoComplete="off"
                placeholder="例：もこ"
                className="min-h-[44px] w-full rounded-lg border border-[#c9bba0] bg-white px-3 text-sm text-[#1e2430] placeholder:text-[#8f887a]"
              />
            </div>

            <div>
              <label htmlFor="omikuji-hobby" className="mb-1 block text-xs font-bold text-[#1e2430]">
                趣味
              </label>
              <input
                id="omikuji-hobby"
                type="text"
                maxLength={INPUT_LIMITS.hobby}
                value={hobby}
                onChange={(e) => setHobby(e.target.value)}
                autoComplete="off"
                placeholder="例：珈琲、山歩き"
                className="min-h-[44px] w-full rounded-lg border border-[#c9bba0] bg-white px-3 text-sm text-[#1e2430] placeholder:text-[#8f887a]"
              />
            </div>

            <div>
              <label htmlFor="omikuji-note" className="mb-1 block text-xs font-bold text-[#1e2430]">
                ひとこと
              </label>
              <input
                id="omikuji-note"
                type="text"
                maxLength={INPUT_LIMITS.note}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                autoComplete="off"
                placeholder="例：早寝したい"
                className="min-h-[44px] w-full rounded-lg border border-[#c9bba0] bg-white px-3 text-sm text-[#1e2430] placeholder:text-[#8f887a]"
              />
            </div>
          </div>

          {clearNotice && (
            <p role="status" aria-live="polite" className="mt-2 text-xs font-bold text-[#1b2a47]">
              {clearNotice}
            </p>
          )}

          <p className="mt-4 text-xs leading-relaxed text-[#586070]">
            すべて未入力のままでも引けます。AI画像生成モードでは入力情報がOpenAIへ送信され、生成画像内に含まれる場合があります。機密情報や個人を特定できる情報の入力はお控えください。入力テキストは当方サーバーへ保存しません。画像に描かれた情報は端末内の画像履歴に残ります。全体500回・同じブラウザ20回まで（失敗も含む）。別端末やブラウザデータ削除で個別回数は引き継がれません。
          </p>

          <div className="mt-5 space-y-2.5">
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => void runGeneration(null)}
              className="inline-flex min-h-[52px] w-full items-center justify-center rounded-xl bg-[#b43427] px-5 text-base font-bold tracking-wide text-white shadow-sm transition-colors hover:bg-[#8f2419] disabled:cursor-not-allowed disabled:opacity-55"
            >
              {isGenerating ? '祈祷して生成中…' : '画像おみくじを引く'}
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#586070]">
              <span>
                {mode === 'mock'
                  ? '現在：モック試作（API消費なし・試作印付き）'
                  : liveAvailable && serverStatus
                  ? `現在：AI画像生成（残り ${serverStatus.remaining}/${serverStatus.maxTotal} 回）`
                  : '現在：AI画像生成は停止中です（無料機能は利用できます）'}
              </span>
              {mode === 'mock' && (
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => void runGeneration(null, true)}
                  className="font-medium text-[#1b2a47] underline decoration-[#1b2a47]/35 underline-offset-2 hover:text-[#b43427] disabled:opacity-50"
                >
                  失敗時の代替を確認
                </button>
              )}
            </div>
          </div>

          {errorState && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-[#b43427] bg-[#fbf0ee] p-4 text-sm text-[#6d1c14]"
            >
              <p className="font-bold">画像を生成できませんでした</p>
              <p className="mt-1 leading-relaxed">{errorState.message}</p>
              <button
                type="button"
                onClick={() => onFallbackToSimple(errorState.fortune)}
                className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[#b43427] bg-white px-4 text-sm font-bold text-[#b43427] transition-colors hover:bg-[#f9e3df]"
              >
                運勢を変えずに「{errorState.fortune.name}」を簡易おみくじで表示
              </button>
            </div>
          )}
        </div>

        {/* 右カラム：祈祷ステージまたは2:3完成画像ビューア */}
        <div className="lg:col-span-6">
          {isGenerating ? (
            <PrayerStage
              title={forcedLabel ? 'ご指定の運勢で祈祷中…' : '祈祷中…'}
              messages={PRAYER_LINES}
            />
          ) : viewedImage ? (
            <div
              className={`reveal-pop rounded-2xl p-1 ${
                isUltra
                  ? 'ultra-foil-border'
                  : isSpecial
                  ? 'border border-[#51487a] bg-[#ece8f6]/50'
                  : 'border border-[#d4c6aa] bg-[#fcf8ee]'
              }`}
            >
              <div className="rounded-[14px] bg-[#fcf8ee] p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    {isUltra && (
                      <p className="text-xs font-bold tracking-widest text-[#a67c22]">
                        激レア当選
                      </p>
                    )}
                    <p className="font-serif text-xl font-bold text-[#1b2a47]">
                      {viewedImage.fortune.name}
                    </p>
                  </div>
                  <p className="text-xs font-medium text-[#586070] tabular-nums">
                    {viewedImage.fortune.rarityLabel} · 確率 {viewedImage.fortune.probLabel}
                    {viewedImage.isMock ? ' · モック試作' : ''}
                    {viewedImage.fromHistory ? ' · 履歴から表示' : ''}
                  </p>
                </div>

                <div className="mx-auto max-w-[336px]">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox({
                        blob: viewedImage.blob,
                        mimeType: viewedImage.mimeType,
                        title: `${viewedImage.fortune.name}（確率 ${viewedImage.fortune.probLabel}${
                          viewedImage.isMock ? '・モック試作' : ''
                        }）`,
                        filename,
                        url: viewedImage.url,
                      })
                    }
                    className="group relative block w-full overflow-hidden rounded-xl border border-[#d4c6aa] bg-[#ede4d0] focus-visible:outline-offset-2"
                    aria-label="おみくじ画像を全画面で拡大表示"
                  >
                    <img
                      src={viewedImage.url}
                      alt={`ひつじのおみくじ 2027「${viewedImage.fortune.name}（確率 ${viewedImage.fortune.probLabel}）」`}
                      referrerPolicy="no-referrer"
                      className="block aspect-[2/3] w-full object-contain"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox({
                        blob: viewedImage.blob,
                        mimeType: viewedImage.mimeType,
                        title: `${viewedImage.fortune.name}（確率 ${viewedImage.fortune.probLabel}${
                          viewedImage.isMock ? '・モック試作' : ''
                        }）`,
                        filename,
                        url: viewedImage.url,
                      })
                    }
                    className="mt-2 inline-flex w-full items-center justify-center gap-1 text-xs font-medium text-[#586070] transition-colors hover:text-[#1b2a47]"
                  >
                    <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                    画像をタップして拡大
                  </button>
                </div>

                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => downloadBlob(viewedImage.blob, filename)}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#1b2a47] px-4 text-sm font-bold text-white transition-colors hover:bg-[#111c33]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    画像を保存
                  </button>
                  {shareable ? (
                    <button
                      type="button"
                      onClick={() =>
                        shareBlobFile(
                          viewedImage.blob,
                          filename,
                          viewedImage.mimeType,
                          'ひつじのおみくじ 2027'
                        )
                      }
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#1b2a47] bg-white px-4 text-sm font-bold text-[#1b2a47] transition-colors hover:bg-[#ede4d0]"
                    >
                      <Share2 className="h-4 w-4" aria-hidden="true" />
                      画像を共有
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={() => void runGeneration(null)}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#1b2a47] bg-white px-4 text-sm font-bold text-[#1b2a47] transition-colors hover:bg-[#ede4d0] disabled:opacity-50"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      新しく引き直す
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#c9bba0] bg-[#fcf8ee]/65 px-6 py-12 text-center">
              <div className="mb-4 flex h-24 w-16 items-center justify-center rounded-lg border-2 border-[#b43427]/60 bg-[#f6f0e3] font-serif text-2xl font-bold text-[#b43427]">
                未
              </div>
              <p className="font-serif text-lg font-bold text-[#1b2a47]">
                縦長2:3のおみくじ原画がここに現れます
              </p>
              <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#586070]">
                祈祷中は結果が出る直前まで運勢を伏せています。まずはAPIを消費しない「モック試作」で気軽に動きをお試しいただけます。
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
