const THREE_DECIMAL_CURRENCIES = new Set(['BHD', 'IQD', 'JOD', 'KWD', 'LYD', 'OMR', 'TND']);
const DIGIT_BASES = [0x0660, 0x06f0, 0x0966, 0x09e6, 0x0e50, 0xff10];
const MAX_TRACKED_GIFTERS = 5000;

function normalizeDigits(text) {
  return String(text)
    .replace(/\u066b/g, '.')
    .replace(/\u066c/g, ',')
    .replace(/[^\x00-\x7f]/g, ch => {
      const code = ch.codePointAt(0);
      for (const base of DIGIT_BASES) {
        if (code >= base && code <= base + 9) return String(code - base);
      }
      return ch;
    });
}

function usesThreeDecimals(prefix, suffix) {
  const codes = `${prefix} ${suffix}`.toUpperCase().replace(/[^A-Z]/g, ' ').trim().split(/\s+/);
  return codes.some(code => THREE_DECIMAL_CURRENCIES.has(code));
}

export function parseCurrencyAmount(text) {
  const raw = normalizeDigits(String(text ?? '').trim());
  const match = raw.match(/^([^\d]*?)(\d(?:[\d.,'\u2019\s]*\d)?)(.*)$/);
  if (!match) return null;
  const [, prefix, numberText, suffix] = match;
  const hasApostrophe = /['\u2019]/.test(numberText);
  const withoutApostrophe = numberText.replace(/[\s'\u2019]/g, '');
  const hasDot = withoutApostrophe.includes('.');
  const hasComma = withoutApostrophe.includes(',');
  const currencyHint = usesThreeDecimals(prefix, suffix);
  let thousandsSep = hasApostrophe ? "'" : '';
  let decimalSep = '.';
  let decimals = 0;
  let normalized = '';

  if (hasDot && hasComma) {
    const lastDot = withoutApostrophe.lastIndexOf('.');
    const lastComma = withoutApostrophe.lastIndexOf(',');
    decimalSep = lastDot > lastComma ? '.' : ',';
    thousandsSep = decimalSep === '.' ? ',' : '.';
    const decimalPos = Math.max(lastDot, lastComma);
    decimals = withoutApostrophe.length - decimalPos - 1;
    if (decimals < 1 || decimals > 3) return null;
    const whole = withoutApostrophe.slice(0, decimalPos).replace(/[.,]/g, '');
    const fraction = withoutApostrophe.slice(decimalPos + 1);
    if (!/^\d+$/.test(whole) || !/^\d+$/.test(fraction)) return null;
    normalized = `${whole}.${fraction}`;
  } else if (hasDot || hasComma) {
    const sep = hasDot ? '.' : ',';
    const sepIdx = withoutApostrophe.lastIndexOf(sep);
    const digitsAfter = withoutApostrophe.length - sepIdx - 1;
    const occurrences = withoutApostrophe.split(sep).length - 1;
    const isDecimal = occurrences === 1 && digitsAfter >= 1 && digitsAfter <= 3
      && (digitsAfter <= 2 || currencyHint);
    if (isDecimal) {
      decimalSep = sep;
      thousandsSep = hasApostrophe ? "'" : (sep === '.' ? ',' : '.');
      decimals = digitsAfter;
      const whole = withoutApostrophe.slice(0, sepIdx).replace(/[.,]/g, '');
      const fraction = withoutApostrophe.slice(sepIdx + 1);
      if (!/^\d+$/.test(whole) || !/^\d+$/.test(fraction)) return null;
      normalized = `${whole}.${fraction}`;
    } else {
      thousandsSep = hasApostrophe ? "'" : sep;
      decimalSep = sep === '.' ? ',' : '.';
      normalized = withoutApostrophe.replace(/[.,]/g, '');
    }
  } else {
    decimalSep = '.';
    thousandsSep = hasApostrophe ? "'" : '';
    normalized = withoutApostrophe;
  }

  if (!/^\d+(?:\.\d+)?$/.test(normalized)) return null;
  const value = Number(normalized);
  if (!Number.isFinite(value)) return null;
  return { value, template: { prefix, suffix, thousandsSep, decimalSep, decimals } };
}

function mergeTemplate(current, incoming) {
  if (!current) return { ...incoming };
  const decimals = Math.max(current.decimals || 0, incoming.decimals || 0);
  return {
    prefix: current.prefix || incoming.prefix || '',
    suffix: current.suffix || incoming.suffix || '',
    thousandsSep: current.thousandsSep || incoming.thousandsSep || '',
    decimalSep: decimals > (current.decimals || 0) ? incoming.decimalSep : (current.decimalSep || incoming.decimalSep),
    decimals
  };
}

export function formatCurrencyAmount(value, template = {}) {
  const decimals = Math.max(0, Math.min(6, Number(template.decimals) || 0));
  const fixed = Number(value).toFixed(decimals);
  const [whole, fraction] = fixed.split('.');
  const grouped = template.thousandsSep ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, template.thousandsSep) : whole;
  const number = fraction ? `${grouped}${template.decimalSep || '.'}${fraction}` : grouped;
  return `${template.prefix || ''}${number}${template.suffix || ''}`;
}

export function createValueTracker({ host = '', limit = 3, maxEntries = MAX_TRACKED_GIFTERS } = {}) {
  const hostKey = String(host || '').toLowerCase();
  const groups = new Map();
  let sequence = 0;
  let entryCount = 0;

  function trimLowest() {
    let lowest = null;
    for (const [groupKey, group] of groups) {
      for (const [id, entry] of group.entries) {
        if (!lowest || entry.value < lowest.entry.value) lowest = { groupKey, id, entry };
      }
    }
    if (!lowest) return;
    const group = groups.get(lowest.groupKey);
    group.entries.delete(lowest.id);
    entryCount -= 1;
    if (!group.entries.size) groups.delete(lowest.groupKey);
  }

  return {
    add(key, user, amount, currency = null) {
      const id = String(key || '').toLowerCase();
      const value = Number(amount);
      if (!id || !(value > 0)) return null;
      if (String(user?.username || '').toLowerCase() === hostKey) return null;
      const groupKey = currency ? `${currency.prefix || ''}\u0000${currency.suffix || ''}` : '';
      let group = groups.get(groupKey);
      if (!group) {
        group = { groupKey, entries: new Map(), updated: 0 };
        groups.set(groupKey, group);
      }
      let entry = group.entries.get(id);
      if (!entry) {
        if (entryCount >= maxEntries) trimLowest();
        entry = { username: '', nickname: '', avatar: '', value: 0, currency: null };
        group.entries.set(id, entry);
        entryCount += 1;
      }
      entry.username = user?.username || entry.username;
      entry.nickname = user?.nickname || entry.nickname;
      entry.avatar = user?.avatar || entry.avatar;
      entry.value += value;
      if (currency) entry.currency = mergeTemplate(entry.currency, currency);
      sequence += 1;
      group.updated = sequence;
      return [...groups.values()]
        .sort((a, b) => b.updated - a.updated)
        .flatMap(group => [...group.entries.values()]
          .sort((a, b) => b.value - a.value)
          .slice(0, limit)
          .map(entry => {
            const result = {
              username: entry.username,
              nickname: entry.nickname,
              avatar: entry.avatar,
              value: Math.round(entry.value * 1e6) / 1e6,
              groupKey: group.groupKey
            };
            if (entry.currency) result.display = formatCurrencyAmount(entry.value, entry.currency);
            return result;
          }));
    }
  };
}