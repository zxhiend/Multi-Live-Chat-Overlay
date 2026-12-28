(function (root) {
  const messages = {
    en: {
      'pinned.text': 'Pinned',
      'pinned.title': 'Pinned: click-through is active (Ctrl + Shift + X to turn it off · Ctrl + Shift + wheel scrolls chat)',
      'setup.title': 'Add LIVE source',
      'setup.toggle': 'Minimize source section',
      'setup.placeholder': 'LIVE username or URL',
      'setup.add': 'Add',
      'status.idle': 'No streams yet',
      'status.active': '{n} active streams',
      'top.label': 'TOP VIEWERS',
      'join.suffix': 'just joined',
      'join.defaultName': 'Viewer',
      'settings.title': 'Overlay settings',
      'settings.close': 'Close settings',
      'settings.textSize': 'Text size',
      'settings.textSizeTitle': 'Scales chat text and interface text together',
      'settings.bgOpacity': 'Background opacity',
      'settings.bgOpacityTitle': 'Background opacity of the overlay panel',
      'settings.pinnedOpacity': 'Pinned opacity',
      'settings.pinnedOpacityTitle': 'Opacity of the title bar, stats, top viewers, join ticker, and footer while click-through is active',
      'settings.windowSize': 'Window size',
      'settings.small': 'Small',
      'settings.medium': 'Medium',
      'settings.large': 'Large',
      'settings.alwaysOnTop': 'Always on top',
      'settings.clickThrough': 'Click-through',
      'settings.language': 'Language',
      'settings.languageTitle': 'Interface language',
      'settings.android': 'Android companion',
      'settings.preparing': 'Preparing server…',
      'settings.copy': 'Copy link',
      'settings.copied': 'Copied',
      'shortcuts.help': 'Click-through: <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>X</kbd> · Show overlay: <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>O</kbd><br>While click-through: opacity <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>↑</kbd>/<kbd>↓</kbd> · pinned opacity <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>→</kbd>/<kbd>←</kbd> · scroll chat <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>wheel</kbd>',
      'empty.text': 'Comments will appear here',
      'footer.comments': '{n} comments',
      'footer.resize': '↘ resize',
      'footer.disconnectAll': 'Disconnect all',
      'stats.viewersTitle': 'Current active viewers',
      'stats.likesTitle': 'Total likes',
      'source.disconnect': 'Disconnect source',
      'hint.tiktok': 'TikTok LIVE username or URL',
      'hint.youtube': 'LIVE URL, video ID, or channel ID',
      'hint.twitch': 'Twitch channel name or URL',
      'activity.gift': '{nickname} sent {giftName} ×{amount}',
      'activity.share': '{nickname} shared the LIVE',
      'activity.follow': '{nickname} started following the host',
      'activity.superchat': '{nickname} sent a Super Chat {amountText}',
      'activity.membership': '{nickname} became a member',
      'activity.cheer': '{nickname} sent {amountText}',
      'activity.subscription': '{nickname} subscribed to the channel',
      'error.tiktokUsername': 'Enter a TikTok username.',
      'error.tiktokConnected': 'This TikTok LIVE is already connected.',
      'notice.tiktokEnded': 'TikTok LIVE ended',
      'notice.tiktokDisconnected': 'TikTok disconnected',
      'error.youtubeTarget': 'Use a YouTube LIVE URL, video ID, or channel ID (starting with UC).',
      'error.youtubeHttp': 'YouTube responded with HTTP {status}.',
      'label.youtubeChannel': 'YouTube Channel',
      'error.youtubeNotLive': 'This YouTube video is not LIVE. Enter an active YouTube LIVE stream URL.',
      'label.connecting': 'connecting…',
      'error.youtubeConnected': 'This YouTube LIVE is already connected.',
      'notice.youtubeEnded': 'YouTube LIVE ended',
      'error.youtubeNotFound': 'YouTube LIVE not found or chat is disabled.',
      'error.twitchChannel': 'Enter a Twitch channel name or URL.',
      'error.twitchConnected': 'This Twitch channel is already connected.',
      'error.platform': 'Platform is not supported yet.',
      'error.invalidToken': 'Invalid token',
      'user.viewer': 'viewer',
      'name.viewer': 'Viewer',
      'name.youtubeViewer': 'YouTube Viewer',
      'name.twitchViewer': 'Twitch Viewer',
      'error.youtubeInvalid': 'Invalid YouTube URL/ID',
      'error.youtubeNotLiveShort': 'This YouTube video is not LIVE',
      'error.youtubeNotFoundShort': 'YouTube LIVE not found',
      'error.platformShort': 'Platform is not supported',
      'log.connected': '{platform}: {target} connected',
    },
    id: {
      'pinned.text': 'Disematkan',
      'pinned.title': 'Disematkan: klik-tembus aktif (Ctrl + Shift + X untuk mematikan · Ctrl + Shift + roda mouse menggulir chat)',
      'setup.title': 'Tambah sumber LIVE',
      'setup.toggle': 'Minimize bagian sumber',
      'setup.placeholder': 'Username atau URL LIVE',
      'setup.add': 'Tambah',
      'status.idle': 'Belum ada stream',
      'status.active': '{n} stream aktif',
      'top.label': 'TOP VIEWERS',
      'join.suffix': 'baru bergabung',
      'join.defaultName': 'Penonton',
      'settings.title': 'Pengaturan overlay',
      'settings.close': 'Tutup pengaturan',
      'settings.textSize': 'Ukuran teks',
      'settings.textSizeTitle': 'Mengatur ukuran teks chat dan antarmuka sekaligus',
      'settings.bgOpacity': 'Opasitas latar',
      'settings.bgOpacityTitle': 'Opasitas latar panel overlay',
      'settings.pinnedOpacity': 'Opasitas disematkan',
      'settings.pinnedOpacityTitle': 'Opasitas bilah judul, statistik, penonton teratas, ticker bergabung, dan footer saat klik-tembus aktif',
      'settings.windowSize': 'Ukuran jendela',
      'settings.small': 'Kecil',
      'settings.medium': 'Sedang',
      'settings.large': 'Besar',
      'settings.alwaysOnTop': 'Selalu di atas',
      'settings.clickThrough': 'Klik tembus',
      'settings.language': 'Bahasa',
      'settings.languageTitle': 'Bahasa antarmuka',
      'settings.android': 'Android companion',
      'settings.preparing': 'Menyiapkan server…',
      'settings.copy': 'Salin link',
      'settings.copied': 'Disalin',
      'shortcuts.help': 'Klik-tembus: <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>X</kbd> · Munculkan overlay: <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>O</kbd><br>Saat klik-tembus: opasitas <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>↑</kbd>/<kbd>↓</kbd> · opasitas disematkan <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>→</kbd>/<kbd>←</kbd> · gulir chat <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>roda mouse</kbd>',
      'empty.text': 'Komentar akan muncul di sini',
      'footer.comments': '{n} komentar',
      'footer.resize': '↘ resize',
      'footer.disconnectAll': 'Putus semua',
      'stats.viewersTitle': 'Penonton aktif saat ini',
      'stats.likesTitle': 'Total like',
      'source.disconnect': 'Putuskan sumber',
      'hint.tiktok': 'Username atau URL TikTok LIVE',
      'hint.youtube': 'URL LIVE, video ID, atau channel ID',
      'hint.twitch': 'Nama channel atau URL Twitch',
      'activity.gift': '{nickname} mengirim {giftName} ×{amount}',
      'activity.share': '{nickname} membagikan LIVE',
      'activity.follow': '{nickname} mulai mengikuti host',
      'activity.superchat': '{nickname} mengirim Super Chat {amountText}',
      'activity.membership': '{nickname} menjadi member',
      'activity.cheer': '{nickname} mengirim {amountText}',
      'activity.subscription': '{nickname} berlangganan channel',
      'error.tiktokUsername': 'Masukkan username TikTok.',
      'error.tiktokConnected': 'TikTok ini sudah terhubung.',
      'notice.tiktokEnded': 'LIVE TikTok selesai',
      'notice.tiktokDisconnected': 'TikTok terputus',
      'error.youtubeTarget': 'Gunakan URL LIVE, video ID, atau channel ID YouTube (diawali UC).',
      'error.youtubeHttp': 'YouTube merespons HTTP {status}.',
      'label.youtubeChannel': 'Channel YouTube',
      'error.youtubeNotLive': 'Video YouTube ini tidak sedang LIVE. Masukkan URL siaran YouTube Live yang aktif.',
      'label.connecting': 'menghubungkan…',
      'error.youtubeConnected': 'YouTube LIVE ini sudah terhubung.',
      'notice.youtubeEnded': 'YouTube LIVE selesai',
      'error.youtubeNotFound': 'YouTube LIVE tidak ditemukan atau chat dinonaktifkan.',
      'error.twitchChannel': 'Masukkan nama channel atau URL Twitch.',
      'error.twitchConnected': 'Channel Twitch ini sudah terhubung.',
      'error.platform': 'Platform belum didukung.',
      'error.invalidToken': 'Token salah',
      'user.viewer': 'penonton',
      'name.viewer': 'Penonton',
      'name.youtubeViewer': 'Penonton YouTube',
      'name.twitchViewer': 'Penonton Twitch',
      'error.youtubeInvalid': 'URL/ID YouTube tidak valid',
      'error.youtubeNotLiveShort': 'Video YouTube ini tidak sedang LIVE',
      'error.youtubeNotFoundShort': 'YouTube LIVE tidak ditemukan',
      'error.platformShort': 'Platform tidak didukung',
      'log.connected': '{platform}: {target} terhubung',
    }
  };
  const languages = [
    { code: 'en', label: 'English' },
    { code: 'id', label: 'Bahasa Indonesia' }
  ];
  let current = 'en';

  function t(key, vars) {
    const table = messages[current] || messages.en;
    let text = table[key] ?? messages.en[key] ?? key;
    if (vars) for (const name of Object.keys(vars)) text = text.replaceAll(`{${name}}`, String(vars[name]));
    return text;
  }

  function setLanguage(language) {
    current = messages[language] ? language : 'en';
    return current;
  }

  function getLanguage() {
    return current;
  }

  function apply(scope = document) {
    scope.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = t(node.dataset.i18n); });
    scope.querySelectorAll('[data-i18n-html]').forEach(node => { node.innerHTML = t(node.dataset.i18nHtml); });
    scope.querySelectorAll('[data-i18n-title]').forEach(node => { node.title = t(node.dataset.i18nTitle); });
    scope.querySelectorAll('[data-i18n-placeholder]').forEach(node => { node.placeholder = t(node.dataset.i18nPlaceholder); });
    if (scope === document) document.documentElement.lang = current;
  }

  root.OverlayI18n = { messages, languages, t, setLanguage, getLanguage, apply };
})(globalThis);
