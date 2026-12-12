import React from 'react';
import { TraitCategory, TraitValue } from '../types/game';

export const CategoryIcon: React.FC<{ category: TraitCategory; className?: string }> = ({
  category,
  className = 'w-7 h-7',
}) => {
  switch (category) {
    case 'mainColor':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="15" fill="#FFFFFF" stroke="#374151" strokeWidth="1.5" />
          <path d="M18 18 L18 4 A14 14 0 0 1 30.1 11 Z" fill="#EF4444" />
          <path d="M18 18 L30.1 11 A14 14 0 0 1 30.1 25 Z" fill="#F97316" />
          <path d="M18 18 L30.1 25 A14 14 0 0 1 18 32 Z" fill="#FACC15" />
          <path d="M18 18 L18 32 A14 14 0 0 1 5.9 25 Z" fill="#22C55E" />
          <path d="M18 18 L5.9 25 A14 14 0 0 1 5.9 11 Z" fill="#3B82F6" />
          <path d="M18 18 L5.9 11 A14 14 0 0 1 18 4 Z" fill="#8B5CF6" />
          <circle cx="18" cy="18" r="4" fill="#FFFFFF" />
        </svg>
      );
    case 'home':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="14" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
          <path d="M7 18 Q13 10 21 15 Q26 17 31 14 A14 14 0 0 1 25 30 Q18 24 10 27 A14 14 0 0 1 7 18 Z" fill="#4ADE80" />
          <path d="M12 10 Q18 6 24 9 Q21 13 14 13 Z" fill="#FFFFFF" opacity="0.85" />
        </svg>
      );
    case 'legs':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          {/* Two cute green paw prints like screenshot */}
          <g fill="#2E7D32">
            <ellipse cx="12" cy="24" rx="4.5" ry="3.8" />
            <circle cx="8" cy="17.5" r="2" />
            <circle cx="12" cy="15.5" r="2" />
            <circle cx="16" cy="17.5" r="2" />
            <ellipse cx="24" cy="17" rx="4.5" ry="3.8" />
            <circle cx="20" cy="10.5" r="2" />
            <circle cx="24" cy="8.5" r="2" />
            <circle cx="28" cy="10.5" r="2" />
          </g>
        </svg>
      );
    case 'bodyCovering':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M8 29 Q14 12 29 7 Q28 22 14 27 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
          <path d="M6 31 L26 10" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M14 21 L19 19 M18 16 L23 14" stroke="#FEF3C7" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'features':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path
            d="M15 29 C11 22 7 18 6 10 M11 19 L14 13 M8 14 L4 11 M21 29 C25 22 29 18 30 10 M25 19 L22 13 M28 14 L32 11"
            fill="none"
            stroke="#5D3A1A"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'pattern':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <ellipse cx="18" cy="19" rx="13" ry="10" fill="#FACC15" stroke="#1F2937" strokeWidth="2" />
          <path d="M18 9 A13 10 0 0 1 18 29 Z" fill="#FFFFFF" />
          <circle cx="11" cy="16" r="2.2" fill="#1F2937" />
          <circle cx="14" cy="23" r="2" fill="#1F2937" />
          <circle cx="9" cy="21" r="1.6" fill="#1F2937" />
          <path d="M21 12 L25 26 M26 13 L29 23" stroke="#1F2937" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
  }
};

export const ColorSplatIcon: React.FC<{ value: TraitValue; className?: string }> = ({
  value,
  className = 'w-10 h-8',
}) => {
  if (value === 'black_white') {
    return (
      <svg viewBox="0 0 56 40" className={className} aria-hidden="true">
        <path
          d="M12 22 C8 12 20 5 30 9 C40 4 50 14 47 24 C45 34 32 37 22 33 C14 36 10 30 12 22 Z"
          fill="#FFFFFF"
          stroke="#1F2937"
          strokeWidth="2.5"
        />
        <path
          d="M28 8 C39 5 49 14 47 24 C45 33 34 36 28 34 Z"
          fill="#1F2937"
        />
      </svg>
    );
  }

  const colorMap: Record<string, string> = {
    red: '#E53935',
    orange: '#FB8C00',
    yellow: '#FACC15',
    gray: '#8D99AE',
    brown: '#8D5524',
    green: '#43A047',
  };
  const fill = colorMap[value] ?? '#3B82F6';

  return (
    <svg viewBox="0 0 56 40" className={className} aria-hidden="true">
      <path
        d="M12 22 C7 12 20 5 30 9 C40 4 51 14 47 24 C44 34 32 37 22 33 C14 36 9 30 12 22 Z"
        fill={fill}
        stroke="rgba(0,0,0,0.2)"
        strokeWidth="2"
      />
      <circle cx="8" cy="11" r="2.8" fill={fill} />
      <circle cx="50" cy="30" r="2.4" fill={fill} />
    </svg>
  );
};

export const TraitValueBadgeIcon: React.FC<{
  category: TraitCategory;
  value: TraitValue;
  className?: string;
}> = ({ category, value, className = 'w-9 h-9' }) => {
  if (category === 'mainColor') {
    return <ColorSplatIcon value={value} className={className} />;
  }

  switch (value) {
    case 'land':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="17" fill="#DCFCE7" />
          <path d="M6 27 Q16 14 26 23 Q31 19 36 26 L36 33 Q20 38 6 33 Z" fill="#22C55E" />
          <rect x="13" y="17" width="3" height="10" fill="#78350F" />
          <circle cx="14.5" cy="14" r="5" fill="#15803D" />
        </svg>
      );
    case 'water':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="17" fill="#E0F2FE" />
          <path d="M5 23 Q12 18 20 23 T35 23 L35 32 Q20 38 5 32 Z" fill="#0284C7" />
          <path d="M7 27 Q14 23 21 27 T33 27" fill="none" stroke="#BAE6FD" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'sky':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="17" fill="#BAE6FD" />
          <circle cx="16" cy="22" r="6" fill="#FFFFFF" />
          <circle cx="23" cy="20" r="7" fill="#FFFFFF" />
          <circle cx="28" cy="23" r="5" fill="#FFFFFF" />
          <circle cx="12" cy="12" r="4" fill="#FACC15" />
        </svg>
      );
    case '0':
    case '2':
    case '4':
    case '6_plus':
      return (
        <div className="w-9 h-9 rounded-full bg-emerald-100 border-2 border-emerald-500 flex items-center justify-center font-extrabold text-emerald-800 text-base tabular-nums">
          {value === '6_plus' ? '6+' : value}
        </div>
      );
    case 'fur':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <path d="M8 26 L12 12 L17 20 L21 10 L25 20 L30 12 L33 26 Q20 33 8 26 Z" fill="#C28246" stroke="#78350F" strokeWidth="2" />
        </svg>
      );
    case 'scales':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <path d="M8 14 A6 6 0 0 0 20 14 A6 6 0 0 0 32 14" fill="none" stroke="#16A34A" strokeWidth="3" />
          <path d="M14 21 A6 6 0 0 0 26 21" fill="none" stroke="#16A34A" strokeWidth="3" />
          <path d="M8 28 A6 6 0 0 0 20 28 A6 6 0 0 0 32 28" fill="none" stroke="#16A34A" strokeWidth="3" />
        </svg>
      );
    case 'feathers':
      return <CategoryIcon category="bodyCovering" className={className} />;
    case 'shell':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="13" fill="#B45309" stroke="#78350F" strokeWidth="2.5" />
          <path d="M20 20 m-7 0 a7 7 0 1 0 14 0 a5 5 0 1 0 -10 0" fill="none" stroke="#FDE68A" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'smooth_skin':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="13" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="2.2" />
          <path d="M14 14 Q19 11 24 14" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 'horns_antlers':
      return <CategoryIcon category="features" className={className} />;
    case 'sharp_teeth':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <path d="M7 14 L33 14 L30 28 L25 18 L20 29 L15 18 L10 28 Z" fill="#FFFFFF" stroke="#374151" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case 'wings':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <path d="M6 25 Q12 8 34 11 Q28 24 16 29 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.2" />
          <path d="M13 22 L28 15 M16 26 L26 21" stroke="#E0F2FE" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'tail':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <path d="M10 30 Q8 12 24 10 Q32 10 30 18 Q28 24 22 20" fill="none" stroke="#EA580C" strokeWidth="5.5" strokeLinecap="round" />
        </svg>
      );
    case 'claws':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <path d="M10 28 Q12 12 17 9 M18 30 Q20 12 25 8 M26 28 Q29 15 33 13" fill="none" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'solid':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <rect x="8" y="8" width="24" height="24" rx="7" fill="#3B82F6" stroke="#1E40AF" strokeWidth="2.2" />
        </svg>
      );
    case 'striped':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <rect x="8" y="8" width="24" height="24" rx="7" fill="#FDE047" stroke="#1F2937" strokeWidth="2.2" />
          <path d="M14 9 L14 31 M20 9 L20 31 M26 9 L26 31" stroke="#1F2937" strokeWidth="3" />
        </svg>
      );
    case 'spotted':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <rect x="8" y="8" width="24" height="24" rx="7" fill="#FDE047" stroke="#1F2937" strokeWidth="2.2" />
          <circle cx="15" cy="15" r="2.8" fill="#1F2937" />
          <circle cx="25" cy="16" r="2.5" fill="#1F2937" />
          <circle cx="17" cy="25" r="2.4" fill="#1F2937" />
          <circle cx="26" cy="25" r="2.8" fill="#1F2937" />
        </svg>
      );
    default:
      return <CategoryIcon category={category} className={className} />;
  }
};
