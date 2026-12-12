import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { ANIMALS, animalMatchesTrait } from './src/data/animals.ts';
import type {
  GamePhase,
  PendingQuestion,
  PlayerProfile,
  QuestionLogEntry,
  RoomSummary,
  TraitQuestion,
} from './src/types/game.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MAX_PLAYERS = 3;
const INITIAL_GUESSES = 2;

interface ServerPlayer extends PlayerProfile {
  ws: WebSocket;
}

interface ServerRoom {
  code: string;
  phase: 'lobby' | GamePhase;
  players: ServerPlayer[];
  currentTurnPlayerId: string | null;
  pendingQuestion: PendingQuestion | null;
  questionLog: QuestionLogEntry[];
  winnerId: string | null;
  winReason: 'guessed_correctly' | 'last_standing' | null;
  lastEvent: { type: string; actorName: string; animalId?: string; timestamp: number } | null;
  turnCount: number;
}

const rooms = new Map<string, ServerRoom>();

function generateRoomCode(): string {
  for (let i = 0; i < 50; i++) {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    if (!rooms.has(code)) return code;
  }
  return String(Date.now()).slice(-4);
}

function getOpenRooms(): RoomSummary[] {
  const list: RoomSummary[] = [];
  for (const room of rooms.values()) {
    if (room.players.length > 0 && room.phase === 'lobby' && room.players.length < MAX_PLAYERS) {
      const host = room.players.find((p) => p.isHost) ?? room.players[0];
      list.push({
        code: room.code,
        hostName: host.name,
        playerCount: room.players.length,
        maxPlayers: MAX_PLAYERS,
        status: 'waiting',
      });
    }
  }
  return list;
}

function serializeRoomForPlayer(room: ServerRoom, recipientId: string) {
  const revealAll = room.phase === 'round_over';
  return {
    code: room.code,
    phase: room.phase,
    currentTurnPlayerId: room.currentTurnPlayerId,
    pendingQuestion: room.pendingQuestion,
    questionLog: room.questionLog,
    winnerId: room.winnerId,
    winReason: room.winReason,
    lastEvent: room.lastEvent,
    turnCount: room.turnCount,
    players: room.players.map((p) => ({
      id: p.id,
      name: p.name,
      isHost: p.isHost,
      secretAnimalId: revealAll || p.id === recipientId ? p.secretAnimalId : p.secretAnimalId ? 'LOCKED' : null,
      targetPlayerId: p.targetPlayerId,
      eliminatedAnimalIds: p.eliminatedAnimalIds,
      wrongGuessIds: p.wrongGuessIds,
      guessesLeft: p.guessesLeft,
      isKnockedOut: p.isKnockedOut,
      score: p.score,
    })),
  };
}

function broadcastRoom(room: ServerRoom) {
  for (const player of room.players) {
    if (player.ws.readyState === WebSocket.OPEN) {
      player.ws.send(
        JSON.stringify({
          type: 'room:state',
          room: serializeRoomForPlayer(room, player.id),
        }),
      );
    }
  }
}

function getNextActivePlayerId(room: ServerRoom, currentId: string | null): string | null {
  const active = room.players.filter((p) => !p.isKnockedOut);
  if (active.length === 0) return null;
  if (!currentId) return active[0].id;
  const allIdx = room.players.findIndex((p) => p.id === currentId);
  for (let step = 1; step <= room.players.length; step++) {
    const candidate = room.players[(allIdx + step) % room.players.length];
    if (!candidate.isKnockedOut) return candidate.id;
  }
  return active[0].id;
}

function reassignTargetsForActivePlayers(room: ServerRoom) {
  const active = room.players.filter((p) => !p.isKnockedOut);
  if (active.length < 2) return;
  for (let i = 0; i < active.length; i++) {
    active[i].targetPlayerId = active[(i + 1) % active.length].id;
  }
}

function startNewRound(room: ServerRoom) {
  room.phase = 'select_secret';
  room.pendingQuestion = null;
  room.questionLog = [];
  room.winnerId = null;
  room.winReason = null;
  room.lastEvent = null;
  room.turnCount = 1;
  room.currentTurnPlayerId = room.players[0]?.id ?? null;

  for (let i = 0; i < room.players.length; i++) {
    const p = room.players[i];
    p.secretAnimalId = null;
    p.targetPlayerId = room.players[(i + 1) % room.players.length].id;
    p.eliminatedAnimalIds = [];
    p.wrongGuessIds = [];
    p.guessesLeft = INITIAL_GUESSES;
    p.isKnockedOut = false;
  }
}

async function bootstrap() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  app.use(express.json());

  app.get('/api/rooms', (_req, res) => {
    res.json({ rooms: getOpenRooms() });
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, activeRooms: rooms.size });
  });

  const broadcastRoomListToAll = () => {
    const payload = JSON.stringify({ type: 'room:list', rooms: getOpenRooms() });
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    });
  };

  wss.on('connection', (ws) => {
    let joinedRoomCode: string | null = null;
    let playerId: string | null = null;

    const sendError = (code: string, message: string) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'error', code, message }));
      }
    };

    const removeFromCurrentRoom = () => {
      if (!joinedRoomCode || !playerId) return;
      const room = rooms.get(joinedRoomCode);
      if (!room) {
        joinedRoomCode = null;
        return;
      }
      room.players = room.players.filter((p) => p.id !== playerId);
      if (room.players.length === 0) {
        rooms.delete(room.code);
      } else {
        if (!room.players.some((p) => p.isHost)) {
          room.players[0].isHost = true;
        }
        if (room.phase !== 'lobby' && room.players.length < 2) {
          room.phase = 'lobby';
          room.pendingQuestion = null;
          room.winnerId = null;
        } else if (room.phase === 'playing') {
          reassignTargetsForActivePlayers(room);
          if (room.currentTurnPlayerId === playerId) {
            room.currentTurnPlayerId = getNextActivePlayerId(room, playerId);
            room.pendingQuestion = null;
          }
        }
        broadcastRoom(room);
      }
      joinedRoomCode = null;
      broadcastRoomListToAll();
    };

    ws.on('message', (raw) => {
      let msg: any;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }

      switch (msg.type) {
        case 'room:list': {
          ws.send(JSON.stringify({ type: 'room:list', rooms: getOpenRooms() }));
          break;
        }

        case 'room:create': {
          removeFromCurrentRoom();
          const name = String(msg.playerName || 'Player 1').trim().slice(0, 20) || 'Player 1';
          const pid = String(msg.playerId || `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
          const code = generateRoomCode();
          const host: ServerPlayer = {
            id: pid,
            name,
            isHost: true,
            secretAnimalId: null,
            targetPlayerId: null,
            eliminatedAnimalIds: [],
            wrongGuessIds: [],
            guessesLeft: INITIAL_GUESSES,
            isKnockedOut: false,
            score: 0,
            ws,
          };
          const room: ServerRoom = {
            code,
            phase: 'lobby',
            players: [host],
            currentTurnPlayerId: null,
            pendingQuestion: null,
            questionLog: [],
            winnerId: null,
            winReason: null,
            lastEvent: null,
            turnCount: 0,
          };
          rooms.set(code, room);
          joinedRoomCode = code;
          playerId = pid;
          ws.send(JSON.stringify({ type: 'room:joined', playerId: pid, code }));
          broadcastRoom(room);
          broadcastRoomListToAll();
          break;
        }

        case 'room:join': {
          removeFromCurrentRoom();
          const code = String(msg.code || '').trim();
          const room = rooms.get(code);
          if (!room) {
            sendError('NOT_FOUND', 'Room not found');
            return;
          }
          if (room.phase !== 'lobby') {
            sendError('ALREADY_STARTED', 'Match already in progress');
            return;
          }
          if (room.players.length >= MAX_PLAYERS) {
            sendError('ROOM_FULL', 'Room is full (max 3 players)');
            return;
          }

          const pid = String(msg.playerId || `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
          const name =
            String(msg.playerName || `Player ${room.players.length + 1}`).trim().slice(0, 20) ||
            `Player ${room.players.length + 1}`;

          const existing = room.players.find((p) => p.id === pid);
          if (!existing) {
            room.players.push({
              id: pid,
              name,
              isHost: false,
              secretAnimalId: null,
              targetPlayerId: null,
              eliminatedAnimalIds: [],
              wrongGuessIds: [],
              guessesLeft: INITIAL_GUESSES,
              isKnockedOut: false,
              score: 0,
              ws,
            });
          } else {
            existing.ws = ws;
            existing.name = name;
          }

          joinedRoomCode = code;
          playerId = pid;
          ws.send(JSON.stringify({ type: 'room:joined', playerId: pid, code }));
          broadcastRoom(room);
          broadcastRoomListToAll();
          break;
        }

        case 'room:leave': {
          removeFromCurrentRoom();
          break;
        }

        case 'game:start': {
          if (!joinedRoomCode || !playerId) return;
          const room = rooms.get(joinedRoomCode);
          if (!room) return;
          const sender = room.players.find((p) => p.id === playerId);
          if (!sender?.isHost || room.players.length < 2) return;
          startNewRound(room);
          broadcastRoom(room);
          broadcastRoomListToAll();
          break;
        }

        case 'game:select_secret': {
          if (!joinedRoomCode || !playerId) return;
          const room = rooms.get(joinedRoomCode);
          if (!room || room.phase !== 'select_secret') return;
          const animalId = String(msg.animalId || '');
          if (!ANIMALS.some((a) => a.id === animalId)) return;

          const player = room.players.find((p) => p.id === playerId);
          if (!player) return;
          player.secretAnimalId = animalId;

          if (room.players.every((p) => Boolean(p.secretAnimalId))) {
            room.phase = 'playing';
            room.currentTurnPlayerId = room.players[0].id;
          }
          broadcastRoom(room);
          break;
        }

        case 'game:ask_question': {
          if (!joinedRoomCode || !playerId) return;
          const room = rooms.get(joinedRoomCode);
          if (!room || room.phase !== 'playing') return;
          if (room.currentTurnPlayerId !== playerId || room.pendingQuestion) return;

          const asker = room.players.find((p) => p.id === playerId);
          if (!asker || !asker.targetPlayerId) return;
          const target = room.players.find((p) => p.id === asker.targetPlayerId);
          if (!target) return;

          const question: TraitQuestion = msg.question;
          if (!question?.category || !question?.value) return;

          room.pendingQuestion = {
            id: `q_${Date.now()}`,
            askerId: asker.id,
            askerName: asker.name,
            targetId: target.id,
            targetName: target.name,
            question,
          };
          broadcastRoom(room);
          break;
        }

        case 'game:answer_question': {
          if (!joinedRoomCode || !playerId) return;
          const room = rooms.get(joinedRoomCode);
          if (!room || room.phase !== 'playing' || !room.pendingQuestion) return;
          if (room.pendingQuestion.targetId !== playerId) return;
          if (typeof room.pendingQuestion.answer === 'boolean') return;

          const target = room.players.find((p) => p.id === playerId);
          const secretAnimal = ANIMALS.find((a) => a.id === target?.secretAnimalId);
          if (!target || !secretAnimal) return;

          // Authoritative truthful verification so matches never break due to accidental mis-clicks
          const truthfulAnswer = animalMatchesTrait(secretAnimal, room.pendingQuestion.question);
          room.pendingQuestion.answer = truthfulAnswer;

          room.questionLog.unshift({
            id: room.pendingQuestion.id,
            askerId: room.pendingQuestion.askerId,
            askerName: room.pendingQuestion.askerName,
            targetId: room.pendingQuestion.targetId,
            targetName: room.pendingQuestion.targetName,
            question: room.pendingQuestion.question,
            answer: truthfulAnswer,
            timestamp: Date.now(),
          });
          broadcastRoom(room);
          break;
        }

        case 'game:end_turn': {
          if (!joinedRoomCode || !playerId) return;
          const room = rooms.get(joinedRoomCode);
          if (!room || room.phase !== 'playing') return;
          if (room.currentTurnPlayerId !== playerId) return;
          if (!room.pendingQuestion || typeof room.pendingQuestion.answer !== 'boolean') return;

          room.pendingQuestion = null;
          room.turnCount += 1;
          room.currentTurnPlayerId = getNextActivePlayerId(room, playerId);
          broadcastRoom(room);
          break;
        }

        case 'game:final_guess': {
          if (!joinedRoomCode || !playerId) return;
          const room = rooms.get(joinedRoomCode);
          if (!room || room.phase !== 'playing') return;
          if (room.currentTurnPlayerId !== playerId) return;

          const asker = room.players.find((p) => p.id === playerId);
          const target = room.players.find((p) => p.id === asker?.targetPlayerId);
          if (!asker || !target) return;

          const guessedAnimalId = String(msg.animalId || '');
          if (!ANIMALS.some((a) => a.id === guessedAnimalId)) return;

          if (guessedAnimalId === target.secretAnimalId) {
            asker.score += 1;
            room.winnerId = asker.id;
            room.winReason = 'guessed_correctly';
            room.phase = 'round_over';
            room.pendingQuestion = null;
            room.lastEvent = {
              type: 'correct_guess',
              actorName: asker.name,
              animalId: guessedAnimalId,
              timestamp: Date.now(),
            };
          } else {
            asker.guessesLeft = Math.max(0, asker.guessesLeft - 1);
            if (!asker.wrongGuessIds.includes(guessedAnimalId)) {
              asker.wrongGuessIds.push(guessedAnimalId);
            }
            if (!asker.eliminatedAnimalIds.includes(guessedAnimalId)) {
              asker.eliminatedAnimalIds.push(guessedAnimalId);
            }
            if (asker.guessesLeft <= 0) {
              asker.isKnockedOut = true;
            }
            room.lastEvent = {
              type: asker.isKnockedOut ? 'knocked_out' : 'wrong_guess',
              actorName: asker.name,
              animalId: guessedAnimalId,
              timestamp: Date.now(),
            };
            room.pendingQuestion = null;

            const remainingActive = room.players.filter((p) => !p.isKnockedOut);
            if (remainingActive.length === 1) {
              const survivor = remainingActive[0];
              survivor.score += 1;
              room.winnerId = survivor.id;
              room.winReason = 'last_standing';
              room.phase = 'round_over';
            } else {
              if (asker.isKnockedOut) {
                reassignTargetsForActivePlayers(room);
              }
              room.turnCount += 1;
              room.currentTurnPlayerId = getNextActivePlayerId(room, playerId);
            }
          }
          broadcastRoom(room);
          break;
        }

        case 'game:sync_eliminated': {
          if (!joinedRoomCode || !playerId) return;
          const room = rooms.get(joinedRoomCode);
          if (!room || room.phase !== 'playing') return;
          const sender = room.players.find((p) => p.id === playerId);
          if (!sender || !Array.isArray(msg.animalIds)) return;
          const validIds = msg.animalIds
            .map((id: unknown) => String(id))
            .filter((id: string) => ANIMALS.some((a) => a.id === id));
          sender.eliminatedAnimalIds = Array.from(new Set(validIds));
          broadcastRoom(room);
          break;
        }

        case 'game:play_again': {
          if (!joinedRoomCode || !playerId) return;
          const room = rooms.get(joinedRoomCode);
          if (!room) return;
          const sender = room.players.find((p) => p.id === playerId);
          if (!sender?.isHost || room.players.length < 2) return;
          startNewRound(room);
          broadcastRoom(room);
          break;
        }
      }
    });

    ws.on('close', () => {
      removeFromCurrentRoom();
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT || 3000);
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Guess the Animal server listening on http://0.0.0.0:${PORT}`);
  });
}

bootstrap();
