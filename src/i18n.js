(function (root) {
  const messages = {
    en: {
      'pinned.text': 'Pinned',
      'pinned.title': 'Pinned: click-through is active (Ctrl + Shift + X to turn it off · Ctrl + Shift + wheel scrolls chat)',
      'window.minimize': 'Minimize',
      'window.close': 'Close',
      'setup.title': 'Add LIVE source',
      'setup.toggle': 'Minimize source section',
      'setup.placeholder': 'LIVE username or URL',
      'setup.add': 'Add',
      'status.idle': 'No streams yet',
      'status.active': '{n} active streams',
      'top.label': 'TOP VIEWERS',
      'top.giftersLabel': 'TOP GIFTERS',
      'top.diamondsTitle': '{n} diamonds',
      'join.suffix': 'just joined',
      'join.defaultName': 'Viewer',
      'settings.title': 'Overlay settings',
      'settings.close': 'Close settings',
      'settings.textSize': 'Text size',
      'settings.textSizeTitle': 'Scales chat text and interface text together',
      'settings.bgOpacity': 'Background opacity',
      'settings.bgOpacityTitle': 'Background opacity of the overlay panel',
      'settings.pinnedOpacity': 'Pinned opacity',
      'settings.pinnedOpacityTitle': 'Opacity of the title bar, stats, top viewers, top gifters, join ticker, and footer while click-through is active',
      'settings.windowSize': 'Window size',
      'settings.small': 'Small',
      'settings.medium': 'Medium',
      'settings.large': 'Large',
      'settings.alwaysOnTop': 'Always on top',
      'settings.clickThrough': 'Click-through',
      'settings.showTopViewers': 'Show top viewers',
      'settings.showTopGifters': 'Show top gifters',
      'settings.language': 'Language',
      'settings.languageTitle': 'Interface language',
      'settings.clearChat': 'Clear chat',
      'settings.clearChatTitle': 'Remove all messages from the feed (live connections stay active)',
      'shortcuts.help': '<div class="shortcut-group"><span class="shortcut-heading">Any time</span>'
        + '<div class="shortcut-row"><span>Click-through</span><span class="shortcut-keys"><kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>X</kbd></span></div>'
        + '<div class="shortcut-row"><span>Show overlay</span><span class="shortcut-keys"><kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>O</kbd></span></div></div>'
        + '<div class="shortcut-group"><span class="shortcut-heading">While click-through is active</span>'
        + '<div class="shortcut-row"><span>Background opacity</span><span class="shortcut-keys"><kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>↑</kbd><kbd>↓</kbd></span></div>'
        + '<div class="shortcut-row"><span>Pinned opacity</span><span class="shortcut-keys"><kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>→</kbd><kbd>←</kbd></span></div>'
        + '<div class="shortcut-row"><span>Scroll chat</span><span class="shortcut-keys"><kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>Wheel</kbd></span></div></div>',
      'empty.text': 'Comments will appear here',
      'chat.emote': 'Emote',
      'chat.emoji': 'Emoji',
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
      'activity.join': '{nickname} joined the LIVE',
      'activity.like': '{nickname} liked the LIVE',
      'error.tiktokUsername': 'Enter a TikTok username.',
      'error.tiktokConnected': 'This TikTok LIVE is already connected.',
      'error.tiktokGeneric': 'TikTok connection error',
      'notice.tiktokEnded': 'TikTok LIVE ended',
      'notice.tiktokDisconnected': 'TikTok disconnected',
      'error.youtubeTarget': 'Use a YouTube LIVE URL, video ID, or channel ID (starting with UC).',
      'error.youtubeHttp': 'YouTube responded with HTTP {status}.',
      'label.youtubeChannel': 'YouTube Channel',
      'label.gift': 'Gift',
      'label.superSticker': 'Super Sticker',
      'error.youtubeNotLive': 'This YouTube video is not LIVE. Enter an active YouTube LIVE stream URL.',
      'label.connecting': 'connecting…',
      'error.youtubeConnected': 'This YouTube LIVE is already connected.',
      'notice.youtubeEnded': 'YouTube LIVE ended',
      'error.youtubeNotFound': 'YouTube LIVE not found or chat is disabled.',
      'error.twitchChannel': 'Enter a Twitch channel name or URL.',
      'error.twitchConnected': 'This Twitch channel is already connected.',
      'error.platform': 'Platform is not supported yet.',
      'error.clickThroughShortcut': 'Ctrl + Shift + X is already used by another app, so click-through was not enabled.',
      'user.viewer': 'viewer',
      'name.viewer': 'Viewer',
      'name.youtubeViewer': 'YouTube Viewer',
      'name.twitchViewer': 'Twitch Viewer',
    },
    id: {
      'pinned.text': 'Disematkan',
      'pinned.title': 'Disematkan: klik-tembus aktif (Ctrl + Shift + X untuk mematikan · Ctrl + Shift + roda mouse menggulir chat)',
      'window.minimize': 'Perkecil',
      'window.close': 'Tutup',
      'setup.title': 'Tambah sumber LIVE',
      'setup.toggle': 'Minimize bagian sumber',
      'setup.placeholder': 'Username atau URL LIVE',
      'setup.add': 'Tambah',
      'status.idle': 'Belum ada stream',
      'status.active': '{n} stream aktif',
      'top.label': 'PENONTON TERATAS',
      'top.giftersLabel': 'PEMBERI HADIAH TERATAS',
      'top.diamondsTitle': '{n} berlian',
      'join.suffix': 'baru bergabung',
      'join.defaultName': 'Penonton',
      'settings.title': 'Pengaturan overlay',
      'settings.close': 'Tutup pengaturan',
      'settings.textSize': 'Ukuran teks',
      'settings.textSizeTitle': 'Mengatur ukuran teks chat dan antarmuka sekaligus',
      'settings.bgOpacity': 'Opasitas latar',
      'settings.bgOpacityTitle': 'Opasitas latar panel overlay',
      'settings.pinnedOpacity': 'Opasitas disematkan',
      'settings.pinnedOpacityTitle': 'Opasitas bilah judul, statistik, penonton teratas, pemberi hadiah teratas, ticker bergabung, dan footer saat klik-tembus aktif',
      'settings.windowSize': 'Ukuran jendela',
      'settings.small': 'Kecil',
      'settings.medium': 'Sedang',
      'settings.large': 'Besar',
      'settings.alwaysOnTop': 'Selalu di atas',
      'settings.clickThrough': 'Klik tembus',
      'settings.showTopViewers': 'Tampilkan penonton teratas',
      'settings.showTopGifters': 'Tampilkan pemberi hadiah teratas',
      'settings.language': 'Bahasa',
      'settings.languageTitle': 'Bahasa antarmuka',
      'settings.clearChat': 'Bersihkan chat',
      'settings.clearChatTitle': 'Hapus semua pesan dari feed (koneksi LIVE tetap aktif)',
      'shortcuts.help': '<div class="shortcut-group"><span class="shortcut-heading">Kapan saja</span>'
        + '<div class="shortcut-row"><span>Klik tembus</span><span class="shortcut-keys"><kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>X</kbd></span></div>'
        + '<div class="shortcut-row"><span>Munculkan overlay</span><span class="shortcut-keys"><kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>O</kbd></span></div></div>'
        + '<div class="shortcut-group"><span class="shortcut-heading">Saat klik-tembus aktif</span>'
        + '<div class="shortcut-row"><span>Opasitas latar</span><span class="shortcut-keys"><kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>↑</kbd><kbd>↓</kbd></span></div>'
        + '<div class="shortcut-row"><span>Opasitas disematkan</span><span class="shortcut-keys"><kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>→</kbd><kbd>←</kbd></span></div>'
        + '<div class="shortcut-row"><span>Gulir chat</span><span class="shortcut-keys"><kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>Roda mouse</kbd></span></div></div>',
      'empty.text': 'Komentar akan muncul di sini',
      'chat.emote': 'Emote',
      'chat.emoji': 'Emoji',
      'footer.comments': '{n} komentar',
      'footer.resize': '↘ ubah ukuran',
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
      'activity.join': '{nickname} bergabung ke LIVE',
      'activity.like': '{nickname} menyukai LIVE',
      'error.tiktokUsername': 'Masukkan username TikTok.',
      'error.tiktokConnected': 'TikTok ini sudah terhubung.',
      'error.tiktokGeneric': 'Kesalahan koneksi TikTok',
      'notice.tiktokEnded': 'LIVE TikTok selesai',
      'notice.tiktokDisconnected': 'TikTok terputus',
      'error.youtubeTarget': 'Gunakan URL LIVE, video ID, atau channel ID YouTube (diawali UC).',
      'error.youtubeHttp': 'YouTube merespons HTTP {status}.',
      'label.youtubeChannel': 'Channel YouTube',
      'label.gift': 'Hadiah',
      'label.superSticker': 'Super Sticker',
      'error.youtubeNotLive': 'Video YouTube ini tidak sedang LIVE. Masukkan URL siaran YouTube Live yang aktif.',
      'label.connecting': 'menghubungkan…',
      'error.youtubeConnected': 'YouTube LIVE ini sudah terhubung.',
      'notice.youtubeEnded': 'YouTube LIVE selesai',
      'error.youtubeNotFound': 'YouTube LIVE tidak ditemukan atau chat dinonaktifkan.',
      'error.twitchChannel': 'Masukkan nama channel atau URL Twitch.',
      'error.twitchConnected': 'Channel Twitch ini sudah terhubung.',
      'error.platform': 'Platform belum didukung.',
      'error.clickThroughShortcut': 'Ctrl + Shift + X sudah dipakai aplikasi lain, jadi mode klik-tembus tidak diaktifkan.',
      'user.viewer': 'penonton',
      'name.viewer': 'Penonton',
      'name.youtubeViewer': 'Penonton YouTube',
      'name.twitchViewer': 'Penonton Twitch',
    },
    ja: {
      'pinned.text': 'ピン留め',
      'pinned.title': 'ピン留め: クリック透過が有効です (Ctrl + Shift + X で解除 · Ctrl + Shift + ホイールでチャットをスクロール)',
      'window.minimize': '最小化',
      'window.close': '閉じる',
      'setup.title': 'LIVE ソースを追加',
      'setup.toggle': 'ソース欄を折りたたむ',
      'setup.placeholder': 'LIVE のユーザー名または URL',
      'setup.add': '追加',
      'status.idle': 'ストリームはまだありません',
      'status.active': '{n} 件のストリームが有効',
      'top.label': 'トップビューアー',
      'top.giftersLabel': 'トップギフター',
      'top.diamondsTitle': '{n} ダイヤ',
      'join.suffix': 'が参加しました',
      'join.defaultName': '視聴者',
      'settings.title': 'オーバーレイ設定',
      'settings.close': '設定を閉じる',
      'settings.textSize': '文字サイズ',
      'settings.textSizeTitle': 'チャットと UI の文字サイズをまとめて変更',
      'settings.bgOpacity': '背景の不透明度',
      'settings.bgOpacityTitle': 'オーバーレイパネルの背景の不透明度',
      'settings.pinnedOpacity': 'ピン留め時の不透明度',
      'settings.pinnedOpacityTitle': 'クリック透過が有効な間の、タイトルバー・統計・トップビューアー・トップギフター・参加通知・フッターの不透明度',
      'settings.windowSize': 'ウィンドウサイズ',
      'settings.small': '小',
      'settings.medium': '中',
      'settings.large': '大',
      'settings.alwaysOnTop': '常に最前面',
      'settings.clickThrough': 'クリック透過',
      'settings.showTopViewers': 'トップビューアーを表示',
      'settings.showTopGifters': 'トップギフターを表示',
      'settings.language': '言語',
      'settings.languageTitle': '表示言語',
      'settings.clearChat': 'チャットをクリア',
      'settings.clearChatTitle': 'フィードからすべてのメッセージを削除します (LIVE 接続は維持されます)',
      'shortcuts.help': '<div class="shortcut-group"><span class="shortcut-heading">いつでも</span>'
        + '<div class="shortcut-row"><span>クリック透過</span><span class="shortcut-keys"><kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>X</kbd></span></div>'
        + '<div class="shortcut-row"><span>オーバーレイを表示</span><span class="shortcut-keys"><kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>O</kbd></span></div></div>'
        + '<div class="shortcut-group"><span class="shortcut-heading">クリック透過中</span>'
        + '<div class="shortcut-row"><span>背景の不透明度</span><span class="shortcut-keys"><kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>↑</kbd><kbd>↓</kbd></span></div>'
        + '<div class="shortcut-row"><span>ピン留め時の不透明度</span><span class="shortcut-keys"><kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>→</kbd><kbd>←</kbd></span></div>'
        + '<div class="shortcut-row"><span>チャットをスクロール</span><span class="shortcut-keys"><kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>ホイール</kbd></span></div></div>',
      'empty.text': 'コメントがここに表示されます',
      'chat.emote': 'エモート',
      'chat.emoji': '絵文字',
      'footer.comments': 'コメント {n} 件',
      'footer.resize': '↘ サイズ変更',
      'footer.disconnectAll': 'すべて切断',
      'stats.viewersTitle': '現在のアクティブ視聴者数',
      'stats.likesTitle': 'いいね合計',
      'source.disconnect': 'ソースを切断',
      'hint.tiktok': 'TikTok LIVE のユーザー名または URL',
      'hint.youtube': 'LIVE の URL、動画 ID、チャンネル ID',
      'hint.twitch': 'Twitch のチャンネル名または URL',
      'activity.gift': '{nickname} が {giftName} ×{amount} を送りました',
      'activity.share': '{nickname} が LIVE をシェアしました',
      'activity.follow': '{nickname} がホストをフォローしました',
      'activity.superchat': '{nickname} が Super Chat {amountText} を送りました',
      'activity.membership': '{nickname} がメンバーになりました',
      'activity.cheer': '{nickname} が {amountText} を送りました',
      'activity.subscription': '{nickname} がチャンネルに登録しました',
      'activity.join': '{nickname} が LIVE に参加しました',
      'activity.like': '{nickname} が LIVE にいいねしました',
      'error.tiktokUsername': 'TikTok のユーザー名を入力してください。',
      'error.tiktokConnected': 'この TikTok LIVE はすでに接続されています。',
      'error.tiktokGeneric': 'TikTok の接続エラー',
      'notice.tiktokEnded': 'TikTok LIVE が終了しました',
      'notice.tiktokDisconnected': 'TikTok との接続が切れました',
      'error.youtubeTarget': 'YouTube LIVE の URL、動画 ID、またはチャンネル ID (UC で始まる) を入力してください。',
      'error.youtubeHttp': 'YouTube が HTTP {status} を返しました。',
      'label.youtubeChannel': 'YouTube チャンネル',
      'label.gift': 'ギフト',
      'label.superSticker': 'スーパーステッカー',
      'error.youtubeNotLive': 'この YouTube 動画は LIVE ではありません。公開中の YouTube LIVE の URL を入力してください。',
      'label.connecting': '接続中…',
      'error.youtubeConnected': 'この YouTube LIVE はすでに接続されています。',
      'notice.youtubeEnded': 'YouTube LIVE が終了しました',
      'error.youtubeNotFound': 'YouTube LIVE が見つからないか、チャットが無効です。',
      'error.twitchChannel': 'Twitch のチャンネル名または URL を入力してください。',
      'error.twitchConnected': 'この Twitch チャンネルはすでに接続されています。',
      'error.platform': 'このプラットフォームはまだ対応していません。',
      'error.clickThroughShortcut': 'Ctrl + Shift + X は他のアプリで使用中のため、クリック透過を有効にできませんでした。',
      'user.viewer': '視聴者',
      'name.viewer': '視聴者',
      'name.youtubeViewer': 'YouTube 視聴者',
      'name.twitchViewer': 'Twitch 視聴者',
    }
  };
  const languages = [
    { code: 'en', label: 'English' },
    { code: 'id', label: 'Bahasa Indonesia' },
    { code: 'ja', label: '日本語' }
  ];
  const locales = { en: 'en-US', id: 'id-ID', ja: 'ja-JP' };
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

  function getLocale() {
    return locales[current] || 'en-US';
  }

  function apply(scope = document) {
    scope.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = t(node.dataset.i18n); });
    scope.querySelectorAll('[data-i18n-html]').forEach(node => { node.innerHTML = t(node.dataset.i18nHtml); });
    scope.querySelectorAll('[data-i18n-title]').forEach(node => { node.title = t(node.dataset.i18nTitle); });
    scope.querySelectorAll('[data-i18n-placeholder]').forEach(node => { node.placeholder = t(node.dataset.i18nPlaceholder); });
    if (scope === document) document.documentElement.lang = current;
  }

  root.OverlayI18n = { messages, languages, locales, t, setLanguage, getLanguage, getLocale, apply };
})(globalThis);
