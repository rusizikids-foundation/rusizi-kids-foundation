import React from 'react';

export const HolidayHeroSanta: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute bottom-14 right-2 sm:bottom-8 sm:right-10 lg:right-14 z-[15] flex flex-col items-end gap-1.5"
    >
      {/* Floating Festive Gift Badge */}
      <div className="animate-holiday-gift-badge inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-[#120B08]/88 backdrop-blur-md border border-[#F2C14E]/70 shadow-[0_6px_20px_rgba(0,0,0,0.55)]">
        <span className="text-[10px] sm:text-xs font-extrabold tracking-wide text-[#F9F5F0] whitespace-nowrap">
          🎁 Gifts of Hope for RKF Kids
        </span>
      </div>

      {/* Animated Custom SVG Santa Claus ("Père Noël") Carrying Gifts */}
      <div className="animate-holiday-santa-float w-28 h-24 sm:w-40 sm:h-36 md:w-44 md:h-40 drop-shadow-[0_10px_24px_rgba(0,0,0,0.65)]">
        <svg
          viewBox="0 0 220 200"
          className="w-full h-full overflow-visible"
          role="img"
          aria-label="Santa Claus carrying gifts and waving warmly"
        >
          {/* Soft Ground Shadow */}
          <ellipse cx="114" cy="184" rx="78" ry="9" fill="rgba(0, 0, 0, 0.42)" />

          {/* Tiny Golden Twinkling Stars */}
          <path
            d="M36 46 L38.5 52 L44.5 54.5 L38.5 57 L36 63 L33.5 57 L27.5 54.5 L33.5 52 Z"
            fill="#F2C14E"
            className="animate-holiday-twinkle holiday-bulb"
          />
          <path
            d="M196 42 L198 46.5 L202.5 48.5 L198 50.5 L196 55 L194 50.5 L189.5 48.5 L194 46.5 Z"
            fill="#F2C14E"
            className="animate-holiday-twinkle holiday-bulb"
          />
          <path
            d="M126 30 L127.8 34 L131.8 35.8 L127.8 37.6 L126 41.6 L124.2 37.6 L120.2 35.8 L124.2 34 Z"
            fill="#FDE68A"
            className="animate-holiday-twinkle holiday-bulb"
          />

          {/* Gift Boxes Peeking Out of Santa's Sack */}
          {/* Emerald Gift Box */}
          <g transform="rotate(-11 148 70)">
            <rect x="132" y="54" width="30" height="30" rx="3.5" fill="#10B981" />
            <rect x="144" y="54" width="6" height="30" fill="#F2C14E" />
            <rect x="132" y="66" width="30" height="6" fill="#F2C14E" />
            <path
              d="M147 54 C141 47, 134 51, 141 54 M147 54 C153 47, 160 51, 153 54"
              stroke="#F2C14E"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
          </g>

          {/* Sapphire Blue Gift Box */}
          <g transform="rotate(12 175 74)">
            <rect x="160" y="58" width="28" height="28" rx="3.5" fill="#2563EB" />
            <rect x="171" y="58" width="6" height="28" fill="#F9F5F0" />
            <rect x="160" y="69" width="28" height="6" fill="#F9F5F0" />
            <path
              d="M174 58 C168 51, 162 55, 169 58 M174 58 C180 51, 186 55, 179 58"
              stroke="#F2C14E"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
          </g>

          {/* Golden Gift Box */}
          <g transform="rotate(2 162 84)">
            <rect x="147" y="70" width="29" height="26" rx="3.5" fill="#F2C14E" />
            <rect x="158.5" y="70" width="6" height="26" fill="#DC2626" />
            <rect x="147" y="80" width="29" height="6" fill="#DC2626" />
            <path
              d="M161.5 70 C156 64, 150 67, 156.5 70 M161.5 70 C167 64, 173 67, 166.5 70"
              stroke="#DC2626"
              strokeWidth="2.3"
              fill="none"
              strokeLinecap="round"
            />
          </g>

          {/* Bulging Crimson Gift Sack */}
          <path
            d="M124 94 C136 86, 178 88, 194 110 C206 128, 204 164, 184 176 C164 186, 128 182, 118 164 C112 146, 114 110, 124 94 Z"
            fill="#991B1B"
          />
          <path
            d="M132 98 C144 92, 176 96, 188 116 C198 134, 194 162, 174 172 C156 180, 132 174, 124 156 C120 138, 122 108, 132 98 Z"
            fill="#DC2626"
          />
          {/* Sack Ruffled Rim & Gold Tie Cord */}
          <path
            d="M126 93 Q142 86 158 92 Q173 86 185 95 Q168 102 152 99 Q136 102 126 93 Z"
            fill="#B91C1C"
          />
          <path
            d="M130 96 Q155 104 180 96"
            stroke="#F2C14E"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="134" cy="100" r="2.6" fill="#F2C14E" />
          <circle cx="141" cy="103" r="2.6" fill="#F2C14E" />

          {/* Small Wrapped Gift Resting Beside Sack */}
          <g transform="rotate(-6 186 164)">
            <rect x="172" y="150" width="28" height="24" rx="3.5" fill="#EF4444" />
            <rect x="183" y="150" width="6" height="24" fill="#F2C14E" />
            <rect x="172" y="159" width="28" height="6" fill="#F2C14E" />
            <path
              d="M186 150 C180 144, 174 147, 181 150 M186 150 C192 144, 198 147, 191 150"
              stroke="#F2C14E"
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
            />
          </g>

          {/* Santa's Waving Left Arm (Animated Pivot at Shoulder) */}
          <g className="animate-holiday-santa-wave">
            <path
              d="M58 114 C46 106, 36 96, 30 82"
              stroke="#DC2626"
              strokeWidth="15"
              strokeLinecap="round"
              fill="none"
            />
            {/* White Fluffy Cuff */}
            <ellipse
              cx="32"
              cy="85"
              rx="9.5"
              ry="5.5"
              transform="rotate(-24 32 85)"
              fill="#FFFFFF"
            />
            {/* Cheerful Red Mitten */}
            <circle cx="25" cy="73" r="7.5" fill="#B91C1C" />
            <circle cx="31" cy="75" r="3.5" fill="#DC2626" />
          </g>

          {/* Santa's Boots */}
          <rect x="57" y="164" width="20" height="16" rx="6" fill="#1E1410" />
          <rect x="54" y="173" width="23" height="7" rx="3.5" fill="#120B08" />
          <rect x="90" y="164" width="20" height="16" rx="6" fill="#1E1410" />
          <rect x="90" y="173" width="23" height="7" rx="3.5" fill="#120B08" />

          {/* Santa's Jolly Red Coat Torso */}
          <path
            d="M49 112 C45 138, 46 162, 56 169 L112 169 C121 162, 122 138, 117 112 C108 102, 58 102, 49 112 Z"
            fill="#DC2626"
          />
          {/* Subtle Coat Shading */}
          <path
            d="M96 108 C108 122, 112 146, 106 167 L112 167 C121 160, 122 138, 117 112 Z"
            fill="#B91C1C"
            opacity="0.65"
          />
          {/* Center White Fur Coat Strip & Bottom Hem */}
          <rect x="78" y="109" width="10" height="58" rx="5" fill="#F8FAFC" />
          <rect x="48" y="159" width="70" height="11" rx="5.5" fill="#FFFFFF" />

          {/* Black Belt with Gold RKF Buckle */}
          <rect x="48" y="136" width="70" height="9" rx="2.5" fill="#1E1410" />
          <rect
            x="73"
            y="133"
            width="20"
            height="15"
            rx="3"
            fill="#1E1410"
            stroke="#F2C14E"
            strokeWidth="3.2"
          />
          <rect x="81" y="137" width="4" height="7" rx="1" fill="#F2C14E" />

          {/* Santa's Right Arm Holding the Gift Sack */}
          <path
            d="M111 113 C121 116, 129 113, 134 106"
            stroke="#DC2626"
            strokeWidth="14"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse
            cx="131"
            cy="108"
            rx="5.5"
            ry="8.5"
            transform="rotate(28 131 108)"
            fill="#FFFFFF"
          />
          <circle cx="136" cy="102" r="7" fill="#B91C1C" />

          {/* Santa's Head & Warm Smiling Face */}
          <circle cx="83" cy="74" r="21" fill="#F6CBB0" />
          {/* Ears */}
          <circle cx="62" cy="75" r="4.5" fill="#EEB796" />
          <circle cx="104" cy="75" r="4.5" fill="#EEB796" />
          {/* Rosy Cheeks */}
          <circle cx="71" cy="79" r="4.2" fill="#F87171" opacity="0.55" />
          <circle cx="95" cy="79" r="4.2" fill="#F87171" opacity="0.55" />
          {/* Twinkling Eyes & Eyebrows */}
          <path
            d="M72 64 Q76 61 80 64"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M86 64 Q90 61 94 64"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="76" cy="70" r="2.4" fill="#1D120D" />
          <circle cx="90" cy="70" r="2.4" fill="#1D120D" />
          <circle cx="76.8" cy="69.2" r="0.8" fill="#FFFFFF" />
          <circle cx="90.8" cy="69.2" r="0.8" fill="#FFFFFF" />
          {/* Cute Round Nose */}
          <circle cx="83" cy="75" r="3.6" fill="#F29385" />

          {/* Fluffy Flowing White Beard */}
          <path
            d="M61 76 C58 98, 70 119, 83 121 C96 119, 108 98, 105 76 C100 83, 93 85, 83 85 C73 85, 66 83, 61 76 Z"
            fill="#FFFFFF"
          />
          <path
            d="M66 92 C70 107, 78 115, 83 116 C88 115, 96 107, 100 92 C95 103, 88 110, 83 110 C78 110, 71 103, 66 92 Z"
            fill="#E2E8F0"
            opacity="0.6"
          />
          {/* Cheerful Smile & Mustache */}
          <path
            d="M78 86 Q83 91 88 86"
            stroke="#B91C1C"
            strokeWidth="2.3"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M68 80 Q76 74 83 79 Q90 74 98 80 Q91 87 83 83 Q75 87 68 80 Z"
            fill="#F8FAFC"
          />

          {/* Santa's Red Peaked Hat with Fluffy Trim & Pom-Pom */}
          <path
            d="M61 61 C63 35, 82 22, 106 31 C112 34, 114 43, 107 45 C101 46, 98 53, 103 61 Z"
            fill="#DC2626"
          />
          <path
            d="M84 28 C93 28, 100 30, 105 34 C99 36, 96 44, 101 58 L89 58 C87 46, 85 36, 84 28 Z"
            fill="#B91C1C"
            opacity="0.65"
          />
          {/* White Fluffy Pom-Pom */}
          <circle cx="110" cy="40" r="6.5" fill="#FFFFFF" />
          <circle cx="111.5" cy="38.5" r="3" fill="#F8FAFC" />
          {/* White Fluffy Hat Brim */}
          <rect x="57" y="55" width="52" height="11" rx="5.5" fill="#FFFFFF" />
          <path
            d="M60 63 C72 66, 94 66, 106 63"
            stroke="#E2E8F0"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
};
