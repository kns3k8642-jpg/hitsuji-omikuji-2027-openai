import type { FortuneEntry, ImageGenerationResult, UserOmikujiInput } from '../types/omikuji';
import { pickSimpleContent } from '../core/simpleContent';
import { sanitizeUserInput } from '../core/sanitize';
import { renderOmikujiCardToCanvas } from '../renderers/simpleCardRenderer';

function buildPersonalizedMockStory(fortune: FortuneEntry, input: UserOmikujiInput): {
  text: string;
  item: string;
  action: string;
  greetingLine?: string;
} {
  const base = pickSimpleContent(fortune.key);
  const parts: string[] = [];
  if (input.name) parts.push(`${input.name}さん`);
  if (input.petName) parts.push(`相棒の${input.petName}`);
  if (input.hobby) parts.push(`「${input.hobby}」`);
  if (input.note) parts.push(`「${input.note}」`);

  if (parts.length === 0) {
    return {
      text: base.text,
      item: base.item,
      action: base.action,
    };
  }

  const opener = input.name ? `${input.name}さんのもとに、` : '思いがけないことに、';
  const linkBits: string[] = [];
  if (input.petName && input.hobby) {
    linkBits.push(`${input.petName}が「${input.hobby}」に妙な才能を発揮し、`);
  } else if (input.petName) {
    linkBits.push(`${input.petName}がこっそり福の鍵を運んできて、`);
  } else if (input.hobby) {
    linkBits.push(`「${input.hobby}」の寄り道がまさかの大化けを見せて、`);
  }
  if (input.note) {
    linkBits.push(`「${input.note}」という一言が羊のツボに刺さり、`);
  }

  const bridge = linkBits.join('');
  const prefix = `${opener}${bridge}`;
  const fullMerged = `${prefix}${base.text}`;

  let merged = fullMerged;
  if (fullMerged.length > 165) {
    const sentences = base.text
      .split('。')
      .map((s) => s.trim())
      .filter(Boolean);
    let kept = '';
    for (let i = sentences.length - 1; i >= 0; i -= 1) {
      const candidate = kept ? `${sentences[i]}。${kept}` : `${sentences[i]}。`;
      if (prefix.length + candidate.length <= 165 || !kept) {
        kept = candidate;
      } else {
        break;
      }
    }
    merged = `${prefix}${kept}`;
  }
  if (!merged.endsWith('。')) {
    merged = `${merged}。`;
  }

  const greetingParts: string[] = [];
  if (input.name) greetingParts.push(input.name);
  if (input.petName) greetingParts.push(`with ${input.petName}`);
  if (input.hobby) greetingParts.push(input.hobby);

  return {
    text: merged,
    item: input.hobby ? `${input.hobby}ゆかりの小さな福道具` : base.item,
    action: input.note ? `「${input.note}」を羊に一度だけ報告する` : base.action,
    greetingLine: greetingParts.length > 0 ? greetingParts.join(' · ') : undefined,
  };
}

/**
 * APIを消費せずにUI・履歴・ライトボックス・共有機能をテストするためのモック画像生成器。
 * 実際のAI生成結果と混同しないよう、画像内にも明確な「モック試作画像」印を描画する。
 */
export async function generateMockOmikujiImage(
  fortune: FortuneEntry,
  rawInput: UserOmikujiInput,
  delayMs: number = 1400
): Promise<ImageGenerationResult> {
  const input = sanitizeUserInput(rawInput);

  await new Promise((resolve) => setTimeout(resolve, delayMs));

  const canvas = document.createElement('canvas');
  const story = buildPersonalizedMockStory(fortune, input);

  renderOmikujiCardToCanvas(canvas, fortune, story, {
    isMock: true,
    greetingLine: story.greetingLine,
    footerText: 'テスト用モック出力（AI画像生成APIは未使用）',
  });

  const dataUrl = canvas.toDataURL('image/png');
  const base64Data = dataUrl.split(',')[1] ?? '';

  return {
    ok: true,
    provider: 'mock',
    isMock: true,
    fortuneKey: fortune.key,
    fortuneName: fortune.name,
    probLabel: fortune.probLabel,
    rarity: fortune.rarity,
    mimeType: 'image/png',
    base64Data,
    model: 'mock-canvas-2d',
    remainingQuota: null,
    limitQuota: null,
  };
}
