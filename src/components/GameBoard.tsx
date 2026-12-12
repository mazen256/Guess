import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Eye,
  Heart,
  History,
  Lock,
  Moon,
  RotateCcw,
  Settings,
  Sparkles,
  Sun,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import {
  ANIMALS,
  ANIMAL_BY_ID,
  TRAIT_CATEGORIES,
  animalMatchesTrait,
  getOptionsByCategory,
  getTraitOption,
} from '../data/animals';
import { t } from '../data/i18n';
import {
  GameMode,
  GamePhase,
  GameSettings,
  Language,
  PendingQuestion,
  PlayerProfile,
  QuestionLogEntry,
  TraitCategory,
  TraitQuestion,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { AnimalArtwork } from './AnimalArtwork';
import { CategoryIcon, TraitValueBadgeIcon } from './TraitIcons';

interface GameBoardProps {
  lang: Language;
  mode: GameMode;
  phase: GamePhase;
  settings: GameSettings;
  players: PlayerProfile[];
  viewerPlayerId: string;
  currentTurnPlayerId: string | null;
  pendingQuestion: PendingQuestion | null;
  questionLog: QuestionLogEntry[];
  winnerId: string | null;
  turnCount: number;
  botThinking: boolean;
  botCandidatesCount?: number;
  toastMessage: string | null;
  passTargetName?: string;
  passPurpose?: 'select_secret' | 'take_turn' | 'answer_question';
  canPlayAgain: boolean;
  onConfirmSecret: (animalId: string) => void;
  onToggleEliminate: (animalId: string) => void;
  onBulkEliminate: (animalIds: string[]) => void;
  onResetEliminations: () => void;
  onAskQuestion: (question: TraitQuestion) => void;
  onAnswerQuestion: (answer: boolean) => void;
  onEndTurn: () => void;
  onFinalGuess: (animalId: string) => void;
  onPassReady: () => void;
  onPlayAgain: () => void;
  onExitToMenu: () => void;
  onToggleDarkMode: () => void;
  onOpenSettings: () => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  lang,
  mode,
  phase,
  settings,
  players,
  viewerPlayerId,
  currentTurnPlayerId,
  pendingQuestion,
  questionLog,
  winnerId,
  turnCount,
  botThinking,
  botCandidatesCount,
  toastMessage,
  passTargetName,
  passPurpose,
  canPlayAgain,
  onConfirmSecret,
  onToggleEliminate,
  onBulkEliminate,
  onResetEliminations,
  onAskQuestion,
  onAnswerQuestion,
  onEndTurn,
  onFinalGuess,
  onPassReady,
  onPlayAgain,
  onExitToMenu,
  onToggleDarkMode,
  onOpenSettings,
}) => {
  const [selectedSecretDraft, setSelectedSecretDraft] = useState<string | null>(null);
  const [openCategory, setOpenCategory] = useState<TraitCategory | null>(null);
  const [guessMode, setGuessMode] = useState(false);
  const [showLogModal, setShowLogModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [showOpponentBoardModal, setShowOpponentBoardModal] = useState(false);
  const [selectedOpponentId, setSelectedOpponentId] = useState<string | null>(null);

  const viewer = players.find((p) => p.id === viewerPlayerId) ?? players[0];
  const opponents = useMemo(
    () => players.filter((p) => p.id !== viewer?.id),
    [players, viewer?.id],
  );
  const targetPlayer =
    players.find((p) => p.id === viewer?.targetPlayerId) ?? opponents[0];
  const currentTurnPlayer = players.find((p) => p.id === currentTurnPlayerId);

  const inspectedOpponent =
    opponents.find((p) => p.id === selectedOpponentId) ?? targetPlayer ?? opponents[0];

  const inspectedOpponentEliminatedSet = useMemo(
    () => new Set(inspectedOpponent?.eliminatedAnimalIds ?? []),
    [inspectedOpponent?.eliminatedAnimalIds],
  );

  const isMyTurn = phase === 'playing' && currentTurnPlayerId === viewer?.id && !viewer?.isKnockedOut;
  const isWaitingForMyAnswer =
    phase === 'playing' &&
    Boolean(pendingQuestion) &&
    pendingQuestion?.targetId === viewer?.id &&
    typeof pendingQuestion?.answer !== 'boolean';

  const isSeeingMyAnswer =
    phase === 'playing' &&
    Boolean(pendingQuestion) &&
    pendingQuestion?.askerId === viewer?.id &&
    typeof pendingQuestion?.answer === 'boolean';

  const isWaitingOpponentAnswer =
    phase === 'playing' &&
    Boolean(pendingQuestion) &&
    pendingQuestion?.askerId === viewer?.id &&
    typeof pendingQuestion?.answer !== 'boolean';

  const eliminatedSet = useMemo(
    () => new Set(viewer?.eliminatedAnimalIds ?? []),
    [viewer?.eliminatedAnimalIds],
  );

  const wrongGuessSet = useMemo(
    () => new Set(viewer?.wrongGuessIds ?? []),
    [viewer?.wrongGuessIds],
  );

  const askedByMeKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const entry of questionLog) {
      if (entry.askerId === viewer?.id) {
        keys.add(`${entry.question.category}:${entry.question.value}`);
      }
    }
    return keys;
  }, [questionLog, viewer?.id]);

  const remainingSuspectsCount = ANIMALS.length - eliminatedSet.size;
  const mySecretAnimal =
    viewer?.secretAnimalId && viewer.secretAnimalId !== 'LOCKED'
      ? ANIMAL_BY_ID[viewer.secretAnimalId]
      : null;

  const nonMatchingForPendingAnswer = useMemo(() => {
    if (!isSeeingMyAnswer || !pendingQuestion || typeof pendingQuestion.answer !== 'boolean') {
      return [];
    }
    return ANIMALS.filter(
      (animal) =>
        !eliminatedSet.has(animal.id) &&
        animalMatchesTrait(animal, pendingQuestion.question) !== pendingQuestion.answer,
    ).map((a) => a.id);
  }, [isSeeingMyAnswer, pendingQuestion, eliminatedSet]);

  const handleCardTap = (animalId: string) => {
    if (phase === 'select_secret') {
      if (viewer?.secretAnimalId) return;
      soundEngine.playPop();
      setSelectedSecretDraft(animalId);
      return;
    }

    if (phase !== 'playing') return;

    if (guessMode && isMyTurn && !pendingQuestion) {
      if (wrongGuessSet.has(animalId)) return;
      setGuessMode(false);
      setOpenCategory(null);
      onFinalGuess(animalId);
      return;
    }

    const willEliminate = !eliminatedSet.has(animalId);
    soundEngine.playCardFlip(willEliminate);
    onToggleEliminate(animalId);
  };

  const handleSelectTrait = (question: TraitQuestion) => {
    soundEngine.playQuestion();
    setOpenCategory(null);
    setGuessMode(false);
    onAskQuestion(question);
  };

  // Pass & Play Privacy Shield Screen
  if (phase === 'pass_shield') {
    return (
      <div className="min-h-dvh board-terracotta flex items-center justify-center p-5">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[32px] p-7 text-center shadow-2xl border-4 border-white/80 dark:border-slate-700">
          <div className="w-18 h-18 rounded-3xl bg-[#EEF6FD] dark:bg-slate-800 text-[#1D84D4] dark:text-sky-400 mx-auto flex items-center justify-center mb-4">
            <Eye className="w-9 h-9" />
          </div>
          <div className="text-sm font-extrabold text-[#64748B] dark:text-slate-400 uppercase tracking-wider">
            {t(lang, 'passDeviceTo')}
          </div>
          <h2 className="text-3xl font-black text-[#1F2937] dark:text-slate-100 mt-1 mb-2">
            {passTargetName}
          </h2>
          <p className="text-sm font-bold text-[#64748B] dark:text-slate-400 mb-6">
            {passPurpose === 'select_secret'
              ? `${passTargetName} — ${t(lang, 'playerChoosingSecret')}`
              : t(lang, 'tapWhenReady')}
          </p>
          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              setSelectedSecretDraft(null);
              setOpenCategory(null);
              setGuessMode(false);
              onPassReady();
            }}
            className="btn-3d btn-3d-green w-full py-4 rounded-2xl text-white font-black text-xl cursor-pointer"
          >
            {t(lang, 'iAmReady')}
          </button>
        </div>
      </div>
    );
  }

  const pendingOption = pendingQuestion
    ? getTraitOption(pendingQuestion.question.category, pendingQuestion.question.value)
    : undefined;

  const truthfulAnswerForMe =
    isWaitingForMyAnswer && pendingQuestion && mySecretAnimal
      ? animalMatchesTrait(mySecretAnimal, pendingQuestion.question)
      : null;

  const yesButtonDisabled = truthfulAnswerForMe !== null && truthfulAnswerForMe !== true;
  const noButtonDisabled = truthfulAnswerForMe !== null && truthfulAnswerForMe !== false;

  const winnerPlayer = winnerId ? players.find((p) => p.id === winnerId) : null;
  const didViewerWin = Boolean(winnerId && winnerId === viewer?.id);

  return (
    <div className="min-h-dvh board-terracotta flex flex-col relative overflow-x-hidden transition-colors">
      {/* Subtle decorative question mark background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden select-none opacity-[0.09]" aria-hidden="true">
        <span className="absolute top-12 start-6 text-8xl font-black text-white -rotate-12">?</span>
        <span className="absolute top-1/3 end-8 text-9xl font-black text-white rotate-12">?</span>
        <span className="absolute bottom-24 start-10 text-8xl font-black text-white rotate-6">?</span>
      </div>

      {/* Compact Top Game HUD */}
      <header className="relative z-20 w-full bg-[#30B536] dark:bg-[#145B1D] border-b-4 border-[#1B7A21] dark:border-[#0B3911] shadow-md transition-colors">
        <div className="max-w-6xl mx-auto px-3 py-2 flex items-center justify-between gap-2">
          {/* Left: Back + Secret Animal Mini Card */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                setShowExitModal(true);
              }}
              aria-label={t(lang, 'back')}
              className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 text-[#52657A] dark:text-slate-200 shadow flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ArrowLeft className={`w-5 h-5 stroke-[2.8] ${lang === 'ar' ? 'rotate-180' : ''}`} />
            </button>

            {mySecretAnimal && (
              <div className="flex items-center gap-2 bg-white/95 dark:bg-slate-900 rounded-xl p-1 pe-2.5 shadow-sm border border-white dark:border-slate-700 max-w-[165px]">
                <div className="w-9 h-9 rounded-lg overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
                  <AnimalArtwork animalId={mySecretAnimal.id} bgTheme={mySecretAnimal.bgTheme} />
                </div>
                <div className="min-w-0 leading-tight">
                  <div className="text-[10px] font-extrabold text-[#64748B] dark:text-slate-400 truncate">
                    {t(lang, 'yourSecret')}
                  </div>
                  <div className="text-xs font-black text-[#1F2937] dark:text-slate-100 truncate">
                    {mySecretAnimal.name[lang]}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Center: Turn Status & Target */}
          <div className="text-center min-w-0 flex-1 px-1">
            {phase === 'select_secret' ? (
              <div className="text-sm sm:text-base font-black text-white drop-shadow-sm truncate">
                {t(lang, 'selectSecretTitle')}
              </div>
            ) : (
              <div className="flex flex-col items-center leading-tight">
                <div className="text-xs sm:text-sm font-black text-white drop-shadow-sm truncate max-w-full">
                  {isMyTurn
                    ? t(lang, 'yourTurn')
                    : currentTurnPlayer?.isBot
                      ? t(lang, 'botTurn')
                      : `${currentTurnPlayer?.name ?? ''} ${t(lang, 'playerTurnSuffix')}`}
                </div>
                {targetPlayer && (
                  <div className="text-[11px] font-bold text-emerald-100 truncate max-w-full">
                    {t(lang, 'targetLabel')}: <span className="text-white font-black">{targetPlayer.name}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Hearts + Dark Mode + Log + Settings */}
          <div className="flex items-center gap-1.5 shrink-0">
            {phase === 'playing' && viewer && (
              <div
                className="hidden sm:flex items-center gap-1 bg-black/20 rounded-xl px-2.5 py-1.5"
                title={t(lang, 'guessesLeft')}
              >
                {[0, 1].map((idx) => (
                  <Heart
                    key={idx}
                    className={`w-4 h-4 ${
                      idx < viewer.guessesLeft
                        ? 'fill-[#FF4D6D] text-white'
                        : 'fill-white/15 text-white/40'
                    }`}
                  />
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                onToggleDarkMode();
              }}
              aria-label={t(lang, 'darkMode')}
              className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 text-[#52657A] dark:text-amber-300 shadow flex items-center justify-center cursor-pointer"
            >
              {settings.darkMode ? (
                <Sun className="w-5 h-5 stroke-[2.5]" />
              ) : (
                <Moon className="w-5 h-5 stroke-[2.5]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                setShowLogModal(true);
              }}
              aria-label={t(lang, 'historyTitle')}
              className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 text-[#52657A] dark:text-slate-200 shadow flex items-center justify-center relative cursor-pointer"
            >
              <History className="w-5 h-5 stroke-[2.5]" />
              {questionLog.length > 0 && (
                <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E57828] text-white text-[10px] font-black flex items-center justify-center tabular-nums">
                  {questionLog.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                onOpenSettings();
              }}
              aria-label={t(lang, 'settingsTitle')}
              className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 text-[#52657A] dark:text-slate-200 shadow flex items-center justify-center cursor-pointer"
            >
              <Settings className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area: Responsive Single Column on Mobile, Balanced 2-Column on Desktop */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-2.5 sm:px-4 py-2.5 sm:py-4 flex flex-col lg:grid lg:grid-cols-12 lg:gap-5 items-stretch">
        {/* LEFT / CENTER: 5x6 Animal Grid Board */}
        <section className="lg:col-span-7 xl:col-span-8 flex flex-col items-center">
          {/* Status / Toast Banner above Grid */}
          {toastMessage && (
            <div className="w-full max-w-[560px] mb-2 rounded-2xl bg-[#FEF3C7] dark:bg-amber-950/90 border-2 border-[#F59E0B] px-3.5 py-2 text-center text-xs sm:text-sm font-black text-[#92400E] dark:text-amber-200 shadow">
              {toastMessage}
            </div>
          )}

          {guessMode && isMyTurn && !pendingQuestion && (
            <div className="w-full max-w-[560px] mb-2 rounded-2xl bg-[#FACC15] border-2 border-[#A16207] px-3.5 py-2 text-center text-xs sm:text-sm font-black text-[#422006] shadow">
              {t(lang, 'guessModeBanner')}
            </div>
          )}

          {/* Board Frame matching screenshot wooden/brownish inner rim */}
          <div
            className={`relative w-full max-w-[560px] rounded-[22px] p-2 sm:p-2.5 shadow-xl transition-all ${
              guessMode
                ? 'bg-[#B45309] ring-4 ring-[#FDE047]'
                : 'bg-[#7A4430]/85 dark:bg-slate-900/90 border-2 border-white/25 dark:border-slate-700'
            }`}
          >
            {/* 5x6 Grid = 30 Animals */}
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {ANIMALS.map((animal) => {
                const isEliminated = phase === 'playing' && eliminatedSet.has(animal.id);
                const isWrongGuess = phase === 'playing' && wrongGuessSet.has(animal.id);
                const isSecretDraft = phase === 'select_secret' && selectedSecretDraft === animal.id;
                const isLockedMine =
                  phase === 'select_secret' && viewer?.secretAnimalId === animal.id;

                return (
                  <button
                    key={animal.id}
                    type="button"
                    onClick={() => handleCardTap(animal.id)}
                    disabled={phase === 'select_secret' && Boolean(viewer?.secretAnimalId)}
                    className={`group relative rounded-xl overflow-hidden bg-white dark:bg-slate-800 border-2 transition-all duration-150 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 ${
                      isSecretDraft || isLockedMine
                        ? 'border-[#FACC15] ring-3 ring-[#FACC15] scale-[1.04] z-10 shadow-lg'
                        : guessMode && !isEliminated && !isWrongGuess
                          ? 'border-[#FDE047] hover:scale-[1.04] shadow-md'
                          : isEliminated
                            ? 'border-[#5C3A2E]/60 dark:border-slate-700 opacity-35 grayscale scale-[0.95]'
                            : 'border-white/95 dark:border-slate-700 hover:scale-[1.03] shadow-sm'
                    }`}
                  >
                    <div className="aspect-[1/0.92] w-full relative">
                      <AnimalArtwork animalId={animal.id} bgTheme={animal.bgTheme} />
                      {isEliminated && (
                        <div className="absolute inset-0 bg-[#3B231A]/45 flex items-center justify-center">
                          <X className="w-7 h-7 text-white/90 stroke-[3.5]" />
                        </div>
                      )}
                      {(isSecretDraft || isLockedMine) && (
                        <div className="absolute top-1 end-1 w-5 h-5 rounded-full bg-[#22C55E] text-white flex items-center justify-center shadow">
                          <Check className="w-3.5 h-3.5 stroke-[3.5]" />
                        </div>
                      )}
                    </div>
                    <div className="bg-[#1F2937] text-white text-[9px] sm:text-[11px] font-extrabold text-center py-0.5 px-0.5 leading-tight truncate">
                      {animal.name[lang]}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Translucent Trait Picker Overlay (directly over the board, matching Screenshot 4!) */}
            {openCategory && isMyTurn && !pendingQuestion && (
              <div className="absolute inset-0 z-30 rounded-[20px] bg-[#6E3B28]/90 dark:bg-slate-950/92 backdrop-blur-[3px] p-3 sm:p-4 flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow">
                      <CategoryIcon category={openCategory} className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg sm:text-xl font-black text-white tracking-wide drop-shadow">
                      {TRAIT_CATEGORIES.find((c) => c.id === openCategory)?.title[lang]}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      setOpenCategory(null);
                    }}
                    aria-label={t(lang, 'close')}
                    className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-5 h-5 stroke-[3]" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto grid grid-cols-2 gap-2.5 content-center">
                  {getOptionsByCategory(openCategory).map((opt) => {
                    const alreadyAsked = askedByMeKeys.has(`${opt.category}:${opt.value}`);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handleSelectTrait({ category: opt.category, value: opt.value })}
                        className={`rounded-2xl p-3 flex flex-col items-center justify-center gap-1.5 border-2 transition-transform active:scale-95 cursor-pointer ${
                          alreadyAsked
                            ? 'bg-white/55 dark:bg-slate-800/70 border-white/40 dark:border-slate-700 text-[#475569] dark:text-slate-400'
                            : 'bg-white/95 dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700 border-white dark:border-slate-600 text-[#1F2937] dark:text-slate-100 shadow-md'
                        }`}
                      >
                        <TraitValueBadgeIcon
                          category={opt.category}
                          value={opt.value}
                          className="w-11 h-9"
                        />
                        <span className="text-xs sm:text-sm font-black text-center leading-tight">
                          {opt.label[lang]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Compact Board Footer Strip (Remaining counter + Opponent Board Quick Button + Restore button) */}
          {phase === 'playing' && (
            <div className="w-full max-w-[560px] mt-2 px-1 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-white">
              <div className="flex items-center gap-2">
                <span className="tabular-nums">
                  {t(lang, 'remaining')}: {remainingSuspectsCount} / 30
                </span>
                <span className="sm:hidden inline-flex items-center gap-0.5">
                  ·{' '}
                  {[0, 1].map((idx) => (
                    <Heart
                      key={idx}
                      className={`w-3.5 h-3.5 ${
                        viewer && idx < viewer.guessesLeft
                          ? 'fill-[#FF4D6D] text-white'
                          : 'fill-white/20 text-white/40'
                      }`}
                    />
                  ))}
                </span>
              </div>

              <div className="flex items-center gap-3">
                {inspectedOpponent && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      setShowOpponentBoardModal(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/25 hover:bg-black/35 text-white font-black transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>
                      {t(lang, 'viewOpponentBoard')} ({inspectedOpponent.eliminatedAnimalIds.length}/30)
                    </span>
                  </button>
                )}

                {eliminatedSet.size > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      onResetEliminations();
                    }}
                    className="inline-flex items-center gap-1 text-white/90 hover:text-white underline cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t(lang, 'resetBoard')}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {/* RIGHT (Desktop) / BOTTOM (Mobile): Command, Trait Controls & Opponent Board Tracker */}
        <section className="lg:col-span-5 xl:col-span-4 mt-2.5 lg:mt-0 flex flex-col gap-3 pb-safe">
          {/* PHASE 1: Secret Selection Panel */}
          {phase === 'select_secret' && (
            <div className="bg-white dark:bg-slate-900 rounded-[24px] p-4 sm:p-5 shadow-lg border-2 border-white dark:border-slate-700">
              {viewer?.secretAnimalId ? (
                <div className="text-center py-4">
                  <div className="text-base font-black text-[#16A34A] dark:text-emerald-400 mb-1">
                    {mySecretAnimal?.name[lang]}
                  </div>
                  <p className="text-sm font-bold text-[#64748B] dark:text-slate-400">
                    {t(lang, 'waitingOthersSecret')}
                  </p>
                </div>
              ) : (
                <>
                  <h2 className="text-lg font-black text-[#1F2937] dark:text-slate-100">
                    {t(lang, 'selectSecretTitle')}
                  </h2>
                  <p className="text-xs sm:text-sm font-bold text-[#64748B] dark:text-slate-400 mt-0.5 mb-3">
                    {t(lang, 'selectSecretSub')}
                  </p>

                  {selectedSecretDraft && ANIMAL_BY_ID[selectedSecretDraft] && (
                    <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#F4F8FC] dark:bg-slate-800 border border-[#D7E6F5] dark:border-slate-700 mb-3">
                      <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 border-white dark:border-slate-700 shadow-sm">
                        <AnimalArtwork
                          animalId={selectedSecretDraft}
                          bgTheme={ANIMAL_BY_ID[selectedSecretDraft].bgTheme}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-[#64748B] dark:text-slate-400">
                          {t(lang, 'yourSecret')}
                        </div>
                        <div className="text-lg font-black text-[#1F2937] dark:text-slate-100 truncate">
                          {ANIMAL_BY_ID[selectedSecretDraft].name[lang]}
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={!selectedSecretDraft}
                    onClick={() => {
                      if (!selectedSecretDraft) return;
                      soundEngine.playPop();
                      onConfirmSecret(selectedSecretDraft);
                      setSelectedSecretDraft(null);
                    }}
                    className="btn-3d btn-3d-green w-full py-3.5 rounded-2xl text-white font-black text-base sm:text-lg disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {t(lang, 'confirmSecret')}
                  </button>
                </>
              )}
            </div>
          )}

          {/* PHASE 2 & 3: Active Turn & Q&A Speech Panels */}
          {phase === 'playing' && (
            <>
              {/* CASE A: Opponent / Bot is asking YOU a question -> MANDATORY Truthful Answer Only */}
              {isWaitingForMyAnswer && pendingQuestion && pendingOption && (
                <div className="bg-white dark:bg-slate-900 rounded-[24px] p-4 shadow-xl border-3 border-[#FACC15]">
                  <div className="text-xs font-extrabold text-[#D97706] dark:text-amber-400 mb-1">
                    {pendingQuestion.askerName} {t(lang, 'answerPlayerPrompt')}{' '}
                    <span className="text-[#1F2937] dark:text-white">{mySecretAnimal?.name[lang]}</span>:
                  </div>

                  <div className="flex items-center gap-3 my-2.5 bg-[#FFFBEB] dark:bg-slate-800 rounded-2xl p-3 border border-amber-200 dark:border-amber-700/60">
                    <TraitValueBadgeIcon
                      category={pendingQuestion.question.category}
                      value={pendingQuestion.question.value}
                      className="w-10 h-10 shrink-0"
                    />
                    <div className="text-base sm:text-lg font-black text-[#1F2937] dark:text-slate-100 leading-snug">
                      {pendingOption.question[lang]}
                    </div>
                  </div>

                  <p className="text-[11px] font-bold text-[#64748B] dark:text-slate-400 mb-3">
                    {t(lang, 'truthReminder')}
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={yesButtonDisabled}
                      onClick={() => {
                        if (yesButtonDisabled) return;
                        soundEngine.playAnswer(true);
                        onAnswerQuestion(true);
                      }}
                      className={`py-3.5 rounded-2xl font-black text-lg flex items-center justify-center gap-2 transition-all ${
                        yesButtonDisabled
                          ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-2 border-slate-300 dark:border-slate-700 cursor-not-allowed opacity-60'
                          : 'btn-3d btn-3d-green text-white ring-3 ring-[#FACC15] cursor-pointer'
                      }`}
                    >
                      {yesButtonDisabled ? (
                        <Lock className="w-4 h-4 shrink-0" />
                      ) : (
                        <Check className="w-5 h-5 stroke-[3] shrink-0" />
                      )}
                      <span>{t(lang, 'yes')}</span>
                    </button>

                    <button
                      type="button"
                      disabled={noButtonDisabled}
                      onClick={() => {
                        if (noButtonDisabled) return;
                        soundEngine.playAnswer(false);
                        onAnswerQuestion(false);
                      }}
                      className={`py-3.5 rounded-2xl font-black text-lg flex items-center justify-center gap-2 transition-all ${
                        noButtonDisabled
                          ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-2 border-slate-300 dark:border-slate-700 cursor-not-allowed opacity-60'
                          : 'btn-3d btn-3d-coral text-white ring-3 ring-[#FACC15] cursor-pointer'
                      }`}
                    >
                      {noButtonDisabled ? (
                        <Lock className="w-4 h-4 shrink-0" />
                      ) : (
                        <Check className="w-5 h-5 stroke-[3] shrink-0" />
                      )}
                      <span>{t(lang, 'no')}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* CASE B: You received an Answer -> Flip cards + Optional Helper + End Turn */}
              {isSeeingMyAnswer && pendingQuestion && pendingOption && (
                <div className="bg-white dark:bg-slate-900 rounded-[24px] p-4 shadow-xl border-2 border-white dark:border-slate-700">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <TraitValueBadgeIcon
                        category={pendingQuestion.question.category}
                        value={pendingQuestion.question.value}
                        className="w-10 h-8 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-sm sm:text-base font-black text-[#1F2937] dark:text-slate-100 leading-snug">
                          {pendingOption.question[lang]}
                        </div>
                        <div className="text-xs font-bold text-[#64748B] dark:text-slate-400">
                          {pendingQuestion.targetName}:
                        </div>
                      </div>
                    </div>

                    <div
                      className={`px-3.5 py-1.5 rounded-xl font-black text-lg shrink-0 ${
                        pendingQuestion.answer
                          ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                          : 'bg-red-100 dark:bg-red-950/70 text-red-600 dark:text-red-300'
                      }`}
                    >
                      {pendingQuestion.answer ? t(lang, 'yes') : t(lang, 'no')}
                    </div>
                  </div>

                  <p className="text-xs font-bold text-[#64748B] dark:text-slate-400 mb-3">
                    {t(lang, 'tapCardsHint')}
                  </p>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    {settings.autoHighlightHelper && nonMatchingForPendingAnswer.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playCardFlip(true);
                          onBulkEliminate(nonMatchingForPendingAnswer);
                        }}
                        className="btn-3d btn-3d-orange flex-1 py-3 px-3 rounded-2xl text-white font-black text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 shrink-0" />
                        <span>
                          {t(lang, 'filterHelperBtn')} ({nonMatchingForPendingAnswer.length})
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playPop();
                        onEndTurn();
                      }}
                      className="btn-3d btn-3d-blue flex-1 py-3 px-4 rounded-2xl text-white font-black text-base cursor-pointer"
                    >
                      {t(lang, 'endTurnBtn')}
                    </button>
                  </div>
                </div>
              )}

              {/* CASE C: Waiting for opponent's answer or Bot thinking */}
              {(isWaitingOpponentAnswer || botThinking || (!isMyTurn && !isWaitingForMyAnswer)) && (
                <div className="bg-white/95 dark:bg-slate-900 rounded-[22px] p-4 shadow-md border border-transparent dark:border-slate-700 text-center">
                  <div className="text-sm sm:text-base font-black text-[#374151] dark:text-slate-100">
                    {botThinking
                      ? t(lang, 'botThinking')
                      : isWaitingOpponentAnswer && pendingOption
                        ? `${pendingOption.question[lang]} — ${pendingQuestion?.targetName}...`
                        : `${currentTurnPlayer?.name ?? ''} ${t(lang, 'playerTurnSuffix')}`}
                  </div>
                  {mode === 'ai' && typeof botCandidatesCount === 'number' && (
                    <div className="text-xs font-bold text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
                      {t(lang, 'botRemainingHint')} {botCandidatesCount} {t(lang, 'animalsWord')}
                    </div>
                  )}
                </div>
              )}

              {/* CASE D: Your Turn to Pick a Trait Category or Make Final Guess */}
              {isMyTurn && !pendingQuestion && (
                <div className="bg-white/95 dark:bg-slate-900 rounded-[24px] p-3 sm:p-4 shadow-lg border-2 border-white dark:border-slate-700">
                  {/* 6 Screenshot Trait Category Buttons */}
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    {TRAIT_CATEGORIES.map((cat) => {
                      const isActive = openCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playPop();
                            setGuessMode(false);
                            setOpenCategory(isActive ? null : cat.id);
                          }}
                          className={`rounded-2xl py-2.5 px-1.5 flex flex-col items-center justify-center gap-1 border-2 transition-all active:scale-95 cursor-pointer min-h-[68px] ${
                            isActive
                              ? 'bg-[#EEF6FD] dark:bg-sky-950/60 border-[#1D84D4] dark:border-sky-400 shadow-inner'
                              : 'bg-[#F8FAFC] dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 shadow-sm'
                          }`}
                        >
                          <CategoryIcon category={cat.id} className="w-7 h-7" />
                          <span className="text-[10px] sm:text-xs font-black text-[#1F2937] dark:text-slate-100 text-center leading-tight">
                            {cat.label[lang]}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Final Guess Toggle CTA */}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      setOpenCategory(null);
                      setGuessMode((g) => !g);
                    }}
                    className={`btn-3d w-full py-3.5 rounded-2xl text-white font-black text-base sm:text-lg flex items-center justify-center gap-2 cursor-pointer ${
                      guessMode ? 'btn-3d-coral' : 'btn-3d-purple'
                    }`}
                  >
                    <Target className="w-5 h-5" />
                    <span>{guessMode ? t(lang, 'cancelGuess') : t(lang, 'finalGuess')}</span>
                  </button>
                </div>
              )}

              {/* LIVE OPPONENT ELIMINATED BOARD TRACKER (Shows exact animal pictures opponent deleted!) */}
              {inspectedOpponent && (
                <div className="bg-white/95 dark:bg-slate-900 rounded-[24px] p-3.5 shadow-md border border-white/80 dark:border-slate-700">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <h3 className="text-xs sm:text-sm font-black text-[#1F2937] dark:text-slate-100 truncate">
                        {t(lang, 'opponentBoardTitle')} — {inspectedOpponent.name}
                      </h3>
                      <div className="text-[11px] font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
                        {t(lang, 'opponentEliminatedLabel')}:{' '}
                        <span className="text-red-600 dark:text-red-400 font-black">
                          {inspectedOpponent.eliminatedAnimalIds.length}
                        </span>{' '}
                        / 30 · {t(lang, 'opponentRemaining')}:{' '}
                        <span className="text-emerald-600 dark:text-emerald-400 font-black">
                          {ANIMALS.length - inspectedOpponent.eliminatedAnimalIds.length}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playPop();
                        setShowOpponentBoardModal(true);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#EEF6FD] dark:bg-slate-800 hover:bg-[#DFEEFB] dark:hover:bg-slate-700 text-[#146BB0] dark:text-sky-300 text-xs font-black flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'تكبير' : 'Expand'}</span>
                    </button>
                  </div>

                  {/* Opponent switcher tabs when 3 players are in the match */}
                  {opponents.length > 1 && (
                    <div className="grid grid-cols-2 gap-1.5 mb-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                      {opponents.map((opp) => (
                        <button
                          key={opp.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playPop();
                            setSelectedOpponentId(opp.id);
                          }}
                          className={`py-1 px-2 rounded-lg text-xs font-extrabold truncate cursor-pointer ${
                            inspectedOpponent.id === opp.id
                              ? 'bg-[#1D84D4] text-white shadow-sm'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {opp.name} ({opp.eliminatedAnimalIds.length}/30)
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Compact Live 10x3 Visual Thumbnail Grid showing exact deleted pictures */}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      setShowOpponentBoardModal(true);
                    }}
                    className="w-full grid grid-cols-10 gap-1 p-1.5 rounded-xl bg-[#7A4430]/20 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 cursor-pointer hover:ring-2 hover:ring-[#1D84D4] transition-all"
                    aria-label={t(lang, 'viewOpponentBoard')}
                  >
                    {ANIMALS.map((animal) => {
                      const oppDeleted = inspectedOpponentEliminatedSet.has(animal.id);
                      return (
                        <div
                          key={animal.id}
                          title={`${animal.name[lang]}${oppDeleted ? ' ✕' : ''}`}
                          className={`relative rounded-[4px] overflow-hidden aspect-square ${
                            oppDeleted ? 'opacity-30 grayscale' : 'opacity-100 ring-1 ring-white/80'
                          }`}
                        >
                          <AnimalArtwork animalId={animal.id} bgTheme={animal.bgTheme} />
                          {oppDeleted && (
                            <div className="absolute inset-0 bg-red-900/50 flex items-center justify-center">
                              <X className="w-3 h-3 text-white stroke-[3.5]" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </button>
                </div>
              )}

              {/* Desktop Inline Question Log Preview */}
              <div className="hidden lg:flex flex-col bg-white/95 dark:bg-slate-900 rounded-[24px] p-4 shadow-md border border-transparent dark:border-slate-700 flex-1 min-h-[140px] max-h-[240px]">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-black text-[#374151] dark:text-slate-100">
                    {t(lang, 'historyTitle')}
                  </h3>
                  <span className="text-xs font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
                    {t(lang, 'turnsTaken')}: {turnCount}
                  </span>
                </div>
                <div className="flex-1 overflow-y-auto space-y-2 pe-1">
                  {questionLog.length === 0 ? (
                    <p className="text-xs font-bold text-slate-400 dark:text-slate-500 text-center py-6">
                      {t(lang, 'historyEmpty')}
                    </p>
                  ) : (
                    questionLog.map((entry) => {
                      const opt = getTraitOption(entry.question.category, entry.question.value);
                      return (
                        <div
                          key={entry.id}
                          className="rounded-xl bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="font-black text-[#146BB0] dark:text-sky-400">
                              {entry.askerName}:{' '}
                            </span>
                            <span className="font-bold text-[#374151] dark:text-slate-200">
                              {opt?.question[lang]}
                            </span>
                          </div>
                          <span
                            className={`font-black shrink-0 ${
                              entry.answer
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-red-600 dark:text-red-400'
                            }`}
                          >
                            {entry.answer ? t(lang, 'yes') : t(lang, 'no')}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </>
          )}
        </section>
      </main>

      {/* Full Opponent Eliminated Board Modal (5x6 with animal pictures & names) */}
      {showOpponentBoardModal && inspectedOpponent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={t(lang, 'opponentBoardTitle')}
        >
          <div className="w-full max-w-[520px] rounded-[28px] bg-[#EEF1F6] dark:bg-slate-900 p-4 sm:p-5 shadow-2xl border-4 border-white/80 dark:border-slate-700 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-lg sm:text-xl font-black text-[#1F2937] dark:text-slate-100">
                  {t(lang, 'opponentBoardTitle')}
                </h3>
                <div className="text-xs font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
                  {inspectedOpponent.name} · {t(lang, 'opponentEliminatedLabel')}{' '}
                  <span className="text-red-600 dark:text-red-400 font-black">
                    {inspectedOpponent.eliminatedAnimalIds.length}
                  </span>{' '}
                  / 30
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  setShowOpponentBoardModal(false);
                }}
                aria-label={t(lang, 'close')}
                className="w-9 h-9 rounded-full bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-300 shadow flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {opponents.length > 1 && (
              <div className="grid grid-cols-2 gap-1.5 mb-3 p-1 bg-white dark:bg-slate-800 rounded-xl">
                {opponents.map((opp) => (
                  <button
                    key={opp.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      setSelectedOpponentId(opp.id);
                    }}
                    className={`py-1.5 px-2 rounded-lg text-xs font-black truncate cursor-pointer ${
                      inspectedOpponent.id === opp.id
                        ? 'bg-[#1D84D4] text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {opp.name} ({opp.eliminatedAnimalIds.length}/30)
                  </button>
                ))}
              </div>
            )}

            <div className="flex-1 overflow-y-auto rounded-[20px] board-terracotta p-2">
              <div className="grid grid-cols-5 gap-1.5 bg-[#7A4430]/70 dark:bg-slate-950/75 p-2 rounded-2xl">
                {ANIMALS.map((animal) => {
                  const oppDeleted = inspectedOpponentEliminatedSet.has(animal.id);
                  return (
                    <div
                      key={animal.id}
                      className={`relative rounded-xl overflow-hidden bg-white dark:bg-slate-800 border-2 ${
                        oppDeleted
                          ? 'border-red-400/60 opacity-40 grayscale scale-[0.95]'
                          : 'border-white dark:border-slate-700'
                      }`}
                    >
                      <div className="aspect-[1/0.9] relative">
                        <AnimalArtwork animalId={animal.id} bgTheme={animal.bgTheme} />
                        {oppDeleted && (
                          <div className="absolute inset-0 bg-red-950/55 flex items-center justify-center">
                            <X className="w-7 h-7 text-red-200 stroke-[3.5]" />
                          </div>
                        )}
                      </div>
                      <div className="bg-[#1F2937] text-white text-[9px] sm:text-[10px] font-extrabold text-center py-0.5 px-0.5 truncate">
                        {animal.name[lang]}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                setShowOpponentBoardModal(false);
              }}
              className="mt-3 btn-3d btn-3d-purple w-full py-3 rounded-xl text-white font-black text-base cursor-pointer"
            >
              {t(lang, 'ok')}
            </button>
          </div>
        </div>
      )}

      {/* Question History Modal */}
      {showLogModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-[28px] bg-[#EEF1F6] dark:bg-slate-900 p-4 sm:p-5 shadow-2xl border-4 border-white/80 dark:border-slate-700 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xl font-black text-[#424B57] dark:text-slate-100">
                {t(lang, 'historyTitle')}
              </h3>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  setShowLogModal(false);
                }}
                className="w-9 h-9 rounded-full bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-300 shadow flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto bg-white dark:bg-slate-800 rounded-[20px] p-3 space-y-2">
              {questionLog.length === 0 ? (
                <p className="text-sm font-bold text-slate-400 dark:text-slate-500 text-center py-8">
                  {t(lang, 'historyEmpty')}
                </p>
              ) : (
                questionLog.map((entry) => {
                  const opt = getTraitOption(entry.question.category, entry.question.value);
                  return (
                    <div
                      key={entry.id}
                      className="rounded-xl bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-extrabold text-[#64748B] dark:text-slate-400">
                          {entry.askerName} → {entry.targetName}
                        </div>
                        <div className="font-bold text-[#1F2937] dark:text-slate-100">
                          {opt?.question[lang]}
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-lg font-black text-xs shrink-0 ${
                          entry.answer
                            ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                            : 'bg-red-100 dark:bg-red-950/70 text-red-600 dark:text-red-300'
                        }`}
                      >
                        {entry.answer ? t(lang, 'yes') : t(lang, 'no')}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Exit Confirmation Modal */}
      {showExitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xs rounded-[28px] bg-[#EEF1F6] dark:bg-slate-900 p-5 shadow-2xl border-4 border-white/80 dark:border-slate-700 text-center">
            <h3 className="text-2xl font-black text-[#424B57] dark:text-slate-100">
              {t(lang, 'exitConfirm')}
            </h3>
            <p className="text-sm font-bold text-[#64748B] dark:text-slate-400 mt-1 mb-5">
              {t(lang, 'exitMatchSub')}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  setShowExitModal(false);
                }}
                className="btn-3d btn-3d-blue py-3 rounded-xl text-white font-black cursor-pointer"
              >
                {t(lang, 'stay')}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  setShowExitModal(false);
                  onExitToMenu();
                }}
                className="btn-3d btn-3d-coral py-3 rounded-xl text-white font-black cursor-pointer"
              >
                {t(lang, 'leave')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PHASE 4: Celebratory Victory / Round Over Overlay */}
      {phase === 'round_over' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-[3px] overflow-hidden"
          role="dialog"
          aria-modal="true"
        >
          {didViewerWin && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              {Array.from({ length: 18 }).map((_, idx) => (
                <span
                  key={idx}
                  className="animate-confetti absolute top-0 w-3 h-5 rounded-sm"
                  style={{
                    left: `${(idx * 5.7) % 100}%`,
                    backgroundColor: ['#FACC15', '#34D399', '#38BDF8', '#FB7185', '#A78BFA'][idx % 5],
                    animationDelay: `${(idx * 0.19) % 2.4}s`,
                  }}
                />
              ))}
            </div>
          )}

          <div className="relative w-full max-w-md rounded-[32px] bg-[#EEF1F6] dark:bg-slate-900 p-5 shadow-2xl border-4 border-white dark:border-slate-700 text-center">
            <div
              className={`w-18 h-18 rounded-3xl mx-auto flex items-center justify-center mb-3 shadow-md ${
                didViewerWin
                  ? 'bg-[#FACC15] text-[#78350F]'
                  : 'bg-[#CBD5E1] dark:bg-slate-800 text-[#475569] dark:text-slate-300'
              }`}
            >
              <Trophy className="w-10 h-10" />
            </div>

            <h2 className="text-3xl font-black text-[#1F2937] dark:text-slate-100">
              {didViewerWin ? t(lang, 'youWonTitle') : t(lang, 'youLostTitle')}
            </h2>

            {winnerPlayer && (
              <p className="text-base font-extrabold text-[#16A34A] dark:text-emerald-400 mt-1">
                {winnerPlayer.name} {t(lang, 'winnerBanner')}
              </p>
            )}

            <div className="text-xs font-bold text-[#64748B] dark:text-slate-400 mt-1 mb-4 tabular-nums">
              {t(lang, 'turnsTaken')}: {turnCount}
            </div>

            {/* Revealed Secret Animals */}
            <div className="bg-white dark:bg-slate-800 rounded-[22px] p-3.5 shadow-sm mb-4">
              <div className="text-xs font-extrabold text-[#64748B] dark:text-slate-400 mb-2.5">
                {t(lang, 'secretRevealTitle')}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {players.map((p) => {
                  const animal =
                    p.secretAnimalId && p.secretAnimalId !== 'LOCKED'
                      ? ANIMAL_BY_ID[p.secretAnimalId]
                      : null;
                  return (
                    <div
                      key={p.id}
                      className={`rounded-2xl p-2 border-2 flex items-center gap-2 text-start ${
                        p.id === winnerId
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400'
                          : 'bg-[#F8FAFC] dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
                        {animal && <AnimalArtwork animalId={animal.id} bgTheme={animal.bgTheme} />}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-black text-[#1F2937] dark:text-slate-100 truncate">
                          {p.name}
                        </div>
                        <div className="text-xs font-extrabold text-[#146BB0] dark:text-sky-400 truncate">
                          {animal?.name[lang] ?? '?'}
                        </div>
                        <div className="text-[11px] font-bold text-[#64748B] dark:text-slate-400 tabular-nums">
                          {t(lang, 'statsWins')}: {p.score}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {canPlayAgain && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    onPlayAgain();
                  }}
                  className="btn-3d btn-3d-green flex-1 py-3.5 rounded-2xl text-white font-black text-lg cursor-pointer"
                >
                  {t(lang, 'playAgain')}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  onExitToMenu();
                }}
                className="btn-3d btn-3d-purple flex-1 py-3.5 rounded-2xl text-white font-black text-lg cursor-pointer"
              >
                {t(lang, 'mainMenu')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
