// Player names. Swearing is fine here. Links, contacts and adverts for drugs, tobacco, vapes and casinos are not.
// Every browser checks its own name and every name it receives, so a tampered client cannot show an advert to others.
const NICKMAX = 10, NICKDEF = 'Игрок';
const NTLD = 'ru|com|net|org|su|me|io|gg|cc|tv|ly|to|co|ua|by|kz|uz|eu|us|uk|de|in|ws|pw|tk|ml|xyz|top|site|online|club|shop|store|info|biz|pro|link|app|dev|fun|space|live|vip|click|website|market|bet|casino|рф|рус|бел|укр|қаз|ру|ком|онлайн|сайт|орг|нет';
const NLINK = [
  /https?|:\/\/|www\s*[.,]|^www/, new RegExp(`[\\p{L}\\p{N}][\\s()\\[\\]]*[.·•。∙⋅][\\s()\\[\\]]*(${NTLD})(?!\\p{L})`, 'u'), new RegExp(`[\\p{L}\\p{N}],(${NTLD})(?!\\p{L})`, 'u'),
  /(точка|dot)[\s_-]*(ru|com|ру|ком|рф)(?!\p{L})/u, /[\p{L}\p{N}][\s_-]+(ru|com|ру|рф)$/u, /^(t|т)[^\p{L}\p{N}]+(me|ме)(?!\p{L})/u, /vk[^\p{L}\p{N}]*com/, /@[a-z0-9_]{3,}/, /(\d[^\p{L}\d]*){7}/u];
// found anywhere in the name
const NADS = 'наркот наркошо наркомаг нарколав narcot кладмен закладк закладчик мефедрон mephedron амфетам amphetam кокаин cocain марихуан marihuan marijuan канабис cannabis гашиш hashish ганджа ганджубас экстази ecstasy метадон methadon трамадол насвай даркнет darknet сигарет сигара cigar папирос табак tobacco кальян hookah снюс snus никотин nicotin айкос marlboro мальборо курево вейп вэйп vape vaping elfbar эльфбар эльфабар lostmary лостмари puffbar пуффбар испарик испарител одноразк электронк казино casino букмек melbet мелбет fonbet фонбет промокод promocod подпишись подписывай telegram телеграм onlyfans онлифанс эскорт escort'.split(' ');
// too short or too close to ordinary words: only as a separate word, or next to a word from NSELL
const NWORD = 'меф мефчик амф амфа кокс героин heroin гаш анаша бошки спайс мдма mdma лсд lsd опиум opium weed iqos hqd juul подик подики вейпы азино azino'.split(' ');
const NSELL = 'шоп shop магаз магазин маркет market store стор купи куплю купить продам продаю продажа buy sell опт доставка'.split(' ');
const NSOFT = 'смок smoke smok дым табачок жижа жижка соль соли травка шишки трава стафф снафф ставки'.split(' '); // ordinary words that turn into an advert next to NSELL
const NCYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ж: 'zh', з: 'z', и: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'iu', я: 'ia', і: 'i', є: 'e', ґ: 'g', ѕ: 's', ј: 'i' };
const NLAT = { а: 'a', в: 'b', е: 'e', к: 'k', м: 'm', н: 'h', о: 'o', р: 'p', с: 'c', т: 't', у: 'y', х: 'x', і: 'i', г: 'r', п: 'n', и: 'u', ѕ: 's', ј: 'j', ԁ: 'd', α: 'a', ε: 'e', ο: 'o', ρ: 'p', ν: 'v', ι: 'i', κ: 'k', τ: 't' }; // looks the same
const NRUS = { a: 'а', b: 'в', e: 'е', k: 'к', m: 'м', h: 'н', o: 'о', p: 'р', c: 'с', t: 'т', y: 'у', x: 'х', n: 'и', r: 'г', 6: 'б', 3: 'з', 4: 'ч', 0: 'о', 1: 'и', '@': 'а' };
const NLEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g', '@': 'a', $: 's', '!': 'i' };
const nmap = (s, m) => [...s].map(c => m[c] === undefined ? c : m[c]).join('');
const nfold = s => nmap(s.normalize('NFKD').replace(/\p{M}/gu, ''), NCYR).replace(/ph/g, 'f').replace(/[cq]/g, 'k').replace(/[yj]/g, 'i').replace(/(.)\1\1+/g, '$1'); // one spelling for Russian, English and translit
const nsqz = s => s.replace(/(.)\1+/g, '$1'), NA = NADS.map(w => nsqz(nfold(w))), NW = new Set(NWORD.map(nfold)), NS = NSELL.map(nfold), NP = [...NWORD, ...NSOFT].map(nfold);
function nickBad(raw) { // '' when fine, otherwise 'link' or 'ad'
  const s = String(raw).slice(0, 60).normalize('NFKC').toLowerCase().replace(/[\p{Cf}\p{Cc}]/gu, ''); if (NLINK.some(r => r.test(s))) return 'link';
  if (/[1i][^\p{L}\p{N}]*[xх][^\p{L}\p{N}]*(bet|бет|ставк)|(^|[^\p{L}\p{N}])1[^\p{L}\p{N}]*(win|вин)(?!\p{L})/u.test(s)) return 'ad';
  const b = s.normalize('NFKD').replace(/\p{M}/gu, ''), mix = /[a-z]/.test(b) && /[а-яіѕјԁα-ω\d@]/.test(b) || /[а-я]/.test(b) && /\d/.test(b), v = new Set(mix ? [b, nmap(b, NLEET), nmap(b, NLAT), nmap(nmap(b, NLEET), NLAT), nmap(b, NRUS)] : [b, nmap(b, NLEET)]); // look-alike letters matter only when alphabets are mixed
  for (const q of v) for (const d of [q, q.replace(/\d/g, '')]) {
    const w = d.split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(nfold), j = w.join(''), z = nsqz(j).replace(/snusmumr/g, '');
    if (NA.some(t => z.includes(t)) || w.some(t => NW.has(t)) || NW.has(nfold(d.replace(/[^\p{L}\p{N}]+/gu, '')))) return 'ad';
    if (NP.some(p => NS.some(t => j.includes(p + t) || j.includes(t + p)))) return 'ad';
  }
  return '';
}
const nickTidy = s => [...String(s).slice(0, 60).normalize('NFKC').replace(/[^\p{L}\p{N} _\-!?]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, NICKMAX).join('').trim();
const NCACHE = new Map();
function nick(raw) { // the name everyone sees
  raw = typeof raw === 'string' ? raw.slice(0, 60) : ''; let r = NCACHE.get(raw); if (r !== undefined) return r;
  r = nickTidy(raw); if (!/[\p{L}\p{N}]/u.test(r) || nickBad(raw) || nickBad(r)) r = NICKDEF; if (NCACHE.size > 200) NCACHE.clear(); NCACHE.set(raw, r); return r;
}
