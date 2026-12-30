const $ = selector => document.querySelector(selector);
const i18n = globalThis.OverlayI18n;
const t = i18n.t;
let total = 0;
let startedAt = 0;
let timer;
let joinTimer;
const JOIN_BANNER_MS = 5000;
let activeSources = [];
let currentLanguage = 'en';
let showTopViewers = true;
let showTopGifters = true;
const topData = new Map();
let latestRankSourceId = null;

const format = value => new Intl.NumberFormat(i18n.getLocale(), { notation: value >= 10000 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(value || 0);
const platformName = { tiktok: 'TikTok', youtube: 'YouTube', twitch: 'Twitch' };

function avatar(data, url = data.avatar) {
  return url
    ? Object.assign(document.createElement('img'), { className: 'avatar', src: url, alt: '' })
    : Object.assign(document.createElement('div'), { className: 'avatar', textContent: (data.nickname || data.username || '?')[0].toUpperCase() });
}

function badge(platform) {
  const element = document.createElement('span');
  element.className = `platform-badge ${platform}`;
  element.textContent = platformName[platform] || platform;
  return element;
}

let followFeed = true;

function trimFeed() {
  const feed = $('#feed');
  while (feed.children.length > 60) feed.firstElementChild.remove();
  if (followFeed) feed.scrollTo({ top: feed.scrollHeight, behavior: 'instant' });
}

function richText(parts, fallback) {
  const container = document.createElement('div');
  container.className = 'rich-text';
  const usable = Array.isArray(parts) && parts.length ? parts : [{ type: 'text', text: fallback || '' }];
  usable.forEach(part => {
    if (part.type === 'image' && part.url) {
      const image = document.createElement('img');
      image.className = 'chat-emoji'; image.src = part.url; image.alt = part.alt || 'emoji'; image.title = part.alt || '';
      container.append(image);
    } else if (part.text) container.append(document.createTextNode(part.text));
  });
  return container;
}

function ensureTimer(active) {
  clearInterval(timer);
  if (!active) { $('#duration').textContent = '00:00:00'; return; }
  if (!startedAt) startedAt = Date.now();
  const tick = () => {
    const seconds = Math.floor((Date.now() - startedAt) / 1000);
    $('#duration').textContent = [Math.floor(seconds / 3600), Math.floor(seconds % 3600 / 60), seconds % 60].map(value => String(value).padStart(2, '0')).join(':');
  };
  tick(); timer = setInterval(tick, 1000);
}

function renderPlatformStats() {
  const container = $('#platform-stats');
  container.replaceChildren(...activeSources.map(source => {
    const card = document.createElement('div'); card.className = `stat-card ${source.platform}`; card.dataset.sourceId = source.id;
    const title = document.createElement('strong'); title.textContent = `${platformName[source.platform]} · ${source.label}`;
    const values = document.createElement('div'); values.className = 'stat-values';
    const viewers = document.createElement('span'); viewers.title = t('stats.viewersTitle'); viewers.append('👁 ');
    const viewerValue = document.createElement('b'); viewerValue.textContent = Number.isFinite(source.stats?.viewers) ? format(source.stats.viewers) : '—'; viewers.append(viewerValue);
    values.append(viewers);
    if (source.platform === 'tiktok' || source.platform === 'youtube') {
      const likes = document.createElement('span'); likes.title = t('stats.likesTitle'); likes.append('♥ ');
      const likeValue = document.createElement('b'); likeValue.textContent = Number.isFinite(source.stats?.likes) ? format(source.stats.likes) : '—'; likes.append(likeValue); values.append(likes);
    }
    card.append(title, values); return card;
  }));
  container.hidden = activeSources.length === 0;
}

const renderCount = () => { $('#count').textContent = t('footer.comments', { n: total }); };

function addChat(data) {
  if (!data.comment) return;
  $('#empty')?.remove();
  const item = document.createElement('article');
  item.className = 'entry multi';
  const body = document.createElement('div'); body.className = 'body';
  const name = document.createElement('div'); name.className = 'name';
  const strong = document.createElement('b'); strong.textContent = data.nickname;
  const handle = document.createElement('span'); handle.textContent = data.username ? `@${data.username}` : '';
  name.append(strong, handle); body.append(name, richText(data.parts, data.comment)); item.append(avatar(data), body, badge(data.platform));
  $('#feed').append(item); total += 1; renderCount(); trimFeed();
}

const activityKeys = { gift: 'activity.gift', share: 'activity.share', follow: 'activity.follow', superchat: 'activity.superchat', membership: 'activity.membership', cheer: 'activity.cheer', subscription: 'activity.subscription', join: 'activity.join', like: 'activity.like' };

function addActivity(data) {
  if (!data.nickname) return;
  $('#empty')?.remove();
  const activityClass = data.type === 'join' ? 'joined' : data.type;
  const item = document.createElement('article'); item.className = `entry activity multi ${activityClass}`;
  const body = document.createElement('div'); body.className = 'body';
  const text = document.createElement('p'); text.className = 'text';
  const key = activityKeys[data.type];
  let label = key
    ? t(key, { nickname: data.nickname, giftName: data.giftName || '', amount: data.amount ?? '', amountText: data.amountText || '' })
    : `${data.nickname}: ${data.comment || data.type}`;
  if (data.type === 'cheer' && data.comment) label += ` — ${data.comment}`;
  text.textContent = label;
  body.append(text);
  if (data.parts?.length) body.append(richText(data.parts, data.comment));
  if (data.stickerUrl) {
    const sticker = document.createElement('img'); sticker.className = 'super-sticker'; sticker.src = data.stickerUrl; sticker.alt = t('label.superSticker'); body.append(sticker);
  }
  item.append(avatar(data, data.image || data.avatar), body, badge(data.platform));
  $('#feed').append(item); trimFeed();
}

function viewerChip(user) {
  const chip = document.createElement('span');
  chip.className = 'chip';
  chip.title = user.username ? `@${user.username}` : '';
  if (chip.title) chip.setAttribute('aria-label', chip.title);
  const name = document.createElement('span'); name.className = 'chip-name';
  name.textContent = user.nickname || (user.username ? `@${user.username}` : '?');
  chip.append(name);
  return chip;
}

function gifterValueText(gifter) {
  if (gifter.display) return gifter.display;
  if (gifter.platform === 'twitch') return `${format(gifter.value)} ${t('unit.bits')}`;
  return `${format(gifter.value)} ${t('unit.coins')}`;
}

function gifterChip(gifter) {
  const platform = gifter.platform || 'tiktok';
  const valueText = gifterValueText(gifter);
  const chip = document.createElement('span');
  chip.className = `chip gifter-chip ${platform}`;
  const dot = document.createElement('i');
  dot.className = `platform-dot ${platform}`;
  dot.setAttribute('aria-hidden', 'true');
  const name = document.createElement('span'); name.className = 'chip-name';
  name.textContent = gifter.nickname || (gifter.username ? `@${gifter.username}` : '?');
  const score = document.createElement('span'); score.className = 'chip-score';
  score.textContent = valueText;
  chip.title = [
    gifter.username ? `@${gifter.username}` : '',
    platformName[platform] || platform,
    platform === 'youtube' ? t('unit.superchat') : '',
    valueText
  ].filter(Boolean).join(' · ');
  chip.setAttribute('aria-label', chip.title);
  chip.append(dot, name, score);
  return chip;
}

function topViewerList() {
  const available = activeSources.filter(source => topData.get(source.id)?.topViewers?.length);
  const source = available.find(item => item.id === latestRankSourceId) || available[0];
  return source ? topData.get(source.id).topViewers : [];
}

function topGifterList() {
  const groups = [];
  for (const source of activeSources) {
    const byCurrency = new Map();
    for (const gifter of topData.get(source.id)?.topGifters || []) {
      const key = gifter.groupKey || '';
      if (!byCurrency.has(key)) byCurrency.set(key, []);
      byCurrency.get(key).push(gifter);
    }
    groups.push(...byCurrency.values());
  }
  const merged = [];
  const seen = new Set();
  for (let rank = 0; merged.length < 3; rank += 1) {
    let progressed = false;
    for (const group of groups) {
      const gifter = group[rank];
      if (!gifter) continue;
      progressed = true;
      const identity = `${gifter.platform || 'tiktok'}|${gifter.username || gifter.nickname || ''}`.toLowerCase();
      if (seen.has(identity)) continue;
      seen.add(identity);
      merged.push(gifter);
      if (merged.length === 3) break;
    }
    if (!progressed) break;
  }
  return merged;
}

function renderRankSections() {
  const viewers = topViewerList();
  const gifters = topGifterList();
  $('#top-list').replaceChildren(...viewers.map(viewerChip));
  $('#gifters-list').replaceChildren(...gifters.map(gifterChip));
  $('#top').hidden = !(showTopViewers && viewers.length);
  $('#gifters').hidden = !(showTopGifters && gifters.length);
}

const hintKeys = { tiktok: 'hint.tiktok', youtube: 'hint.youtube', twitch: 'hint.twitch' };
const updateHint = () => { $('#target').placeholder = t(hintKeys[$('#platform').value] || 'setup.placeholder'); };
$('#platform').addEventListener('change', updateHint);

$('#form').addEventListener('submit', async event => {
  event.preventDefault(); $('#error').textContent = ''; $('#connect').disabled = true;
  try {
    const result = await window.overlay.connect($('#platform').value, $('#target').value);
    if (!result.ok) $('#error').textContent = result.error;
    else { $('#target').value = ''; $('#setup').classList.add('collapsed'); }
  } catch (error) {
    $('#error').textContent = error?.message || String(error);
  } finally {
    $('#connect').disabled = false;
  }
});

function renderSources(sources) {
  activeSources = sources;
  const container = $('#sources');
  container.replaceChildren(...sources.map(source => {
    const pill = document.createElement('div'); pill.className = `source-pill ${source.platform}`;
    const text = document.createElement('span'); text.textContent = `${platformName[source.platform]} · ${source.label}`;
    const close = document.createElement('button'); close.textContent = '×'; close.title = t('source.disconnect'); close.onclick = () => window.overlay.disconnect(source.id);
    pill.append(text, close); return pill;
  }));
  const active = sources.length > 0;
  const status = $('#status'); status.className = `status ${active ? 'connected' : 'idle'}`;
  status.querySelector('span').textContent = active ? t('status.active', { n: sources.length }) : t('status.idle');
  $('#disconnect-all').hidden = !active;
  if (!active) {
    startedAt = 0;
    clearTimeout(joinTimer);
    $('#join').hidden = true;
  }
  if (latestRankSourceId && !sources.some(source => source.id === latestRankSourceId)) latestRankSourceId = null;
  for (const id of topData.keys()) if (!sources.some(source => source.id === id)) topData.delete(id);
  renderRankSections();
  renderPlatformStats();
  ensureTimer(active);
}
window.overlay.onSources(renderSources);

window.overlay.onChat(addChat);
window.overlay.onActivity(addActivity);
window.overlay.onMember(data => {
  const box = $('#join'), element = $('#join-avatar');
  $('#join-name').textContent = `${data.nickname} · TikTok`;
  element.replaceChildren();
  if (data.avatar) { const image = document.createElement('img'); image.src = data.avatar; element.append(image); }
  else element.textContent = (data.nickname || '?')[0].toUpperCase();
  box.hidden = false; box.style.animation = 'none'; requestAnimationFrame(() => box.style.animation = '');
  clearTimeout(joinTimer);
  joinTimer = setTimeout(() => { box.hidden = true; }, JOIN_BANNER_MS);
});
window.overlay.onStats(data => {
  const source = activeSources.find(item => item.id === data.sourceId);
  if (source) {
    const nextStats = { ...source.stats };
    if ('viewers' in data) nextStats.viewers = data.viewers;
    if ('likes' in data) nextStats.likes = data.likes;
    source.stats = nextStats;
    renderPlatformStats();
  }
  if ('topViewers' in data || 'topGifters' in data) {
    const previous = topData.get(data.sourceId) || { topViewers: [], topGifters: [] };
    const next = {
      topViewers: Array.isArray(data.topViewers) ? data.topViewers : previous.topViewers,
      topGifters: Array.isArray(data.topGifters) ? data.topGifters : previous.topGifters
    };
    const changed = !topData.has(data.sourceId)
      || JSON.stringify(previous.topViewers) !== JSON.stringify(next.topViewers)
      || JSON.stringify(previous.topGifters) !== JSON.stringify(next.topGifters);
    if (!changed) return;
    topData.set(data.sourceId, next);
    if (next.topViewers.length) latestRankSourceId = data.sourceId;
    renderRankSections();
  }
});
window.overlay.onSourceError(data => { $('#error').textContent = `${platformName[data.platform]}: ${data.error}`; });
window.overlay.onNotice(data => { $('#error').textContent = data.text; });

$('#gear').onclick = () => $('#settings').hidden = !$('#settings').hidden;
$('#setup-toggle').onclick = () => $('#setup').classList.toggle('collapsed');
$('#settings-close').onclick = () => $('#settings').hidden = true;
const emptyState = $('#empty');
const emptyText = emptyState.querySelector('p');
$('#clear-chat').onclick = () => {
  const feed = $('#feed');
  emptyText.textContent = t('empty.text');
  feed.replaceChildren(emptyState);
  total = 0; renderCount(); followFeed = true;
  feed.scrollTo({ top: 0, behavior: 'instant' });
};
const SETTINGS_KEY = 'overlaySettings';
const settingsInputs = { size: $('#font'), opacity: $('#opacity'), uiOpacity: $('#ui-opacity') };
const viewInputs = { showTopViewers: $('#show-top-viewers'), showTopGifters: $('#show-top-gifters') };
const languageSelect = $('#language');
languageSelect.replaceChildren(...i18n.languages.map(({ code, label }) => {
  const option = document.createElement('option');
  option.value = code; option.textContent = label;
  return option;
}));
const apiKeyInput = $('#api-key-input');
const apiKeySave = $('#api-key-save');
const apiKeyClear = $('#api-key-clear');
const apiKeyStatus = $('#api-key-status');
let apiKeyState = { source: 'anonymous' };
const apiKeyPlaceholderKeys = {
  anonymous: 'settings.apiKeyPlaceholder',
  saved: 'settings.apiKeyPlaceholderSaved',
  session: 'settings.apiKeyPlaceholderSession',
  env: 'settings.apiKeyPlaceholderEnv'
};
const apiKeyStatusKeys = {
  anonymous: 'settings.apiKeyStatusAnonymous',
  saved: 'settings.apiKeyStatusSaved',
  session: 'settings.apiKeyStatusSession',
  env: 'settings.apiKeyStatusEnv'
};

function setApiKeyMessage(text, isError = false) {
  apiKeyStatus.textContent = text || '';
  apiKeyStatus.classList.toggle('error', Boolean(isError));
}

function renderApiKeyState() {
  const source = apiKeyState.source || 'anonymous';
  apiKeyInput.placeholder = t(apiKeyPlaceholderKeys[source] || apiKeyPlaceholderKeys.anonymous);
  apiKeySave.disabled = !apiKeyInput.value.trim();
  apiKeyClear.disabled = !(source === 'saved' || source === 'session');
  setApiKeyMessage(t(apiKeyStatusKeys[source] || apiKeyStatusKeys.anonymous));
}

function applyApiKeyResult(result) {
  apiKeyState = { source: result.source || 'anonymous', hasKey: Boolean(result.hasKey) };
  apiKeyInput.value = '';
  renderApiKeyState();
}

async function refreshApiKeyState() {
  try {
    const result = await window.overlay.getApiKeyStatus();
    if (result?.source) apiKeyState = result;
  } catch {}
  renderApiKeyState();
}

apiKeyInput.addEventListener('input', () => { apiKeySave.disabled = !apiKeyInput.value.trim(); });
apiKeyInput.addEventListener('keydown', event => {
  if (event.key !== 'Enter') return;
  event.preventDefault();
  if (!apiKeySave.disabled) apiKeySave.click();
});
apiKeySave.onclick = async () => {
  const key = apiKeyInput.value.trim();
  if (!key) { setApiKeyMessage(t('settings.apiKeyEmpty'), true); return; }
  apiKeySave.disabled = true;
  try {
    const result = await window.overlay.saveApiKey(key);
    if (!result?.ok) {
      setApiKeyMessage(result?.error || t('settings.apiKeySaveError'), true);
      apiKeySave.disabled = !apiKeyInput.value.trim();
      return;
    }
    applyApiKeyResult(result);
  } catch {
    setApiKeyMessage(t('settings.apiKeySaveError'), true);
    apiKeySave.disabled = !apiKeyInput.value.trim();
  }
};
apiKeyClear.onclick = async () => {
  apiKeyClear.disabled = true;
  try {
    const result = await window.overlay.clearApiKey();
    if (!result?.ok) {
      setApiKeyMessage(result?.error || t('settings.apiKeySaveError'), true);
      apiKeyClear.disabled = !(apiKeyState.source === 'saved' || apiKeyState.source === 'session');
      return;
    }
    applyApiKeyResult(result);
  } catch {
    setApiKeyMessage(t('settings.apiKeySaveError'), true);
    apiKeyClear.disabled = !(apiKeyState.source === 'saved' || apiKeyState.source === 'session');
  }
};

function applySettings() {
  const size = Number(settingsInputs.size.value) || 16;
  const opacity = Number(settingsInputs.opacity.value) || 90;
  const rawUiOpacity = Number(settingsInputs.uiOpacity.value);
  const uiOpacity = settingsInputs.uiOpacity.value !== '' && Number.isFinite(rawUiOpacity) ? rawUiOpacity : 60;
  const style = document.documentElement.style;
  style.setProperty('--size', `${size}px`);
  style.setProperty('--opacity', opacity / 100);
  style.setProperty('--ui-opacity', uiOpacity / 100);
  showTopViewers = viewInputs.showTopViewers.checked;
  showTopGifters = viewInputs.showTopGifters.checked;
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify({ size, opacity, uiOpacity, language: currentLanguage, showTopViewers, showTopGifters })); } catch {}
  renderRankSections();
}

function applyLanguage(language, persist = true) {
  currentLanguage = i18n.setLanguage(language);
  languageSelect.value = currentLanguage;
  i18n.apply();
  renderApiKeyState();
  window.overlay.setLanguage(currentLanguage);
  if ($('#join').hidden) $('#join-name').textContent = t('join.defaultName');
  renderCount();
  updateHint();
  renderSources(activeSources);
  if (persist) applySettings();
}

function loadSettings() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}'); } catch {}
  if (Number.isFinite(saved.size)) settingsInputs.size.value = saved.size;
  if (Number.isFinite(saved.opacity)) settingsInputs.opacity.value = saved.opacity;
  if (Number.isFinite(saved.uiOpacity)) settingsInputs.uiOpacity.value = saved.uiOpacity;
  if (typeof saved.showTopViewers === 'boolean') viewInputs.showTopViewers.checked = saved.showTopViewers;
  if (typeof saved.showTopGifters === 'boolean') viewInputs.showTopGifters.checked = saved.showTopGifters;
  currentLanguage = i18n.messages[saved.language] ? saved.language : 'en';
  applySettings();
  applyLanguage(currentLanguage, false);
}

Object.values(settingsInputs).forEach(input => { input.oninput = applySettings; });
Object.values(viewInputs).forEach(input => { input.onchange = applySettings; });
languageSelect.onchange = event => applyLanguage(event.target.value);
window.overlay.onSettingsNudge(({ key, delta }) => {
  const input = settingsInputs[key];
  if (!input) return;
  const value = Number(input.value) + delta;
  input.value = Math.min(Number(input.max), Math.max(Number(input.min), value));
  applySettings();
});
loadSettings();
refreshApiKeyState();
$('#topmost').onchange = event => window.overlay.alwaysOnTop(event.target.checked);
$('#passthrough').onchange = event => window.overlay.clickThrough(event.target.checked);
document.querySelectorAll('[data-size]').forEach(button => button.onclick = () => window.overlay.setSize(button.dataset.size));
$('#feed').addEventListener('scroll', () => { const feed = $('#feed'); followFeed = feed.scrollTop + feed.clientHeight >= feed.scrollHeight - 24; });
window.overlay.onChatScroll(({ lines }) => {
  const feed = $('#feed');
  const size = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--size')) || 16;
  const max = Math.max(0, feed.scrollHeight - feed.clientHeight);
  const next = Math.min(max, Math.max(0, feed.scrollTop + lines * size * 1.35));
  feed.scrollTo({ top: next, behavior: 'instant' });
  followFeed = next >= max - 24;
});
window.overlay.onClickThroughState(enabled => { $('#passthrough').checked = enabled; $('#pinned-indicator').hidden = !enabled; document.body.classList.toggle('passthrough', enabled); if (enabled) $('#settings').hidden = true; });
$('#disconnect-all').onclick = () => window.overlay.disconnectAll();
$('#min').onclick = () => window.overlay.minimize();
$('#close').onclick = () => window.overlay.close();
