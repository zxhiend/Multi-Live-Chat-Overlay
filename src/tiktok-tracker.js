export function tiktokUserKey(user) {
  const value = user || {};
  return String(value.idStr || value.secUid || value.uniqueId || value.displayId || value.display_id || value.id || '').toLowerCase();
}

const MAX_TRACKED_USERS = 5000;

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
      if (likedSinceJoin.size > MAX_TRACKED_USERS) {
        likedSinceJoin.delete(likedSinceJoin.values().next().value);
      }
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
    addGift(user, normalized, coins) {
      const key = tiktokUserKey(user);
      if (!key || !(coins > 0) || normalized.username.toLowerCase() === host) return null;
      if (!gifters.has(key) && gifters.size >= MAX_TRACKED_USERS) {
        let lowestKey = null;
        let lowestValue = Infinity;
        for (const [id, entry] of gifters) {
          if (entry.value < lowestValue) { lowestValue = entry.value; lowestKey = id; }
        }
        if (lowestKey !== null) gifters.delete(lowestKey);
      }
      const gifter = gifters.get(key) || { ...normalized, value: 0 };
      gifter.username = normalized.username;
      gifter.nickname = normalized.nickname;
      gifter.avatar = normalized.avatar;
      gifter.value += coins;
      gifters.set(key, gifter);
      return [...gifters.values()]
        .sort((a, b) => b.value - a.value)
        .slice(0, 3)
        .map(({ username, nickname, avatar, value }) => ({ username, nickname, avatar, value }));
    }
  };
}