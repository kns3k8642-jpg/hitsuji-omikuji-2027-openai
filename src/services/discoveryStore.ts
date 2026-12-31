import type { FortuneKey } from '../types/omikuji';
import { isFortuneKey } from '../core/fortunes';

const STORAGE_KEY = 'hitsuji_omikuji_2027_discovered_v2';

export function loadDiscoveredKeys(): Set<FortuneKey> {
  const set = new Set<FortuneKey>();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return set;
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        if (isFortuneKey(item)) set.add(item);
      }
    }
  } catch {
    // ストレージ無効環境ではメモリ管理のみ
  }
  return set;
}

export function saveDiscoveredKeys(keys: Set<FortuneKey>): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(keys)));
  } catch {
    // 書込不可環境では無視
  }
}
