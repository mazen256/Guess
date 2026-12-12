import React, { useState } from 'react';
import {
  Check,
  Copy,
  Crown,
  Link2,
  Play,
  RefreshCw,
  Smartphone,
  UserCheck,
  Users,
  Wifi,
} from 'lucide-react';
import { t } from '../data/i18n';
import { Language, RoomSummary } from '../types/game';
import { SyncedRoomState } from '../utils/localMultiplayer';
import { soundEngine } from '../utils/sound';
import { JungleHeader } from './JungleHeader';

interface LocalLobbyProps {
  lang: Language;
  playerName: string;
  myPlayerId: string;
  soundEnabled: boolean;
  darkMode: boolean;
  wsConnected: boolean;
  wsError: string | null;
  customHost: string;
  openRooms: RoomSummary[];
  activeRoom: SyncedRoomState | null;
  p2pStatus: 'idle' | 'hosting' | 'joining' | 'connected';
  p2pInviteCode: string;
  p2pReplyCode: string;
  p2pError: string | null;
  onChangeCustomHost: (host: string) => void;
  onReconnectWs: () => void;
  onRefreshRooms: () => void;
  onCreateRoom: () => void;
  onJoinRoom: (code: string) => void;
  onLeaveRoom: () => void;
  onStartRoomMatch: () => void;
  onP2PHostCreate: () => void;
  onP2PHostAcceptReply: (replyCode: string) => void;
  onP2PGuestAcceptOffer: (offerCode: string) => void;
  onP2PReset: () => void;
  onStartPassPlay: (playerNames: string[]) => void;
  onToggleSound: () => void;
  onToggleDarkMode: () => void;
  onOpenSettings: () => void;
  onBack: () => void;
}

export const LocalLobby: React.FC<LocalLobbyProps> = ({
  lang,
  playerName,
  myPlayerId,
  soundEnabled,
  darkMode,
  wsConnected,
  wsError,
  customHost,
  openRooms,
  activeRoom,
  p2pStatus,
  p2pInviteCode,
  p2pReplyCode,
  p2pError,
  onChangeCustomHost,
  onReconnectWs,
  onRefreshRooms,
  onCreateRoom,
  onJoinRoom,
  onLeaveRoom,
  onStartRoomMatch,
  onP2PHostCreate,
  onP2PHostAcceptReply,
  onP2PGuestAcceptOffer,
  onP2PReset,
  onStartPassPlay,
  onToggleSound,
  onToggleDarkMode,
  onOpenSettings,
  onBack,
}) => {
  const [tab, setTab] = useState<'wifi' | 'p2p' | 'pass'>('wifi');
  const [joinCode, setJoinCode] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [p2pInput, setP2pInput] = useState('');
  const [passCount, setPassCount] = useState<2 | 3>(2);
  const [passNames, setPassNames] = useState<string[]>([
    playerName.trim() || (lang === 'ar' ? 'اللاعب ١' : 'Player 1'),
    lang === 'ar' ? 'اللاعب ٢' : 'Player 2',
    lang === 'ar' ? 'اللاعب ٣' : 'Player 3',
  ]);

  const copyText = (text: string, key: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    soundEngine.playPop();
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const isHost = activeRoom?.players.some((p) => p.id === myPlayerId && p.isHost) ?? false;

  return (
    <div className="min-h-dvh flex flex-col bg-[#E3F2FD] dark:bg-[#0F172A] transition-colors">
      <JungleHeader
        lang={lang}
        soundEnabled={soundEnabled}
        darkMode={darkMode}
        onToggleSound={onToggleSound}
        onToggleDarkMode={onToggleDarkMode}
        onOpenSettings={onOpenSettings}
        onBack={() => {
          soundEngine.playPop();
          if (activeRoom) onLeaveRoom();
          onBack();
        }}
        compact
      />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 -mt-7 pb-8 z-10">
        <div className="bg-white dark:bg-slate-900 rounded-[28px] p-4 sm:p-6 shadow-[0_14px_34px_rgba(22,122,198,0.12)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.45)] border border-white dark:border-slate-800">
          <div className="mb-4">
            <h2 className="text-2xl font-black text-[#2C3540] dark:text-slate-100">{t(lang, 'lobbyTitle')}</h2>
            <p className="text-sm font-bold text-[#64748B] dark:text-slate-400 mt-0.5">{t(lang, 'lobbySub')}</p>
          </div>

          {/* If already inside an active Wi-Fi / Hotspot waiting room */}
          {activeRoom ? (
            <div className="space-y-4">
              {/* Big 4-Digit Room Code Card */}
              <div className="rounded-2xl bg-[#EEF6FD] dark:bg-slate-800 border-2 border-[#C6E2FA] dark:border-slate-700 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-extrabold text-[#64748B] dark:text-slate-400 tracking-wider">
                    {t(lang, 'roomCodeLabel')}
                  </div>
                  <div className="text-4xl font-black text-[#146BB0] dark:text-sky-400 tracking-[0.22em] tabular-nums">
                    {activeRoom.code}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(activeRoom.code, 'roomcode')}
                  className="btn-3d btn-3d-blue px-4 py-2.5 rounded-xl text-white font-extrabold text-sm flex items-center gap-2 cursor-pointer"
                >
                  {copiedKey === 'roomcode' ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{t(lang, 'copied')}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>{t(lang, 'copyCode')}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Players List (max 3) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-extrabold text-[#374151] dark:text-slate-200">
                    {t(lang, 'playersInRoom')}
                  </span>
                  <span className="text-sm font-black text-[#146BB0] dark:text-sky-400 tabular-nums">
                    {activeRoom.players.length} / 3
                  </span>
                </div>

                <div className="space-y-2">
                  {[0, 1, 2].map((slotIdx) => {
                    const p = activeRoom.players[slotIdx];
                    if (p) {
                      return (
                        <div
                          key={p.id}
                          className="flex items-center justify-between px-4 py-3 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-[#2794E6] text-white font-black flex items-center justify-center">
                              {p.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-extrabold text-[#1F2937] dark:text-slate-100">
                              {p.name} {p.id === myPlayerId ? (lang === 'ar' ? '(أنت)' : '(You)') : ''}
                            </span>
                          </div>
                          {p.isHost && (
                            <span className="inline-flex items-center gap-1 text-xs font-black text-[#D97706] dark:text-amber-400">
                              <Crown className="w-4 h-4" />
                              {t(lang, 'hostBadge')}
                            </span>
                          )}
                        </div>
                      );
                    }
                    return (
                      <div
                        key={slotIdx}
                        className="flex items-center justify-between px-4 py-3 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 text-sm font-bold"
                      >
                        <span>
                          {lang === 'ar'
                            ? `مقعد فارغ ${slotIdx + 1}`
                            : `Open Player Slot ${slotIdx + 1}`}
                        </span>
                        <Users className="w-4 h-4 opacity-50" />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Rule Info for 2P vs 3P */}
              <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-4 py-3 text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-200">
                {activeRoom.players.length === 3 ? t(lang, 'cycleRuleInfo') : t(lang, 'duelRuleInfo')}
              </div>

              {/* Start or Waiting Controls */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                {isHost ? (
                  <button
                    type="button"
                    disabled={activeRoom.players.length < 2}
                    onClick={() => {
                      soundEngine.playPop();
                      onStartRoomMatch();
                    }}
                    className="btn-3d btn-3d-green flex-1 py-3.5 px-5 rounded-2xl text-white font-black text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Play className="w-5 h-5 fill-white" />
                    <span>
                      {activeRoom.players.length < 2
                        ? t(lang, 'needTwoPlayers')
                        : t(lang, 'startMatch')}
                    </span>
                  </button>
                ) : (
                  <div className="flex-1 py-3.5 px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-extrabold text-sm text-center">
                    {t(lang, 'waitingForHost')}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    onLeaveRoom();
                  }}
                  className="btn-3d btn-3d-coral py-3.5 px-5 rounded-2xl text-white font-extrabold text-base cursor-pointer"
                >
                  {t(lang, 'leaveRoom')}
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* 3 Connection Mode Tabs */}
              <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-[#EFF5FB] dark:bg-slate-800 rounded-2xl mb-5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setTab('wifi');
                  }}
                  className={`py-2.5 px-2 rounded-xl text-xs sm:text-sm font-extrabold flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    tab === 'wifi'
                      ? 'bg-[#1D84D4] text-white shadow-sm'
                      : 'text-[#52657A] dark:text-slate-300 hover:text-[#1F2937] dark:hover:text-white'
                  }`}
                >
                  <Wifi className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t(lang, 'tabWifiRoom')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setTab('p2p');
                  }}
                  className={`py-2.5 px-2 rounded-xl text-xs sm:text-sm font-extrabold flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    tab === 'p2p'
                      ? 'bg-[#E57828] text-white shadow-sm'
                      : 'text-[#52657A] dark:text-slate-300 hover:text-[#1F2937] dark:hover:text-white'
                  }`}
                >
                  <Link2 className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t(lang, 'tabOfflineP2P')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setTab('pass');
                  }}
                  className={`py-2.5 px-2 rounded-xl text-xs sm:text-sm font-extrabold flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    tab === 'pass'
                      ? 'bg-[#604677] text-white shadow-sm'
                      : 'text-[#52657A] dark:text-slate-300 hover:text-[#1F2937] dark:hover:text-white'
                  }`}
                >
                  <Smartphone className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t(lang, 'tabPassPlay')}</span>
                </button>
              </div>

              {/* TAB 1: Wi-Fi / Hotspot Local Room Server */}
              {tab === 'wifi' && (
                <div className="space-y-5">
                  {wsError && (
                    <div className="rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-4 py-3 text-sm font-bold text-red-700 dark:text-red-300">
                      {wsError === 'ROOM_FULL'
                        ? t(lang, 'roomFull')
                        : wsError === 'NOT_FOUND'
                          ? t(lang, 'roomNotFound')
                          : t(lang, 'wsError')}
                    </div>
                  )}

                  {/* Create & Join Controls */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <button
                      type="button"
                      disabled={!wsConnected}
                      onClick={() => {
                        soundEngine.playPop();
                        onCreateRoom();
                      }}
                      className="btn-3d btn-3d-blue rounded-2xl py-4 px-5 text-white font-black text-lg flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer"
                    >
                      <Wifi className="w-5 h-5" />
                      <span>{t(lang, 'createRoom')}</span>
                    </button>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (joinCode.trim().length >= 4 && wsConnected) {
                          soundEngine.playPop();
                          onJoinRoom(joinCode.trim());
                        }
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder={t(lang, 'roomCodePlaceholder')}
                        className="flex-1 min-w-0 px-4 py-3 rounded-2xl bg-[#F4F8FC] dark:bg-slate-800 border-2 border-[#D7E6F5] dark:border-slate-700 focus:border-[#1D84D4] dark:focus:border-sky-400 focus:bg-white dark:focus:bg-slate-800 focus:outline-none text-center font-black text-lg text-[#1F2937] dark:text-slate-100 tracking-widest tabular-nums"
                      />
                      <button
                        type="submit"
                        disabled={!wsConnected || joinCode.length < 4}
                        className="btn-3d btn-3d-green px-5 rounded-2xl text-white font-black text-base disabled:opacity-45 cursor-pointer"
                      >
                        {t(lang, 'join')}
                      </button>
                    </form>
                  </div>

                  {/* Auto-Discovered Open Local Rooms */}
                  <div className="rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-black text-[#374151] dark:text-slate-200">{t(lang, 'nearbyRooms')}</h3>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playPop();
                          onRefreshRooms();
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#146BB0] dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>{t(lang, 'refresh')}</span>
                      </button>
                    </div>

                    {openRooms.length === 0 ? (
                      <p className="text-sm font-bold text-slate-400 dark:text-slate-500 text-center py-4">
                        {t(lang, 'noRoomsFound')}
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {openRooms.map((rm) => (
                          <div
                            key={rm.code}
                            className="flex items-center justify-between bg-white dark:bg-slate-900 rounded-xl p-3 border border-slate-200 dark:border-slate-700"
                          >
                            <div>
                              <div className="font-black text-[#1F2937] dark:text-slate-100 text-sm flex items-center gap-2">
                                <span>{rm.hostName}</span>
                                <span className="text-[#146BB0] dark:text-sky-400 tabular-nums">#{rm.code}</span>
                              </div>
                              <div className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                                {rm.playerCount} / {rm.maxPlayers}{' '}
                                {lang === 'ar' ? 'لاعبين' : 'players'}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playPop();
                                onJoinRoom(rm.code);
                              }}
                              className="btn-3d btn-3d-orange px-4 py-2 rounded-xl text-white font-black text-sm cursor-pointer"
                            >
                              {t(lang, 'join')}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Optional Local Hotspot Host IP */}
                  <div className="pt-1">
                    <label className="block text-xs font-extrabold text-[#64748B] dark:text-slate-400 mb-1">
                      {t(lang, 'hostIpLabel')}
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={customHost}
                        onChange={(e) => onChangeCustomHost(e.target.value)}
                        placeholder="192.168.43.1:3000"
                        dir="ltr"
                        className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-[#F4F8FC] dark:bg-slate-800 border border-[#D7E6F5] dark:border-slate-700 text-sm font-bold text-[#374151] dark:text-slate-100 focus:outline-none focus:border-[#1D84D4]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playPop();
                          onReconnectWs();
                        }}
                        className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-extrabold text-xs cursor-pointer whitespace-nowrap"
                      >
                        {t(lang, 'p2pConnect')}
                      </button>
                    </div>
                    <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 mt-1">
                      {t(lang, 'hostIpHint')}
                    </p>
                  </div>
                </div>
              )}

              {/* TAB 2: Pure Offline WebRTC P2P (Zero Server / Zero Internet) */}
              {tab === 'p2p' && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800/60 p-4">
                    <h3 className="text-base font-black text-orange-950 dark:text-orange-200">{t(lang, 'p2pTitle')}</h3>
                    <p className="text-xs sm:text-sm font-bold text-orange-800/90 dark:text-orange-300/90 mt-1">
                      {t(lang, 'p2pSub')}
                    </p>
                  </div>

                  {p2pError && (
                    <div className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 p-3 text-xs sm:text-sm font-bold text-red-700 dark:text-red-300">
                      {p2pError}
                    </div>
                  )}

                  {p2pStatus === 'idle' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playPop();
                          setP2pInput('');
                          onP2PHostCreate();
                        }}
                        className="btn-3d btn-3d-orange py-4 px-5 rounded-2xl text-white font-black text-base cursor-pointer"
                      >
                        {t(lang, 'p2pHostBtn')}
                      </button>

                      <div className="space-y-2 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3.5">
                        <div className="text-xs font-extrabold text-[#475569] dark:text-slate-300">
                          {t(lang, 'p2pStep1Guest')}
                        </div>
                        <textarea
                          rows={2}
                          value={p2pInput}
                          onChange={(e) => setP2pInput(e.target.value)}
                          placeholder={t(lang, 'p2pPastePlaceholder')}
                          dir="ltr"
                          className="w-full p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#E57828]"
                        />
                        <button
                          type="button"
                          disabled={!p2pInput.trim()}
                          onClick={() => {
                            soundEngine.playPop();
                            onP2PGuestAcceptOffer(p2pInput);
                          }}
                          className="btn-3d btn-3d-blue w-full py-2.5 rounded-xl text-white font-black text-sm disabled:opacity-45 cursor-pointer"
                        >
                          {t(lang, 'p2pGenerateReply')}
                        </button>
                      </div>
                    </div>
                  )}

                  {p2pStatus === 'hosting' && (
                    <div className="space-y-4">
                      <div className="rounded-2xl bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
                        <div className="text-xs font-extrabold text-[#475569] dark:text-slate-300">
                          {t(lang, 'p2pStep1Host')}
                        </div>
                        {p2pInviteCode ? (
                          <div className="flex gap-2">
                            <input
                              readOnly
                              value={p2pInviteCode}
                              dir="ltr"
                              className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-600 dark:text-slate-300"
                            />
                            <button
                              type="button"
                              onClick={() => copyText(p2pInviteCode, 'invite')}
                              className="btn-3d btn-3d-blue px-4 rounded-xl text-white font-black text-xs flex items-center gap-1.5 cursor-pointer"
                            >
                              {copiedKey === 'invite' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                              <span>{copiedKey === 'invite' ? t(lang, 'copied') : t(lang, 'copyCode')}</span>
                            </button>
                          </div>
                        ) : (
                          <div className="text-xs font-bold text-slate-400">{t(lang, 'p2pWaiting')}</div>
                        )}
                      </div>

                      <div className="rounded-2xl bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
                        <div className="text-xs font-extrabold text-[#475569] dark:text-slate-300">
                          {t(lang, 'p2pStep2Host')}
                        </div>
                        <textarea
                          rows={2}
                          value={p2pInput}
                          onChange={(e) => setP2pInput(e.target.value)}
                          placeholder={t(lang, 'p2pPastePlaceholder')}
                          dir="ltr"
                          className="w-full p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#2AA831]"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={!p2pInput.trim()}
                            onClick={() => {
                              soundEngine.playPop();
                              onP2PHostAcceptReply(p2pInput);
                            }}
                            className="btn-3d btn-3d-green flex-1 py-2.5 rounded-xl text-white font-black text-sm disabled:opacity-45 cursor-pointer"
                          >
                            {t(lang, 'p2pConnect')}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playPop();
                              onP2PReset();
                            }}
                            className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-extrabold text-sm cursor-pointer"
                          >
                            {t(lang, 'cancel')}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {p2pStatus === 'joining' && (
                    <div className="rounded-2xl bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 space-y-3">
                      <div className="text-xs font-extrabold text-[#475569] dark:text-slate-300">
                        {t(lang, 'p2pStep2Guest')}
                      </div>
                      <div className="flex gap-2">
                        <input
                          readOnly
                          value={p2pReplyCode}
                          dir="ltr"
                          className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-600 dark:text-slate-300"
                        />
                        <button
                          type="button"
                          onClick={() => copyText(p2pReplyCode, 'reply')}
                          className="btn-3d btn-3d-orange px-4 rounded-xl text-white font-black text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          {copiedKey === 'reply' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          <span>{copiedKey === 'reply' ? t(lang, 'copied') : t(lang, 'copyCode')}</span>
                        </button>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs font-bold text-[#146BB0] dark:text-sky-400">{t(lang, 'connecting')}</span>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playPop();
                            onP2PReset();
                          }}
                          className="text-xs font-extrabold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                        >
                          {t(lang, 'cancel')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: Same-Device Pass & Play (2 or 3 Players Offline) */}
              {tab === 'pass' && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 p-4">
                    <h3 className="text-base font-black text-purple-950 dark:text-purple-200">{t(lang, 'passPlayTitle')}</h3>
                    <p className="text-xs sm:text-sm font-bold text-purple-900/80 dark:text-purple-300/90 mt-1">
                      {t(lang, 'passPlaySub')}
                    </p>
                  </div>

                  {/* 2 or 3 players toggle */}
                  <div>
                    <div className="text-xs font-extrabold text-[#64748B] dark:text-slate-400 mb-2">
                      {t(lang, 'playerCountLabel')}
                    </div>
                    <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                      {([2, 3] as const).map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => {
                            soundEngine.playPop();
                            setPassCount(cnt);
                          }}
                          className={`py-2.5 rounded-lg text-sm font-black transition-colors cursor-pointer ${
                            passCount === cnt
                              ? 'bg-[#604677] text-white shadow-sm'
                              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {cnt === 2 ? t(lang, 'players2') : t(lang, 'players3')}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Player Names */}
                  <div className="space-y-2.5">
                    {Array.from({ length: passCount }).map((_, idx) => (
                      <div key={idx} className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-[#604677] text-white font-black flex items-center justify-center shrink-0">
                          {idx + 1}
                        </div>
                        <input
                          type="text"
                          maxLength={20}
                          value={passNames[idx]}
                          onChange={(e) => {
                            const next = [...passNames];
                            next[idx] = e.target.value;
                            setPassNames(next);
                          }}
                          placeholder={`${t(lang, 'playerLabel')} ${idx + 1}`}
                          className="flex-1 min-w-0 px-4 py-2.5 rounded-xl bg-[#F4F8FC] dark:bg-slate-800 border-2 border-[#D7E6F5] dark:border-slate-700 focus:border-[#604677] dark:focus:border-purple-400 focus:bg-white dark:focus:bg-slate-800 focus:outline-none font-extrabold text-sm text-[#1F2937] dark:text-slate-100"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-3.5 py-2.5 text-xs font-bold text-amber-900 dark:text-amber-200">
                    {passCount === 3 ? t(lang, 'cycleRuleInfo') : t(lang, 'duelRuleInfo')}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      const names = passNames
                        .slice(0, passCount)
                        .map((n, i) => n.trim() || `${t(lang, 'playerLabel')} ${i + 1}`);
                      onStartPassPlay(names);
                    }}
                    className="btn-3d btn-3d-purple w-full py-4 rounded-2xl text-white font-black text-lg flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <UserCheck className="w-5 h-5" />
                    <span>{t(lang, 'startPassPlay')}</span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
};
