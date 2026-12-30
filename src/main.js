import { app, BrowserWindow, ipcMain, screen, globalShortcut, safeStorage } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TikTokLiveConnection, WebcastEvent, ControlEvent, MemberMessageAction, SignConfig } from 'tiktok-live-connector';
import { LiveChat } from 'youtube-chat';
import tmi from 'tmi.js';
import './i18n.js';
import { createTikTokTracker } from './tiktok-tracker.js';
import { createValueTracker, parseCurrencyAmount } from './gift-tracker.js';
import { createApiKeyStore, normalizeApiKey } from './api-key-store.js';
import { applyEulerSignConfig } from './euler-key-config.js';

const { t, setLanguage } = globalThis.OverlayI18n;

// Low-memory defaults: remove hardware GPU allocation and cap V8 heap.
app.disableHardwareAcceleration();
app.commandLine.appendSwitch('renderer-process-limit', '1');
app.commandLine.appendSwitch('js-flags', '--max-old-space-size=64 --max-semi-space-size=4');
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('disable-domain-reliability');
app.commandLine.appendSwitch('disable-breakpad');
app.commandLine.appendSwitch('disable-features', 'MediaRouter,OptimizationHints,AutofillServerCommunication,HardwareMediaKeyHandling,MediaSessionService,Translate');

const here = path.dirname(fileURLToPath(import.meta.url));
const connections = new Map();
let win;
let clickThrough = false;
let alwaysOnTopEnabled = true;
let manualMinimize = false;
let fullscreenWatch;
let toggleShortcutReady = false;
let eulerKeyStore;
let eulerApiKey = '';
let eulerKeyPersisted = false;
let appliedEulerApiKey;

function envApiKey() {
  try { return normalizeApiKey(process.env.SIGN_API_KEY || ''); } catch { return ''; }
}

function currentEulerApiKey() {
  return eulerApiKey || envApiKey();
}

function applyEulerApiKey() {
  const nextKey = currentEulerApiKey();
  if (nextKey === appliedEulerApiKey) return;
  appliedEulerApiKey = nextKey;
  applyEulerSignConfig(SignConfig, nextKey);
}

function apiKeyStatus() {
  if (eulerApiKey) return { source: eulerKeyPersisted ? 'saved' : 'session', hasKey: true };
  if (envApiKey()) return { source: 'env', hasKey: true };
  return { source: 'anonymous', hasKey: false };
}

const send = (channel, payload) => {
  if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
};

function sourceData(source, extra = {}) {
  return { sourceId: source.id, platform: source.platform, sourceLabel: source.label, ...extra };
}

function normalizeTikTokUser(user = {}) {
  const image = user.profilePicture || user.avatarThumb || user.avatarMedium || user.avatarLarge;
  return {
    username: user.uniqueId || user.displayId || user.display_id || t('user.viewer'),
    nickname: user.nickname || user.uniqueId || user.displayId || t('name.viewer'),
    avatar: image?.urlList?.[0] || image?.url?.[0] || ''
  };
}

function publishSources() {
  send('sources:update', [...connections.values()].map(({ id, platform, label, stats }) => ({ id, platform, label, stats })));
}

function publishStats(source, updates) {
  source.stats = { ...source.stats, ...updates };
  const payload = sourceData(source, { ...source.stats });
  // Ranking arrays are large-ish; only send them when they change so that
  // like-count updates don't trigger ranking DOM work in the renderer.
  for (const key of ['topViewers', 'topGifters']) {
    if (!Object.prototype.hasOwnProperty.call(updates, key)) delete payload[key];
  }
  send('live:stats', payload);
}

function createWindow() {
  const area = screen.getPrimaryDisplay().workArea;
  win = new BrowserWindow({
    width: 460, height: Math.min(780, area.height - 70),
    x: area.x + area.width - 495, y: area.y + 35,
    minWidth: 320, minHeight: 300, transparent: true, frame: false,
    resizable: true, alwaysOnTop: true, backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(here, 'preload.cjs'), contextIsolation: true,
      nodeIntegration: false, sandbox: true, devTools: false,
      spellcheck: false, backgroundThrottling: true
    }
  });
  win.setAlwaysOnTop(true, 'screen-saver');
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  win.on('restore', () => { manualMinimize = false; reinforceOverlay(); });
  win.on('minimize', () => {
    if (!manualMinimize && alwaysOnTopEnabled) setTimeout(reinforceOverlay, 150);
  });
  win.loadFile(path.join(here, 'index.html'));
  clearInterval(fullscreenWatch);
  fullscreenWatch = setInterval(() => {
    if (win && !win.isDestroyed() && win.isMinimized() && !manualMinimize && alwaysOnTopEnabled) reinforceOverlay();
  }, 1000);
}

function reinforceOverlay() {
  if (!win || win.isDestroyed()) return;
  if (win.isMinimized()) win.restore();
  if (alwaysOnTopEnabled) win.setAlwaysOnTop(true, 'screen-saver');
  win.showInactive();
  win.moveTop();
}

function setClickThrough(enabled) {
  const next = Boolean(enabled);
  // Ctrl+Shift+X is the only way out of click-through, so never enter it if
  // that shortcut could not be registered.
  if (next && !toggleShortcutReady) {
    send('window:click-through-state', false);
    send('source:notice', { text: t('error.clickThroughShortcut') });
    return;
  }
  clickThrough = next;
  win?.setIgnoreMouseEvents(clickThrough, { forward: true });
  send('window:click-through-state', clickThrough);
  syncOpacityShortcuts(clickThrough);
  syncScrollHook(clickThrough).catch(error => console.warn('Global scroll hook unavailable:', error?.message || error));
}

// While click-through is active the window ignores the mouse, so the settings
// sliders are unreachable. Register opacity shortcuts only in that mode.
const opacityShortcuts = [
  ['CommandOrControl+Shift+Up', 'opacity', 5],
  ['CommandOrControl+Shift+Down', 'opacity', -5],
  ['CommandOrControl+Shift+Right', 'uiOpacity', 5],
  ['CommandOrControl+Shift+Left', 'uiOpacity', -5]
];

function syncOpacityShortcuts(enabled) {
  for (const [accelerator, key, delta] of opacityShortcuts) {
    if (!enabled) { globalShortcut.unregister(accelerator); continue; }
    const registered = globalShortcut.register(accelerator, () => {
      if (win && !win.isDestroyed()) win.webContents.send('settings:nudge', { key, delta });
    });
    if (!registered) console.warn(`Shortcut unavailable: ${accelerator}`);
  }
}

// While click-through is active the window ignores mouse events, so wheel input
// goes to the app underneath. A global wheel hook lets Ctrl+Shift+wheel scroll
// the chat anyway; it is started only while click-through is enabled.
let scrollHookModule = null;
let scrollHookStarted = false;

function stopScrollHook() {
  if (!scrollHookModule || !scrollHookStarted) return;
  try { scrollHookModule.uIOhook.stop(); } catch {}
  scrollHookStarted = false;
}

async function syncScrollHook(enabled) {
  if (!enabled) { stopScrollHook(); return; }
  if (!scrollHookModule) {
    try {
      const mod = await import('uiohook-napi');
      const vertical = mod.WheelDirection?.VERTICAL ?? 3;
      mod.uIOhook.on('wheel', event => {
        if (!clickThrough || !event.ctrlKey || !event.shiftKey || event.direction !== vertical) return;
        const lines = Number(event.rotation || 0) * Number(event.amount || 1);
        if (lines && win && !win.isDestroyed()) win.webContents.send('chat:scroll', { lines });
      });
      scrollHookModule = mod;
    } catch (error) {
      console.warn('Global scroll hook unavailable:', error?.message || error);
      return;
    }
  }
  if (!clickThrough || scrollHookStarted) return;
  try {
    scrollHookModule.uIOhook.start();
    scrollHookStarted = true;
  } catch (error) {
    console.warn('Global scroll hook failed to start:', error?.message || error);
  }
}

function setWindowSize(preset) {
  if (!win) return;
  const sizes = { small: [320, 420], medium: [460, 700], large: [600, 850] };
  const requested = sizes[preset] || sizes.medium;
  const area = screen.getDisplayMatching(win.getBounds()).workArea;
  const width = Math.min(requested[0], area.width);
  const height = Math.min(requested[1], area.height);
  win.setSize(width, height, true);
  const bounds = win.getBounds();
  win.setPosition(Math.min(Math.max(bounds.x, area.x), area.x + area.width - width), Math.min(Math.max(bounds.y, area.y), area.y + area.height - height), true);
}

function cleanTikTokTarget(input) {
  return String(input).trim().replace(/^https?:\/\/[^/]+\/@/, '').replace(/\/live.*$/, '').replace(/^@/, '');
}

function youtubeOptions(input) {
  const value = String(input).trim();
  const patterns = [/youtu\.be\/([\w-]{11})/, /[?&]v=([\w-]{11})/, /youtube\.com\/live\/([\w-]{11})/, /youtube\.com\/shorts\/([\w-]{11})/];
  for (const pattern of patterns) {
    const match = value.match(pattern);
    if (match) return { liveId: match[1] };
  }
  if (/^UC[\w-]+$/.test(value)) return { channelId: value };
  if (/^[\w-]{11}$/.test(value)) return { liveId: value };
  throw new Error(t('error.youtubeTarget'));
}

function cleanTwitchTarget(input) {
  return String(input).trim().replace(/^https?:\/\/(www\.)?twitch\.tv\//i, '').split(/[/?#]/)[0].replace(/^#/, '').toLowerCase();
}

async function fetchYouTubeHtml(liveId) {
  const response = await fetch(`https://www.youtube.com/watch?v=${encodeURIComponent(liveId)}&hl=en&gl=US`, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36', 'Accept-Language': 'en-US,en;q=0.9' },
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error(t('error.youtubeHttp', { status: response.status }));
  return response.text();
}

function readYouTubeIdentity(html) {
  const authorRaw = html.match(/"videoDetails"\s*:\s*\{[\s\S]{0,5000}?"author"\s*:\s*"((?:\\.|[^"\\])*)"/)?.[1]
    || html.match(/"author"\s*:\s*"((?:\\.|[^"\\])*)"/)?.[1];
  let channelName = t('label.youtubeChannel');
  if (authorRaw) try { channelName = JSON.parse(`"${authorRaw}"`); } catch { channelName = authorRaw; }
  return { isLive: /"isLiveNow"\s*:\s*true/.test(html), channelName };
}

async function updateYouTubeViewers(source) {
  if (!source.liveId || !connections.has(source.id) || source.polling) return;
  source.polling = true;
  try {
    const html = await fetchYouTubeHtml(source.liveId);
    const identity = readYouTubeIdentity(html);
    const nextLabel = `YouTube Live · ${identity.channelName}`;
    if (source.label !== nextLabel) { source.label = nextLabel; publishSources(); }
    const viewerMatch = html.match(/"concurrentViewers"\s*:\s*"(\d+)"/)
      || html.match(/\\"concurrentViewers\\"\s*:\s*\\"(\d+)\\"/)
      || html.match(/"videoViewCountRenderer"\s*:\s*\{[\s\S]{0,1000}?"originalViewCount"\s*:\s*"(\d+)"/)
      || html.match(/"originalViewCount"\s*:\s*"(\d+)"/);
    const rollingViewers = parseYouTubeRollingNumber(html);
    const likeMatch = html.match(/"likeCount"\s*:\s*"(\d+)"/)
      || html.match(/"label"\s*:\s*"([\d.,KMkm]+)\s+(?:likes?|suka)"/i)
      || html.match(/\\"label\\"\s*:\s*\\"([\d.,]+)\s+(?:likes?|suka)\\"/i);
    const updates = {};
    if (viewerMatch) updates.viewers = Number(viewerMatch[1]);
    else if (rollingViewers !== null) updates.viewers = rollingViewers;
    if (likeMatch) updates.likes = parsePublicCount(likeMatch[1]);
    if (Object.keys(updates).length) publishStats(source, updates);
  } catch {
    // Keep the last valid value; YouTube may temporarily throttle page requests.
  } finally {
    source.polling = false;
  }
}

// YouTube sometimes renders the viewer count as vertically shifted characters.
// Each 20px step selects one child; digits repeat after 0 for a smooth animation.
function parseYouTubeRollingNumber(html) {
  const host = html.match(/<yt-animated-rolling-number\b[^>]*>[\s\S]*?<\/yt-animated-rolling-number>/i)?.[0];
  if (!host) return null;
  const chars = [...host.matchAll(/<animated-rolling-character\b[^>]*style="[^"]*margin-top:\s*(-?\d+(?:\.\d+)?)px[^"]*"[^>]*>([\s\S]*?)<\/animated-rolling-character>/gi)];
  if (!chars.length) return null;
  const value = chars.map(([, offset, body]) => {
    const items = [...body.matchAll(/<div[^>]*>([\s\S]*?)<\/div>/gi)].map(x => x[1].replace(/<[^>]+>/g, '').replace(/&nbsp;|&#160;/gi, ' ').trim());
    const index = Math.round(Math.abs(Number(offset)) / 20);
    return items[index] ?? '';
  }).join('');
  const digits = value.replace(/\D/g, '');
  return digits ? Number(digits) : null;
}

function parsePublicCount(input) {
  const value = String(input || '').trim().toUpperCase().replace(/\s/g, '');
  const suffix = value.endsWith('K') ? 1e3 : value.endsWith('M') ? 1e6 : 1;
  const number = Number(value.replace(/[KM]$/, '').replace(/(?<=\d)[.,](?=\d{3}(?:\D|$))/g, '').replace(',', '.'));
  return Number.isFinite(number) ? Math.round(number * suffix) : 0;
}

async function updateTwitchViewers(source) {
  if (!connections.has(source.id) || source.polling) return;
  source.polling = true;
  try {
    const response = await fetch('https://gql.twitch.tv/gql', {
      method: 'POST',
      headers: { 'Client-ID': 'kimne78kx3ncx6brgo4mv6wki5h1ko', 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'query($login:String!){user(login:$login){stream{viewersCount}}}', variables: { login: source.channel } }),
      signal: AbortSignal.timeout(10000)
    });
    const payload = await response.json();
    const viewers = payload?.data?.user?.stream?.viewersCount;
    publishStats(source, { viewers: Number.isFinite(viewers) ? viewers : 0 });
  } catch {
    // Keep the last valid value when Twitch temporarily rejects the public request.
  } finally {
    source.polling = false;
  }
}

async function connectTikTok(target) {
  const username = cleanTikTokTarget(target);
  if (!username) throw new Error(t('error.tiktokUsername'));
  const source = {
    id: `tiktok:${username.toLowerCase()}`,
    platform: 'tiktok',
    label: `@${username}`,
    stats: { viewers: null, likes: 0, topViewers: [], topGifters: [] },
    tracker: createTikTokTracker(username)
  };
  if (connections.has(source.id)) throw new Error(t('error.tiktokConnected'));
  applyEulerApiKey();
  const apiKey = currentEulerApiKey();
  const client = new TikTokLiveConnection(username, {
    processInitialData: true,
    fetchRoomInfoOnConnect: true,
    ...(apiKey ? { signApiKey: apiKey } : {})
  });
  let stopped = false;
  let connectedReady = false;
  source.stop = async () => { stopped = true; try { await client.disconnect(); } catch {} };
  connections.set(source.id, source);

  client.on(WebcastEvent.CHAT, data => {
    const comment = data.comment || data.content || '';
    const emotes = (data.emotes || []).map(item => item.emote || item).map(emote => ({
      type: 'image',
      url: emote.image?.urlList?.[0] || emote.image?.url?.[0] || emote.emoteImageUrl || '',
      alt: emote.uuid || emote.emoteId || 'emote'
    })).filter(part => part.url);
    send('live:chat', sourceData(source, { ...normalizeTikTokUser(data.user), comment, parts: [{ type: 'text', text: comment }, ...emotes] }));
  });
  client.on(WebcastEvent.EMOTE, data => {
    const parts = (data.emoteList || data.emotes || []).map(item => item.emote || item).map(emote => ({
      type: 'image', url: emote.image?.urlList?.[0] || emote.image?.url?.[0] || emote.emoteImageUrl || '', alt: emote.uuid || emote.emoteId || 'emote'
    })).filter(part => part.url);
    if (parts.length) send('live:chat', sourceData(source, { ...normalizeTikTokUser(data.user), comment: t('chat.emote'), parts }));
  });
  client.on(WebcastEvent.MEMBER, data => {
    if (!data.user) return;
    // Subscription notices are not joins; don't announce them as joins or reset like state.
    if (data.action === MemberMessageAction.MEMBER_MESSAGE_ACTION_SUBSCRIBED) return;
    const user = normalizeTikTokUser(data.user);
    source.tracker.onJoin(data.user);
    send('live:member', sourceData(source, user));
    if (connectedReady) send('live:activity', sourceData(source, { type: 'join', ...user }));
  });
  client.on(WebcastEvent.ROOM_USER, data => {
    const ranks = data.ranks ?? data.ranksList ?? data.topViewers ?? [];
    publishStats(source, {
      viewers: Number(data.viewerCount ?? data.total ?? 0),
      topViewers: source.tracker.topViewers(ranks, normalizeTikTokUser)
    });
  });
  client.on(WebcastEvent.LIKE, data => {
    publishStats(source, { likes: Number(data.total ?? data.totalLikeCount ?? 0) });
    if (!connectedReady || !data.user || !source.tracker.shouldAnnounceLike(data.user)) return;
    send('live:activity', sourceData(source, { type: 'like', ...normalizeTikTokUser(data.user) }));
  });
  client.on(WebcastEvent.GIFT, data => {
    const giftType = data.giftDetails?.giftType ?? data.gift?.type;
    if (giftType === 1 && !data.repeatEnd) return;
    const user = normalizeTikTokUser(data.user);
    const amount = Number(data.repeatCount || data.comboCount || 1) || 1;
    const giftName = data.giftDetails?.giftName || data.gift?.name || t('label.gift');
    const image = data.giftDetails?.giftPictureUrl || data.gift?.image?.urlList?.[0] || data.gift?.icon?.urlList?.[0] || '';
    // TikTok's gift diamondCount is the coin cost of the gift.
    const coins = Number(data.giftDetails?.diamondCount ?? data.gift?.diamondCount ?? 0) * amount;
    const topGifters = source.tracker.addGift(data.user, user, coins);
    if (topGifters) publishStats(source, { topGifters: topGifters.map(gifter => ({ ...gifter, platform: 'tiktok' })) });
    send('live:activity', sourceData(source, { type: 'gift', ...user, giftName, amount, image }));
  });
  client.on(WebcastEvent.SHARE, data => send('live:activity', sourceData(source, { type: 'share', ...normalizeTikTokUser(data.user) })));
  client.on(WebcastEvent.FOLLOW, data => send('live:activity', sourceData(source, { type: 'follow', ...normalizeTikTokUser(data.user) })));
  client.on(WebcastEvent.STREAM_END, () => removeSource(source.id, t('notice.tiktokEnded')));
  client.on(ControlEvent.DISCONNECTED, () => { if (!stopped) removeSource(source.id, t('notice.tiktokDisconnected')); });
  client.on('error', data => {
    const message = data?.exception?.message || data?.info || t('error.tiktokGeneric');
    send('source:error', sourceData(source, { error: String(message) }));
  });

  try { await client.connect(); } catch (error) { connections.delete(source.id); throw error; }
  connectedReady = true;
  return source;
}

async function connectYouTube(target) {
  const options = youtubeOptions(target);
  let identity = null;
  if (options.liveId) {
    identity = readYouTubeIdentity(await fetchYouTubeHtml(options.liveId));
    if (!identity.isLive) throw new Error(t('error.youtubeNotLive'));
  }
  const label = `YouTube Live · ${identity?.channelName || t('label.connecting')}`;
  const id = `youtube:${options.liveId || options.channelId}`;
  if (connections.has(id)) throw new Error(t('error.youtubeConnected'));
  const source = { id, platform: 'youtube', label, stats: { viewers: null, topGifters: [] }, liveId: options.liveId || null, gifters: createValueTracker() };
  const client = new LiveChat(options);
  source.stop = async () => { clearInterval(source.poller); client.stop(); };
  connections.set(id, source);
  client.on('start', liveId => {
    source.liveId = liveId; publishSources();
    updateYouTubeViewers(source);
    source.poller = setInterval(() => updateYouTubeViewers(source), 10000);
  });
  client.on('chat', item => {
    const user = { username: item.author?.channelId || 'youtube-user', nickname: item.author?.name || t('name.youtubeViewer'), avatar: item.author?.thumbnail?.url || '' };
    const parts = (item.message || []).map(part => part.url
      ? { type: 'image', url: part.url, alt: part.alt || part.emojiText || 'emoji' }
      : { type: 'text', text: part.text || '' });
    const comment = (item.message || []).map(part => part.text ?? part.emojiText ?? part.alt ?? '').join('');
    if (item.superchat) {
      send('live:activity', sourceData(source, { type: 'superchat', ...user, amountText: item.superchat.amount, comment, parts, stickerUrl: item.superchat.sticker?.url || '' }));
      const parsed = parseCurrencyAmount(item.superchat.amount);
      if (parsed) {
        const gifterKey = item.author?.channelId || item.author?.name || user.username;
        const topGifters = source.gifters.add(gifterKey, user, parsed.value, parsed.template);
        if (topGifters) publishStats(source, { topGifters: topGifters.map(gifter => ({ ...gifter, platform: 'youtube' })) });
      }
    }
    else if (item.isMembership) send('live:activity', sourceData(source, { type: 'membership', ...user, comment, parts }));
    else send('live:chat', sourceData(source, { ...user, comment: comment || t('chat.emoji'), parts }));
  });
  client.on('end', reason => removeSource(id, reason || t('notice.youtubeEnded')));
  client.on('error', error => send('source:error', sourceData(source, { error: String(error?.message || error) })));
  const ok = await client.start();
  if (!ok) { connections.delete(id); throw new Error(t('error.youtubeNotFound')); }
  return source;
}

async function connectTwitch(target) {
  const channel = cleanTwitchTarget(target);
  if (!channel) throw new Error(t('error.twitchChannel'));
  const source = { id: `twitch:${channel}`, platform: 'twitch', label: `#${channel}`, channel, stats: { viewers: null, topGifters: [] }, gifters: createValueTracker({ host: channel }) };
  if (connections.has(source.id)) throw new Error(t('error.twitchConnected'));
  const client = new tmi.Client({ connection: { secure: true, reconnect: true }, channels: [channel] });
  source.stop = async () => { clearInterval(source.poller); try { await client.disconnect(); } catch {} };
  connections.set(source.id, source);
  client.on('message', (_channel, tags, message, self) => {
    if (self) return;
    send('live:chat', sourceData(source, { username: tags.username || 'twitch-user', nickname: tags['display-name'] || tags.username || t('name.twitchViewer'), avatar: '', comment: message }));
  });
  client.on('cheer', (_channel, tags, message) => {
    const user = { username: tags.username || '', nickname: tags['display-name'] || tags.username || t('name.twitchViewer'), avatar: '' };
    const bits = Number(tags.bits || 0);
    send('live:activity', sourceData(source, { type: 'cheer', ...user, amountText: `${bits} Bits`, comment: message }));
    if (bits > 0) {
      const gifterKey = tags.username || tags['display-name'] || '';
      const topGifters = source.gifters.add(gifterKey, user, bits);
      if (topGifters) publishStats(source, { topGifters: topGifters.map(gifter => ({ ...gifter, platform: 'twitch' })) });
    }
  });
  client.on('subscription', (_channel, username) => send('live:activity', sourceData(source, { type: 'subscription', username, nickname: username, avatar: '' })));
  try { await client.connect(); } catch (error) { connections.delete(source.id); throw error; }
  updateTwitchViewers(source);
  source.poller = setInterval(() => updateTwitchViewers(source), 15000);
  return source;
}

async function removeSource(id, reason) {
  const source = connections.get(id);
  if (!source) return;
  connections.delete(id);
  try { await source.stop?.(); } catch {}
  publishSources();
  if (reason) send('source:notice', { text: `${source.label}: ${reason}` });
}

async function disconnectAll() {
  await Promise.all([...connections.keys()].map(id => removeSource(id)));
}

ipcMain.handle('source:connect', async (_event, payload) => {
  try {
    const { platform, target } = payload || {};
    const connector = { tiktok: connectTikTok, youtube: connectYouTube, twitch: connectTwitch }[platform];
    if (!connector) throw new Error(t('error.platform'));
    const source = await connector(target);
    publishSources();
    return { ok: true, source: { id: source.id, platform: source.platform, label: source.label } };
  } catch (error) {
    return { ok: false, error: error?.message || String(error) };
  }
});
ipcMain.handle('source:disconnect', (_event, id) => removeSource(id));
ipcMain.handle('source:disconnect-all', disconnectAll);
ipcMain.handle('settings:api-key-status', () => apiKeyStatus());
ipcMain.handle('settings:api-key-save', (_event, rawKey) => {
  try {
    const key = normalizeApiKey(rawKey);
    if (!key) return { ok: false, error: t('settings.apiKeyEmpty') };
    const { persisted } = eulerKeyStore.save(key);
    eulerApiKey = key;
    eulerKeyPersisted = persisted;
    applyEulerApiKey();
    return { ok: true, ...apiKeyStatus() };
  } catch (error) {
    return { ok: false, error: t(error?.code === 'INVALID_API_KEY' ? 'settings.apiKeyInvalid' : 'settings.apiKeySaveError') };
  }
});
ipcMain.handle('settings:api-key-clear', () => {
  try {
    eulerKeyStore?.clear();
    eulerApiKey = '';
    eulerKeyPersisted = false;
    applyEulerApiKey();
    return { ok: true, ...apiKeyStatus() };
  } catch {
    return { ok: false, error: t('settings.apiKeySaveError') };
  }
});
ipcMain.on('settings:language', (_event, language) => setLanguage(language));
ipcMain.on('window:close', () => win?.close());
ipcMain.on('window:minimize', () => { manualMinimize = true; win?.minimize(); });
ipcMain.on('window:click-through', (_e, enabled) => setClickThrough(enabled));
ipcMain.on('window:top', (_e, enabled) => {
  alwaysOnTopEnabled = Boolean(enabled);
  win?.setAlwaysOnTop(alwaysOnTopEnabled, alwaysOnTopEnabled ? 'screen-saver' : 'normal');
  if (alwaysOnTopEnabled) reinforceOverlay();
});
ipcMain.on('window:size', (_e, preset) => setWindowSize(preset));

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', reinforceOverlay);
  app.whenReady().then(() => {
    eulerKeyStore = createApiKeyStore(path.join(app.getPath('userData'), 'euler-key.json'), safeStorage);
    eulerApiKey = eulerKeyStore.load();
    eulerKeyPersisted = Boolean(eulerApiKey);
    applyEulerApiKey();
    createWindow();
    toggleShortcutReady = globalShortcut.register('CommandOrControl+Shift+X', () => setClickThrough(!clickThrough));
    if (!toggleShortcutReady) console.warn('Shortcut unavailable: CommandOrControl+Shift+X (click-through disabled)');
    if (!globalShortcut.register('CommandOrControl+Shift+O', reinforceOverlay)) console.warn('Shortcut unavailable: CommandOrControl+Shift+O');
  });
  app.on('will-quit', () => { globalShortcut.unregisterAll(); stopScrollHook(); });
  app.on('window-all-closed', () => { disconnectAll(); if (process.platform !== 'darwin') app.quit(); });
}
