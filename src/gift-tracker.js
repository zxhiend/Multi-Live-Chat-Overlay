export function parseCurrencyAmount(text) {
  const raw = String(text ?? '').trim();
  const match = raw.match(/^([^\d]*?)(\d(?:[\d.,\s]*\d)?)(.*)$/);
  if (!match) return null;
  const [, prefix, numberText, suffix] = match;
  let cleaned = numberText.replace(/\s/g, '');
  const lastDot = cleaned.lastIndexOf('.');
  const lastComma = cleaned.lastIndexOf(',');
  const lastSepIndex = Math.max(lastDot, lastComma);
  const lastSep = lastSepIndex >= 0 ? cleaned[lastSepIndex] : '';
  const decimalDigits = lastSepIndex >= 0 ? cleaned.length - lastSepIndex - 1 : 0;
  const hasDecimal = Boolean(lastSep) && decimalDigits > 0 && decimalDigits <= 2;
  let thousandsSep = '';
  let decimalSep = '.';
  let decimals = 0;
  if (hasDecimal) {
    decimalSep = lastSep;
    thousandsSep = decimalSep === '.' ? ',' : '.';
    cleaned = cleaned.split(thousandsSep).join('').replace(decimalSep, '.');
    decimals = decimalDigits;
  } else {
    if (cleaned.includes('.')) thousandsSep = '.';
    else if (cleaned.includes(',')) thousandsSep = ',';
    decimalSep = thousandsSep === '.' ? ',' : '.';
    cleaned = cleaned.replace(/[.,]/g, '');
  }
  const value = Number(cleaned);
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

export function createValueTracker({ host = '', limit = 3 } = {}) {
  const hostKey = String(host || '').toLowerCase();
  const entries = new Map();

  return {
    add(key, user, amount, currency = null) {
      const id = String(key || '').toLowerCase();
      const value = Number(amount);
      if (!id || !(value > 0)) return null;
      if (String(user?.username || '').toLowerCase() === hostKey) return null;
      const currencyKey = currency ? `${currency.prefix || ''}\u0000${currency.suffix || ''}` : '';
      const mapKey = `${id}\u0000${currencyKey}`;
      const existing = entries.get(mapKey) || { username: '', nickname: '', avatar: '', value: 0, currency: null };
      existing.username = user?.username || existing.username;
      existing.nickname = user?.nickname || existing.nickname;
      existing.avatar = user?.avatar || existing.avatar;
      existing.value += value;
      if (currency) existing.currency = mergeTemplate(existing.currency, currency);
      entries.set(mapKey, existing);
      return [...entries.values()]
        .sort((a, b) => b.value - a.value)
        .slice(0, limit)
        .map(entry => {
          const result = {
            username: entry.username,
            nickname: entry.nickname,
            avatar: entry.avatar,
            value: Math.round(entry.value * 1e6) / 1e6
          };
          if (entry.currency) result.display = formatCurrencyAmount(entry.value, entry.currency);
          return result;
        });
    }
  };
}