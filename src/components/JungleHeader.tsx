import React from 'react';
import { ArrowLeft, Moon, Settings, Sun, Volume2, VolumeX } from 'lucide-react';
import { Language } from '../types/game';
import { t } from '../data/i18n';

interface JungleHeaderProps {
  lang: Language;
  soundEnabled: boolean;
  darkMode: boolean;
  onToggleSound: () => void;
  onToggleDarkMode: () => void;
  onOpenSettings: () => void;
  onBack?: () => void;
  compact?: boolean;
}

export const JungleHeader: React.FC<JungleHeaderProps> = ({
  lang,
  soundEnabled,
  darkMode,
  onToggleSound,
  onToggleDarkMode,
  onOpenSettings,
  onBack,
  compact = false,
}) => {
  return (
    <header
      className={`relative w-full overflow-hidden bg-gradient-to-b from-[#34BD39] via-[#2EB033] to-[#289F2D] dark:from-[#176821] dark:via-[#145B1D] dark:to-[#0F4917] transition-colors ${
        compact ? 'pt-4 pb-10' : 'pt-7 pb-14 md:pt-9 md:pb-16'
      }`}
    >
      {/* Subtle animal silhouette pattern tiles matching the reference green jungle header */}
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-20"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 600 220"
        aria-hidden="true"
      >
        {/* Grid lines */}
        <g stroke="#145A1A" strokeWidth="3" fill="none" opacity="0.45">
          <rect x="6" y="6" width="136" height="98" rx="14" />
          <rect x="156" y="6" width="136" height="98" rx="14" />
          <rect x="306" y="6" width="136" height="98" rx="14" />
          <rect x="456" y="6" width="136" height="98" rx="14" />
          <rect x="6" y="114" width="136" height="98" rx="14" />
          <rect x="156" y="114" width="136" height="98" rx="14" />
          <rect x="306" y="114" width="136" height="98" rx="14" />
          <rect x="456" y="114" width="136" height="98" rx="14" />
        </g>

        {/* Camel silhouette */}
        <g fill="#145A1A" transform="translate(24, 18) scale(0.9)">
          <path d="M18 58 Q22 30 38 28 Q48 26 52 38 Q58 24 72 30 Q84 36 86 58 L86 84 L74 84 L74 64 L34 64 L34 84 L22 84 Z" />
          <circle cx="96" cy="24" r="10" />
        </g>

        {/* Crab silhouette */}
        <g fill="#145A1A" transform="translate(174, 18) scale(0.95)">
          <ellipse cx="52" cy="54" rx="28" ry="18" />
          <path d="M24 44 Q8 28 16 14 Q28 16 28 32 Z" />
          <path d="M80 44 Q96 28 88 14 Q76 16 76 32 Z" />
          <path d="M26 60 L6 74 M32 66 L14 82 M78 60 L98 74 M72 66 L90 82" stroke="#145A1A" strokeWidth="7" strokeLinecap="round" />
        </g>

        {/* Elephant silhouette */}
        <g fill="#145A1A" transform="translate(322, 16) scale(0.9)">
          <ellipse cx="48" cy="54" rx="30" ry="22" />
          <circle cx="78" cy="40" r="16" />
          <path d="M90 44 Q102 62 92 78" fill="none" stroke="#145A1A" strokeWidth="11" strokeLinecap="round" />
          <rect x="24" y="68" width="14" height="20" rx="5" />
          <rect x="54" y="68" width="14" height="20" rx="5" />
        </g>

        {/* Panda silhouette */}
        <g fill="#145A1A" transform="translate(16, 122) scale(0.9)">
          <circle cx="32" cy="22" r="10" />
          <circle cx="72" cy="22" r="10" />
          <circle cx="52" cy="44" r="24" />
          <ellipse cx="52" cy="78" rx="30" ry="20" />
        </g>

        {/* Parrot silhouette */}
        <g fill="#145A1A" transform="translate(210, 122) scale(0.92)">
          <ellipse cx="52" cy="56" rx="20" ry="26" />
          <circle cx="54" cy="26" r="14" />
          <path d="M66 24 Q84 26 78 40 Z" />
        </g>

        {/* Giraffe silhouette */}
        <g fill="#145A1A" transform="translate(476, 18) scale(0.9)">
          <ellipse cx="38" cy="64" rx="22" ry="14" />
          <path d="M48 56 L62 18 L74 22 L62 62 Z" />
          <ellipse cx="74" cy="22" rx="12" ry="7" />
        </g>

        {/* Frog silhouette */}
        <g fill="#145A1A" transform="translate(468, 124) scale(0.92)">
          <ellipse cx="52" cy="58" rx="28" ry="20" />
          <circle cx="34" cy="34" r="11" />
          <circle cx="70" cy="34" r="11" />
        </g>
      </svg>

      {/* Top Action Bar */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 flex items-start justify-between">
        <div className="w-11 flex flex-col gap-2">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label={t(lang, 'back')}
              className="w-11 h-11 rounded-full bg-white dark:bg-slate-800 text-[#64748B] dark:text-slate-200 shadow-md flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
            >
              <ArrowLeft className={`w-6 h-6 stroke-[2.6] ${lang === 'ar' ? 'rotate-180' : ''}`} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={t(lang, 'darkMode')}
              className="w-11 h-11 rounded-full bg-white dark:bg-slate-800 text-[#64748B] dark:text-amber-300 shadow-md flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
            >
              {darkMode ? (
                <Sun className="w-5 h-5 stroke-[2.5]" />
              ) : (
                <Moon className="w-5 h-5 stroke-[2.5] text-[#475569]" />
              )}
            </button>
          )}
        </div>

        {/* Title Lockup */}
        <div className="text-center select-none px-2 pt-1">
          <h1
            className={`cartoon-title font-black tracking-wide leading-[1.06] ${
              compact ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-5xl md:text-[54px]'
            }`}
          >
            <span className="block">{t(lang, 'appTitleLine1')}</span>
            <span className="block">{t(lang, 'appTitleLine2')}</span>
          </h1>
        </div>

        {/* Right Circular Icons (Sound + Settings Gear matching screenshot) */}
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={t(lang, 'soundEffects')}
            className="w-11 h-11 rounded-full bg-white dark:bg-slate-800 text-[#849AB0] dark:text-slate-200 shadow-md flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-5 h-5 stroke-[2.5] text-[#2EB033] dark:text-emerald-400" />
            ) : (
              <VolumeX className="w-5 h-5 stroke-[2.5] text-[#94A3B8]" />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t(lang, 'settingsTitle')}
            className="w-11 h-11 rounded-full bg-white dark:bg-slate-800 text-[#849AB0] dark:text-slate-200 shadow-md flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            <Settings className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </header>
  );
};
