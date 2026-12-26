interface AzaireLogoProps {
  variant?: "compact" | "crest";
  className?: string;
}

export function AzaireLogo({
  variant = "compact",
  className = "",
}: AzaireLogoProps) {
  if (variant === "compact") {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="AZAIRE Monogram"
      >
        <defs>
          <linearGradient id="azaireGoldCompact" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F3DCAC" />
            <stop offset="50%" stopColor="#D4AF6A" />
            <stop offset="100%" stopColor="#9C7A42" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="31" fill="#080706" stroke="url(#azaireGoldCompact)" strokeWidth="1.5" />
        {/* Serif A */}
        <path
          d="M32 14L19 47H24.5L32 25.5L39.5 47H45L32 14Z"
          fill="url(#azaireGoldCompact)"
        />
        {/* Sweeping ribbon swoosh */}
        <path
          d="M14 33.5C19 25.5 34 25 48 41C37 32.5 23 30 16.5 35.5C15.2 36.6 13.4 34.5 14 33.5Z"
          fill="url(#azaireGoldCompact)"
        />
        {/* 4-point star */}
        <path
          d="M32 34L33.3 37.7L37 39L33.3 40.3L32 44L30.7 40.3L27 39L30.7 37.7L32 34Z"
          fill="url(#azaireGoldCompact)"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 360 360"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="AZAIRE Perfume Crest"
    >
      <defs>
        <linearGradient id="azaireGoldCrest" x1="40" y1="20" x2="320" y2="340" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5DFB2" />
          <stop offset="48%" stopColor="#D4AF6A" />
          <stop offset="100%" stopColor="#9A763D" />
        </linearGradient>
        <radialGradient id="azaireGlow" cx="50%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#D4AF6A" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#080706" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="360" height="360" fill="#080706" />
      <rect width="360" height="360" fill="url(#azaireGlow)" />

      {/* Outer & inner rounded gold frame matching tin */}
      <rect
        x="22"
        y="22"
        width="316"
        height="316"
        rx="20"
        stroke="url(#azaireGoldCrest)"
        strokeWidth="1.5"
        strokeOpacity="0.7"
      />
      <rect
        x="30"
        y="30"
        width="300"
        height="300"
        rx="15"
        stroke="url(#azaireGoldCrest)"
        strokeWidth="0.75"
        strokeOpacity="0.35"
      />

      {/* Sleek Serif A */}
      <path
        d="M180 68L131 182H149.5L180 107L210.5 182H229L180 68Z"
        fill="url(#azaireGoldCrest)"
      />
      {/* Serif feet */}
      <rect x="124" y="180" width="32" height="3" fill="url(#azaireGoldCrest)" />
      <rect x="204" y="180" width="32" height="3" fill="url(#azaireGoldCrest)" />

      {/* Sweeping arc swoosh */}
      <path
        d="M114 134C135 104 190 104 240 162C198 128 148 120 124 141C118 146 111 138 114 134Z"
        fill="url(#azaireGoldCrest)"
      />

      {/* 4-point star inside A */}
      <path
        d="M180 136L183.6 146.4L194 150L183.6 153.6L180 164L176.4 153.6L166 150L176.4 146.4L180 136Z"
        fill="url(#azaireGoldCrest)"
      />

      {/* AZAIRE wordmark */}
      <text
        x="180"
        y="228"
        textAnchor="middle"
        fill="url(#azaireGoldCrest)"
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontSize="36"
        fontWeight="500"
        letterSpacing="10"
      >
        AZAIRE
      </text>

      {/* — PERFUME — */}
      <line x1="92" y1="252" x2="132" y2="252" stroke="url(#azaireGoldCrest)" strokeWidth="0.9" strokeOpacity="0.6" />
      <text
        x="180"
        y="256"
        textAnchor="middle"
        fill="#EBD09B"
        fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
        fontSize="11"
        fontWeight="500"
        letterSpacing="5"
      >
        PERFUME
      </text>
      <line x1="228" y1="252" x2="268" y2="252" stroke="url(#azaireGoldCrest)" strokeWidth="0.9" strokeOpacity="0.6" />

      {/* 8-petal rosette ornament matching official labels */}
      <g stroke="url(#azaireGoldCrest)" strokeWidth="1" fill="none">
        <circle cx="180" cy="275" r="5" />
        <circle cx="180" cy="291" r="5" />
        <circle cx="172" cy="283" r="5" />
        <circle cx="188" cy="283" r="5" />
        <circle cx="174.3" cy="277.3" r="5" />
        <circle cx="185.7" cy="277.3" r="5" />
        <circle cx="174.3" cy="288.7" r="5" />
        <circle cx="185.7" cy="288.7" r="5" />
      </g>
      <path
        d="M180 279L181.5 281.5L184 283L181.5 284.5L180 287L178.5 284.5L176 283L178.5 281.5L180 279Z"
        fill="url(#azaireGoldCrest)"
      />
      <line x1="105" y1="283" x2="158" y2="283" stroke="url(#azaireGoldCrest)" strokeWidth="0.7" strokeOpacity="0.45" />
      <line x1="202" y1="283" x2="255" y2="283" stroke="url(#azaireGoldCrest)" strokeWidth="0.7" strokeOpacity="0.45" />

      {/* ESSENCE BEYOND DESIRE */}
      <text
        x="180"
        y="312"
        textAnchor="middle"
        fill="#9E9485"
        fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
        fontSize="9"
        fontWeight="500"
        letterSpacing="4"
      >
        ESSENCE BEYOND DESIRE
      </text>
    </svg>
  );
}
