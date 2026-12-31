import { useCallback, useEffect, useState } from 'react';
import type { FortuneEntry, FortuneKey, HistoryRecord, ServerStatus } from './types/omikuji';
import { FORTUNE_BY_KEY, FORTUNE_TABLE } from './core/fortunes';
import { fetchServerStatus } from './services/imageApi';
import { loadDiscoveredKeys, saveDiscoveredKeys } from './services/discoveryStore';
import {
  clearAllHistoryImages,
  deleteHistoryImage,
  listHistoryImages,
} from './services/historyDb';
import { Header } from './components/Header';
import { MobileNav } from './components/MobileNav';
import { HeroSection } from './components/HeroSection';
import { ImageOmikujiSection, type ActiveImageDisplay } from './components/ImageOmikujiSection';
import { SimpleOmikujiSection } from './components/SimpleOmikujiSection';
import { HundredRollSection } from './components/HundredRollSection';
import { EncyclopediaSection } from './components/EncyclopediaSection';
import { HistorySection } from './components/HistorySection';
import { LightboxModal, type LightboxPayload } from './components/LightboxModal';
import { Footer } from './components/Footer';

const CLOSES_AT = Date.parse('2027-02-01T00:00:00+09:00');
export default function App() {
  const [closed, setClosed] = useState(() => Date.now() >= CLOSES_AT);
  useEffect(() => {
    const timer = window.setInterval(() => setClosed(Date.now() >= CLOSES_AT), 1000);
    return () => window.clearInterval(timer);
  }, []);
  if (closed) return <main className="mx-auto max-w-xl px-6 py-20 text-center"><h1 className="font-serif text-2xl font-bold">ひつじのおみくじ 2027</h1><p className="mt-6">公開期間は終了しました。ご利用ありがとうございました。</p></main>;
  return <OmikujiApp />;
}

function OmikujiApp() {
  const [discoveredKeys, setDiscoveredKeys] = useState<Set<FortuneKey>>(() => loadDiscoveredKeys());
  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null);
  const [sourceDownloadAvailable, setSourceDownloadAvailable] = useState(false);

  const [historyRecords, setHistoryRecords] = useState<HistoryRecord[]>([]);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [viewedImage, setViewedImage] = useState<ActiveImageDisplay | null>(null);

  const [pendingImageFortune, setPendingImageFortune] = useState<FortuneEntry | null>(null);
  const [pendingSimpleFortune, setPendingSimpleFortune] = useState<FortuneEntry | null>(null);
  const [lightboxItem, setLightboxItem] = useState<LightboxPayload | null>(null);
  const [activeSection, setActiveSection] = useState<string>('image-omikuji');

  // Revoke object URL whenever viewedImage changes
  const handleSetViewedImage = useCallback((next: ActiveImageDisplay | null) => {
    setViewedImage((prev) => {
      if (prev && prev.url !== next?.url) {
        URL.revokeObjectURL(prev.url);
      }
      return next;
    });
  }, []);

  const refreshHistory = useCallback(async () => {
    try {
      const items = await listHistoryImages();
      setHistoryRecords(items);
      setHistoryError(null);
    } catch {
      setHistoryError('このブラウザ環境では画像履歴（IndexedDB）を利用できない場合があります。');
    }
  }, []);

  useEffect(() => {
    void refreshHistory();
    void fetchServerStatus().then((status) => {
      if (status) {
        setServerStatus(status);
        setSourceDownloadAvailable(false);
      }
    });
  }, [refreshHistory]);

  // Track active section for mobile bottom navigation
  useEffect(() => {
    const ids = ['image-omikuji', 'simple-omikuji', 'hundred-roll', 'collection'];
    const onScroll = () => {
      const scrollY = window.scrollY + 180;
      let current = 'image-omikuji';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollY) {
          current = id;
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const discoverKeys = useCallback((keys: FortuneKey[]) => {
    setDiscoveredKeys((prev) => {
      let changed = false;
      const next = new Set(prev);
      for (const key of keys) {
        if (!next.has(key)) {
          next.add(key);
          changed = true;
        }
      }
      if (!changed) return prev;
      saveDiscoveredKeys(next);
      return next;
    });
  }, []);

  const handleDiscoverFortune = useCallback(
    (fortune: FortuneEntry) => discoverKeys([fortune.key]),
    [discoverKeys]
  );

  const handleApplyToImage = useCallback((fortune: FortuneEntry) => {
    setPendingImageFortune(fortune);
    document.getElementById('image-omikuji')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleApplyToSimple = useCallback((fortune: FortuneEntry) => {
    setPendingSimpleFortune(fortune);
    document.getElementById('simple-omikuji')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleOpenHistoryRecord = useCallback(
    (record: HistoryRecord) => {
      const fortune = FORTUNE_BY_KEY[record.fortuneKey] ?? FORTUNE_TABLE[11];
      const url = URL.createObjectURL(record.blob);
      handleSetViewedImage({
        blob: record.blob,
        url,
        mimeType: record.mimeType,
        fortune,
        isMock: record.isMock,
        historyId: record.id,
        fromHistory: true,
      });
      document.getElementById('image-omikuji')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [handleSetViewedImage]
  );

  const handleDeleteHistory = useCallback(
    async (id: number) => {
      try {
        await deleteHistoryImage(id);
        setViewedImage((prev) => (prev?.historyId === id ? null : prev));
        await refreshHistory();
      } catch {
        setHistoryError('履歴の削除に失敗しました。');
      }
    },
    [refreshHistory]
  );

  const handleClearAllHistory = useCallback(async () => {
    try {
      await clearAllHistoryImages();
      setViewedImage((prev) => (prev?.fromHistory ? null : prev));
      await refreshHistory();
    } catch {
      setHistoryError('履歴の一括削除に失敗しました。');
    }
  }, [refreshHistory]);

  const handleCloseLightbox = useCallback(() => {
    setLightboxItem((prev) => {
      if (prev && prev.url !== viewedImage?.url) {
        URL.revokeObjectURL(prev.url);
      }
      return null;
    });
  }, [viewedImage]);

  const handleQuotaUpdated = useCallback((remaining: number, limit: number) => {
    setServerStatus((prev) =>
      prev
        ? {
            ...prev,
            remaining,
            maxTotal: limit,
            totalUsed: Math.max(0, limit - remaining),
            liveEnabled: prev.liveEnabled && remaining > 0,
          }
        : prev
    );
  }, []);

  return (
    <div className="min-h-screen">
      <Header />

      <main>
        <HeroSection discoveredCount={discoveredKeys.size} totalFortunes={FORTUNE_TABLE.length} />

        <ImageOmikujiSection
          serverStatus={serverStatus}
          pendingFortune={pendingImageFortune}
          onConsumePendingFortune={() => setPendingImageFortune(null)}
          viewedImage={viewedImage}
          onSetViewedImage={handleSetViewedImage}
          onDiscoverFortune={handleDiscoverFortune}
          onFallbackToSimple={handleApplyToSimple}
          onHistoryChanged={() => void refreshHistory()}
          onOpenLightbox={setLightboxItem}
          onQuotaUpdated={handleQuotaUpdated}
        />

        <SimpleOmikujiSection
          externalFortune={pendingSimpleFortune}
          onConsumeExternalFortune={() => setPendingSimpleFortune(null)}
          onDiscoverFortune={handleDiscoverFortune}
          onOpenLightbox={setLightboxItem}
        />

        <HundredRollSection
          discoveredKeys={discoveredKeys}
          onDiscoverMany={discoverKeys}
          onApplyToImage={handleApplyToImage}
          onApplyToSimple={handleApplyToSimple}
        />

        <section className="mx-auto max-w-6xl border-t border-[#d4c6aa] px-4 py-10 sm:px-6 md:py-14">
          <EncyclopediaSection
            discoveredKeys={discoveredKeys}
            onSelectForSimple={handleApplyToSimple}
            onSelectForImage={handleApplyToImage}
          />

          <HistorySection
            records={historyRecords}
            activeHistoryId={viewedImage?.historyId ?? null}
            storageError={historyError}
            onOpenRecord={handleOpenHistoryRecord}
            onDeleteRecord={(id) => void handleDeleteHistory(id)}
            onClearAll={() => void handleClearAllHistory()}
          />
        </section>
      </main>

      <Footer sourceDownloadAvailable={sourceDownloadAvailable} />
      <MobileNav activeSection={activeSection} />
      <LightboxModal item={lightboxItem} onClose={handleCloseLightbox} />
    </div>
  );
}
