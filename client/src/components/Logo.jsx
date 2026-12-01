export function Logo({ size = 36, showText = true, light = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Krishi Saarthi Logo"
      >
        <rect width="40" height="40" rx="12" fill={light ? '#FFFFFF' : '#123D2B'} />
        {/* Field furrows */}
        <path
          d="M8 29C13 26.5 27 26.5 32 29"
          stroke="#65B96E"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M11 33C15.5 31 24.5 31 29 33"
          stroke="#F4C95D"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Sprout stem & dual leaves */}
        <path
          d="M20 27V15"
          stroke={light ? '#123D2B' : '#FFFFFF'}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M20 19C20 13.5 24.5 9.5 30 10C29.5 15.5 25.5 19 20 19Z"
          fill="#65B96E"
        />
        <path
          d="M20 21C20 16.2 16 12.8 11 13.2C11.5 18 15.2 21 20 21Z"
          fill="#F4C95D"
        />
      </svg>
      {showText && (
        <div className="leading-tight">
          <div className={`font-extrabold tracking-tight text-base ${light ? 'text-white' : 'text-[#123D2B]'}`}>
            Krishi Saarthi <span className="text-[#237A4B]">AI</span>
          </div>
          <div className={`text-[10px] font-medium ${light ? 'text-[#EAF5EC]/80' : 'text-[#738078]'}`}>
            कृषि सारथी • Smart Farming
          </div>
        </div>
      )}
    </div>
  );
}
