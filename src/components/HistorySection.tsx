import { useEffect, useMemo, useRef, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import type { HistoryRecord } from '../types/omikuji';
import { MAX_HISTORY_ITEMS } from '../services/historyDb';
import { formatShortTimestamp } from '../utils/fileActions';

interface HistorySectionProps {
  records: HistoryRecord[];
  activeHistoryId: number | null;
  storageError: string | null;
  onOpenRecord: (record: HistoryRecord) => void;
  onDeleteRecord: (id: number) => void;
  onClearAll: () => void;
}

export function HistorySection({
  records,
  activeHistoryId,
  storageError,
  onOpenRecord,
  onDeleteRecord,
  onClearAll,
}: HistorySectionProps) {
  const [armedClear, setArmedClear] = useState(false);
  const armTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (armTimerRef.current !== null) window.clearTimeout(armTimerRef.current);
    };
  }, []);

  const thumbUrls = useMemo(() => {
    const map = new Map<number, string>();
    for (const r of records) {
      const source = r.thumbBlob ?? r.blob;
      if (source) map.set(r.id, URL.createObjectURL(source));
    }
    return map;
  }, [records]);

  useEffect(() => {
    return () => {
      thumbUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [thumbUrls]);

  const handleBulkClearClick = () => {
    if (!armedClear) {
      setArmedClear(true);
      armTimerRef.current = window.setTimeout(() => setArmedClear(false), 5000);
      return;
    }
    if (armTimerRef.current !== null) window.clearTimeout(armTimerRef.current);
    setArmedClear(false);
    onClearAll();
  };

  return (
    <div className="mt-12 border-t border-[#d4c6aa] pt-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-wider text-[#586070]">05. ブラウザ内保存</p>
          <h2 className="mt-0.5 font-serif text-2xl font-bold text-[#1b2a47]">
            画像履歴
            <span className="ml-2 font-sans text-sm font-medium text-[#586070] tabular-nums">
              {records.length} / {MAX_HISTORY_ITEMS}枚
            </span>
          </h2>
        </div>

        {records.length > 0 && (
          <button
            type="button"
            onClick={handleBulkClearClick}
            className={`inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 text-xs font-bold transition-colors ${
              armedClear
                ? 'border-[#b43427] bg-[#b43427] text-white'
                : 'border-[#c98780] bg-white text-[#b43427] hover:bg-[#fbf0ee]'
            }`}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            {armedClear ? 'もう一度押して全削除' : '履歴を一括削除'}
          </button>
        )}
      </div>

      <p className="mb-5 text-xs text-[#586070]">
        生成された最新30枚までをこのブラウザ内（IndexedDB）に保存します。閲覧や削除ではAI APIへの通信は発生しません。
      </p>

      {storageError && (
        <div role="status" className="mb-4 rounded-xl border border-[#c9bba0] bg-[#ede4d0] p-3 text-xs text-[#4f4025]">
          {storageError}
        </div>
      )}

      {records.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#c9bba0] bg-[#fcf8ee]/65 px-6 py-10 text-center text-sm text-[#586070]">
          まだ保存された画像はありません。画像おみくじを引くと自動でここに並びます。
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
          {records.map((record) => {
            const thumbUrl = thumbUrls.get(record.id);
            const isActive = activeHistoryId === record.id;
            const dateLabel = formatShortTimestamp(record.createdAt);

            return (
              <div
                key={record.id}
                className={`relative overflow-hidden rounded-xl border bg-[#fcf8ee] ${
                  isActive ? 'border-[#b43427] ring-2 ring-[#b43427]/25' : 'border-[#d4c6aa]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpenRecord(record)}
                  className="block w-full text-left"
                  aria-label={`${record.fortuneName} ${dateLabel} を表示`}
                >
                  {thumbUrl ? (
                    <img
                      src={thumbUrl}
                      alt=""
                      className="block aspect-[2/3] w-full bg-[#ede4d0] object-contain"
                    />
                  ) : (
                    <div className="aspect-[2/3] w-full bg-[#ede4d0]" />
                  )}
                  <div className="p-2">
                    <p className="truncate text-xs font-bold text-[#1b2a47]">{record.fortuneName}</p>
                    <p className="mt-0.5 text-[10px] text-[#586070] tabular-nums">
                      {dateLabel}
                      {record.isMock ? ' · 試作' : ''}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteRecord(record.id)}
                  aria-label={`${record.fortuneName} ${dateLabel} の履歴を削除`}
                  className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#1b2a47]/80 text-white transition-colors hover:bg-[#b43427]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
