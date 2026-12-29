export function tiktokUserKey(user) {
  const value = user || {};
  return String(value.idStr || value.secUid || value.uniqueId || value.displayId || value.display_id || value.id || '').toLowerCase();
}

export function createTikTokTracker(hostUsername = '') {
  const host = String(hostUsername || '').toLowerCase();
  const likedSinceJoin = new Set();
  const gifters = new Map();

  return {
    // A join/rejoin starts a new stay: the next like from this user announces again.
    onJoin(user) {
      const key = tiktokUserKey(user);
      if (key) likedSinceJoin.delete(key);
    },
    shouldAnnounceLike(user) {
      const key = tiktokUserKey(user);
      if (!key || likedSinceJoin.has(key)) return false;
      likedSinceJoin.add(key);
      return true;
    },
    topViewers(ranks, normalizeUser) {
      const seen = new Set();
      const viewers = [];
      for (const item of Array.isArray(ranks) ? ranks : []) {
        const raw = item?.user || item;
        if (!raw) continue;
        const viewer = normalizeUser(raw);
        const names = [raw.uniqueId, raw.displayId, raw.display_id, raw.idStr].filter(Boolean).map(name => String(name).toLowerCase());
        const key = tiktokUserKey(raw) || viewer.username.toLowerCase();
        if (!key || viewer.username.toLowerCase() === host || names.includes(host) || seen.has(key)) continue;
        seen.add(key);
        viewers.push(viewer);
        if (viewers.length === 3) break;
      }
      return viewers;
    },
    addGift(user, normalized, diamonds) {
      const key = tiktokUserKey(user);
      if (!key || !(diamonds > 0) || normalized.username.toLowerCase() === host) return null;
      const gifter = gifters.get(key) || { ...normalized, diamonds: 0 };
      gifter.username = normalized.username;
      gifter.nickname = normalized.nickname;
      gifter.avatar = normalized.avatar;
      gifter.diamonds += diamonds;
      gifters.set(key, gifter);
      return [...gifters.values()]
        .sort((a, b) => b.diamonds - a.diamonds)
        .slice(0, 3)
        .map(({ username, nickname, avatar, diamonds: total }) => ({ username, nickname, avatar, diamonds: total }));
    }
  };
}