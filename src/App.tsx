import { useCallback, useEffect, useRef, useState } from 'react';
import { GameBoard } from './components/GameBoard';
import { HowToPlayModal } from './components/HowToPlayModal';
import { LocalLobby } from './components/LocalLobby';
import { MainMenu } from './components/MainMenu';
import { SettingsModal } from './components/SettingsModal';
import { ANIMALS, ANIMAL_BY_ID, animalMatchesTrait } from './data/animals';
import { t } from './data/i18n';
import {
  AppScreen,
  GameMode,
  GamePhase,
  GameSettings,
  Language,
  PendingQuestion,
  PlayerProfile,
  PlayerStats,
  QuestionLogEntry,
  RoomSummary,
  TraitQuestion,
} from './types/game';
import {
  computeAiTurnDecision,
  filterCandidatesByAnswer,
  pickRandomAnimalId,
} from './utils/aiBot';
import { LocalWsClient, OfflineP2PPeer, SyncedRoomState } from './utils/localMultiplayer';
import { soundEngine } from './utils/sound';

const STORAGE_KEYS = {
  NAME: 'gta_player_name_v1',
  LANG: 'gta_lang_v1',
  SETTINGS: 'gta_settings_v1',
  STATS: 'gta_stats_v1',
  PID: 'gta_player_id_v1',
};

function getOrCreatePlayerId(): string {
  const existing = localStorage.getItem(STORAGE_KEYS.PID);
  if (existing) return existing;
  const fresh = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  localStorage.setItem(STORAGE_KEYS.PID, fresh);
  return fresh;
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LANG);
    return saved === 'ar' ? 'ar' : 'en';
  });

  const [playerName, setPlayerName] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.NAME) ?? '';
  });

  const [settings, setSettings] = useState<GameSettings>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          soundEnabled: parsed.soundEnabled ?? true,
          autoHighlightHelper: parsed.autoHighlightHelper ?? true,
          aiDifficulty: parsed.aiDifficulty === 'casual' ? 'casual' : 'smart',
          darkMode: Boolean(parsed.darkMode),
        };
      }
    } catch {
      // fallback
    }
    return { soundEnabled: true, autoHighlightHelper: true, aiDifficulty: 'smart', darkMode: false };
  });

  const [stats, setStats] = useState<PlayerStats>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.STATS);
      if (raw) return JSON.parse(raw);
    } catch {
      // fallback
    }
    return { wins: 0, losses: 0, streak: 0, bestStreak: 0 };
  });

  const [myPlayerId] = useState<string>(() => getOrCreatePlayerId());
  const [screen, setScreen] = useState<AppScreen>('menu');
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Active Match State (for AI, Pass & Play, and Offline P2P)
  const [mode, setMode] = useState<GameMode>('ai');
  const [phase, setPhase] = useState<GamePhase>('select_secret');
  const [players, setPlayers] = useState<PlayerProfile[]>([]);
  const [viewerPlayerId, setViewerPlayerId] = useState<string>(myPlayerId);
  const [currentTurnPlayerId, setCurrentTurnPlayerId] = useState<string | null>(null);
  const [pendingQuestion, setPendingQuestion] = useState<PendingQuestion | null>(null);
  const [questionLog, setQuestionLog] = useState<QuestionLogEntry[]>([]);
  const [winnerId, setWinnerId] = useState<string | null>(null);
  const [turnCount, setTurnCount] = useState(1);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // AI Bot internal deduction state
  const [aiCandidates, setAiCandidates] = useState<string[]>(() => ANIMALS.map((a) => a.id));
  const [aiAskedKeys, setAiAskedKeys] = useState<Set<string>>(() => new Set());
  const [botThinking, setBotThinking] = useState(false);
  const botTimerRef = useRef<number | null>(null);

  // Pass & Play privacy shield state
  const [passTargetId, setPassTargetId] = useState<string | null>(null);
  const [passPurpose, setPassPurpose] = useState<'select_secret' | 'take_turn' | 'answer_question'>('select_secret');

  // Local Wi-Fi / Hotspot WebSocket State
  const wsRef = useRef<LocalWsClient | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [wsError, setWsError] = useState<string | null>(null);
  const [customHost, setCustomHost] = useState('');
  const [openRooms, setOpenRooms] = useState<RoomSummary[]>([]);
  const [syncedRoom, setSyncedRoom] = useState<SyncedRoomState | null>(null);
  // Local-only board eliminations when playing WS/P2P multiplayer
  const [localEliminatedIds, setLocalEliminatedIds] = useState<string[]>([]);

  // Offline WebRTC P2P State
  const p2pRef = useRef<OfflineP2PPeer | null>(null);
  const [p2pStatus, setP2pStatus] = useState<'idle' | 'hosting' | 'joining' | 'connected'>('idle');
  const [p2pInviteCode, setP2pInviteCode] = useState('');
  const [p2pReplyCode, setP2pReplyCode] = useState('');
  const [p2pError, setP2pError] = useState<string | null>(null);
  const p2pRoleRef = useRef<'host' | 'guest'>('host');
  const p2pRemoteNameRef = useRef<string>('Friend');

  // Sync RTL/LTR & lang attribute on <html>
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem(STORAGE_KEYS.LANG, lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NAME, playerName);
  }, [playerName]);

  useEffect(() => {
    soundEngine.setEnabled(settings.soundEnabled);
    document.documentElement.classList.toggle('dark', Boolean(settings.darkMode));
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
  }, [stats]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3600);
  }, []);

  const recordOutcome = useCallback((didWin: boolean) => {
    if (didWin) {
      soundEngine.playWin();
      setStats((prev) => {
        const nextStreak = prev.streak + 1;
        return {
          wins: prev.wins + 1,
          losses: prev.losses,
          streak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
        };
      });
    } else {
      soundEngine.playLose();
      setStats((prev) => ({
        ...prev,
        losses: prev.losses + 1,
        streak: 0,
      }));
    }
  }, []);

  // Cleanup timers & sockets on unmount
  useEffect(() => {
    return () => {
      if (botTimerRef.current) clearTimeout(botTimerRef.current);
      wsRef.current?.disconnect();
      p2pRef.current?.close();
    };
  }, []);

  // Connect / reconnect to Local WebSocket Server when entering Lobby
  const connectLocalWs = useCallback(
    (hostOverride?: string) => {
      setWsError(null);
      if (!wsRef.current) {
        wsRef.current = new LocalWsClient();
      }
      wsRef.current.connect(hostOverride ?? customHost, {
        onOpen: () => {
          setWsConnected(true);
          setWsError(null);
        },
        onClose: () => {
          setWsConnected(false);
        },
        onError: (code, msg) => {
          setWsError(code || msg);
        },
        onRoomList: (rooms) => {
          setOpenRooms(rooms);
        },
        onJoined: () => {
          setWsError(null);
        },
        onRoomState: (room) => {
          setSyncedRoom((prev) => {
            // Reset local board flips on a new round
            if (prev?.phase !== 'select_secret' && room.phase === 'select_secret') {
              setLocalEliminatedIds([]);
            }
            // Play win/lose sound once on round_over transition
            if (prev?.phase !== 'round_over' && room.phase === 'round_over' && room.winnerId) {
              if (room.winnerId === myPlayerId) {
                soundEngine.playWin();
              } else {
                soundEngine.playLose();
              }
            }
            return room;
          });
          if (room.phase !== 'lobby') {
            setMode('local_ws');
            setScreen('game');
          }
        },
      });
    },
    [customHost, myPlayerId],
  );

  // ---------------- AI MODE ----------------
  const startAiMatch = useCallback(
    (preserveScores?: PlayerProfile[]) => {
      if (botTimerRef.current) clearTimeout(botTimerRef.current);
      const displayName = playerName.trim() || (lang === 'ar' ? 'اللاعب' : 'Player 1');
      const humanScore = preserveScores?.find((p) => p.id === myPlayerId)?.score ?? 0;
      const botScore = preserveScores?.find((p) => p.isBot)?.score ?? 0;

      const botId = 'ai_bot';
      const initialPlayers: PlayerProfile[] = [
        {
          id: myPlayerId,
          name: displayName,
          secretAnimalId: null,
          targetPlayerId: botId,
          eliminatedAnimalIds: [],
          wrongGuessIds: [],
          guessesLeft: 2,
          isKnockedOut: false,
          score: humanScore,
        },
        {
          id: botId,
          name: t(lang, 'botName'),
          isBot: true,
          secretAnimalId: pickRandomAnimalId(),
          targetPlayerId: myPlayerId,
          eliminatedAnimalIds: [],
          wrongGuessIds: [],
          guessesLeft: 2,
          isKnockedOut: false,
          score: botScore,
        },
      ];

      setMode('ai');
      setPlayers(initialPlayers);
      setViewerPlayerId(myPlayerId);
      setCurrentTurnPlayerId(myPlayerId);
      setPendingQuestion(null);
      setQuestionLog([]);
      setWinnerId(null);
      setTurnCount(1);
      setAiCandidates(ANIMALS.map((a) => a.id));
      setAiAskedKeys(new Set());
      setBotThinking(false);
      setToastMessage(null);
      setPhase('select_secret');
      setScreen('game');
    },
    [lang, myPlayerId, playerName],
  );

  // AI Bot Turn Execution Effect
  useEffect(() => {
    if (
      screen !== 'game' ||
      mode !== 'ai' ||
      phase !== 'playing' ||
      currentTurnPlayerId !== 'ai_bot' ||
      pendingQuestion !== null ||
      winnerId !== null
    ) {
      return;
    }

    setBotThinking(true);
    botTimerRef.current = window.setTimeout(() => {
      setBotThinking(false);
      const human = players.find((p) => p.id === myPlayerId);
      const bot = players.find((p) => p.isBot);
      if (!human || !bot) return;

      const decision = computeAiTurnDecision(aiCandidates, aiAskedKeys, settings.aiDifficulty);

      if (decision.type === 'guess' && decision.guessAnimalId) {
        if (decision.guessAnimalId === human.secretAnimalId) {
          // Bot wins!
          setPlayers((prev) =>
            prev.map((p) => (p.id === bot.id ? { ...p, score: p.score + 1 } : p)),
          );
          setWinnerId(bot.id);
          setPhase('round_over');
          showToast(t(lang, 'aiGuessedCorrect'));
          recordOutcome(false);
        } else {
          // Bot guessed wrong!
          soundEngine.playWrongGuess();
          const nextCandidates = aiCandidates.filter((id) => id !== decision.guessAnimalId);
          setAiCandidates(nextCandidates);

          const remainingGuesses = Math.max(0, bot.guessesLeft - 1);
          if (remainingGuesses <= 0) {
            // Bot knocked out -> Human wins!
            setPlayers((prev) =>
              prev.map((p) =>
                p.id === human.id
                  ? { ...p, score: p.score + 1 }
                  : p.id === bot.id
                    ? { ...p, guessesLeft: 0, isKnockedOut: true }
                    : p,
              ),
            );
            setWinnerId(human.id);
            setPhase('round_over');
            recordOutcome(true);
          } else {
            setPlayers((prev) =>
              prev.map((p) =>
                p.id === bot.id
                  ? {
                      ...p,
                      guessesLeft: remainingGuesses,
                      wrongGuessIds: [...p.wrongGuessIds, decision.guessAnimalId!],
                    }
                  : p,
              ),
            );
            showToast(t(lang, 'botWrongGuess'));
            setTurnCount((c) => c + 1);
            setCurrentTurnPlayerId(myPlayerId);
          }
        }
      } else if (decision.question) {
        soundEngine.playQuestion();
        const key = `${decision.question.category}:${decision.question.value}`;
        setAiAskedKeys((prev) => new Set(prev).add(key));
        setPendingQuestion({
          id: `q_${Date.now()}`,
          askerId: bot.id,
          askerName: bot.name,
          targetId: human.id,
          targetName: human.name,
          question: decision.question,
        });
      }
    }, 900);

    return () => {
      if (botTimerRef.current) clearTimeout(botTimerRef.current);
    };
  }, [
    aiAskedKeys,
    aiCandidates,
    currentTurnPlayerId,
    lang,
    mode,
    myPlayerId,
    pendingQuestion,
    phase,
    players,
    recordOutcome,
    screen,
    settings.aiDifficulty,
    showToast,
    winnerId,
  ]);

  // ---------------- PASS & PLAY MODE (2–3 PLAYERS OFFLINE) ----------------
  const startPassPlayMatch = useCallback((names: string[], preserveScores?: PlayerProfile[]) => {
    const built: PlayerProfile[] = names.map((name, idx) => {
      const id = `local_p_${idx}`;
      return {
        id,
        name,
        secretAnimalId: null,
        targetPlayerId: `local_p_${(idx + 1) % names.length}`,
        eliminatedAnimalIds: [],
        wrongGuessIds: [],
        guessesLeft: 2,
        isKnockedOut: false,
        score: preserveScores?.[idx]?.score ?? 0,
      };
    });

    setMode('pass_play');
    setPlayers(built);
    setViewerPlayerId(built[0].id);
    setCurrentTurnPlayerId(built[0].id);
    setPendingQuestion(null);
    setQuestionLog([]);
    setWinnerId(null);
    setTurnCount(1);
    setToastMessage(null);
    setPassTargetId(built[0].id);
    setPassPurpose('select_secret');
    setPhase('pass_shield');
    setScreen('game');
  }, []);

  // ---------------- OFFLINE WEBRTC P2P MODE ----------------
  const setupP2PHandlers = useCallback(
    (peer: OfflineP2PPeer, role: 'host' | 'guest') => {
      peer.setHandlers({
        onConnected: () => {
          setP2pStatus('connected');
          const myName = playerName.trim() || (role === 'host' ? 'Host' : 'Guest');
          peer.send({ type: 'p2p:hello', name: myName });

          const myId = role === 'host' ? 'p2p_host' : 'p2p_guest';
          const otherId = role === 'host' ? 'p2p_guest' : 'p2p_host';
          const initial: PlayerProfile[] = [
            {
              id: 'p2p_host',
              name: role === 'host' ? myName : p2pRemoteNameRef.current,
              isHost: true,
              secretAnimalId: null,
              targetPlayerId: 'p2p_guest',
              eliminatedAnimalIds: [],
              wrongGuessIds: [],
              guessesLeft: 2,
              isKnockedOut: false,
              score: 0,
            },
            {
              id: 'p2p_guest',
              name: role === 'guest' ? myName : p2pRemoteNameRef.current,
              isHost: false,
              secretAnimalId: null,
              targetPlayerId: 'p2p_host',
              eliminatedAnimalIds: [],
              wrongGuessIds: [],
              guessesLeft: 2,
              isKnockedOut: false,
              score: 0,
            },
          ];
          setMode('local_p2p');
          setPlayers(initial);
          setViewerPlayerId(myId);
          setCurrentTurnPlayerId('p2p_host');
          setPendingQuestion(null);
          setQuestionLog([]);
          setWinnerId(null);
          setTurnCount(1);
          setLocalEliminatedIds([]);
          setPhase('select_secret');
          setScreen('game');
          void otherId;
        },
        onDisconnected: () => {
          setP2pStatus('idle');
          showToast(lang === 'ar' ? 'انقطع اتصال P2P' : 'P2P connection closed');
        },
        onMessage: (msg) => {
          if (msg.type === 'p2p:hello' && msg.name) {
            const otherId = role === 'host' ? 'p2p_guest' : 'p2p_host';
            setPlayers((prev) =>
              prev.map((p) => (p.id === otherId ? { ...p, name: String(msg.name) } : p)),
            );
          } else if (msg.type === 'p2p:secret_locked') {
            const otherId = role === 'host' ? 'p2p_guest' : 'p2p_host';
            setPlayers((prev) => {
              const updated = prev.map((p) =>
                p.id === otherId ? { ...p, secretAnimalId: String(msg.animalId) } : p,
              );
              if (updated.every((p) => Boolean(p.secretAnimalId))) {
                setPhase('playing');
              }
              return updated;
            });
          } else if (msg.type === 'p2p:ask') {
            soundEngine.playQuestion();
            setPendingQuestion(msg.pendingQuestion);
          } else if (msg.type === 'p2p:answer') {
            soundEngine.playAnswer(Boolean(msg.answer));
            setPendingQuestion((prev) => (prev ? { ...prev, answer: Boolean(msg.answer) } : null));
            setQuestionLog((prev) => [msg.logEntry, ...prev]);
          } else if (msg.type === 'p2p:end_turn') {
            setPendingQuestion(null);
            setTurnCount((c) => c + 1);
            setCurrentTurnPlayerId(msg.nextTurnId);
          } else if (msg.type === 'p2p:guess_result') {
            if (msg.correct) {
              setPlayers((prev) =>
                prev.map((p) =>
                  p.id === msg.winnerId ? { ...p, score: p.score + 1 } : p,
                ),
              );
              setWinnerId(msg.winnerId);
              setPhase('round_over');
              soundEngine.playLose();
            } else {
              soundEngine.playWrongGuess();
              setPlayers((prev) =>
                prev.map((p) =>
                  p.id === msg.guesserId
                    ? {
                        ...p,
                        guessesLeft: msg.guessesLeft,
                        isKnockedOut: msg.guessesLeft <= 0,
                        wrongGuessIds: [...p.wrongGuessIds, msg.animalId],
                      }
                    : p,
                ),
              );
              if (msg.guessesLeft <= 0) {
                const myId = role === 'host' ? 'p2p_host' : 'p2p_guest';
                setPlayers((prev) =>
                  prev.map((p) => (p.id === myId ? { ...p, score: p.score + 1 } : p)),
                );
                setWinnerId(myId);
                setPhase('round_over');
                soundEngine.playWin();
              } else {
                setPendingQuestion(null);
                setTurnCount((c) => c + 1);
                setCurrentTurnPlayerId(msg.nextTurnId);
              }
            }
          } else if (msg.type === 'p2p:sync_eliminated' && Array.isArray(msg.animalIds)) {
            const otherId = role === 'host' ? 'p2p_guest' : 'p2p_host';
            const cleanIds = msg.animalIds.map((id: unknown) => String(id));
            setPlayers((prev) =>
              prev.map((p) =>
                p.id === otherId ? { ...p, eliminatedAnimalIds: cleanIds } : p,
              ),
            );
          } else if (msg.type === 'p2p:play_again') {
            setPlayers((prev) =>
              prev.map((p) => ({
                ...p,
                secretAnimalId: null,
                eliminatedAnimalIds: [],
                wrongGuessIds: [],
                guessesLeft: 2,
                isKnockedOut: false,
              })),
            );
            setLocalEliminatedIds([]);
            setPendingQuestion(null);
            setQuestionLog([]);
            setWinnerId(null);
            setTurnCount(1);
            setCurrentTurnPlayerId('p2p_host');
            setPhase('select_secret');
          }
        },
      });
    },
    [lang, playerName, showToast],
  );

  const handleP2PHostCreate = async () => {
    setP2pError(null);
    setP2pInviteCode('');
    setP2pStatus('hosting');
    p2pRoleRef.current = 'host';
    const peer = new OfflineP2PPeer();
    p2pRef.current = peer;
    setupP2PHandlers(peer, 'host');
    try {
      const code = await peer.createOfferCode(playerName.trim() || 'Host');
      setP2pInviteCode(code);
    } catch {
      setP2pError(t(lang, 'p2pError'));
      setP2pStatus('idle');
    }
  };

  const handleP2PHostAcceptReply = async (replyCode: string) => {
    if (!p2pRef.current) return;
    setP2pError(null);
    try {
      const guestName = await p2pRef.current.acceptReplyCode(replyCode);
      p2pRemoteNameRef.current = guestName;
    } catch {
      setP2pError(t(lang, 'p2pError'));
    }
  };

  const handleP2PGuestAcceptOffer = async (offerCode: string) => {
    setP2pError(null);
    p2pRoleRef.current = 'guest';
    const peer = new OfflineP2PPeer();
    p2pRef.current = peer;
    setupP2PHandlers(peer, 'guest');
    try {
      const { replyCode, hostName } = await peer.acceptOfferAndCreateReply(
        offerCode,
        playerName.trim() || 'Guest',
      );
      p2pRemoteNameRef.current = hostName;
      setP2pReplyCode(replyCode);
      setP2pStatus('joining');
    } catch {
      setP2pError(t(lang, 'p2pError'));
      setP2pStatus('idle');
    }
  };

  // ---------------- UNIFIED GAMEPLAY HANDLERS ----------------
  const getNextActivePassPlayer = (list: PlayerProfile[], afterId: string): PlayerProfile => {
    const idx = list.findIndex((p) => p.id === afterId);
    for (let step = 1; step <= list.length; step++) {
      const cand = list[(idx + step) % list.length];
      if (!cand.isKnockedOut) return cand;
    }
    return list[0];
  };

  const reassignActiveTargets = (list: PlayerProfile[]): PlayerProfile[] => {
    const active = list.filter((p) => !p.isKnockedOut);
    if (active.length < 2) return list;
    const map = new Map<string, string>();
    active.forEach((p, i) => {
      map.set(p.id, active[(i + 1) % active.length].id);
    });
    return list.map((p) => (map.has(p.id) ? { ...p, targetPlayerId: map.get(p.id)! } : p));
  };

  const handleConfirmSecret = (animalId: string) => {
    if (mode === 'local_ws') {
      wsRef.current?.selectSecret(animalId);
      return;
    }

    if (mode === 'local_p2p') {
      p2pRef.current?.send({ type: 'p2p:secret_locked', animalId });
      setPlayers((prev) => {
        const updated = prev.map((p) =>
          p.id === viewerPlayerId ? { ...p, secretAnimalId: animalId } : p,
        );
        if (updated.every((p) => Boolean(p.secretAnimalId))) {
          setPhase('playing');
        }
        return updated;
      });
      return;
    }

    if (mode === 'ai') {
      setPlayers((prev) =>
        prev.map((p) => (p.id === myPlayerId ? { ...p, secretAnimalId: animalId } : p)),
      );
      setPhase('playing');
      return;
    }

    if (mode === 'pass_play') {
      const updated = players.map((p) =>
        p.id === viewerPlayerId ? { ...p, secretAnimalId: animalId } : p,
      );
      setPlayers(updated);
      const nextUnpicked = updated.find((p) => !p.secretAnimalId);
      if (nextUnpicked) {
        setPassTargetId(nextUnpicked.id);
        setPassPurpose('select_secret');
        setPhase('pass_shield');
      } else {
        setCurrentTurnPlayerId(updated[0].id);
        setPassTargetId(updated[0].id);
        setPassPurpose('take_turn');
        setPhase('pass_shield');
      }
    }
  };

  const handleToggleEliminate = (animalId: string) => {
    if (mode === 'local_ws' || mode === 'local_p2p') {
      setLocalEliminatedIds((prev) => {
        const next = prev.includes(animalId)
          ? prev.filter((id) => id !== animalId)
          : [...prev, animalId];
        if (mode === 'local_ws') wsRef.current?.syncEliminated(next);
        if (mode === 'local_p2p') p2pRef.current?.send({ type: 'p2p:sync_eliminated', animalIds: next });
        return next;
      });
      return;
    }
    setPlayers((prev) =>
      prev.map((p) => {
        if (p.id !== viewerPlayerId) return p;
        const exists = p.eliminatedAnimalIds.includes(animalId);
        return {
          ...p,
          eliminatedAnimalIds: exists
            ? p.eliminatedAnimalIds.filter((id) => id !== animalId)
            : [...p.eliminatedAnimalIds, animalId],
        };
      }),
    );
  };

  const handleBulkEliminate = (animalIds: string[]) => {
    if (mode === 'local_ws' || mode === 'local_p2p') {
      setLocalEliminatedIds((prev) => {
        const next = Array.from(new Set([...prev, ...animalIds]));
        if (mode === 'local_ws') wsRef.current?.syncEliminated(next);
        if (mode === 'local_p2p') p2pRef.current?.send({ type: 'p2p:sync_eliminated', animalIds: next });
        return next;
      });
      return;
    }
    setPlayers((prev) =>
      prev.map((p) =>
        p.id === viewerPlayerId
          ? { ...p, eliminatedAnimalIds: Array.from(new Set([...p.eliminatedAnimalIds, ...animalIds])) }
          : p,
      ),
    );
  };

  const handleResetEliminations = () => {
    if (mode === 'local_ws' || mode === 'local_p2p') {
      setLocalEliminatedIds([]);
      if (mode === 'local_ws') wsRef.current?.syncEliminated([]);
      if (mode === 'local_p2p') p2pRef.current?.send({ type: 'p2p:sync_eliminated', animalIds: [] });
      return;
    }
    setPlayers((prev) =>
      prev.map((p) => (p.id === viewerPlayerId ? { ...p, eliminatedAnimalIds: [] } : p)),
    );
  };

  const handleAskQuestion = (question: TraitQuestion) => {
    if (mode === 'local_ws') {
      wsRef.current?.askQuestion(question);
      return;
    }

    const asker = players.find((p) => p.id === viewerPlayerId);
    const target = players.find((p) => p.id === asker?.targetPlayerId);
    if (!asker || !target) return;

    if (mode === 'ai') {
      const botSecret = target.secretAnimalId ? ANIMAL_BY_ID[target.secretAnimalId] : null;
      if (!botSecret) return;
      const answer = animalMatchesTrait(botSecret, question);
      soundEngine.playAnswer(answer);
      const qId = `q_${Date.now()}`;
      const pq: PendingQuestion = {
        id: qId,
        askerId: asker.id,
        askerName: asker.name,
        targetId: target.id,
        targetName: target.name,
        question,
        answer,
      };
      setPendingQuestion(pq);
      setQuestionLog((prev) => [
        {
          id: qId,
          askerId: asker.id,
          askerName: asker.name,
          targetId: target.id,
          targetName: target.name,
          question,
          answer,
          timestamp: Date.now(),
        },
        ...prev,
      ]);
      return;
    }

    if (mode === 'local_p2p') {
      const pq: PendingQuestion = {
        id: `q_${Date.now()}`,
        askerId: asker.id,
        askerName: asker.name,
        targetId: target.id,
        targetName: target.name,
        question,
      };
      setPendingQuestion(pq);
      p2pRef.current?.send({ type: 'p2p:ask', pendingQuestion: pq });
      return;
    }

    if (mode === 'pass_play') {
      // In Pass & Play, instantly compute truthful answer from target's secret animal so no awkward double-passing is required!
      const targetSecret = target.secretAnimalId ? ANIMAL_BY_ID[target.secretAnimalId] : null;
      if (!targetSecret) return;
      const answer = animalMatchesTrait(targetSecret, question);
      soundEngine.playAnswer(answer);
      const qId = `q_${Date.now()}`;
      setPendingQuestion({
        id: qId,
        askerId: asker.id,
        askerName: asker.name,
        targetId: target.id,
        targetName: target.name,
        question,
        answer,
      });
      setQuestionLog((prev) => [
        {
          id: qId,
          askerId: asker.id,
          askerName: asker.name,
          targetId: target.id,
          targetName: target.name,
          question,
          answer,
          timestamp: Date.now(),
        },
        ...prev,
      ]);
    }
  };

  const handleAnswerQuestion = (_clickedAnswer: boolean) => {
    if (mode === 'local_ws') {
      wsRef.current?.answerQuestion();
      return;
    }

    if (!pendingQuestion) return;
    const target = players.find((p) => p.id === pendingQuestion.targetId);
    const secretAnimal = target?.secretAnimalId ? ANIMAL_BY_ID[target.secretAnimalId] : null;
    if (!target || !secretAnimal) return;

    // Enforce truthful answer against secret animal so deduction stays 100% consistent
    const truthful = animalMatchesTrait(secretAnimal, pendingQuestion.question);
    const logEntry: QuestionLogEntry = {
      id: pendingQuestion.id,
      askerId: pendingQuestion.askerId,
      askerName: pendingQuestion.askerName,
      targetId: pendingQuestion.targetId,
      targetName: pendingQuestion.targetName,
      question: pendingQuestion.question,
      answer: truthful,
      timestamp: Date.now(),
    };

    if (mode === 'ai') {
      setQuestionLog((prev) => [logEntry, ...prev]);
      setAiCandidates((prev) => filterCandidatesByAnswer(prev, pendingQuestion.question, truthful));
      setPendingQuestion(null);
      setTurnCount((c) => c + 1);
      setCurrentTurnPlayerId(myPlayerId);
      return;
    }

    if (mode === 'local_p2p') {
      setQuestionLog((prev) => [logEntry, ...prev]);
      setPendingQuestion((prev) => (prev ? { ...prev, answer: truthful } : null));
      p2pRef.current?.send({ type: 'p2p:answer', answer: truthful, logEntry });
    }
  };

  const handleEndTurn = () => {
    if (mode === 'local_ws') {
      wsRef.current?.endTurn();
      return;
    }

    if (mode === 'ai') {
      setPendingQuestion(null);
      setTurnCount((c) => c + 1);
      setCurrentTurnPlayerId('ai_bot');
      return;
    }

    if (mode === 'local_p2p') {
      const nextTurnId = viewerPlayerId === 'p2p_host' ? 'p2p_guest' : 'p2p_host';
      setPendingQuestion(null);
      setTurnCount((c) => c + 1);
      setCurrentTurnPlayerId(nextTurnId);
      p2pRef.current?.send({ type: 'p2p:end_turn', nextTurnId });
      return;
    }

    if (mode === 'pass_play') {
      const nextP = getNextActivePassPlayer(players, viewerPlayerId);
      setPendingQuestion(null);
      setTurnCount((c) => c + 1);
      setCurrentTurnPlayerId(nextP.id);
      setPassTargetId(nextP.id);
      setPassPurpose('take_turn');
      setPhase('pass_shield');
    }
  };

  const handleFinalGuess = (animalId: string) => {
    if (mode === 'local_ws') {
      wsRef.current?.finalGuess(animalId);
      return;
    }

    const asker = players.find((p) => p.id === viewerPlayerId);
    const target = players.find((p) => p.id === asker?.targetPlayerId);
    if (!asker || !target) return;

    const isCorrect = animalId === target.secretAnimalId;

    if (isCorrect) {
      setPlayers((prev) =>
        prev.map((p) => (p.id === asker.id ? { ...p, score: p.score + 1 } : p)),
      );
      setWinnerId(asker.id);
      setPhase('round_over');
      if (mode === 'local_p2p') {
        p2pRef.current?.send({ type: 'p2p:guess_result', correct: true, winnerId: asker.id });
        soundEngine.playWin();
      } else if (mode === 'ai') {
        recordOutcome(true);
      } else {
        soundEngine.playWin();
      }
      return;
    }

    // Wrong guess penalty!
    soundEngine.playWrongGuess();
    const nextGuessesLeft = Math.max(0, asker.guessesLeft - 1);
    const knockedOut = nextGuessesLeft <= 0;

    if (mode === 'ai') {
      const updated = players.map((p) =>
        p.id === asker.id
          ? {
              ...p,
              guessesLeft: nextGuessesLeft,
              isKnockedOut: knockedOut,
              wrongGuessIds: [...p.wrongGuessIds, animalId],
              eliminatedAnimalIds: Array.from(new Set([...p.eliminatedAnimalIds, animalId])),
            }
          : p,
      );
      if (knockedOut) {
        const bot = updated.find((p) => p.isBot);
        setPlayers(
          updated.map((p) => (p.id === bot?.id ? { ...p, score: p.score + 1 } : p)),
        );
        setWinnerId(bot?.id ?? null);
        setPhase('round_over');
        showToast(t(lang, 'wrongGuessEliminated'));
        recordOutcome(false);
      } else {
        setPlayers(updated);
        showToast(t(lang, 'wrongGuessPenalty'));
        setTurnCount((c) => c + 1);
        setCurrentTurnPlayerId('ai_bot');
      }
      return;
    }

    if (mode === 'local_p2p') {
      const otherId = viewerPlayerId === 'p2p_host' ? 'p2p_guest' : 'p2p_host';
      setLocalEliminatedIds((prev) => Array.from(new Set([...prev, animalId])));
      setPlayers((prev) =>
        prev.map((p) =>
          p.id === asker.id
            ? {
                ...p,
                guessesLeft: nextGuessesLeft,
                isKnockedOut: knockedOut,
                wrongGuessIds: [...p.wrongGuessIds, animalId],
              }
            : knockedOut && p.id === otherId
              ? { ...p, score: p.score + 1 }
              : p,
        ),
      );
      p2pRef.current?.send({
        type: 'p2p:guess_result',
        correct: false,
        guesserId: asker.id,
        animalId,
        guessesLeft: nextGuessesLeft,
        nextTurnId: otherId,
      });
      if (knockedOut) {
        setWinnerId(otherId);
        setPhase('round_over');
        soundEngine.playLose();
      } else {
        showToast(t(lang, 'wrongGuessPenalty'));
        setTurnCount((c) => c + 1);
        setCurrentTurnPlayerId(otherId);
      }
      return;
    }

    if (mode === 'pass_play') {
      let updated = players.map((p) =>
        p.id === asker.id
          ? {
              ...p,
              guessesLeft: nextGuessesLeft,
              isKnockedOut: knockedOut,
              wrongGuessIds: [...p.wrongGuessIds, animalId],
              eliminatedAnimalIds: Array.from(new Set([...p.eliminatedAnimalIds, animalId])),
            }
          : p,
      );
      const remainingActive = updated.filter((p) => !p.isKnockedOut);
      if (remainingActive.length === 1) {
        const survivor = remainingActive[0];
        updated = updated.map((p) =>
          p.id === survivor.id ? { ...p, score: p.score + 1 } : p,
        );
        setPlayers(updated);
        setWinnerId(survivor.id);
        setPhase('round_over');
        soundEngine.playWin();
      } else {
        if (knockedOut) {
          updated = reassignActiveTargets(updated);
        }
        setPlayers(updated);
        showToast(knockedOut ? t(lang, 'wrongGuessEliminated') : t(lang, 'wrongGuessPenalty'));
        const nextP = getNextActivePassPlayer(updated, asker.id);
        setTurnCount((c) => c + 1);
        setCurrentTurnPlayerId(nextP.id);
        setPassTargetId(nextP.id);
        setPassPurpose('take_turn');
        setPhase('pass_shield');
      }
    }
  };

  const handlePassReady = () => {
    if (!passTargetId) return;
    setViewerPlayerId(passTargetId);
    if (passPurpose === 'select_secret') {
      setPhase('select_secret');
    } else {
      setPhase('playing');
    }
  };

  const handlePlayAgain = () => {
    if (mode === 'ai') {
      startAiMatch(players);
    } else if (mode === 'pass_play') {
      startPassPlayMatch(
        players.map((p) => p.name),
        players,
      );
    } else if (mode === 'local_ws') {
      wsRef.current?.playAgain();
    } else if (mode === 'local_p2p') {
      p2pRef.current?.send({ type: 'p2p:play_again' });
      setPlayers((prev) =>
        prev.map((p) => ({
          ...p,
          secretAnimalId: null,
          eliminatedAnimalIds: [],
          wrongGuessIds: [],
          guessesLeft: 2,
          isKnockedOut: false,
        })),
      );
      setLocalEliminatedIds([]);
      setPendingQuestion(null);
      setQuestionLog([]);
      setWinnerId(null);
      setTurnCount(1);
      setCurrentTurnPlayerId('p2p_host');
      setPhase('select_secret');
    }
  };

  const handleExitToMenu = () => {
    if (botTimerRef.current) clearTimeout(botTimerRef.current);
    if (mode === 'local_ws') {
      wsRef.current?.leaveRoom();
      setSyncedRoom(null);
    }
    if (mode === 'local_p2p') {
      p2pRef.current?.close();
      setP2pStatus('idle');
    }
    setScreen('menu');
  };

  // Resolve props when rendering GameBoard for either WS synced room or local/P2P/AI state
  const activeWsMode = mode === 'local_ws' && syncedRoom !== null;
  const botEliminatedIds =
    mode === 'ai'
      ? ANIMALS.filter((a) => !aiCandidates.includes(a.id)).map((a) => a.id)
      : [];

  const boardPlayers: PlayerProfile[] = activeWsMode
    ? syncedRoom.players.map((p) =>
        p.id === myPlayerId ? { ...p, eliminatedAnimalIds: localEliminatedIds } : p,
      )
    : mode === 'local_p2p'
      ? players.map((p) =>
          p.id === viewerPlayerId ? { ...p, eliminatedAnimalIds: localEliminatedIds } : p,
        )
      : mode === 'ai'
        ? players.map((p) =>
            p.isBot ? { ...p, eliminatedAnimalIds: botEliminatedIds } : p,
          )
        : players;

  const boardPhase: GamePhase = activeWsMode
    ? syncedRoom.phase === 'lobby'
      ? 'select_secret'
      : syncedRoom.phase
    : phase;

  const boardViewerId = activeWsMode ? myPlayerId : viewerPlayerId;
  const boardCurrentTurnId = activeWsMode ? syncedRoom.currentTurnPlayerId : currentTurnPlayerId;
  const boardPendingQ = activeWsMode ? syncedRoom.pendingQuestion : pendingQuestion;
  const boardLog = activeWsMode ? syncedRoom.questionLog : questionLog;
  const boardWinnerId = activeWsMode ? syncedRoom.winnerId : winnerId;
  const boardTurnCount = activeWsMode ? syncedRoom.turnCount : turnCount;

  const canPlayAgain =
    mode === 'ai' ||
    mode === 'pass_play' ||
    mode === 'local_p2p' ||
    (activeWsMode && Boolean(syncedRoom.players.find((p) => p.id === myPlayerId && p.isHost)));

  const passTargetName = passTargetId
    ? players.find((p) => p.id === passTargetId)?.name
    : undefined;

  const toggleDarkMode = () => {
    setSettings((s) => ({ ...s, darkMode: !s.darkMode }));
  };

  return (
    <>
      {screen === 'menu' && (
        <MainMenu
          lang={lang}
          playerName={playerName}
          stats={stats}
          soundEnabled={settings.soundEnabled}
          darkMode={settings.darkMode}
          onChangeName={setPlayerName}
          onToggleLanguage={() => setLang((l) => (l === 'en' ? 'ar' : 'en'))}
          onToggleSound={() =>
            setSettings((s) => {
              const next = !s.soundEnabled;
              soundEngine.setEnabled(next);
              if (next) soundEngine.playPop();
              return { ...s, soundEnabled: next };
            })
          }
          onToggleDarkMode={toggleDarkMode}
          onOpenSettings={() => setShowSettings(true)}
          onOpenHowToPlay={() => setShowHowToPlay(true)}
          onStartAi={() => startAiMatch()}
          onOpenLocalLobby={() => {
            setScreen('lobby');
            connectLocalWs();
          }}
        />
      )}

      {screen === 'lobby' && (
        <LocalLobby
          lang={lang}
          playerName={playerName}
          myPlayerId={myPlayerId}
          soundEnabled={settings.soundEnabled}
          darkMode={settings.darkMode}
          wsConnected={wsConnected}
          wsError={wsError}
          customHost={customHost}
          openRooms={openRooms}
          activeRoom={syncedRoom}
          p2pStatus={p2pStatus}
          p2pInviteCode={p2pInviteCode}
          p2pReplyCode={p2pReplyCode}
          p2pError={p2pError}
          onChangeCustomHost={setCustomHost}
          onReconnectWs={() => connectLocalWs(customHost)}
          onRefreshRooms={() => wsRef.current?.requestRoomList()}
          onCreateRoom={() =>
            wsRef.current?.createRoom(
              playerName.trim() || (lang === 'ar' ? 'اللاعب ١' : 'Player 1'),
              myPlayerId,
            )
          }
          onJoinRoom={(code) =>
            wsRef.current?.joinRoom(
              code,
              playerName.trim() || (lang === 'ar' ? 'اللاعب' : 'Player'),
              myPlayerId,
            )
          }
          onLeaveRoom={() => {
            wsRef.current?.leaveRoom();
            setSyncedRoom(null);
          }}
          onStartRoomMatch={() => wsRef.current?.startGame()}
          onP2PHostCreate={handleP2PHostCreate}
          onP2PHostAcceptReply={handleP2PHostAcceptReply}
          onP2PGuestAcceptOffer={handleP2PGuestAcceptOffer}
          onP2PReset={() => {
            p2pRef.current?.close();
            setP2pStatus('idle');
            setP2pInviteCode('');
            setP2pReplyCode('');
            setP2pError(null);
          }}
          onStartPassPlay={(names) => startPassPlayMatch(names)}
          onToggleSound={() =>
            setSettings((s) => {
              const next = !s.soundEnabled;
              soundEngine.setEnabled(next);
              if (next) soundEngine.playPop();
              return { ...s, soundEnabled: next };
            })
          }
          onToggleDarkMode={toggleDarkMode}
          onOpenSettings={() => setShowSettings(true)}
          onBack={() => {
            wsRef.current?.leaveRoom();
            setSyncedRoom(null);
            setScreen('menu');
          }}
        />
      )}

      {screen === 'game' && (
        <GameBoard
          lang={lang}
          mode={mode}
          phase={boardPhase}
          settings={settings}
          players={boardPlayers}
          viewerPlayerId={boardViewerId}
          currentTurnPlayerId={boardCurrentTurnId}
          pendingQuestion={boardPendingQ}
          questionLog={boardLog}
          winnerId={boardWinnerId}
          turnCount={boardTurnCount}
          botThinking={botThinking}
          botCandidatesCount={mode === 'ai' ? aiCandidates.length : undefined}
          toastMessage={toastMessage}
          passTargetName={passTargetName}
          passPurpose={passPurpose}
          canPlayAgain={canPlayAgain}
          onConfirmSecret={handleConfirmSecret}
          onToggleEliminate={handleToggleEliminate}
          onBulkEliminate={handleBulkEliminate}
          onResetEliminations={handleResetEliminations}
          onAskQuestion={handleAskQuestion}
          onAnswerQuestion={handleAnswerQuestion}
          onEndTurn={handleEndTurn}
          onFinalGuess={handleFinalGuess}
          onPassReady={handlePassReady}
          onPlayAgain={handlePlayAgain}
          onExitToMenu={handleExitToMenu}
          onToggleDarkMode={toggleDarkMode}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      <HowToPlayModal
        open={showHowToPlay}
        lang={lang}
        onClose={() => setShowHowToPlay(false)}
      />

      <SettingsModal
        open={showSettings}
        lang={lang}
        settings={settings}
        onUpdateSettings={setSettings}
        onToggleLanguage={() => setLang((l) => (l === 'en' ? 'ar' : 'en'))}
        onClose={() => setShowSettings(false)}
      />
    </>
  );
}
