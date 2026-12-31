import { useEffect, useRef, useState } from 'react';
import { Download, RefreshCw, Share2, ZoomIn } from 'lucide-react';
import type { FortuneEntry, SimpleCardContent } from '../types/omikuji';
import { rollFortune } from '../core/lottery';
import { pickSimpleContent } from '../core/simpleContent';
import { renderOmikujiCardToCanvas } from '../renderers/simpleCardRenderer';
import { canShareFile, downloadBlob, shareBlobFile } from '../utils/fileActions';
import type { LightboxPayload } from './LightboxModal';

interface SimpleOmikujiSectionProps {
  externalFortune: FortuneEntry | null;
  onConsumeExternalFortune: () => void;
  onDiscoverFortune: (fortune: FortuneEntry) => void;
  onOpenLightbox: (payload: LightboxPayload) => void;
}

export function SimpleOmikujiSection({
  externalFortune,
  onConsumeExternalFortune,
  onDiscoverFortune,
  onOpenLightbox,
}: SimpleOmikujiSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fortune, setFortune] = useState<FortuneEntry | null>(null);
  const [content, setContent] = useState<SimpleCardContent | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);

  const applyFortune = (target: FortuneEntry, prevText?: string) => {
    const nextContent = pickSimpleContent(target.key, prevText);
    setFortune(target);
    setContent(nextContent);
    onDiscoverFortune(target);
  };

  useEffect(() => {
    if (!externalFortune) return;
    const target = externalFortune;
    onConsumeExternalFortune();
    applyFortune(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalFortune]);

  useEffect(() => {
    if (!fortune || !content || !canvasRef.current) return;
    renderOmikujiCardToCanvas(canvasRef.current, fortune, content, {
      isMock: false,
      footerText: '令和九年 新春・ひつじのおみくじ（簡易札）',
    });
    canvasRef.current.toBlob((nextBlob) => {
      setBlob(nextBlob);
    }, 'image/png');
  }, [fortune, content]);

  const filename = fortune ? `hitsuji-omikuji-2027-simple-${fortune.key}.png` : 'hitsuji-omikuji-2027.png';
  const shareable = canShareFile(blob, filename, 'image/png');

  const handleZoom = () => {
    if (!fortune || !canvasRef.current) return;
    const open = (b: Blob) => {
      const url = URL.createObjectURL(b);
      onOpenLightbox({
        blob: b,
        mimeType: 'image/png',
        title: `${fortune.name}（簡易札・確率 ${fortune.probLabel}）`,
        filename,
        url,
      });
    };
    if (blob) open(blob);
    else canvasRef.current.toBlob((b) => b && open(b), 'image/png');
  };

  return (
    <section
      id="simple-omikuji"
      className="mx-auto max-w-6xl scroll-mt-20 border-t border-[#d4c6aa] px-4 py-10 sm:px-6 md:py-14"
      aria-labelledby="simple-section-heading"
    >
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wider text-[#586070]">
            02. 通信なし・何度でも引ける
          </p>
          <h2 id="simple-section-heading" className="mt-0.5 font-serif text-2xl font-bold text-[#1b2a47] sm:text-3xl">
            簡易おみくじ
          </h2>
          <p className="mt-1.5 max-w-xl text-sm text-[#4e5666]">
            AI APIを使わずにブラウザ内だけで完結します。全15種類それぞれに専用の羊の木版画風イラストと複数の文章・ラッキー候補を用意しています。
          </p>
        </div>

        <button
          type="button"
          onClick={() => applyFortune(rollFortune())}
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-[#1b2a47] px-6 text-sm font-bold text-white transition-colors hover:bg-[#111c33]"
        >
          簡易おみくじを引く
        </button>
      </div>

      {fortune && content ? (
        <div className="reveal-pop grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <div className="mx-auto max-w-[348px] rounded-2xl border border-[#d4c6aa] bg-[#fcf8ee] p-3">
              <button
                type="button"
                onClick={handleZoom}
                className="block w-full overflow-hidden rounded-xl focus-visible:outline-offset-2"
                aria-label="簡易おみくじ札を全画面で拡大表示"
              >
                <canvas
                  ref={canvasRef}
                  data-testid="simple-omikuji-canvas"
                  width={800}
                  height={1200}
                  className="block aspect-[2/3] w-full rounded-xl bg-[#f6f0e3]"
                  role="img"
                  aria-label={`簡易おみくじ「${fortune.name}（確率 ${fortune.probLabel}）」。${content.text}`}
                />
              </button>
              <button
                type="button"
                onClick={handleZoom}
                className="mt-2 inline-flex w-full items-center justify-center gap-1 text-xs font-medium text-[#586070] transition-colors hover:text-[#1b2a47]"
              >
                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                札をタップして拡大
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-2xl border border-[#d4c6aa] bg-[#fcf8ee] p-5 sm:p-7 lg:col-span-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#e5d9bf] pb-4">
              <div>
                <p className="text-xs font-medium text-[#586070]">
                  {fortune.rarityLabel} · 出現確率{' '}
                  <span className="tabular-nums">{fortune.probLabel}</span>
                </p>
                <h3 className="mt-1 font-serif text-3xl font-bold text-[#1b2a47]">
                  {fortune.name}
                </h3>
              </div>
              <span
                aria-hidden="true"
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#b43427] bg-[#b43427] font-serif text-xl font-bold text-white"
              >
                {fortune.sealChar}
              </span>
            </div>

            <p className="mt-5 text-[15px] leading-[1.85] text-[#1e2430] sm:text-base">
              {content.text}
            </p>

            <dl className="mt-6 grid gap-4 border-t border-[#e5d9bf] pt-5 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-bold text-[#586070]">ラッキーアイテム</dt>
                <dd className="mt-1 font-medium text-[#1b2a47]">{content.item}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-[#586070]">ラッキーアクション</dt>
                <dd className="mt-1 font-medium text-[#1b2a47]">{content.action}</dd>
              </div>
            </dl>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => blob && downloadBlob(blob, filename)}
                disabled={!blob}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#b43427] px-5 text-sm font-bold text-white transition-colors hover:bg-[#8f2419] disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                簡易札を保存
              </button>
              {shareable && (
                <button
                  type="button"
                  onClick={() =>
                    blob && shareBlobFile(blob, filename, 'image/png', 'ひつじのおみくじ 2027（簡易札）')
                  }
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#1b2a47] bg-white px-5 text-sm font-bold text-[#1b2a47] transition-colors hover:bg-[#ede4d0]"
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  共有
                </button>
              )}
              <button
                type="button"
                onClick={() => applyFortune(fortune, content.text)}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#c9bba0] bg-white px-4 text-sm font-bold text-[#1b2a47] transition-colors hover:bg-[#ede4d0]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                別パターン
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#c9bba0] bg-[#fcf8ee]/65 px-6 py-10 text-center">
          <p className="font-serif text-lg font-bold text-[#1b2a47]">
            「簡易おみくじを引く」で、すぐに今日の運勢札が開きます
          </p>
          <p className="mt-1.5 text-xs text-[#586070]">
            激レア・レア・毛玉警報・通常まで全15種のオリジナルイラストを収録しています。
          </p>
        </div>
      )}
    </section>
  );
}
