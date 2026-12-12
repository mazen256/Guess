import type {
  GamePhase,
  PendingQuestion,
  PlayerProfile,
  QuestionLogEntry,
  RoomSummary,
  TraitQuestion,
} from '../types/game';

export interface SyncedRoomState {
  code: string;
  phase: 'lobby' | GamePhase;
  currentTurnPlayerId: string | null;
  pendingQuestion: PendingQuestion | null;
  questionLog: QuestionLogEntry[];
  winnerId: string | null;
  winReason: 'guessed_correctly' | 'last_standing' | null;
  lastEvent: { type: string; actorName: string; animalId?: string; timestamp: number } | null;
  turnCount: number;
  players: PlayerProfile[];
}

export interface LocalWsHandlers {
  onOpen?: () => void;
  onClose?: () => void;
  onError?: (code: string, message: string) => void;
  onRoomList?: (rooms: RoomSummary[]) => void;
  onJoined?: (playerId: string, code: string) => void;
  onRoomState?: (room: SyncedRoomState) => void;
}

export function buildWsUrl(customHost?: string): string {
  if (customHost && customHost.trim()) {
    const cleaned = customHost.trim().replace(/^https?:\/\//i, '').replace(/^wss?:\/\//i, '');
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${cleaned.replace(/\/+$/, '')}/ws`;
  }
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/ws`;
}

export class LocalWsClient {
  private ws: WebSocket | null = null;
  private handlers: LocalWsHandlers = {};

  public connect(customHost: string | undefined, handlers: LocalWsHandlers) {
    this.disconnect();
    this.handlers = handlers;

    try {
      const url = buildWsUrl(customHost);
      const ws = new WebSocket(url);
      this.ws = ws;

      ws.onopen = () => {
        this.handlers.onOpen?.();
        this.requestRoomList();
      };

      ws.onclose = () => {
        this.handlers.onClose?.();
      };

      ws.onerror = () => {
        this.handlers.onError?.('WS_CONNECT_FAIL', 'Could not reach local room server');
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'room:list') {
            this.handlers.onRoomList?.(data.rooms ?? []);
          } else if (data.type === 'room:joined') {
            this.handlers.onJoined?.(data.playerId, data.code);
          } else if (data.type === 'room:state') {
            this.handlers.onRoomState?.(data.room);
          } else if (data.type === 'error') {
            this.handlers.onError?.(data.code || 'ERROR', data.message || 'Error');
          }
        } catch {
          // ignore malformed messages
        }
      };
    } catch {
      this.handlers.onError?.('WS_CONNECT_FAIL', 'Invalid host address');
    }
  }

  public isOpen(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  private send(payload: Record<string, unknown>) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    }
  }

  public requestRoomList() {
    this.send({ type: 'room:list' });
  }

  public createRoom(playerName: string, playerId: string) {
    this.send({ type: 'room:create', playerName, playerId });
  }

  public joinRoom(code: string, playerName: string, playerId: string) {
    this.send({ type: 'room:join', code, playerName, playerId });
  }

  public leaveRoom() {
    this.send({ type: 'room:leave' });
  }

  public startGame() {
    this.send({ type: 'game:start' });
  }

  public selectSecret(animalId: string) {
    this.send({ type: 'game:select_secret', animalId });
  }

  public askQuestion(question: TraitQuestion) {
    this.send({ type: 'game:ask_question', question });
  }

  public answerQuestion() {
    this.send({ type: 'game:answer_question' });
  }

  public endTurn() {
    this.send({ type: 'game:end_turn' });
  }

  public finalGuess(animalId: string) {
    this.send({ type: 'game:final_guess', animalId });
  }

  public syncEliminated(animalIds: string[]) {
    this.send({ type: 'game:sync_eliminated', animalIds });
  }

  public playAgain() {
    this.send({ type: 'game:play_again' });
  }

  public disconnect() {
    if (this.ws) {
      this.ws.onopen = null;
      this.ws.onclose = null;
      this.ws.onerror = null;
      this.ws.onmessage = null;
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
  }
}

// Pure offline serverless WebRTC DataChannel peer (zero STUN / zero internet required on same Hotspot/Wi-Fi)
export class OfflineP2PPeer {
  private pc: RTCPeerConnection | null = null;
  private channel: RTCDataChannel | null = null;
  private onMessageCb: ((data: any) => void) | null = null;
  private onConnectedCb: (() => void) | null = null;
  private onDisconnectedCb: (() => void) | null = null;

  public setHandlers(handlers: {
    onMessage: (data: any) => void;
    onConnected: () => void;
    onDisconnected: () => void;
  }) {
    this.onMessageCb = handlers.onMessage;
    this.onConnectedCb = handlers.onConnected;
    this.onDisconnectedCb = handlers.onDisconnected;
  }

  private waitForIceComplete(pc: RTCPeerConnection): Promise<void> {
    return new Promise((resolve) => {
      if (pc.iceGatheringState === 'complete') {
        resolve();
        return;
      }
      const timeout = setTimeout(() => resolve(), 2500);
      pc.onicegatheringstatechange = () => {
        if (pc.iceGatheringState === 'complete') {
          clearTimeout(timeout);
          resolve();
        }
      };
      pc.onicecandidate = (ev) => {
        if (!ev.candidate) {
          clearTimeout(timeout);
          resolve();
        }
      };
    });
  }

  private attachChannel(dc: RTCDataChannel) {
    this.channel = dc;
    dc.onopen = () => {
      this.onConnectedCb?.();
    };
    dc.onclose = () => {
      this.onDisconnectedCb?.();
    };
    dc.onmessage = (ev) => {
      try {
        const parsed = JSON.parse(ev.data);
        this.onMessageCb?.(parsed);
      } catch {
        // ignore
      }
    };
  }

  public async createOfferCode(hostName: string): Promise<string> {
    this.close();
    const pc = new RTCPeerConnection({ iceServers: [] });
    this.pc = pc;

    const dc = pc.createDataChannel('guess-animal-local', { ordered: true });
    this.attachChannel(dc);

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await this.waitForIceComplete(pc);

    const payload = {
      n: hostName,
      s: pc.localDescription?.sdp || '',
      t: pc.localDescription?.type || 'offer',
    };
    return btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  }

  public async acceptOfferAndCreateReply(offerCode: string, guestName: string): Promise<{ replyCode: string; hostName: string }> {
    this.close();
    const parsed = JSON.parse(decodeURIComponent(escape(atob(offerCode.trim()))));
    if (!parsed?.s) throw new Error('Invalid offer');

    const pc = new RTCPeerConnection({ iceServers: [] });
    this.pc = pc;

    pc.ondatachannel = (ev) => {
      this.attachChannel(ev.channel);
    };

    await pc.setRemoteDescription({ type: 'offer', sdp: parsed.s });
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    await this.waitForIceComplete(pc);

    const replyPayload = {
      n: guestName,
      s: pc.localDescription?.sdp || '',
      t: pc.localDescription?.type || 'answer',
    };
    return {
      replyCode: btoa(unescape(encodeURIComponent(JSON.stringify(replyPayload)))),
      hostName: String(parsed.n || 'Host'),
    };
  }

  public async acceptReplyCode(replyCode: string): Promise<string> {
    if (!this.pc) throw new Error('No active offer');
    const parsed = JSON.parse(decodeURIComponent(escape(atob(replyCode.trim()))));
    if (!parsed?.s) throw new Error('Invalid reply');
    await this.pc.setRemoteDescription({ type: 'answer', sdp: parsed.s });
    return String(parsed.n || 'Friend');
  }

  public send(data: Record<string, unknown>) {
    if (this.channel && this.channel.readyState === 'open') {
      this.channel.send(JSON.stringify(data));
    }
  }

  public close() {
    try {
      this.channel?.close();
    } catch {
      // ignore
    }
    try {
      this.pc?.close();
    } catch {
      // ignore
    }
    this.channel = null;
    this.pc = null;
  }
}
