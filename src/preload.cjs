const { contextBridge, ipcRenderer } = require('electron');

const subscribe = (channel, fn) => {
  const listener = (_event, data) => fn(data);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
};

contextBridge.exposeInMainWorld('overlay', {
  connect: (platform, target) => ipcRenderer.invoke('source:connect', { platform, target }),
  disconnect: id => ipcRenderer.invoke('source:disconnect', id),
  disconnectAll: () => ipcRenderer.invoke('source:disconnect-all'),
  onSources: fn => subscribe('sources:update', fn),
  onSourceError: fn => subscribe('source:error', fn),
  onNotice: fn => subscribe('source:notice', fn),
  onChat: fn => subscribe('live:chat', fn),
  onMember: fn => subscribe('live:member', fn),
  onStats: fn => subscribe('live:stats', fn),
  onActivity: fn => subscribe('live:activity', fn),
  onClickThroughState: fn => subscribe('window:click-through-state', fn),
  onSettingsNudge: fn => subscribe('settings:nudge', fn),
  onChatScroll: fn => subscribe('chat:scroll', fn),
  close: () => ipcRenderer.send('window:close'),
  minimize: () => ipcRenderer.send('window:minimize'),
  clickThrough: enabled => ipcRenderer.send('window:click-through', enabled),
  alwaysOnTop: enabled => ipcRenderer.send('window:top', enabled),
  setSize: preset => ipcRenderer.send('window:size', preset),
  setLanguage: language => ipcRenderer.send('settings:language', language),
  getApiKeyStatus: () => ipcRenderer.invoke('settings:api-key-status'),
  saveApiKey: key => ipcRenderer.invoke('settings:api-key-save', key),
  clearApiKey: () => ipcRenderer.invoke('settings:api-key-clear')
});
