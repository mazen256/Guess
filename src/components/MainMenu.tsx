import React from 'react';
import { Bot, Globe, Play, User, Wifi } from 'lucide-react';
import { ANIMALS } from '../data/animals';
import { t } from '../data/i18n';
import { Language, PlayerStats } from '../types/game';
import { soundEngine } from '../utils/sound';
import { AnimalArtwork } from './AnimalArtwork';
import { JungleHeader } from './JungleHeader';

interface MainMenuProps {
  lang: Language;
  playerName: string;
  stats: PlayerStats;
  soundEnabled: boolean;
  darkMode: boolean;
  onChangeName: (name: string) => void;
  onToggleLanguage: () => void;
  onToggleSound: () => void;
  onToggleDarkMode: () => void;
  onOpenSettings: () => void;
  onOpenHowToPlay: () => void;
  onStartAi: () => void;
  onOpenLocalLobby: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  lang,
  playerName,
  stats,
  soundEnabled,
  darkMode,
  onChangeName,
  onToggleLanguage,
  onToggleSound,
  onToggleDarkMode,
  onOpenSettings,
  onOpenHowToPlay,
  onStartAi,
  onOpenLocalLobby,
}) => {
  return (
    <div className="min-h-dvh flex flex-col bg-[#E3F2FD] dark:bg-[#0F172A] transition-colors">
      <JungleHeader
        lang={lang}
        soundEnabled={soundEnabled}
        darkMode={darkMode}
        onToggleSound={onToggleSound}
        onToggleDarkMode={onToggleDarkMode}
        onOpenSettings={onOpenSettings}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 -mt-9 pb-8 z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Primary White/Dark Rounded Menu Container */}
          <section className="lg:col-span-6 xl:col-span-5 bg-white dark:bg-slate-900 rounded-[30px] p-5 sm:p-7 shadow-[0_14px_34px_rgba(22,122,198,0.12)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.45)] border border-white dark:border-slate-800">
            {/* Top Language Toggle + Compact Stats */}
            <div className="flex items-center justify-between gap-3 mb-4">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  onToggleLanguage();
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#EEF6FD] dark:bg-slate-800 hover:bg-[#DFEEFB] dark:hover:bg-slate-700 text-[#146BB0] dark:text-sky-300 font-extrabold text-sm border border-[#C6E2FA] dark:border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Globe className="w-4 h-4 shrink-0" />
                <span>{t(lang, 'languageLabel')}</span>
              </button>

              {stats.wins + stats.losses > 0 && (
                <div className="text-xs sm:text-sm font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
                  {t(lang, 'statsWins')}:{' '}
                  <span className="text-[#16A34A] dark:text-emerald-400 font-black">{stats.wins}</span>
                  <span className="mx-1.5 text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                  {t(lang, 'statsStreak')}:{' '}
                  <span className="text-[#EA580C] dark:text-amber-400 font-black">{stats.streak}</span>
                </div>
              )}
            </div>

            {/* Intro copy matching screenshot */}
            <p className="text-[#4B5563] dark:text-slate-200 text-[17px] sm:text-[18px] font-extrabold leading-snug mb-5">
              {t(lang, 'menuIntro')}
            </p>

            {/* Player Name Input (Autostop Complete style, saved to localStorage) */}
            <div className="mb-5">
              <label
                htmlFor="player-name-input"
                className="block text-xs font-extrabold text-[#64748B] dark:text-slate-400 mb-1.5"
              >
                {t(lang, 'playerNameLabel')}
              </label>
              <div className="relative flex items-center">
                <User className="w-5 h-5 text-[#1D84D4] dark:text-sky-400 absolute start-3.5 pointer-events-none" />
                <input
                  id="player-name-input"
                  type="text"
                  maxLength={20}
                  value={playerName}
                  onChange={(e) => onChangeName(e.target.value)}
                  placeholder={t(lang, 'playerNamePlaceholder')}
                  className="w-full ps-11 pe-4 py-3 rounded-2xl bg-[#F4F8FC] dark:bg-slate-800 border-2 border-[#D7E6F5] dark:border-slate-700 focus:border-[#1D84D4] dark:focus:border-sky-400 focus:bg-white dark:focus:bg-slate-800 focus:outline-none text-[#1F2937] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-extrabold text-base transition-colors"
                />
              </div>
            </div>

            {/* Chunky 3D Colorful Buttons (Blue, Orange, Purple) */}
            <div className="space-y-3.5">
              {/* Blue 3D Button: Play vs. Smart AI */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  onStartAi();
                }}
                className="btn-3d btn-3d-blue w-full rounded-[20px] px-5 py-4 text-white flex items-center gap-4 text-start cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                  <Bot className="w-8 h-8 stroke-[2.3]" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold tracking-wide text-sky-100 uppercase">
                    {t(lang, 'playVsAiSubtitle')}
                  </div>
                  <div className="text-2xl sm:text-[26px] font-black leading-tight truncate">
                    {t(lang, 'playVsAiTitle')}
                  </div>
                </div>
              </button>

              {/* Orange 3D Button: Local Hotspot / Wi-Fi Multiplayer (up to 3 players) */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  onOpenLocalLobby();
                }}
                className="btn-3d btn-3d-orange w-full rounded-[20px] px-5 py-4 text-white flex items-center gap-4 text-start cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-white/18 flex items-center justify-center shrink-0">
                  <Wifi className="w-8 h-8 stroke-[2.5]" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold tracking-wide text-orange-100 uppercase">
                    {t(lang, 'playLocalSubtitle')}
                  </div>
                  <div className="text-2xl sm:text-[26px] font-black leading-tight truncate">
                    {t(lang, 'playLocalTitle')}
                  </div>
                </div>
              </button>

              {/* Purple 3D Button: How to Play (with iconic green play circle) */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  onOpenHowToPlay();
                }}
                className="btn-3d btn-3d-purple w-full rounded-[18px] px-5 py-3.5 text-white flex items-center justify-center gap-3 cursor-pointer"
              >
                <span className="w-7 h-7 rounded-full bg-[#36C93E] flex items-center justify-center shadow-sm shrink-0">
                  <Play className="w-4 h-4 fill-white text-white ms-0.5" />
                </span>
                <span className="text-lg sm:text-xl font-black tracking-wide">
                  {t(lang, 'howToPlay')}
                </span>
              </button>
            </div>
          </section>

          {/* Desktop 30-Animal Deck Showcase */}
          <section className="hidden lg:block lg:col-span-6 xl:col-span-7 rounded-[30px] board-terracotta p-5 shadow-[0_14px_34px_rgba(163,76,40,0.18)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.45)] border-4 border-white/80 dark:border-slate-700">
            <div className="flex items-center justify-between mb-3 px-1">
              <h2 className="text-lg font-black text-white drop-shadow-sm">
                {lang === 'ar' ? 'لوحة الـ ٣٠ حيواناً' : 'The 30-Animal Board'}
              </h2>
              <span className="text-xs font-extrabold text-white/90">
                {lang === 'ar' ? '٥ × ٦ بطاقات ملونة' : '5 × 6 Illustrated Deck'}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-2 bg-[#7A4430]/35 dark:bg-black/35 p-2.5 rounded-[20px]">
              {ANIMALS.map((animal) => (
                <div
                  key={animal.id}
                  className="relative rounded-xl overflow-hidden bg-white dark:bg-slate-800 shadow-sm border-2 border-white/90 dark:border-slate-700 hover:-translate-y-0.5 transition-transform"
                >
                  <div className="aspect-square">
                    <AnimalArtwork animalId={animal.id} bgTheme={animal.bgTheme} />
                  </div>
                  <div className="bg-[#1F2937] text-white text-[10px] font-extrabold text-center py-0.5 px-1 truncate">
                    {animal.name[lang]}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
