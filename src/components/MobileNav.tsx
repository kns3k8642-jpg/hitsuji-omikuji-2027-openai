import { BookOpen, Layers, ScrollText, Sparkles } from 'lucide-react';

interface MobileNavProps {
  activeSection: string;
}

const ITEMS = [
  { id: 'image-omikuji', label: '画像', href: '#image-omikuji', Icon: Sparkles },
  { id: 'simple-omikuji', label: '簡易札', href: '#simple-omikuji', Icon: ScrollText },
  { id: 'hundred-roll', label: '100連', href: '#hundred-roll', Icon: Layers },
  { id: 'collection', label: '図鑑', href: '#collection', Icon: BookOpen },
] as const;

export function MobileNav({ activeSection }: MobileNavProps) {
  return (
    <nav
      aria-label="モバイルナビゲーション"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#d4c6aa] bg-[#fcf8ee]/95 backdrop-blur-md md:hidden pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid h-14 grid-cols-4 items-center">
        {ITEMS.map(({ id, label, href, Icon }) => {
          const isActive = activeSection === id;
          return (
            <a
              key={id}
              href={href}
              className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors ${
                isActive ? 'text-[#b43427]' : 'text-[#586070] hover:text-[#1b2a47]'
              }`}
              aria-current={isActive ? 'true' : undefined}
            >
              <Icon className="h-4 w-4" strokeWidth={isActive ? 2.4 : 1.9} aria-hidden="true" />
              <span className="whitespace-nowrap">{label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
