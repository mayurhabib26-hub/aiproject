export function FindoraLogo({
  dark = false,
  className = '',
}: {
  dark?: boolean;
  className?: string;
}) {
  const textColor = dark ? 'text-white' : 'text-[#302B28]';
  const ringStroke = dark ? '#FFFFFF' : '#302B28';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Minimal search lens */}
        <circle cx="12.5" cy="12.5" r="7.5" stroke={ringStroke} strokeWidth="2.2" />
        <path
          d="M18.2 18.2L23.5 23.5"
          stroke={ringStroke}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Subtle AI discovery sparkle */}
        <path
          d="M12.5 8.5L13.5 11.5L16.5 12.5L13.5 13.5L12.5 16.5L11.5 13.5L8.5 12.5L11.5 11.5L12.5 8.5Z"
          fill="#E85D36"
        />
      </svg>
      <span
        className={`font-display text-[17px] font-bold tracking-tight ${textColor}`}
      >
        FINDORA <span className="text-[#E85D36]">AI</span>
      </span>
    </span>
  );
}
