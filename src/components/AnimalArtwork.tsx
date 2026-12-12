import React from 'react';
import { Animal } from '../types/game';

interface AnimalArtworkProps {
  animalId: string;
  bgTheme?: Animal['bgTheme'];
  className?: string;
}

const BG_THEMES: Record<Animal['bgTheme'], { top: string; bottom: string; hill?: string }> = {
  ocean: { top: '#139CEB', bottom: '#0C6FBD', hill: '#1DB1F5' },
  sky: { top: '#8DD6FF', bottom: '#D8F1FF', hill: '#FFFFFF' },
  meadow: { top: '#8EE058', bottom: '#5BBF37', hill: '#76CF46' },
  savanna: { top: '#F9DC6D', bottom: '#E5B742', hill: '#F2C954' },
  river: { top: '#7AD957', bottom: '#27A6E2', hill: '#59C245' },
};

function renderAnimalSprite(id: string) {
  switch (id) {
    case 'orca':
      return (
        <g>
          {/* Tail fluke */}
          <path d="M22 65 Q12 52 24 54 Q30 58 34 65 Q28 74 16 74 Z" fill="#1C2536" stroke="#111827" strokeWidth="2.5" />
          {/* Dorsal fin */}
          <path d="M46 38 Q56 14 64 38 Z" fill="#1C2536" stroke="#111827" strokeWidth="2.5" />
          {/* Main curved body */}
          <path d="M28 63 Q34 32 62 34 Q82 36 84 54 Q85 70 64 72 Q42 74 28 63 Z" fill="#1C2536" stroke="#111827" strokeWidth="2.8" />
          {/* White belly & eye patch */}
          <path d="M42 66 Q58 64 78 62 Q74 72 56 72 Q44 72 42 66 Z" fill="#FFFFFF" />
          <ellipse cx="64" cy="45" rx="7" ry="4" transform="rotate(-18 64 45)" fill="#FFFFFF" />
          <circle cx="72" cy="52" r="2.6" fill="#FFFFFF" />
          <circle cx="72.6" cy="52" r="1.4" fill="#111827" />
          {/* Pectoral fin */}
          <ellipse cx="56" cy="66" rx="10" ry="5" transform="rotate(20 56 66)" fill="#1C2536" stroke="#111827" strokeWidth="2" />
          {/* Water splash */}
          <circle cx="24" cy="36" r="3" fill="#FFFFFF" opacity="0.8" />
          <circle cx="31" cy="29" r="2" fill="#FFFFFF" opacity="0.8" />
        </g>
      );

    case 'camel':
      return (
        <g>
          {/* Legs */}
          <rect x="30" y="64" width="6" height="22" rx="3" fill="#D99B43" stroke="#7A4F16" strokeWidth="2.2" />
          <rect x="40" y="64" width="6" height="22" rx="3" fill="#C68731" stroke="#7A4F16" strokeWidth="2.2" />
          <rect x="58" y="64" width="6" height="22" rx="3" fill="#D99B43" stroke="#7A4F16" strokeWidth="2.2" />
          <rect x="66" y="64" width="6" height="22" rx="3" fill="#C68731" stroke="#7A4F16" strokeWidth="2.2" />
          {/* Tail */}
          <path d="M26 52 Q18 60 21 70" fill="none" stroke="#8C591A" strokeWidth="3" strokeLinecap="round" />
          {/* Body + Humps */}
          <path d="M25 56 Q28 36 40 34 Q48 33 51 44 Q55 32 64 36 Q74 42 74 58 Q72 68 50 68 Q27 68 25 56 Z" fill="#E3A54B" stroke="#7A4F16" strokeWidth="2.6" />
          {/* Neck & Head */}
          <path d="M68 54 Q76 48 76 32 Q76 24 84 26 Q90 28 89 34 Q88 39 80 39 Q79 52 72 60 Z" fill="#E3A54B" stroke="#7A4F16" strokeWidth="2.6" />
          <circle cx="81" cy="30" r="2.2" fill="#291A0A" />
          <ellipse cx="75" cy="25" rx="3.2" ry="2" fill="#C68731" stroke="#7A4F16" strokeWidth="1.8" />
        </g>
      );

    case 'lobster':
      return (
        <g>
          {/* Antennae */}
          <path d="M44 26 Q32 10 20 14" fill="none" stroke="#B71C1C" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M56 26 Q68 10 80 14" fill="none" stroke="#B71C1C" strokeWidth="2.4" strokeLinecap="round" />
          {/* Big claws */}
          <path d="M36 42 Q22 32 22 22 Q28 18 32 28 Q34 20 40 24 Q40 36 42 44 Z" fill="#EF3B2D" stroke="#8C1313" strokeWidth="2.4" />
          <path d="M64 42 Q78 32 78 22 Q72 18 68 28 Q66 20 60 24 Q60 36 58 44 Z" fill="#EF3B2D" stroke="#8C1313" strokeWidth="2.4" />
          {/* Small walking legs */}
          <path d="M40 50 L24 54 M40 58 L24 64 M42 66 L28 74" stroke="#B71C1C" strokeWidth="3" strokeLinecap="round" />
          <path d="M60 50 L76 54 M60 58 L76 64 M58 66 L72 74" stroke="#B71C1C" strokeWidth="3" strokeLinecap="round" />
          {/* Tail fan */}
          <path d="M42 74 L34 86 Q50 90 66 86 L58 74 Z" fill="#D32F2F" stroke="#8C1313" strokeWidth="2.3" />
          {/* Segmented body */}
          <ellipse cx="50" cy="48" rx="13" ry="22" fill="#EF3B2D" stroke="#8C1313" strokeWidth="2.6" />
          <path d="M38 54 Q50 58 62 54 M40 62 Q50 66 60 62" fill="none" stroke="#8C1313" strokeWidth="2" />
          {/* Eyes */}
          <circle cx="44" cy="31" r="2.8" fill="#111827" />
          <circle cx="56" cy="31" r="2.8" fill="#111827" />
          <circle cx="43.3" cy="30.2" r="0.9" fill="#FFFFFF" />
          <circle cx="55.3" cy="30.2" r="0.9" fill="#FFFFFF" />
        </g>
      );

    case 'deer':
      return (
        <g>
          {/* Antlers */}
          <path d="M60 24 L56 12 M57 17 L50 15 M68 24 L74 12 M72 17 L79 15" stroke="#5D3A1A" strokeWidth="3" strokeLinecap="round" />
          {/* Legs */}
          <rect x="30" y="62" width="5" height="23" rx="2.5" fill="#9C6134" stroke="#522E14" strokeWidth="2" />
          <rect x="40" y="64" width="5" height="21" rx="2.5" fill="#824E27" stroke="#522E14" strokeWidth="2" />
          <rect x="56" y="62" width="5" height="23" rx="2.5" fill="#9C6134" stroke="#522E14" strokeWidth="2" />
          <rect x="65" y="64" width="5" height="21" rx="2.5" fill="#824E27" stroke="#522E14" strokeWidth="2" />
          {/* Tail */}
          <ellipse cx="24" cy="52" rx="5" ry="4" fill="#FFFFFF" stroke="#522E14" strokeWidth="2" />
          {/* Body */}
          <ellipse cx="48" cy="56" rx="22" ry="13" fill="#B57440" stroke="#522E14" strokeWidth="2.6" />
          {/* Spots */}
          <circle cx="38" cy="52" r="2.5" fill="#FDE7C8" />
          <circle cx="46" cy="49" r="2.8" fill="#FDE7C8" />
          <circle cx="53" cy="54" r="2.4" fill="#FDE7C8" />
          <circle cx="43" cy="57" r="2.2" fill="#FDE7C8" />
          {/* Neck & Head */}
          <path d="M58 50 L62 28 L72 28 L70 54 Z" fill="#B57440" stroke="#522E14" strokeWidth="2.5" />
          <ellipse cx="70" cy="30" rx="11" ry="8" fill="#B57440" stroke="#522E14" strokeWidth="2.5" />
          <circle cx="79" cy="31" r="2.6" fill="#2A180D" />
          <circle cx="71" cy="28" r="2.2" fill="#111827" />
        </g>
      );

    case 'clownfish':
      return (
        <g>
          {/* Tail fin */}
          <path d="M26 52 L12 38 Q16 52 12 66 Z" fill="#FF7A1A" stroke="#7A2E00" strokeWidth="2.5" />
          {/* Top & bottom fins */}
          <path d="M40 36 Q54 20 66 36 Z" fill="#FF7A1A" stroke="#7A2E00" strokeWidth="2.4" />
          <path d="M44 66 Q54 78 62 66 Z" fill="#FF7A1A" stroke="#7A2E00" strokeWidth="2.4" />
          {/* Body */}
          <ellipse cx="54" cy="52" rx="28" ry="18" fill="#FF7A1A" stroke="#7A2E00" strokeWidth="2.8" />
          {/* White stripes */}
          <path d="M41 36 Q45 52 41 68" fill="none" stroke="#111827" strokeWidth="8.5" />
          <path d="M41 36 Q45 52 41 68" fill="none" stroke="#FFFFFF" strokeWidth="5.5" />
          <path d="M60 35 Q64 52 60 69" fill="none" stroke="#111827" strokeWidth="8.5" />
          <path d="M60 35 Q64 52 60 69" fill="none" stroke="#FFFFFF" strokeWidth="5.5" />
          {/* Eye & smile */}
          <circle cx="72" cy="48" r="4" fill="#FFFFFF" stroke="#111827" strokeWidth="1.5" />
          <circle cx="73" cy="48" r="2.2" fill="#111827" />
          <path d="M74 56 Q78 58 81 55" fill="none" stroke="#7A2E00" strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    case 'scarlet_ibis':
      return (
        <g>
          {/* Long thin legs */}
          <path d="M46 62 L44 85 M54 62 L58 85" stroke="#B71C1C" strokeWidth="3" strokeLinecap="round" />
          {/* Body */}
          <ellipse cx="46" cy="54" rx="18" ry="12" fill="#F43F3F" stroke="#8C1313" strokeWidth="2.6" />
          {/* Wing */}
          <path d="M34 52 Q46 44 58 54 Q46 64 34 52 Z" fill="#D92626" stroke="#8C1313" strokeWidth="2" />
          {/* S-curved neck */}
          <path d="M56 48 Q62 32 58 22" fill="none" stroke="#F43F3F" strokeWidth="9" strokeLinecap="round" />
          <path d="M56 48 Q62 32 58 22" fill="none" stroke="#8C1313" strokeWidth="2" strokeLinecap="round" opacity="0.25" />
          {/* Head */}
          <circle cx="59" cy="22" r="8" fill="#F43F3F" stroke="#8C1313" strokeWidth="2.4" />
          {/* Long curved beak */}
          <path d="M66 21 Q82 22 86 35 Q76 28 65 25 Z" fill="#374151" stroke="#111827" strokeWidth="2" />
          <circle cx="61" cy="20" r="2" fill="#111827" />
        </g>
      );

    case 'rhino':
      return (
        <g>
          {/* Legs */}
          <rect x="26" y="64" width="10" height="20" rx="4" fill="#7D8996" stroke="#374151" strokeWidth="2.4" />
          <rect x="40" y="66" width="10" height="18" rx="4" fill="#687482" stroke="#374151" strokeWidth="2.4" />
          <rect x="54" y="64" width="10" height="20" rx="4" fill="#7D8996" stroke="#374151" strokeWidth="2.4" />
          <rect x="66" y="66" width="10" height="18" rx="4" fill="#687482" stroke="#374151" strokeWidth="2.4" />
          {/* Tail */}
          <path d="M22 50 Q14 56 17 65" fill="none" stroke="#4B5563" strokeWidth="3" strokeLinecap="round" />
          {/* Chunky armored body */}
          <ellipse cx="46" cy="54" rx="25" ry="18" fill="#8D99A6" stroke="#374151" strokeWidth="2.8" />
          {/* Head */}
          <ellipse cx="72" cy="50" rx="15" ry="13" fill="#9AA6B2" stroke="#374151" strokeWidth="2.8" />
          {/* Ears */}
          <ellipse cx="64" cy="36" rx="4" ry="6" fill="#7D8996" stroke="#374151" strokeWidth="2.2" />
          {/* Big Horn */}
          <path d="M79 44 Q88 30 89 48 Z" fill="#F3F4F6" stroke="#4B5563" strokeWidth="2.4" />
          <path d="M74 42 Q78 35 80 44 Z" fill="#E5E7EB" stroke="#4B5563" strokeWidth="2" />
          {/* Eye */}
          <circle cx="71" cy="48" r="2.4" fill="#111827" />
        </g>
      );

    case 'snake':
      return (
        <g>
          {/* Coiled S-body */}
          <path d="M24 76 C24 62 76 64 76 52 C76 40 30 42 30 30 C30 22 44 20 56 26" fill="none" stroke="#1E7B2E" strokeWidth="15" strokeLinecap="round" />
          <path d="M24 76 C24 62 76 64 76 52 C76 40 30 42 30 30 C30 22 44 20 56 26" fill="none" stroke="#4CD14C" strokeWidth="10" strokeLinecap="round" />
          {/* Stripes on coils */}
          <path d="M40 65 L45 73 M58 58 L64 64 M42 39 L48 45 M56 36 L60 42" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
          {/* Head */}
          <ellipse cx="62" cy="27" rx="12" ry="9" fill="#4CD14C" stroke="#14532D" strokeWidth="2.5" />
          {/* Tongue */}
          <path d="M74 28 L84 26 M81 26.5 L86 22 M81 26.5 L86 30" stroke="#EF4444" strokeWidth="2.2" strokeLinecap="round" />
          {/* Eyes */}
          <circle cx="64" cy="24" r="3" fill="#FEF08A" stroke="#14532D" strokeWidth="1.5" />
          <circle cx="65" cy="24" r="1.4" fill="#111827" />
        </g>
      );

    case 'pigeon':
      return (
        <g>
          {/* Legs */}
          <path d="M46 70 L46 84 M56 70 L56 84 M42 84 L50 84 M52 84 L60 84" stroke="#E06D53" strokeWidth="2.8" strokeLinecap="round" />
          {/* Tail */}
          <path d="M28 56 L14 66 L22 72 L36 64 Z" fill="#64748B" stroke="#334155" strokeWidth="2.3" />
          {/* Body */}
          <ellipse cx="48" cy="56" rx="20" ry="15" fill="#94A3B8" stroke="#334155" strokeWidth="2.6" />
          {/* Wing */}
          <path d="M35 52 Q50 45 60 58 Q46 66 35 52 Z" fill="#64748B" stroke="#334155" strokeWidth="2.2" />
          {/* Iridescent neck */}
          <ellipse cx="60" cy="40" rx="9" ry="11" fill="#6EE7B7" opacity="0.45" />
          {/* Head */}
          <circle cx="62" cy="30" r="11" fill="#94A3B8" stroke="#334155" strokeWidth="2.6" />
          {/* Beak */}
          <path d="M72 28 L82 32 L72 35 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
          <circle cx="65" cy="28" r="2.6" fill="#F97316" />
          <circle cx="65.5" cy="28" r="1.4" fill="#111827" />
        </g>
      );

    case 'snail':
      return (
        <g>
          {/* Soft body */}
          <path d="M18 72 Q26 78 74 76 Q84 74 82 64 Q80 54 70 54 Q64 54 62 62 L24 64 Q16 66 18 72 Z" fill="#D9A87E" stroke="#6E4427" strokeWidth="2.6" />
          {/* Eye stalks */}
          <path d="M74 56 L78 40 M79 58 L86 43" stroke="#A67249" strokeWidth="3" strokeLinecap="round" />
          <circle cx="78" cy="39" r="3.6" fill="#FFFFFF" stroke="#6E4427" strokeWidth="1.8" />
          <circle cx="78.5" cy="39" r="1.6" fill="#111827" />
          <circle cx="86" cy="42" r="3.6" fill="#FFFFFF" stroke="#6E4427" strokeWidth="1.8" />
          <circle cx="86.5" cy="42" r="1.6" fill="#111827" />
          {/* Spiral shell */}
          <circle cx="46" cy="50" r="21" fill="#8C532A" stroke="#4A2711" strokeWidth="2.8" />
          <path d="M46 50 m-12 0 a12 12 0 1 0 24 0 a10 10 0 1 0 -20 0 a6 6 0 1 0 12 0" fill="none" stroke="#4A2711" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      );

    case 'goldfish':
      return (
        <g>
          {/* Flowing fan tail */}
          <path d="M30 52 Q12 30 16 52 Q12 74 30 56 Z" fill="#FFA726" stroke="#B45309" strokeWidth="2.4" />
          {/* Top & bottom fins */}
          <path d="M42 36 Q52 20 66 36 Z" fill="#FFB74D" stroke="#B45309" strokeWidth="2.3" />
          <path d="M46 66 Q54 78 62 66 Z" fill="#FFB74D" stroke="#B45309" strokeWidth="2.2" />
          {/* Plump orange body */}
          <ellipse cx="55" cy="52" rx="25" ry="18" fill="#FF8F1F" stroke="#9A3412" strokeWidth="2.8" />
          {/* Shiny scale curve */}
          <path d="M44 46 Q49 52 44 58 M52 44 Q57 52 52 60" fill="none" stroke="#FDE68A" strokeWidth="2.2" strokeLinecap="round" />
          {/* Cute big eye */}
          <circle cx="69" cy="48" r="4.8" fill="#FFFFFF" stroke="#111827" strokeWidth="1.8" />
          <circle cx="70.2" cy="48" r="2.4" fill="#111827" />
          <circle cx="71" cy="47" r="0.9" fill="#FFFFFF" />
          {/* Bubbles */}
          <circle cx="84" cy="36" r="3" fill="#FFFFFF" opacity="0.75" />
          <circle cx="80" cy="26" r="2" fill="#FFFFFF" opacity="0.75" />
        </g>
      );

    case 'walrus':
      return (
        <g>
          {/* Body */}
          <path d="M22 72 Q26 42 52 40 Q76 40 78 64 Q80 78 52 78 Q26 78 22 72 Z" fill="#8C5A3C" stroke="#4A2B18" strokeWidth="2.8" />
          {/* Flippers */}
          <ellipse cx="32" cy="76" rx="11" ry="5" fill="#70442B" stroke="#4A2B18" strokeWidth="2.2" />
          <ellipse cx="64" cy="76" rx="11" ry="5" fill="#70442B" stroke="#4A2B18" strokeWidth="2.2" />
          {/* Head */}
          <circle cx="64" cy="40" r="16" fill="#9E6847" stroke="#4A2B18" strokeWidth="2.8" />
          {/* Tusks */}
          <path d="M58 52 L56 70 L62 54 Z" fill="#FFFDF5" stroke="#6B7280" strokeWidth="2" />
          <path d="M70 52 L72 70 L66 54 Z" fill="#FFFDF5" stroke="#6B7280" strokeWidth="2" />
          {/* Whisker muzzle pads */}
          <ellipse cx="59" cy="48" rx="7" ry="5.5" fill="#C48F6B" stroke="#4A2B18" strokeWidth="2" />
          <ellipse cx="69" cy="48" rx="7" ry="5.5" fill="#C48F6B" stroke="#4A2B18" strokeWidth="2" />
          <circle cx="57" cy="37" r="2.4" fill="#111827" />
          <circle cx="70" cy="37" r="2.4" fill="#111827" />
        </g>
      );

    case 'giraffe':
      return (
        <g>
          {/* Legs */}
          <rect x="28" y="64" width="5" height="22" rx="2.5" fill="#F4C542" stroke="#854D0E" strokeWidth="2" />
          <rect x="38" y="66" width="5" height="20" rx="2.5" fill="#E3B130" stroke="#854D0E" strokeWidth="2" />
          <rect x="52" y="64" width="5" height="22" rx="2.5" fill="#F4C542" stroke="#854D0E" strokeWidth="2" />
          <rect x="61" y="66" width="5" height="20" rx="2.5" fill="#E3B130" stroke="#854D0E" strokeWidth="2" />
          {/* Body */}
          <ellipse cx="45" cy="58" rx="19" ry="12" fill="#FACC15" stroke="#854D0E" strokeWidth="2.5" />
          {/* Long Neck */}
          <path d="M54 52 L64 20 L74 22 L64 58 Z" fill="#FACC15" stroke="#854D0E" strokeWidth="2.5" />
          {/* Ossicones (horns) */}
          <path d="M67 18 L66 10 M73 19 L76 11" stroke="#854D0E" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="66" cy="10" r="2.2" fill="#78350F" />
          <circle cx="76" cy="11" r="2.2" fill="#78350F" />
          {/* Head */}
          <ellipse cx="74" cy="23" rx="10" ry="6.5" fill="#FACC15" stroke="#854D0E" strokeWidth="2.4" />
          {/* Brown Spots */}
          <circle cx="38" cy="56" r="3.5" fill="#9A5B13" />
          <circle cx="48" cy="54" r="3.2" fill="#9A5B13" />
          <circle cx="44" cy="63" r="2.8" fill="#9A5B13" />
          <circle cx="62" cy="40" r="2.8" fill="#9A5B13" />
          <circle cx="66" cy="31" r="2.4" fill="#9A5B13" />
          <circle cx="75" cy="21" r="2" fill="#111827" />
        </g>
      );

    case 'panda':
      return (
        <g>
          {/* Ears */}
          <circle cx="36" cy="24" r="7" fill="#1F2937" />
          <circle cx="64" cy="24" r="7" fill="#1F2937" />
          {/* Legs */}
          <ellipse cx="36" cy="76" rx="9" ry="10" fill="#1F2937" />
          <ellipse cx="64" cy="76" rx="9" ry="10" fill="#1F2937" />
          {/* White belly */}
          <ellipse cx="50" cy="62" rx="22" ry="19" fill="#FFFFFF" stroke="#1F2937" strokeWidth="2.8" />
          {/* Black arms */}
          <ellipse cx="30" cy="58" rx="8" ry="12" transform="rotate(24 30 58)" fill="#1F2937" />
          <ellipse cx="70" cy="58" rx="8" ry="12" transform="rotate(-24 70 58)" fill="#1F2937" />
          {/* Head */}
          <circle cx="50" cy="38" r="18" fill="#FFFFFF" stroke="#1F2937" strokeWidth="2.8" />
          {/* Eye patches */}
          <ellipse cx="42" cy="38" rx="5.5" ry="7" transform="rotate(15 42 38)" fill="#1F2937" />
          <ellipse cx="58" cy="38" rx="5.5" ry="7" transform="rotate(-15 58 38)" fill="#1F2937" />
          <circle cx="43" cy="37" r="2" fill="#FFFFFF" />
          <circle cx="57" cy="37" r="2" fill="#FFFFFF" />
          <ellipse cx="50" cy="45" rx="3.5" ry="2.2" fill="#1F2937" />
        </g>
      );

    case 'tortoise':
      return (
        <g>
          {/* Legs */}
          <rect x="28" y="64" width="10" height="14" rx="4" fill="#65A30D" stroke="#2D4F1E" strokeWidth="2.4" />
          <rect x="56" y="64" width="10" height="14" rx="4" fill="#65A30D" stroke="#2D4F1E" strokeWidth="2.4" />
          {/* Tail */}
          <path d="M22 64 L14 67 L22 70 Z" fill="#65A30D" stroke="#2D4F1E" strokeWidth="2" />
          {/* Head */}
          <path d="M68 62 Q78 58 80 48 Q84 44 88 49 Q90 56 80 64 Z" fill="#77B82A" stroke="#2D4F1E" strokeWidth="2.4" />
          <circle cx="82" cy="50" r="2.2" fill="#111827" />
          {/* Domed green/olive shell */}
          <path d="M20 66 Q22 32 48 32 Q74 32 74 66 Z" fill="#2E7D32" stroke="#1B4332" strokeWidth="2.8" />
          {/* Shell spots/hexagons */}
          <polygon points="48,38 56,44 54,54 42,54 40,44" fill="#4CAF50" stroke="#1B4332" strokeWidth="2" />
          <circle cx="32" cy="54" r="5" fill="#4CAF50" stroke="#1B4332" strokeWidth="1.8" />
          <circle cx="64" cy="54" r="5" fill="#4CAF50" stroke="#1B4332" strokeWidth="1.8" />
          <rect x="19" y="62" width="56" height="6" rx="3" fill="#A3B18A" stroke="#1B4332" strokeWidth="2.2" />
        </g>
      );

    case 'frog':
      return (
        <g>
          {/* Back legs */}
          <ellipse cx="28" cy="68" rx="11" ry="8" fill="#2E9E35" stroke="#14532D" strokeWidth="2.5" />
          <ellipse cx="72" cy="68" rx="11" ry="8" fill="#2E9E35" stroke="#14532D" strokeWidth="2.5" />
          {/* Body */}
          <ellipse cx="50" cy="60" rx="22" ry="18" fill="#3EC643" stroke="#14532D" strokeWidth="2.8" />
          <ellipse cx="50" cy="64" rx="14" ry="11" fill="#BEF264" />
          {/* Big pop-up eyes */}
          <circle cx="38" cy="38" r="9" fill="#3EC643" stroke="#14532D" strokeWidth="2.5" />
          <circle cx="62" cy="38" r="9" fill="#3EC643" stroke="#14532D" strokeWidth="2.5" />
          <circle cx="38" cy="38" r="5.5" fill="#FFFFFF" />
          <circle cx="62" cy="38" r="5.5" fill="#FFFFFF" />
          <circle cx="39" cy="38" r="2.8" fill="#111827" />
          <circle cx="61" cy="38" r="2.8" fill="#111827" />
          {/* Wide smile & spots */}
          <path d="M36 51 Q50 58 64 51" fill="none" stroke="#14532D" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="34" cy="60" r="2.5" fill="#15803D" />
          <circle cx="66" cy="60" r="2.5" fill="#15803D" />
        </g>
      );

    case 'cow':
      return (
        <g>
          {/* Legs */}
          <rect x="28" y="64" width="7" height="20" rx="3" fill="#FFFFFF" stroke="#1F2937" strokeWidth="2.3" />
          <rect x="40" y="66" width="7" height="18" rx="3" fill="#E5E7EB" stroke="#1F2937" strokeWidth="2.3" />
          <rect x="54" y="64" width="7" height="20" rx="3" fill="#FFFFFF" stroke="#1F2937" strokeWidth="2.3" />
          <rect x="65" y="66" width="7" height="18" rx="3" fill="#E5E7EB" stroke="#1F2937" strokeWidth="2.3" />
          {/* Body */}
          <ellipse cx="48" cy="54" rx="24" ry="16" fill="#FFFFFF" stroke="#1F2937" strokeWidth="2.8" />
          {/* Black spots */}
          <ellipse cx="38" cy="50" rx="7" ry="6" fill="#1F2937" />
          <ellipse cx="52" cy="58" rx="6" ry="5" fill="#1F2937" />
          {/* Horns */}
          <path d="M62 30 Q58 22 64 24 M76 30 Q80 22 74 24" stroke="#E5C07B" strokeWidth="3.2" strokeLinecap="round" />
          {/* Head */}
          <ellipse cx="70" cy="40" rx="13" ry="12" fill="#FFFFFF" stroke="#1F2937" strokeWidth="2.6" />
          <ellipse cx="72" cy="46" rx="10" ry="6.5" fill="#F9A8D4" stroke="#1F2937" strokeWidth="2" />
          <circle cx="69" cy="46" r="1.4" fill="#831843" />
          <circle cx="75" cy="46" r="1.4" fill="#831843" />
          <circle cx="66" cy="36" r="2.2" fill="#111827" />
          <circle cx="75" cy="36" r="2.2" fill="#111827" />
        </g>
      );

    case 'shark':
      return (
        <g>
          {/* Tail fin */}
          <path d="M24 54 L10 38 L16 54 L12 68 Z" fill="#64748B" stroke="#1E293B" strokeWidth="2.5" />
          {/* Dorsal fin */}
          <path d="M44 38 Q54 16 62 38 Z" fill="#64748B" stroke="#1E293B" strokeWidth="2.5" />
          {/* Sleek body */}
          <path d="M22 54 Q40 34 72 42 Q88 48 86 56 Q72 68 42 66 Q26 62 22 54 Z" fill="#7B8EA3" stroke="#1E293B" strokeWidth="2.8" />
          {/* White underbelly */}
          <path d="M40 62 Q62 66 84 56 Q72 68 42 66 Z" fill="#F1F5F9" />
          {/* Gills */}
          <path d="M58 48 L58 56 M62 48 L62 56" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
          {/* Sharp teeth grin */}
          <path d="M70 57 L74 61 L77 57 L80 60 L83 56" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.8" />
          <circle cx="74" cy="48" r="2.5" fill="#111827" />
        </g>
      );

    case 'parrot':
      return (
        <g>
          {/* Perch branch */}
          <path d="M22 78 L80 74" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
          {/* Long tail */}
          <path d="M36 62 L24 88 L36 86 L46 66 Z" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2.2" />
          {/* Body */}
          <ellipse cx="52" cy="52" rx="16" ry="20" fill="#FACC15" stroke="#854D0E" strokeWidth="2.8" />
          {/* Wing */}
          <path d="M40 48 Q50 40 58 64 Q44 68 40 48 Z" fill="#EAB308" stroke="#854D0E" strokeWidth="2.2" />
          {/* Head crest */}
          <path d="M50 28 Q56 16 62 26" fill="none" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
          {/* Curved beak */}
          <path d="M64 34 Q78 34 74 48 Q66 44 64 40 Z" fill="#374151" stroke="#111827" strokeWidth="2.2" />
          {/* Eye patch */}
          <circle cx="58" cy="36" r="5" fill="#FFFFFF" />
          <circle cx="59" cy="36" r="2.4" fill="#111827" />
          {/* Claws on branch */}
          <path d="M48 72 L48 78 M56 72 L56 78" stroke="#4B5563" strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'crab':
      return (
        <g>
          {/* Walking legs */}
          <path d="M30 62 L16 66 L14 76 M34 68 L22 76 L20 84 M70 62 L84 66 L86 76 M66 68 L78 76 L80 84" fill="none" stroke="#B71C1C" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Raised big claws */}
          <path d="M34 46 Q20 38 22 24 Q28 22 30 30 Q34 22 38 28 Q38 40 38 48 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" />
          <path d="M66 46 Q80 38 78 24 Q72 22 70 30 Q66 22 62 28 Q62 40 62 48 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" />
          {/* Shell body */}
          <ellipse cx="50" cy="58" rx="24" ry="16" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.8" />
          {/* Eyes on stalks */}
          <path d="M42 44 L40 34 M58 44 L60 34" stroke="#B71C1C" strokeWidth="3" />
          <circle cx="40" cy="33" r="4.5" fill="#FFFFFF" stroke="#7F1D1D" strokeWidth="2" />
          <circle cx="40" cy="33" r="2" fill="#111827" />
          <circle cx="60" cy="33" r="4.5" fill="#FFFFFF" stroke="#7F1D1D" strokeWidth="2" />
          <circle cx="60" cy="33" r="2" fill="#111827" />
          <path d="M43 60 Q50 65 57 60" fill="none" stroke="#7F1D1D" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );

    case 'tiger':
      return (
        <g>
          {/* Tail */}
          <path d="M25 56 Q14 48 18 36" fill="none" stroke="#F97316" strokeWidth="6" strokeLinecap="round" />
          {/* Legs */}
          <rect x="28" y="64" width="8" height="20" rx="3.5" fill="#F97316" stroke="#7C2D12" strokeWidth="2.3" />
          <rect x="40" y="66" width="8" height="18" rx="3.5" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.3" />
          <rect x="54" y="64" width="8" height="20" rx="3.5" fill="#F97316" stroke="#7C2D12" strokeWidth="2.3" />
          <rect x="65" y="66" width="8" height="18" rx="3.5" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.3" />
          {/* Body */}
          <ellipse cx="48" cy="56" rx="23" ry="14" fill="#FB923C" stroke="#7C2D12" strokeWidth="2.8" />
          {/* Stripes */}
          <path d="M36 44 L38 56 M46 42 L46 56 M55 44 L54 56" stroke="#1F2937" strokeWidth="3.5" strokeLinecap="round" />
          {/* Head */}
          <circle cx="70" cy="40" r="14" fill="#FB923C" stroke="#7C2D12" strokeWidth="2.8" />
          <circle cx="60" cy="28" r="4.5" fill="#FB923C" stroke="#7C2D12" strokeWidth="2.2" />
          <circle cx="80" cy="28" r="4.5" fill="#FB923C" stroke="#7C2D12" strokeWidth="2.2" />
          {/* White muzzle */}
          <ellipse cx="70" cy="45" rx="7" ry="5" fill="#FFF7ED" />
          <polygon points="70,41 67,44 73,44" fill="#1F2937" />
          <circle cx="65" cy="37" r="2.2" fill="#111827" />
          <circle cx="75" cy="37" r="2.2" fill="#111827" />
          <path d="M70 28 L70 33" stroke="#1F2937" strokeWidth="2.5" />
        </g>
      );

    case 'hippo':
      return (
        <g>
          {/* Legs */}
          <rect x="26" y="66" width="11" height="16" rx="4" fill="#7D7F91" stroke="#374151" strokeWidth="2.4" />
          <rect x="42" y="68" width="10" height="14" rx="4" fill="#6B6D7E" stroke="#374151" strokeWidth="2.4" />
          <rect x="58" y="66" width="11" height="16" rx="4" fill="#7D7F91" stroke="#374151" strokeWidth="2.4" />
          {/* Big round body */}
          <ellipse cx="46" cy="54" rx="25" ry="19" fill="#8B8DA0" stroke="#374151" strokeWidth="2.8" />
          {/* Head + wide snout */}
          <ellipse cx="70" cy="48" rx="16" ry="15" fill="#9A9CAE" stroke="#374151" strokeWidth="2.8" />
          <ellipse cx="76" cy="54" rx="12" ry="9" fill="#B1B3C4" stroke="#374151" strokeWidth="2.4" />
          {/* Tiny ears */}
          <circle cx="62" cy="34" r="4" fill="#8B8DA0" stroke="#374151" strokeWidth="2.2" />
          <circle cx="74" cy="34" r="4" fill="#8B8DA0" stroke="#374151" strokeWidth="2.2" />
          {/* Nostrils & teeth */}
          <circle cx="73" cy="51" r="1.8" fill="#374151" />
          <circle cx="81" cy="51" r="1.8" fill="#374151" />
          <rect x="72" y="60" width="3.5" height="5" rx="1" fill="#FFFFFF" stroke="#374151" strokeWidth="1.2" />
          <rect x="79" y="60" width="3.5" height="5" rx="1" fill="#FFFFFF" stroke="#374151" strokeWidth="1.2" />
          <circle cx="66" cy="43" r="2.2" fill="#111827" />
        </g>
      );

    case 'bongo':
      return (
        <g>
          {/* Spiral horns */}
          <path d="M62 24 Q58 10 52 12 M68 24 Q74 10 78 12" fill="none" stroke="#3B2314" strokeWidth="3.2" strokeLinecap="round" />
          {/* Legs */}
          <rect x="28" y="62" width="6" height="22" rx="3" fill="#9A4E24" stroke="#4A2511" strokeWidth="2.2" />
          <rect x="39" y="64" width="6" height="20" rx="3" fill="#7C3C1A" stroke="#4A2511" strokeWidth="2.2" />
          <rect x="55" y="62" width="6" height="22" rx="3" fill="#9A4E24" stroke="#4A2511" strokeWidth="2.2" />
          <rect x="65" y="64" width="6" height="20" rx="3" fill="#7C3C1A" stroke="#4A2511" strokeWidth="2.2" />
          {/* Chestnut body */}
          <ellipse cx="48" cy="54" rx="22" ry="14" fill="#A85527" stroke="#4A2511" strokeWidth="2.8" />
          {/* Distinctive vertical white stripes */}
          <path d="M36 44 L36 62 M43 42 L43 64 M50 42 L50 64 M57 44 L57 62" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          {/* Neck & Head */}
          <path d="M58 48 L62 28 L72 30 L68 52 Z" fill="#A85527" stroke="#4A2511" strokeWidth="2.4" />
          <ellipse cx="70" cy="31" rx="11" ry="7.5" fill="#A85527" stroke="#4A2511" strokeWidth="2.5" />
          <circle cx="71" cy="29" r="2.2" fill="#111827" />
          <circle cx="79" cy="32" r="2.4" fill="#1F2937" />
        </g>
      );

    case 'octopus':
      return (
        <g>
          {/* 8 wavy tentacles */}
          <path d="M34 58 Q18 64 16 78 M40 62 Q28 74 26 86 M46 64 Q42 78 40 88 M54 64 Q58 78 60 88 M60 62 Q72 74 74 86 M66 58 Q82 64 84 78" fill="none" stroke="#EF4444" strokeWidth="7" strokeLinecap="round" />
          <path d="M34 58 Q18 64 16 78 M40 62 Q28 74 26 86 M46 64 Q42 78 40 88 M54 64 Q58 78 60 88 M60 62 Q72 74 74 86 M66 58 Q82 64 84 78" fill="none" stroke="#991B1B" strokeWidth="1.6" strokeLinecap="round" opacity="0.45" />
          {/* Big round bulb head */}
          <ellipse cx="50" cy="40" rx="22" ry="22" fill="#F43F3F" stroke="#8C1313" strokeWidth="2.8" />
          {/* Cute eyes */}
          <circle cx="42" cy="44" r="5" fill="#FFFFFF" stroke="#8C1313" strokeWidth="1.8" />
          <circle cx="58" cy="44" r="5" fill="#FFFFFF" stroke="#8C1313" strokeWidth="1.8" />
          <circle cx="43" cy="44" r="2.4" fill="#111827" />
          <circle cx="57" cy="44" r="2.4" fill="#111827" />
          <path d="M46 53 Q50 56 54 53" fill="none" stroke="#8C1313" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );

    case 'fox':
      return (
        <g>
          {/* Big fluffy orange tail with white tip */}
          <path d="M28 60 Q12 46 22 34 Q34 36 36 56 Z" fill="#F97316" stroke="#7C2D12" strokeWidth="2.4" />
          <path d="M18 39 Q22 32 28 36 Q24 42 18 39 Z" fill="#FFFFFF" />
          {/* Legs */}
          <rect x="34" y="64" width="6" height="20" rx="3" fill="#1F2937" />
          <rect x="44" y="66" width="6" height="18" rx="3" fill="#374151" />
          <rect x="56" y="64" width="6" height="20" rx="3" fill="#1F2937" />
          {/* Body */}
          <ellipse cx="48" cy="58" rx="18" ry="13" fill="#F97316" stroke="#7C2D12" strokeWidth="2.6" />
          {/* Pointed ears */}
          <polygon points="56,34 52,16 66,26" fill="#F97316" stroke="#7C2D12" strokeWidth="2.3" />
          <polygon points="74,34 80,16 66,26" fill="#F97316" stroke="#7C2D12" strokeWidth="2.3" />
          {/* Head */}
          <path d="M52 38 Q66 24 82 38 Q78 52 66 52 Q54 52 52 38 Z" fill="#F97316" stroke="#7C2D12" strokeWidth="2.6" />
          {/* White cheeks */}
          <path d="M54 42 Q66 44 78 42 Q74 52 66 52 Q58 52 54 42 Z" fill="#FFFFFF" />
          <circle cx="66" cy="49" r="3" fill="#111827" />
          <circle cx="61" cy="38" r="2.2" fill="#111827" />
          <circle cx="72" cy="38" r="2.2" fill="#111827" />
        </g>
      );

    case 'crocodile':
      return (
        <g>
          {/* Tail */}
          <path d="M24 62 Q10 60 12 50 Q22 52 32 56 Z" fill="#2E9E35" stroke="#14532D" strokeWidth="2.4" />
          {/* Short legs */}
          <rect x="30" y="66" width="9" height="12" rx="4" fill="#2E9E35" stroke="#14532D" strokeWidth="2.2" />
          <rect x="54" y="66" width="9" height="12" rx="4" fill="#2E9E35" stroke="#14532D" strokeWidth="2.2" />
          {/* Scaly ridges */}
          <path d="M28 50 L33 44 L38 50 L44 44 L50 50 L56 44 L60 50" fill="#15803D" stroke="#14532D" strokeWidth="2" />
          {/* Long green body & snout */}
          <path d="M24 58 Q40 46 62 50 L86 52 Q90 58 84 64 L58 68 Q34 70 24 58 Z" fill="#3EC643" stroke="#14532D" strokeWidth="2.8" />
          {/* Sharp white teeth */}
          <path d="M64 62 L67 67 L70 62 L74 67 L77 62 L81 66 L83 61" fill="#FFFFFF" stroke="#14532D" strokeWidth="1.6" />
          {/* Raised eyes */}
          <circle cx="64" cy="47" r="4.5" fill="#FEF08A" stroke="#14532D" strokeWidth="2" />
          <circle cx="65" cy="47" r="2" fill="#111827" />
        </g>
      );

    case 'zebra':
      return (
        <g>
          {/* Legs */}
          <rect x="28" y="64" width="6.5" height="20" rx="3" fill="#FFFFFF" stroke="#111827" strokeWidth="2.3" />
          <rect x="39" y="66" width="6.5" height="18" rx="3" fill="#F3F4F6" stroke="#111827" strokeWidth="2.3" />
          <rect x="55" y="64" width="6.5" height="20" rx="3" fill="#FFFFFF" stroke="#111827" strokeWidth="2.3" />
          <rect x="65" y="66" width="6.5" height="18" rx="3" fill="#F3F4F6" stroke="#111827" strokeWidth="2.3" />
          {/* Mane */}
          <path d="M56 44 L58 24 L64 26 L62 46 Z" fill="#111827" />
          {/* Body */}
          <ellipse cx="48" cy="54" rx="22" ry="14" fill="#FFFFFF" stroke="#111827" strokeWidth="2.8" />
          {/* Zebra stripes */}
          <path d="M34 44 L36 64 M42 41 L43 66 M50 41 L50 66 M58 43 L56 64" stroke="#111827" strokeWidth="4" strokeLinecap="round" />
          {/* Neck & Head */}
          <path d="M58 50 L62 28 L72 28 L70 54 Z" fill="#FFFFFF" stroke="#111827" strokeWidth="2.5" />
          <ellipse cx="72" cy="31" rx="12" ry="8" fill="#FFFFFF" stroke="#111827" strokeWidth="2.6" />
          <path d="M62 36 L68 38 M64 42 L70 43" stroke="#111827" strokeWidth="3" />
          <ellipse cx="81" cy="32" rx="4" ry="6" fill="#1F2937" />
          <circle cx="71" cy="29" r="2.2" fill="#111827" />
        </g>
      );

    case 'golden_eagle':
      return (
        <g>
          {/* Spread wings */}
          <path d="M46 48 Q18 22 14 48 Q26 60 44 58 Z" fill="#78421B" stroke="#3B1D0A" strokeWidth="2.6" />
          <path d="M54 48 Q82 22 86 48 Q74 60 56 58 Z" fill="#78421B" stroke="#3B1D0A" strokeWidth="2.6" />
          {/* Tail feathers */}
          <path d="M42 68 L36 86 L50 82 L64 86 L58 68 Z" fill="#5C3114" stroke="#3B1D0A" strokeWidth="2.2" />
          {/* Body */}
          <ellipse cx="50" cy="56" rx="14" ry="17" fill="#8C4F22" stroke="#3B1D0A" strokeWidth="2.6" />
          {/* Golden-brown head */}
          <circle cx="50" cy="34" r="12" fill="#B5742E" stroke="#3B1D0A" strokeWidth="2.6" />
          {/* Hooked yellow beak */}
          <path d="M56 32 Q68 33 64 43 Q58 39 54 38 Z" fill="#FACC15" stroke="#854D0E" strokeWidth="2" />
          <circle cx="53" cy="32" r="2.3" fill="#111827" />
          {/* Talons */}
          <path d="M45 73 L43 80 M55 73 L57 80" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'elephant':
      return (
        <g>
          {/* Legs */}
          <rect x="26" y="66" width="11" height="18" rx="4" fill="#8B96A4" stroke="#374151" strokeWidth="2.4" />
          <rect x="42" y="68" width="10" height="16" rx="4" fill="#75808E" stroke="#374151" strokeWidth="2.4" />
          <rect x="56" y="66" width="11" height="18" rx="4" fill="#8B96A4" stroke="#374151" strokeWidth="2.4" />
          {/* Body */}
          <ellipse cx="46" cy="54" rx="24" ry="19" fill="#9AA5B4" stroke="#374151" strokeWidth="2.8" />
          {/* Big Ear */}
          <ellipse cx="60" cy="46" rx="13" ry="16" fill="#8B96A4" stroke="#374151" strokeWidth="2.6" />
          <ellipse cx="60" cy="46" rx="8" ry="10" fill="#F3B8C8" opacity="0.55" />
          {/* Head */}
          <circle cx="70" cy="44" r="14" fill="#9AA5B4" stroke="#374151" strokeWidth="2.8" />
          {/* Trunk */}
          <path d="M80 48 Q88 60 82 72 Q76 74 75 68" fill="none" stroke="#9AA5B4" strokeWidth="8.5" strokeLinecap="round" />
          <path d="M80 48 Q88 60 82 72 Q76 74 75 68" fill="none" stroke="#374151" strokeWidth="2.2" strokeLinecap="round" />
          {/* Small white tusk */}
          <path d="M75 54 Q82 58 84 54" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="72" cy="40" r="2.4" fill="#111827" />
        </g>
      );

    case 'cheetah':
      return (
        <g>
          {/* Tail */}
          <path d="M24 58 Q12 46 20 34" fill="none" stroke="#FACC15" strokeWidth="5.5" strokeLinecap="round" />
          {/* Sleek legs */}
          <rect x="28" y="62" width="6" height="22" rx="3" fill="#FACC15" stroke="#854D0E" strokeWidth="2.2" />
          <rect x="38" y="64" width="6" height="20" rx="3" fill="#EAB308" stroke="#854D0E" strokeWidth="2.2" />
          <rect x="56" y="62" width="6" height="22" rx="3" fill="#FACC15" stroke="#854D0E" strokeWidth="2.2" />
          <rect x="65" y="64" width="6" height="20" rx="3" fill="#EAB308" stroke="#854D0E" strokeWidth="2.2" />
          {/* Body */}
          <ellipse cx="48" cy="56" rx="22" ry="13" fill="#FDE047" stroke="#854D0E" strokeWidth="2.6" />
          {/* Cheetah spots */}
          <circle cx="36" cy="52" r="2.6" fill="#1F2937" />
          <circle cx="44" cy="49" r="2.6" fill="#1F2937" />
          <circle cx="52" cy="53" r="2.6" fill="#1F2937" />
          <circle cx="41" cy="59" r="2.4" fill="#1F2937" />
          <circle cx="56" cy="59" r="2.4" fill="#1F2937" />
          <circle cx="31" cy="58" r="2.2" fill="#1F2937" />
          {/* Head */}
          <circle cx="70" cy="40" r="12" fill="#FDE047" stroke="#854D0E" strokeWidth="2.6" />
          <circle cx="62" cy="30" r="3.8" fill="#FDE047" stroke="#854D0E" strokeWidth="2" />
          <circle cx="78" cy="30" r="3.8" fill="#FDE047" stroke="#854D0E" strokeWidth="2" />
          {/* Tear marks & eyes */}
          <path d="M66 40 L65 46 M74 40 L75 46" stroke="#1F2937" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="66" cy="38" r="2" fill="#111827" />
          <circle cx="74" cy="38" r="2" fill="#111827" />
          <polygon points="70,42 68,44.5 72,44.5" fill="#1F2937" />
        </g>
      );

    default:
      return <circle cx="50" cy="50" r="24" fill="#F59E0B" />;
  }
}

export const AnimalArtwork: React.FC<AnimalArtworkProps> = React.memo(
  ({ animalId, bgTheme = 'meadow', className = 'w-full h-full' }) => {
    const palette = BG_THEMES[bgTheme] ?? BG_THEMES.meadow;

    return (
      <svg
        viewBox="0 0 100 96"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`bg-${animalId}-${bgTheme}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.top} />
            <stop offset="100%" stopColor={palette.bottom} />
          </linearGradient>
        </defs>
        <rect width="100" height="96" fill={`url(#bg-${animalId}-${bgTheme})`} />
        {bgTheme === 'sky' ? (
          <g opacity="0.65">
            <circle cx="22" cy="22" r="10" fill="#FFFFFF" />
            <circle cx="32" cy="24" r="8" fill="#FFFFFF" />
            <circle cx="80" cy="18" r="9" fill="#FFFFFF" />
          </g>
        ) : bgTheme === 'ocean' ? (
          <g opacity="0.22">
            <path d="M0 24 Q25 18 50 24 T100 24 L100 0 L0 0 Z" fill="#FFFFFF" />
            <circle cx="18" cy="76" r="3" fill="#FFFFFF" />
            <circle cx="84" cy="68" r="4" fill="#FFFFFF" />
          </g>
        ) : (
          <path
            d="M0 74 Q32 62 66 72 T100 68 L100 96 L0 96 Z"
            fill={palette.hill}
            opacity="0.6"
          />
        )}
        {renderAnimalSprite(animalId)}
      </svg>
    );
  },
);

AnimalArtwork.displayName = 'AnimalArtwork';
