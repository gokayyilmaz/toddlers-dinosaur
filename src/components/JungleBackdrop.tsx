import './JungleBackdrop.css';

export function JungleBackdrop() {
  return (
    <div className="jungle-backdrop" aria-hidden="true">
      <svg
        className="jungle-backdrop__svg"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E8F7FA" />
            <stop offset="100%" stopColor="#DDF3E4" />
          </linearGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#skyGrad)" />

        {/* Soft puffy clouds */}
        <g fill="#FFFFFF" opacity="0.72">
          <ellipse cx="180" cy="120" rx="90" ry="34" />
          <circle cx="150" cy="105" r="32" />
          <circle cx="205" cy="100" r="38" />

          <ellipse cx="940" cy="140" rx="105" ry="36" />
          <circle cx="905" cy="122" r="36" />
          <circle cx="965" cy="118" r="42" />
        </g>

        {/* Cute distant friendly volcano */}
        <path
          d="M 830 560 Q 900 410 935 370 L 995 370 Q 1030 410 1100 560 Z"
          fill="#C9DFD4"
          opacity="0.65"
        />
        <ellipse cx="965" cy="340" rx="28" ry="14" fill="#FFFFFF" opacity="0.55" />
        <ellipse cx="985" cy="312" rx="18" ry="10" fill="#FFFFFF" opacity="0.45" />

        {/* Rolling prehistoric hills */}
        <path
          d="M 0 580 Q 280 490 600 560 T 1200 540 L 1200 800 L 0 800 Z"
          fill="#CBEBD5"
          opacity="0.75"
        />
        <path
          d="M 0 650 Q 340 580 720 645 T 1200 620 L 1200 800 L 0 800 Z"
          fill="#B9E3C6"
          opacity="0.85"
        />

        {/* Corner fern leaves */}
        <g fill="#8FD0A6" opacity="0.55">
          <ellipse cx="45" cy="760" rx="90" ry="28" transform="rotate(-24 45 760)" />
          <ellipse cx="15" cy="710" rx="78" ry="24" transform="rotate(-52 15 710)" />
          <ellipse cx="1155" cy="760" rx="95" ry="28" transform="rotate(24 1155 760)" />
          <ellipse cx="1185" cy="705" rx="78" ry="24" transform="rotate(52 1185 705)" />
        </g>
      </svg>
    </div>
  );
}
