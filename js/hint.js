// Buttons on the screen during a battle: a card beside the arena or a strip below it. H hides it and leaves a small button that brings it back. Touch buttons get live captions instead
// save.hk = 0 is "hidden by the player"; the older save.hint is ignored, because one stray H used to hide everything for good
const HINT = { key: '', el: null, space: () => innerWidth >= 1090 ? 44 : innerWidth >= 620 ? 84 : 124, on: () => save.hk !== 0 && !document.body.classList.contains('touch') };
function useText(G, a) { // what E would do right now, in the same order as Game.use
  const x = rd(a.x), y = rd(a.y), b = G.bombAt(x, y) || G.bombAt(x + DX[a.dir], y + DY[a.dir]), p = petOf(a);
  if (p && (!b || p === 'hippo')) return [a.mc > 0 ? 'Трюк готовится' : 'Трюк: ' + PETS[p].n, 'Трюк', !(a.mc > 0)]; if (b) return ['Бросить бомбу', 'Бросок', true]; if (a.br > 0) return [`Кирпич, есть ${a.br}`, 'Кирпич', true]; return ['Бросить бомбу рядом', 'Бросок', false];
}
function hintRows(G, a) { // [button for keyboard, button for gamepad, text, usable now, input counter]
  if (a.hp <= 0) return a.gw ? [['WASD', '✚', 'Кататься по краю', true], ['Пробел', 'A', G.pnt || G.gm === 'hot' ? 'Кинуть бомбу' : 'Кинуть бомбу и вернуться', !(a.gc > 0), 'b']] : [];
  const u = useText(G, a), t = TOOLS.find(q => q.k === a.tool) || TOOLS[0];
  return [['WASD', '✚', 'Ходить, пинать', true], ['Пробел', 'A', 'Бомба', true, 'b'], ['E', 'X', u[0], u[2], 'u'], ['Q', 'B', a.tn > 0 ? `${t.n}, есть ${a.tn}` : 'Механизмы кончились', a.tn > 0, 'q'], ['R', 'LB', 'Сменить механизм', true, 'r'], ['1–4', 'Y', 'Реакция', true, 'em'], ['H', '', 'Скрыть подсказку', true]];
}
function hint(G, a) {
  if (locHint(G)) return;
  const el = HINT.el || (HINT.el = $('#hint')), show = App.scr === 'game' && !G.demo && a && HINT.on(); if (el.hidden === !!show) { el.hidden = !show; HINT.key = ''; }
  if (document.body.classList.contains('touch') && a && !G.demo && App.scr === 'game') { const g = a.hp <= 0, u = useText(G, a), t = TOOLS.find(q => q.k === a.tool) || TOOLS[0], k = [g, u[1], u[2], t.n, a.tn].join(); if (k !== HINT.tk) { HINT.tk = k; const U = $('#tu'), Q = $('#tq'); U.textContent = u[1]; U.classList.toggle('dim', g || !u[2]); Q.innerHTML = `<b>${t.n}</b><small>${a.tn > 0 ? 'есть ' + a.tn : 'пусто'}</small>`; Q.classList.toggle('dim', g || !(a.tn > 0)); } }
  const hb = $('#hb'), lost = App.scr === 'game' && !G.demo && a && !HINT.on() && !document.body.classList.contains('touch'); if (hb.hidden === !!lost) hb.hidden = !lost;
  if (!show) return;
  const pad = GP.used, side = (innerWidth - GW * TS * V.s / (devicePixelRatio || 1)) / 2, card = !V.cam && side >= 132, rows = hintRows(G, a).filter(r => !pad || r[1]).map(r => card ? r : [r[0], r[1], r[2].replace('Сменить механизм', 'Сменить').replace('Скрыть подсказку', 'Скрыть').replace('Механизмы кончились', 'Механизмов нет'), r[3], r[4]]), k = JSON.stringify([rows, pad, card, side | 0]);
  if (k !== HINT.key) { HINT.key = k; el.className = card ? side < 200 ? 'card nar' : 'card' : 'strip'; el.style.width = card ? Math.min(232, side - 14) + 'px' : ''; el.innerHTML = rows.map(r => `<p class="${r[3] ? '' : 'dim'}" data-i="${r[4] || ''}"><kbd>${r[pad ? 1 : 0]}</kbd><span>${r[2]}</span></p>`).join(''); }
  for (const p of el.children) { const i = p.dataset.i; if (i) { const v = inp[i]; if (p.v !== undefined && p.v !== v) { p.classList.add('hit'); setTimeout(() => p.classList.remove('hit'), 160); } p.v = v; } }
}
function hintSwitch() { save.hk = save.hk === 0 ? 1 : 0; store(); HINT.key = ''; resize(); }
function keysBack() { if (!document.body.classList.contains('touch')) return; document.body.classList.remove('touch'); stickD = -1; $('#knob').style.transform = ''; HINT.key = ''; resize(); } // a laptop with a touch screen: whatever was used last is what the screen shows
