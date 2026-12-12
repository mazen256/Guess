import React, { useState } from 'react';
import { ArrowLeftToLine, ArrowRightToLine } from 'lucide-react';
import { ANIMALS, TRAIT_CATEGORIES } from '../data/animals';
import { t } from '../data/i18n';
import { Language } from '../types/game';
import { soundEngine } from '../utils/sound';
import { AnimalArtwork } from './AnimalArtwork';
import { CategoryIcon, ColorSplatIcon } from './TraitIcons';

interface HowToPlayModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
}

const MiniBoard: React.FC<{
  dimmedExcept?: string[];
  highlightId?: string;
}> = ({ dimmedExcept, highlightId }) => {
  return (
    <div className="grid grid-cols-5 gap-1 p-1.5 rounded-xl bg-[#6B3B2B]/85 shadow-inner w-[184px] mx-auto">
      {ANIMALS.map((animal) => {
        const isDimmed = dimmedExcept ? !dimmedExcept.includes(animal.id) : false;
        const isHighlighted = highlightId === animal.id;
        return (
          <div
            key={animal.id}
            className={`relative rounded-[5px] overflow-hidden aspect-[4/4.3] transition-opacity ${
              isDimmed ? 'opacity-20 grayscale' : 'opacity-100'
            } ${isHighlighted ? 'ring-2 ring-yellow-300 scale-105 z-10' : ''}`}
          >
            <AnimalArtwork animalId={animal.id} bgTheme={animal.bgTheme} />
          </div>
        );
      })}
    </div>
  );
};

const CartoonPointerHand: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 64 64"
    className={`w-12 h-12 drop-shadow-md pointer-events-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M24 10 C24 6 31 6 31 10 L31 28 L35 25 C38 23 42 26 41 30 L44 29 C48 28 51 31 49 36 L51 37 C54 39 53 46 48 51 C42 57 30 58 22 53 C16 49 14 40 16 33 L19 29 L24 31 Z"
      fill="#F5D3B3"
      stroke="#2D2320"
      strokeWidth="3.2"
      strokeLinejoin="round"
    />
  </svg>
);

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ open, lang, onClose }) => {
  const [step, setStep] = useState(0);

  if (!open) return null;

  const isRtl = lang === 'ar';

  const captions = [
    t(lang, 'tutorialStep1'),
    t(lang, 'tutorialStep2'),
    t(lang, 'tutorialStep3'),
    t(lang, 'tutorialStep4'),
  ];

  const handlePrev = () => {
    if (step > 0) {
      soundEngine.playPop();
      setStep((s) => s - 1);
    }
  };

  const handleNext = () => {
    if (step < 3) {
      soundEngine.playPop();
      setStep((s) => s + 1);
    }
  };

  const handleClose = () => {
    soundEngine.playPop();
    setStep(0);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={t(lang, 'howToPlay')}
    >
      <div className="w-full max-w-[390px] rounded-[30px] bg-[#EEF1F6] dark:bg-slate-900 p-4 sm:p-5 shadow-2xl border-4 border-white/80 dark:border-slate-700">
        {/* Header */}
        <h2 className="text-center text-2xl sm:text-[26px] font-black tracking-wide text-[#424B57] dark:text-slate-100 mb-3">
          {t(lang, 'howToPlay')}
        </h2>

        {/* Inner White Card */}
        <div className="rounded-[22px] bg-white dark:bg-slate-800 p-3.5 shadow-sm">
          {/* Terracotta Illustration Stage */}
          <div className="relative rounded-[16px] board-terracotta p-3 overflow-hidden min-h-[258px] flex flex-col items-center justify-center">
            {/* Subtle question mark motifs matching screenshot */}
            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute top-3 start-3 text-5xl font-black text-white/15 -rotate-12"
            >
              ?
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute bottom-4 end-3 text-6xl font-black text-white/15 rotate-12"
            >
              ?
            </span>

            {step === 0 && (
              <div className="relative flex flex-col items-center">
                <MiniBoard highlightId="frog" />
                <CartoonPointerHand className="absolute top-[52%] start-[26%] -rotate-12" />
                <div className="mt-2.5 text-sm font-black text-white drop-shadow">
                  {t(lang, 'tutorialStep1Badge')}
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="relative flex flex-col items-center">
                <MiniBoard />
                <div className="mt-2 grid grid-cols-3 gap-1 w-[212px]">
                  {TRAIT_CATEGORIES.map((cat) => (
                    <div
                      key={cat.id}
                      className={`bg-white rounded-md py-1 px-1 flex flex-col items-center justify-center shadow-sm ${
                        cat.id === 'mainColor' ? 'ring-2 ring-yellow-300' : ''
                      }`}
                    >
                      <CategoryIcon category={cat.id} className="w-4 h-4" />
                      <span className="text-[7px] font-black text-[#374151] leading-tight truncate max-w-full">
                        {cat.label[lang]}
                      </span>
                    </div>
                  ))}
                </div>
                <CartoonPointerHand className="absolute -bottom-2 start-[16%] -rotate-12" />
              </div>
            )}

            {step === 2 && (
              <div className="relative flex flex-col items-center">
                <MiniBoard dimmedExcept={ANIMALS.filter((a) => a.traits.mainColor !== 'red').map((a) => a.id)} />
                <CartoonPointerHand className="absolute top-[54%] end-[16%] -rotate-12" />
                <div className="mt-2 bg-white rounded-xl px-4 py-1.5 shadow-md flex flex-col items-center">
                  <span className="text-xs font-extrabold text-[#1F2937]">
                    {t(lang, 'tutorialStep3Q')}
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <ColorSplatIcon value="red" className="w-6 h-4" />
                    <span className="text-sm font-black text-[#DC2626]">{t(lang, 'no')}</span>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="relative flex flex-col items-center">
                <MiniBoard dimmedExcept={['snake', 'snail', 'tortoise', 'crocodile']} highlightId="crocodile" />
                {/* Translucent trait hint overlay */}
                <div className="pointer-events-none absolute inset-4 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center">
                  <div className="grid grid-cols-2 gap-1.5 opacity-40">
                    <ColorSplatIcon value="green" className="w-8 h-6" />
                    <ColorSplatIcon value="brown" className="w-8 h-6" />
                  </div>
                </div>
                <CartoonPointerHand className="absolute bottom-3 start-[18%] -rotate-12" />
              </div>
            )}
          </div>

          {/* Caption Text */}
          <p className="mt-4 mb-2 px-2 text-center text-[17px] sm:text-lg font-extrabold text-[#4B5563] dark:text-slate-200 leading-snug min-h-[54px] flex items-center justify-center">
            {captions[step]}
          </p>
        </div>

        {/* Pagination Dots */}
        <div className="flex items-center justify-center gap-2.5 my-4">
          {[0, 1, 2, 3].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                soundEngine.playPop();
                setStep(idx);
              }}
              aria-label={`Slide ${idx + 1}`}
              className={`w-3.5 h-3.5 rounded-full transition-all cursor-pointer ${
                step === idx ? 'bg-[#00B4E5] scale-110' : 'bg-[#CBD5E1] hover:bg-[#94A3B8]'
              }`}
            />
          ))}
        </div>

        {/* Bottom Chunky Plum Navigation Row */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handlePrev}
            disabled={step === 0}
            aria-label="Previous"
            className="btn-3d btn-3d-purple w-14 h-12 rounded-xl text-white flex items-center justify-center disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            {isRtl ? (
              <ArrowRightToLine className="w-6 h-6 stroke-[2.8]" />
            ) : (
              <ArrowLeftToLine className="w-6 h-6 stroke-[2.8]" />
            )}
          </button>

          <button
            type="button"
            onClick={handleClose}
            className="btn-3d btn-3d-purple flex-1 h-12 rounded-xl text-white text-xl font-black tracking-wide cursor-pointer"
          >
            {t(lang, 'ok')}
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={step === 3}
            aria-label="Next"
            className="btn-3d btn-3d-purple w-14 h-12 rounded-xl text-white flex items-center justify-center disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            {isRtl ? (
              <ArrowLeftToLine className="w-6 h-6 stroke-[2.8]" />
            ) : (
              <ArrowRightToLine className="w-6 h-6 stroke-[2.8]" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
