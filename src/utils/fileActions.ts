export function canShareFile(blob: Blob | null, filename: string, mimeType: string): boolean {
  if (
    !blob ||
    typeof navigator === 'undefined' ||
    typeof navigator.share !== 'function' ||
    typeof navigator.canShare !== 'function' ||
    typeof File !== 'function'
  ) {
    return false;
  }
  try {
    const file = new File([blob], filename, { type: mimeType });
    return navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

export async function shareBlobFile(
  blob: Blob,
  filename: string,
  mimeType: string,
  title: string
): Promise<void> {
  if (!canShareFile(blob, filename, mimeType)) return;
  try {
    const file = new File([blob], filename, { type: mimeType });
    await navigator.share({ title, files: [file] });
  } catch {
    // ユーザーキャンセル等は静かに終了
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function formatShortTimestamp(ts: number): string {
  try {
    const d = new Date(ts);
    const m = d.getMonth() + 1;
    const day = d.getDate();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${m}/${day} ${hh}:${mm}`;
  } catch {
    return '';
  }
}
