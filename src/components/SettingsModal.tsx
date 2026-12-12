import React from 'react';
import { Globe, Moon, Sparkles, Sun, Volume2, VolumeX, X } from 'lucide-react';
import { t } from '../data/i18n';
import { GameSettings, Language } from '../types/game';
import { soundEngine } from '../utils/sound';

interface SettingsModalProps {
  open: boolean;
  lang: Language;
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onToggleLanguage: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  lang,
  settings,
  onUpdateSettings,
  onToggleLanguage,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={t(lang, 'settingsTitle')}
    >
      <div className="w-full max-w-[380px] rounded-[28px] bg-[#EEF1F6] dark:bg-slate-900 p-5 shadow-2xl border-4 border-white/80 dark:border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-black text-[#424B57] dark:text-slate-100">
            {t(lang, 'settingsTitle')}
          </h2>
          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              onClose();
            }}
            aria-label={t(lang, 'close')}
            className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 text-[#64748B] dark:text-slate-300 shadow flex items-center justify-center hover:text-[#1F2937] dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[2.8]" />
          </button>
        </div>

        <div className="space-y-3 bg-white dark:bg-slate-800 rounded-[20px] p-4 shadow-sm border border-transparent dark:border-slate-700">
          {/* Dark Mode Toggle */}
          <div className="flex items-center justify-between gap-3 py-1">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#374151] dark:text-slate-200">
              {settings.darkMode ? (
                <Moon className="w-5 h-5 text-amber-400 shrink-0" />
              ) : (
                <Sun className="w-5 h-5 text-amber-500 shrink-0" />
              )}
              <span>{t(lang, 'darkMode')}</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.darkMode}
              onClick={() => {
                soundEngine.playPop();
                onUpdateSettings({ ...settings, darkMode: !settings.darkMode });
              }}
              className={`w-13 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                settings.darkMode ? 'bg-[#1D84D4]' : 'bg-[#CBD5E1] dark:bg-slate-600'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  settings.darkMode
                    ? lang === 'ar'
                      ? '-translate-x-6'
                      : 'translate-x-6'
                    : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <hr className="border-slate-100 dark:border-slate-700" />

          {/* Sound Toggle */}
          <div className="flex items-center justify-between gap-3 py-1">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#374151] dark:text-slate-200">
              {settings.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-[#2EB033] dark:text-emerald-400 shrink-0" />
              ) : (
                <VolumeX className="w-5 h-5 text-[#94A3B8] shrink-0" />
              )}
              <span>{t(lang, 'soundEffects')}</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.soundEnabled}
              onClick={() => {
                const next = !settings.soundEnabled;
                soundEngine.setEnabled(next);
                if (next) soundEngine.playPop();
                onUpdateSettings({ ...settings, soundEnabled: next });
              }}
              className={`w-13 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                settings.soundEnabled ? 'bg-[#30B536]' : 'bg-[#CBD5E1] dark:bg-slate-600'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  settings.soundEnabled
                    ? lang === 'ar'
                      ? '-translate-x-6'
                      : 'translate-x-6'
                    : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <hr className="border-slate-100 dark:border-slate-700" />

          {/* Auto Highlight Helper Toggle */}
          <div className="flex items-center justify-between gap-3 py-1">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#374151] dark:text-slate-200">
              <Sparkles className="w-5 h-5 text-[#F59E0B] shrink-0" />
              <span>{t(lang, 'autoHighlight')}</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.autoHighlightHelper}
              onClick={() => {
                soundEngine.playPop();
                onUpdateSettings({
                  ...settings,
                  autoHighlightHelper: !settings.autoHighlightHelper,
                });
              }}
              className={`w-13 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                settings.autoHighlightHelper ? 'bg-[#30B536]' : 'bg-[#CBD5E1] dark:bg-slate-600'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  settings.autoHighlightHelper
                    ? lang === 'ar'
                      ? '-translate-x-6'
                      : 'translate-x-6'
                    : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <hr className="border-slate-100 dark:border-slate-700" />

          {/* AI Difficulty */}
          <div className="py-1">
            <div className="text-sm font-bold text-[#374151] dark:text-slate-200 mb-2">
              {t(lang, 'aiDifficulty')}
            </div>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl">
              {(['casual', 'smart'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    onUpdateSettings({ ...settings, aiDifficulty: level });
                  }}
                  className={`py-2 rounded-lg text-sm font-extrabold transition-colors cursor-pointer ${
                    settings.aiDifficulty === level
                      ? 'bg-[#1D84D4] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {level === 'casual' ? t(lang, 'difficultyCasual') : t(lang, 'difficultySmart')}
                </button>
              ))}
            </div>
          </div>

          <hr className="border-slate-100 dark:border-slate-700" />

          {/* Language Switcher */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              onToggleLanguage();
            }}
            className="w-full py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-[#374151] dark:text-slate-200 font-extrabold text-sm flex items-center justify-between transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#1D84D4] dark:text-sky-400" />
              {lang === 'en' ? 'Language / اللغة' : 'اللغة / Language'}
            </span>
            <span className="text-[#1D84D4] dark:text-sky-400 font-black">
              {t(lang, 'languageLabel')}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playPop();
            onClose();
          }}
          className="mt-4 w-full btn-3d btn-3d-purple h-12 rounded-xl text-white text-lg font-black cursor-pointer"
        >
          {t(lang, 'ok')}
        </button>
      </div>
    </div>
  );
};
