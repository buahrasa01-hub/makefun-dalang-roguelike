export function makeRng(seed = 1) {
  let state = (typeof seed === 'number' && Number.isFinite(seed) ? Math.floor(seed) : 1) >>> 0 || 1;
  const next = () => {
    state ^= state << 13; state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
  return {
    seed, next,
    int(max) { return Math.floor(next() * max); },
    range(min, max) { return min + Math.floor(next() * (max - min + 1)); },
    pick(list) { return list[Math.floor(next() * list.length)]; },
    shuffle(list) { const out = list.slice(); for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; },
    weighted(items, wk) { const total = items.reduce((s, item) => s + (item[wk ?? 'weight'] ?? 1), 0); let roll = next() * total; for (const item of items) { roll -= item[wk ?? 'weight'] ?? 1; if (roll <= 0) return item; } return items[items.length - 1]; }
  };
}
export function hashText(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function dailySeed(date) { return hashText((date || new Date()).toISOString().slice(0, 10)); }
