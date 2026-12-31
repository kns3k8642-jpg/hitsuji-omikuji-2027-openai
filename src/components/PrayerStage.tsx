import { useEffect, useState } from 'react';

interface PrayerStageProps {
  title: string;
  messages: ReadonlyArray<string>;
  showHundredBadge?: boolean;
  showFiveSecondBar?: boolean;
}

export function PrayerStage({
  title,
  messages,
  showHundredBadge = false,
  showFiveSecondBar = false,
}: PrayerStageProps) {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    setMsgIndex(0);
    const id = window.setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % messages.length);
    }, 1250);
    return () => window.clearInterval(id);
  }, [messages]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-5 rounded-2xl border border-[#d8b04f] bg-[radial-gradient(circle_at_50%_40%,rgba(216,176,79,0.22),rgba(252,248,238,0.95)_75%)] px-4 py-6 text-center"
    >
      <svg
        viewBox="0 0 220 220"
        className="mx-auto mb-2 block h-44 w-44 overflow-visible sm:h-48 sm:w-48"
        aria-hidden="true"
      >
        <circle cx="110" cy="112" r="84" fill="#f5ebd0" opacity="0.88" />
        <circle
          cx="110"
          cy="112"
          r="94"
          fill="none"
          stroke="#a67c22"
          strokeWidth="3.5"
          strokeDasharray="10 8"
          className="svg-spin-slow"
        />
        <circle
          cx="110"
          cy="112"
          r="78"
          fill="none"
          stroke="#1b2a47"
          strokeWidth="2.2"
          strokeDasharray="4 9"
          opacity="0.65"
          className="svg-spin-rev"
        />

        {/* Swinging New Year Bell */}
        <g className="svg-bell-swing">
          <line x1="110" y1="10" x2="110" y2="32" stroke="#b43427" strokeWidth="4" strokeLinecap="round" />
          <circle cx="110" cy="40" r="13" fill="#d8b04f" stroke="#8b6516" strokeWidth="2.2" />
          <line x1="101" y1="42" x2="119" y2="42" stroke="#6a4b0f" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="110" cy="42" r="2.5" fill="#6a4b0f" />
        </g>

        {/* Floating Plum Blossoms */}
        <g className="svg-float-a">
          <circle cx="36" cy="66" r="5" fill="#b43427" />
          <circle cx="42" cy="71" r="5" fill="#b43427" />
          <circle cx="39" cy="78" r="5" fill="#b43427" />
          <circle cx="32" cy="78" r="5" fill="#b43427" />
          <circle cx="30" cy="71" r="5" fill="#b43427" />
          <circle cx="36" cy="73" r="2.6" fill="#f2cf74" />
        </g>
        <g className="svg-float-b">
          <circle cx="184" cy="73" r="4.5" fill="#b43427" />
          <circle cx="189" cy="77" r="4.5" fill="#b43427" />
          <circle cx="187" cy="83" r="4.5" fill="#b43427" />
          <circle cx="181" cy="83" r="4.5" fill="#b43427" />
          <circle cx="179" cy="77" r="4.5" fill="#b43427" />
          <circle cx="184" cy="79" r="2.4" fill="#f2cf74" />
        </g>

        {/* Sparkles */}
        <path
          d="M162 42 L164 49 L171 51 L164 53 L162 60 L160 53 L153 51 L160 49 Z"
          fill="#d8b04f"
          className="svg-sparkle"
        />
        <path
          d="M56 38 L58 43 L63 45 L58 47 L56 52 L54 47 L49 45 L54 43 Z"
          fill="#b43427"
          className="svg-sparkle"
        />

        {/* Bobbing Sheep */}
        <g className="svg-sheep-bob">
          <rect x="85" y="145" width="10" height="22" rx="5" fill="#1b2a47" />
          <rect x="125" y="145" width="10" height="22" rx="5" fill="#1b2a47" />
          {[
            [78, 114, 24],
            [96, 94, 26],
            [124, 94, 26],
            [142, 114, 24],
            [138, 136, 22],
            [110, 142, 26],
            [82, 136, 22],
            [110, 118, 30],
          ].map(([cx, cy, r], i) => (
            <circle key={`o-${i}`} cx={cx} cy={cy} r={r + 2.5} fill="#1b2a47" />
          ))}
          {[
            [78, 114, 24],
            [96, 94, 26],
            [124, 94, 26],
            [142, 114, 24],
            [138, 136, 22],
            [110, 142, 26],
            [82, 136, 22],
            [110, 118, 30],
          ].map(([cx, cy, r], i) => (
            <circle key={`w-${i}`} cx={cx} cy={cy} r={r} fill="#fffdf8" />
          ))}
          <ellipse cx="79" cy="112" rx="14" ry="7" fill="#1b2a47" transform="rotate(-24 79 112)" />
          <ellipse cx="141" cy="112" rx="14" ry="7" fill="#1b2a47" transform="rotate(24 141 112)" />
          <ellipse cx="110" cy="119" rx="24" ry="27" fill="#1b2a47" />
          <circle cx="98" cy="96" r="9" fill="#fffdf8" />
          <circle cx="110" cy="93" r="10.5" fill="#fffdf8" />
          <circle cx="122" cy="96" r="9" fill="#fffdf8" />
          <path d="M96 116 Q101 111 106 116" fill="none" stroke="#fffdf8" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M114 116 Q119 111 124 116" fill="none" stroke="#fffdf8" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="94" cy="124" r="3.8" fill="#d05c52" opacity="0.65" />
          <circle cx="126" cy="124" r="3.8" fill="#d05c52" opacity="0.65" />
          <path
            d="M110 123 L110 128 M104 130 Q107 134 110 128 Q113 134 116 130"
            fill="none"
            stroke="#f6f0e3"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        {showHundredBadge && (
          <g>
            <rect x="90" y="174" width="40" height="24" rx="5" fill="#b43427" />
            <text
              x="110"
              y="191"
              textAnchor="middle"
              fill="#fffdf8"
              fontSize="13.5"
              fontWeight="700"
              fontFamily="Shippori Mincho, Hiragino Mincho ProN, serif"
            >
              百連
            </text>
          </g>
        )}
      </svg>

      <p className="font-serif text-xl font-bold tracking-[0.14em] text-[#1b2a47]">{title}</p>
      <p className="mt-1 min-h-[1.6em] text-sm text-[#586070]">{messages[msgIndex]}</p>

      {showFiveSecondBar && (
        <div className="mx-auto mt-3 h-2 w-60 max-w-[84%] overflow-hidden rounded-full border border-[#cbb790] bg-[#e5d9bf]">
          <div className="prayer-progress-sweep h-full w-full bg-gradient-to-r from-[#b43427] to-[#d8b04f]" />
        </div>
      )}
    </div>
  );
}
