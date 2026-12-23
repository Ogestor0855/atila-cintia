import { useId } from 'react';

/** Delicate baroque corner filigree for the parchment book pages & leather cover. */
export function BookCornerFiligree({
  position,
  tone = 'bronze',
  className = '',
}: {
  position: 'tl' | 'tr' | 'bl' | 'br';
  tone?: 'gold' | 'bronze';
  className?: string;
}) {
  const uid = useId();
  const transform =
    position === 'tr'
      ? 'scaleX(-1)'
      : position === 'bl'
        ? 'scaleY(-1)'
        : position === 'br'
          ? 'scale(-1, -1)'
          : undefined;
  const c1 = tone === 'gold' ? '#fff2c2' : '#d6a44b';
  const c2 = tone === 'gold' ? '#dfaa49' : '#9c6c22';

  return (
    <svg
      width="42"
      height="42"
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
      style={transform ? { transform } : undefined}
      className={`pointer-events-none select-none ${className}`}
    >
      <defs>
        <linearGradient id={`${uid}-f`} x1="0" y1="0" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
      </defs>
      <path d="M3 40V12C3 7 7 3 12 3H40" stroke={`url(#${uid}-f)`} strokeWidth="1.2" strokeLinecap="round" />
      <path
        d="M8 29C8 16 16 8 29 8M11 20C11 14 14 11 20 11"
        stroke={`url(#${uid}-f)`}
        strokeWidth="0.95"
        strokeLinecap="round"
        opacity="0.88"
      />
      <path
        d="M14 23C18 22 21 19 22 15C17 15 14 18 14 23Z"
        fill={`url(#${uid}-f)`}
        fillOpacity="0.25"
        stroke={`url(#${uid}-f)`}
        strokeWidth="0.85"
      />
      <circle cx="9.5" cy="9.5" r="2" fill={`url(#${uid}-f)`} />
    </svg>
  );
}

/** Painterly blue flower & golden leaves cluster matching the book cover & inner pages in the references. */
export function BookBlueFlowerAccent({
  size = 86,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  const uid = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 116 116"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <defs>
        <radialGradient id={`${uid}-p1`} cx="38%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#9ac8f8" />
          <stop offset="52%" stopColor="#3c6eb5" />
          <stop offset="100%" stopColor="#173362" />
        </radialGradient>
        <radialGradient id={`${uid}-p2`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#d9edff" />
          <stop offset="58%" stopColor="#5b8fd1" />
          <stop offset="100%" stopColor="#234780" />
        </radialGradient>
        <linearGradient id={`${uid}-gl`} x1="0" y1="110" x2="100" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8d5c16" />
          <stop offset="52%" stopColor="#e5b85c" />
          <stop offset="100%" stopColor="#fff2c4" />
        </linearGradient>
      </defs>

      {/* Delicate golden botanical stems & leaves rising up & right */}
      <g>
        <path d="M26 78C22 54 24 32 34 12" stroke={`url(#${uid}-gl)`} strokeWidth="1.2" strokeLinecap="round" />
        <path d="M46 92C68 90 88 84 106 72" stroke={`url(#${uid}-gl)`} strokeWidth="1.2" strokeLinecap="round" />
        {/* Upper leaves */}
        <path d="M25 50C14 44 12 31 20 24C26 32 28 42 25 50Z" fill={`url(#${uid}-gl)`} fillOpacity="0.88" />
        <path d="M27 38C36 30 42 20 38 11C30 18 26 28 27 38Z" fill={`url(#${uid}-gl)`} fillOpacity="0.82" />
        <path d="M18 64C8 58 6 47 13 40C20 48 21 57 18 64Z" fill={`url(#${uid}-gl)`} fillOpacity="0.72" />
        {/* Rightward leaves */}
        <path d="M62 88C70 76 82 72 93 76C84 85 73 89 62 88Z" fill={`url(#${uid}-gl)`} fillOpacity="0.88" />
        <path d="M74 92C84 96 96 94 104 86C94 84 82 86 74 92Z" fill={`url(#${uid}-gl)`} fillOpacity="0.78" />
        <path d="M54 80C58 68 68 62 78 64C72 74 63 79 54 80Z" fill={`url(#${uid}-gl)`} fillOpacity="0.75" />
      </g>

      {/* Lush 6-petal cobalt & sky-blue blossom */}
      <g transform="translate(36 80)" style={{ filter: 'drop-shadow(0 4px 7px rgba(10, 22, 46, 0.38))' }}>
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <ellipse
            key={`outer-${deg}`}
            cx="0"
            cy="-16"
            rx="11"
            ry="15.5"
            fill={`url(#${uid}-p1)`}
            stroke="#162f59"
            strokeWidth="0.6"
            transform={`rotate(${deg})`}
          />
        ))}
        {[30, 90, 150, 210, 270, 330].map((deg) => (
          <ellipse
            key={`inner-${deg}`}
            cx="0"
            cy="-10.5"
            rx="7.5"
            ry="10.8"
            fill={`url(#${uid}-p2)`}
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx="0" cy="0" r="6" fill="#0d2144" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <circle
            key={`st-${deg}`}
            cx={Math.cos((deg * Math.PI) / 180) * 4.5}
            cy={Math.sin((deg * Math.PI) / 180) * 4.5}
            r="1.15"
            fill="#ffe9a6"
          />
        ))}
        <circle cx="0" cy="0" r="2.2" fill="#f2c464" />
      </g>
    </svg>
  );
}

/** Circular golden laurel crest with A&C initials for the book cover & back cover. */
export function BookCoverCrest({ size = 76 }: { size?: number }) {
  const uid = useId();
  return (
    <svg
      width={size}
      height={Math.round(size * 0.85)}
      viewBox="0 0 112 96"
      fill="none"
      aria-hidden="true"
      className="mx-auto drop-shadow-[0_0_10px_rgba(240,192,98,0.45)]"
    >
      <defs>
        <linearGradient id={`${uid}-g`} x1="16" y1="8" x2="96" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff5d2" />
          <stop offset="50%" stopColor="#e8ba62" />
          <stop offset="100%" stopColor="#b57d24" />
        </linearGradient>
      </defs>
      <g fill={`url(#${uid}-g)`} stroke={`url(#${uid}-g)`}>
        <path d="M51 84C26 80 14 58 22 30C26 18 35 12 45 10" fill="none" strokeWidth="1.25" strokeLinecap="round" />
        {[
          [22, 34, -55],
          [19, 44, -68],
          [19, 55, -84],
          [23, 66, -104],
          [32, 75, -126],
          [42, 81, -148],
          [28, 22, -32],
          [36, 15, -12],
        ].map(([cx, cy, r], i) => (
          <ellipse key={`l-${i}`} cx={cx} cy={cy} rx="5" ry="2.1" transform={`rotate(${r} ${cx} ${cy})`} />
        ))}
        <path d="M61 84C86 80 98 58 90 30C86 18 77 12 67 10" fill="none" strokeWidth="1.25" strokeLinecap="round" />
        {[
          [90, 34, 55],
          [93, 44, 68],
          [93, 55, 84],
          [89, 66, 104],
          [80, 75, 126],
          [70, 81, 148],
          [84, 22, 32],
          [76, 15, 12],
        ].map(([cx, cy, r], i) => (
          <ellipse key={`r-${i}`} cx={cx} cy={cy} rx="5" ry="2.1" transform={`rotate(${r} ${cx} ${cy})`} />
        ))}
      </g>
      <text
        x="56"
        y="55"
        textAnchor="middle"
        fill={`url(#${uid}-g)`}
        style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontStyle: 'italic', fontSize: '27px' }}
      >
        A&amp;C
      </text>
    </svg>
  );
}

/** Delicate golden laurel sprig flanking "Fragmentos da Nossa História". */
export function GoldenLaurelSprig({ mirror = false }: { mirror?: boolean }) {
  return (
    <svg
      width="34"
      height="22"
      viewBox="0 0 38 24"
      fill="none"
      aria-hidden="true"
      style={mirror ? { transform: 'scaleX(-1)' } : undefined}
      className="shrink-0 text-gold-light drop-shadow-[0_0_6px_rgba(240,194,102,0.5)]"
    >
      <path d="M36 12C24 12 14 10 4 4" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
      <ellipse cx="10" cy="6" rx="4.5" ry="1.8" fill="currentColor" transform="rotate(-30 10 6)" />
      <ellipse cx="18" cy="10" rx="4.5" ry="1.8" fill="currentColor" transform="rotate(-18 18 10)" />
      <ellipse cx="26" cy="11.5" rx="4.2" ry="1.7" fill="currentColor" transform="rotate(-8 26 11.5)" />
      <ellipse cx="15" cy="15" rx="4.2" ry="1.7" fill="currentColor" transform="rotate(24 15 15)" opacity="0.86" />
      <ellipse cx="24" cy="16" rx="4" ry="1.6" fill="currentColor" transform="rotate(18 24 16)" opacity="0.86" />
    </svg>
  );
}

/** Sculpted high-relief royal golden crest with top crown, double-layered laurel wreath,
 *  woven heart at base, and diagonal calligraphic A & C (faithful to leather hardcover reference). */
export function RoyalCoverCrest({ className = '' }: { className?: string }) {
  const uid = useId();
  return (
    <svg
      viewBox="0 0 180 144"
      fill="none"
      aria-hidden="true"
      className={`mx-auto select-none ${className}`}
      style={{
        filter: 'drop-shadow(0 2px 3px rgba(0, 0, 0, 0.92)) drop-shadow(0 0 10px rgba(242, 194, 98, 0.26))',
      }}
    >
      <defs>
        <linearGradient id={`${uid}-gold`} x1="20" y1="8" x2="160" y2="136" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff8dc" />
          <stop offset="38%" stopColor="#f2ca74" />
          <stop offset="72%" stopColor="#c2872a" />
          <stop offset="100%" stopColor="#fae09e" />
        </linearGradient>
        <linearGradient id={`${uid}-shade`} x1="90" y1="10" x2="90" y2="136" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fae29e" />
          <stop offset="55%" stopColor="#c58a2d" />
          <stop offset="100%" stopColor="#855512" />
        </linearGradient>
      </defs>

      {/* Top 3-Point Royal Crown */}
      <g fill={`url(#${uid}-gold)`} stroke="#6d450d" strokeWidth="0.6">
        <path d="M72 28L67 13L79 20L90 8L101 20L113 13L108 28H72Z" strokeLinejoin="round" />
        <rect x="72" y="28" width="36" height="4" rx="1.5" />
        <circle cx="67" cy="11.5" r="2.1" />
        <circle cx="90" cy="6.5" r="2.5" />
        <circle cx="113" cy="11.5" r="2.1" />
      </g>

      {/* Lush Left Double-Layered Golden Laurel Wreath */}
      <g>
        <path
          d="M84 128C42 124 22 92 31 54C36 36 52 24 72 24"
          stroke={`url(#${uid}-gold)`}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M82 125C49 118 33 90 40 58C45 40 58 30 74 28"
          stroke={`url(#${uid}-shade)`}
          strokeWidth="1.15"
          strokeLinecap="round"
          opacity="0.88"
        />
        {[
          [55, 29, -22, 8.5, 3.1],
          [44, 37, -38, 9, 3.2],
          [35, 48, -54, 9.5, 3.3],
          [30, 61, -72, 9.5, 3.4],
          [29, 75, -88, 9.5, 3.4],
          [33, 89, -104, 9.5, 3.4],
          [42, 102, -120, 9.2, 3.3],
          [54, 113, -138, 9, 3.2],
          [68, 121, -154, 8.5, 3],
          // Outer flared leaves for lush embossed silhouette
          [38, 30, -82, 8.5, 2.8],
          [27, 42, -98, 9, 3],
          [22, 57, -114, 9, 3],
          [21, 74, -128, 9.2, 3],
          [25, 91, -142, 9, 3],
          [34, 106, -156, 8.8, 2.9],
          [47, 119, -168, 8.2, 2.8],
        ].map(([cx, cy, rot, rx, ry], i) => (
          <ellipse
            key={`wl-${i}`}
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            fill={i % 2 === 0 ? `url(#${uid}-gold)` : `url(#${uid}-shade)`}
            stroke="#5a3808"
            strokeWidth="0.45"
            transform={`rotate(${rot} ${cx} ${cy})`}
          />
        ))}
      </g>

      {/* Lush Right Double-Layered Golden Laurel Wreath */}
      <g>
        <path
          d="M96 128C138 124 158 92 149 54C144 36 128 24 108 24"
          stroke={`url(#${uid}-gold)`}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M98 125C131 118 147 90 140 58C135 40 122 30 106 28"
          stroke={`url(#${uid}-shade)`}
          strokeWidth="1.15"
          strokeLinecap="round"
          opacity="0.88"
        />
        {[
          [125, 29, 22, 8.5, 3.1],
          [136, 37, 38, 9, 3.2],
          [145, 48, 54, 9.5, 3.3],
          [150, 61, 72, 9.5, 3.4],
          [151, 75, 88, 9.5, 3.4],
          [147, 89, 104, 9.5, 3.4],
          [138, 102, 120, 9.2, 3.3],
          [126, 113, 138, 9, 3.2],
          [112, 121, 154, 8.5, 3],
          [142, 30, 82, 8.5, 2.8],
          [153, 42, 98, 9, 3],
          [158, 57, 114, 9, 3],
          [159, 74, 128, 9.2, 3],
          [155, 91, 142, 9, 3],
          [146, 106, 156, 8.8, 2.9],
          [133, 119, 168, 8.2, 2.8],
        ].map(([cx, cy, rot, rx, ry], i) => (
          <ellipse
            key={`wr-${i}`}
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            fill={i % 2 === 0 ? `url(#${uid}-gold)` : `url(#${uid}-shade)`}
            stroke="#5a3808"
            strokeWidth="0.45"
            transform={`rotate(${rot} ${cx} ${cy})`}
          />
        ))}
      </g>

      {/* Delicate Golden Heart Woven into Base of Wreath */}
      <path
        d="M90 130S79 123 79 116.5A5.5 5.5 0 0 1 90 114.6a5.5 5.5 0 0 1 11 1.9C101 123 90 130 90 130Z"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="2.1"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Sculpted Diagonal Calligraphic A & C Monogram */}
      <text
        x="72"
        y="76"
        textAnchor="middle"
        fill={`url(#${uid}-gold)`}
        style={{ fontFamily: "'Great Vibes', 'Cormorant Garamond', cursive", fontSize: '42px' }}
      >
        A
      </text>
      <text
        x="91"
        y="89"
        textAnchor="middle"
        fill={`url(#${uid}-gold)`}
        style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontStyle: 'italic', fontSize: '28px' }}
      >
        &amp;
      </text>
      <text
        x="111"
        y="99"
        textAnchor="middle"
        fill={`url(#${uid}-gold)`}
        style={{ fontFamily: "'Great Vibes', 'Cormorant Garamond', cursive", fontSize: '42px' }}
      >
        C
      </text>
    </svg>
  );
}

/** Sculpted baroque metallic gold acanthus corner ornament (for all 4 corners of the leather cover). */
export function CoverBaroqueCorner({
  position,
  className = '',
}: {
  position: 'tl' | 'tr' | 'bl' | 'br';
  className?: string;
}) {
  const uid = useId();
  const transform =
    position === 'tr'
      ? 'scaleX(-1)'
      : position === 'bl'
        ? 'scaleY(-1)'
        : position === 'br'
          ? 'scale(-1, -1)'
          : undefined;

  return (
    <svg
      viewBox="0 0 68 68"
      fill="none"
      aria-hidden="true"
      style={{
        ...(transform ? { transform } : {}),
        filter: 'drop-shadow(0 1.5px 2px rgba(0, 0, 0, 0.9))',
      }}
      className={`pointer-events-none select-none ${className}`}
    >
      <defs>
        <linearGradient id={`${uid}-cg`} x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff7d6" />
          <stop offset="48%" stopColor="#e9bd62" />
          <stop offset="100%" stopColor="#a8701d" />
        </linearGradient>
      </defs>
      {/* Sweeping corner tendrils */}
      <path
        d="M5 56C5 34 11 18 22 11C31 6 44 5 58 6"
        stroke={`url(#${uid}-cg)`}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M11 40C13 24 22 14 40 11"
        stroke={`url(#${uid}-cg)`}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Sculpted baroque leaves & rosette */}
      <path
        d="M10 10C18 8 24 12 24 19C17 20 11 16 10 10Z"
        fill={`url(#${uid}-cg)`}
        stroke="#5c3807"
        strokeWidth="0.5"
      />
      <path
        d="M24 12C31 7 40 7 46 11C39 15 31 16 24 12Z"
        fill={`url(#${uid}-cg)`}
        stroke="#5c3807"
        strokeWidth="0.5"
      />
      <path
        d="M12 24C7 31 7 40 11 46C15 39 16 31 12 24Z"
        fill={`url(#${uid}-cg)`}
        stroke="#5c3807"
        strokeWidth="0.5"
      />
      <path
        d="M19 20C27 18 33 21 34 28C27 29 21 26 19 20Z"
        fill={`url(#${uid}-cg)`}
        opacity="0.92"
      />
      <path
        d="M18 30C23 29 26 32 26 37C21 37 18 34 18 30Z"
        fill={`url(#${uid}-cg)`}
        opacity="0.88"
      />
      <circle cx="9" cy="9" r="2.6" fill="#fff7d6" />
      <circle cx="52" cy="8" r="1.5" fill={`url(#${uid}-cg)`} />
      <circle cx="8" cy="52" r="1.5" fill={`url(#${uid}-cg)`} />
    </svg>
  );
}

/** Subtle debossed tonal navy botanical leaves peeking inside the leather margins. */
export function DebossedLeatherLeaves({ side }: { side: 'left' | 'right' }) {
  return (
    <svg
      viewBox="0 0 60 180"
      fill="none"
      aria-hidden="true"
      style={side === 'right' ? { transform: 'scaleX(-1)' } : undefined}
      className="pointer-events-none select-none text-[#7ba4dc]/14"
    >
      <path d="M2 12C22 24 34 42 40 62" stroke="currentColor" strokeWidth="1.2" />
      <ellipse cx="22" cy="26" rx="11" ry="4.5" fill="currentColor" transform="rotate(28 22 26)" />
      <ellipse cx="32" cy="44" rx="10" ry="4" fill="currentColor" transform="rotate(42 32 44)" />
      <ellipse cx="14" cy="40" rx="9" ry="3.8" fill="currentColor" transform="rotate(-14 14 40)" />

      <path d="M2 162C20 144 32 126 38 104" stroke="currentColor" strokeWidth="1.2" />
      <ellipse cx="22" cy="146" rx="11" ry="4.5" fill="currentColor" transform="rotate(-30 22 146)" />
      <ellipse cx="31" cy="126" rx="10" ry="4" fill="currentColor" transform="rotate(-44 31 126)" />
      <ellipse cx="14" cy="130" rx="9" ry="3.8" fill="currentColor" transform="rotate(16 14 130)" />
    </svg>
  );
}
