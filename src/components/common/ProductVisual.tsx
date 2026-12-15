import { useState } from 'react';
import type { Product } from '../../types';

function StudioSvgRender({ variant }: { variant: Product['visualVariant'] }) {
  switch (variant) {
    case 'keyboard':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F0EDE6" />
          <ellipse cx="160" cy="176" rx="108" ry="16" fill="#E3DDD2" />
          <rect x="44" y="76" width="232" height="92" rx="10" fill="#302B28" />
          <rect x="52" y="84" width="216" height="76" rx="6" fill="#3F3935" />
          {[0, 1, 2, 3].map((row) =>
            Array.from({ length: 11 }).map((_, col) => {
              const isAccent = (row === 0 && col === 0) || (row === 3 && col === 10);
              const w = row === 3 && col >= 3 && col <= 6 ? 16 : 15;
              return (
                <rect
                  key={`${row}-${col}`}
                  x={60 + col * 18.5}
                  y={92 + row * 16}
                  width={w}
                  height="12"
                  rx="2.5"
                  fill={isAccent ? '#E85D36' : '#F7F5F0'}
                />
              );
            })
          )}
        </svg>
      );
    case 'kettle':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F0EDE6" />
          <rect x="76" y="176" width="168" height="14" rx="4" fill="#E0DAD0" />
          <circle cx="212" cy="183" r="4" fill="#E85D36" />
          {/* Gooseneck spout */}
          <path
            d="M116 158 C88 156, 76 112, 62 94"
            stroke="#302B28"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
          />
          {/* Kettle body */}
          <path d="M112 96 L200 96 L208 174 L104 174 Z" fill="#302B28" rx="6" />
          {/* Handle */}
          <path
            d="M202 106 C234 106, 238 156, 206 160"
            stroke="#302B28"
            strokeWidth="11"
            strokeLinecap="round"
            fill="none"
          />
          {/* Lid & wood knob */}
          <rect x="114" y="88" width="84" height="8" rx="3" fill="#4A433E" />
          <circle cx="156" cy="81" r="7" fill="#C48A5A" />
        </svg>
      );
    case 'lamp':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F0EDE6" />
          <ellipse cx="160" cy="184" rx="84" ry="12" fill="#E2DCD1" />
          <rect x="108" y="172" width="104" height="12" rx="6" fill="#302B28" />
          <circle cx="192" cy="172" r="5" fill="#E85D36" />
          <path d="M142 172 L120 82 L212 66" stroke="#302B28" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="120" cy="82" r="7" fill="#D99A36" />
          <rect x="176" y="58" width="66" height="14" rx="7" fill="#302B28" />
          <polygon points="184,72 234,72 252,160 166,160" fill="#F3D8CB" opacity="0.48" />
        </svg>
      );
    case 'serum':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F0EDE6" />
          <rect x="92" y="178" width="136" height="18" rx="3" fill="#E3DDD2" />
          {/* Amber glass bottle */}
          <rect x="128" y="96" width="64" height="82" rx="10" fill="#9A5B2C" />
          <rect x="134" y="114" width="52" height="46" rx="3" fill="#F7F5F0" />
          <rect x="142" y="126" width="36" height="4" rx="2" fill="#302B28" />
          <rect x="142" y="135" width="24" height="3" rx="1.5" fill="#817970" />
          <circle cx="160" cy="149" r="3" fill="#E85D36" />
          {/* Dropper cap */}
          <rect x="144" y="76" width="32" height="20" rx="3" fill="#302B28" />
          <path d="M150 76 C150 54, 170 54, 170 76 Z" fill="#1F1C1A" />
        </svg>
      );
    case 'overshirt':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F0EDE6" />
          <path
            d="M114 58 L140 50 L160 66 L180 50 L206 58 L244 92 L226 154 L208 150 L208 192 L112 192 L112 150 L94 154 L76 92 Z"
            fill="#4A433E"
          />
          <path d="M140 50 L160 74 L180 50" stroke="#302B28" strokeWidth="3" fill="none" />
          <line x1="160" y1="74" x2="160" y2="192" stroke="#302B28" strokeWidth="2" />
          {[94, 118, 142, 166].map((y) => (
            <circle key={y} cx="160" cy={y} r="2.8" fill="#E8E5DE" />
          ))}
          <rect x="122" y="102" width="26" height="28" rx="2" fill="#3F3935" />
          <rect x="172" y="102" width="26" height="28" rx="2" fill="#3F3935" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F0EDE6" />
          <rect x="96" y="72" width="128" height="96" rx="14" fill="#302B28" />
          <circle cx="160" cy="120" r="24" fill="#E85D36" opacity="0.9" />
        </svg>
      );
  }
}

export function ProductVisual({
  image,
  alt,
  variant,
  className = '',
}: {
  image?: string;
  alt: string;
  variant: Product['visualVariant'];
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!image || imgFailed) {
    return (
      <div className={`w-full h-full bg-[#F0EDE6] overflow-hidden ${className}`}>
        <StudioSvgRender variant={variant} />
      </div>
    );
  }

  return (
    <img
      src={image}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
