/* Santa Shuffle: the draw, the private links, the reveal and the gift ideas. */
(function () {
  'use strict';

  // ---------- Config ----------
  // Language, Amazon store and currency, all from where the visitor is (see i18n/runtime.js)
  const L = window.santaI18n;
  const tx = L.t, SHOP = L.store, CURRENCY = SHOP.currency;
  const money = (n, cur = CURRENCY) => L.money(n, cur);
  // Gift ideas: TRAITS and VIBES below are the English originals, which give each idea its picture and the name it is
  // counted by. WORDS is the same list in the visitor's language (what they read); SEARCH in the language of their
  // Amazon store (what is typed into it). A Romanian visitor reads Romanian and searches Amazon.de in German.
  const WORDS = L.gifts(L.lang), SEARCH = L.gifts(SHOP.lang), EN = L.gifts('en');
  const MAX_PEOPLE = 40;
  const PAGE = 6;                              // ideas shown at once
  // Personality picker: [label, keyword used with a gift style, icon, colour, things to search for]
  const TRAITS = [
    ['Foodie', 'food', 'utensils', 14, ['hot sauce gift set', 'spice gift set', 'cookbook', 'cheese board set', 'chilli growing kit', 'olive oil gift set']],
    ['Coffee lover', 'coffee', 'coffee', 28, ['coffee gift set', 'pour over coffee maker', 'travel coffee cup', 'milk frother', 'coffee syrup set']],
    ['Tea drinker', 'tea', 'leaf', 95, ['tea gift set', 'tea infuser mug', 'loose leaf tea selection', 'glass teapot', 'tea sampler box']],
    ['Likes a tipple', 'drinking', 'wine', 335, ['cocktail making kit', 'gin gift set', 'whisky stones', 'wine stopper set', 'craft beer glass']],
    ['Bookworm', 'book lover', 'book-open', 265, ['book lovers gifts', 'reading light', 'bookends', 'book journal', 'literary candle']],
    ['Homebody', 'home', 'armchair', 35, ['scented candle', 'fleece blanket', 'slipper socks', 'reed diffuser', 'fairy lights']],
    ['Self-care fan', 'pamper', 'bath', 310, ['bath gift set', 'face mask set', 'silk sleep mask', 'hand cream gift set', 'shower steamers']],
    ['Outdoorsy', 'hiking', 'mountain', 150, ['hiking gifts', 'insulated water bottle', 'head torch', 'walking socks', 'pocket blanket']],
    ['Sporty', 'gym', 'dumbbell', 200, ['gym accessories', 'running gifts', 'massage ball set', 'sports towel', 'resistance bands']],
    ['Gamer', 'gaming', 'gamepad-2', 250, ['gaming gifts', 'gaming mouse mat', 'retro handheld game', 'controller stand', 'gaming socks']],
    ['Board gamer', 'board game', 'dices', 5, ['card games for adults', 'party board game', '1000 piece jigsaw puzzle', 'travel chess set', 'murder mystery game']],
    ['Techie', 'tech', 'cpu', 215, ['tech gadgets', 'phone stand', 'cable organiser', 'mini projector light', 'bluetooth tracker']],
    ['Crafty', 'craft', 'scissors', 345, ['craft kit for adults', 'embroidery kit', 'candle making kit', 'watercolour set', 'crochet kit beginner']],
    ['Plant person', 'gardening', 'sprout', 125, ['indoor plant pot', 'herb growing kit', 'plant lovers gifts', 'plant mister', 'bonsai starter kit']],
    ['Dog person', 'dog lover', 'dog', 40, ['dog lovers gifts', 'dog treat gift box', 'dog walking bag', 'dog mug', 'dog paw print kit']],
    ['Cat person', 'cat lover', 'cat', 20, ['cat lovers gifts', 'cat mug', 'cat toy set', 'cat socks', 'cat calendar']],
    ['Music fan', 'music', 'music', 280, ['music lovers gifts', 'vinyl record accessories', 'mini bluetooth speaker', 'guitar pick set', 'music quiz game']],
    ['Traveller', 'travel', 'plane', 190, ['travel accessories', 'scratch off world map', 'travel journal', 'luggage tag set', 'travel pillow']],
    ['Stationery fan', 'stationery', 'pen-tool', 230, ['notebook set', 'fountain pen', 'desk organiser', 'washi tape set', 'weekly planner pad']],
  ];
  // Gift style: [label, keyword put in front of interest searches, icon, colour, its own ideas]
  const VIBES = [
    ['Anything goes', '', 'gift', 42, ['secret santa gifts', 'stocking fillers for adults', 'food and drink gift sets', 'desk gadgets', 'chocolate gift box', 'novelty mug']],
    ['Funny', 'funny', 'laugh', 52, ['funny novelty gifts', 'funny mug', 'novelty socks', 'desk toys for adults', 'funny coasters']],
    ['Thoughtful', 'personalised', 'heart-handshake', 340, ['personalised gifts', 'letterbox gifts', 'keepsake gifts', 'memory jar', 'photo frame']],
    ['Practical', 'useful', 'wrench', 205, ['useful gifts', 'multi tool gift', 'desk gadgets', 'reusable coffee cup', 'portable charger']],
    ['Cosy', 'cosy', 'flame', 22, ['cosy gifts', 'hot chocolate gift set', 'slipper socks', 'microwavable heat pack', 'scented candle']],
  ];
  const EXAMPLES = L.examples().map(([name, likes]) => ({ name, likes }));      // three suggestions to start from; all editable
  // A picture for each idea: the first rule that matches its search words wins.
  const ICON_RULES = [
    [/candle|diffuser|heat pack/, 'flame'], [/hot sauce|chilli|spice/, 'soup'], [/blanket|pillow|sleep mask/, 'bed-double'], [/sock|slipper/, 'footprints'],
    [/hot chocolate|chocolate/, 'candy'], [/teapot|tea gift|tea sampler|loose leaf|infuser/, 'leaf'], [/water bottle|reusable|travel coffee cup/, 'cup-soda'],
    [/mug|coffee|frother/, 'coffee'], [/cookbook/, 'chef-hat'], [/bookends/, 'library'], [/reading light|fairy lights|projector|torch/, 'lightbulb'],
    [/journal|planner|notebook|calendar/, 'calendar'], [/book/, 'book-open'], [/cheese|food/, 'utensils'], [/cocktail/, 'martini'], [/beer/, 'beer'], [/gin|whisky|wine|olive oil/, 'wine'],
    [/shower|hand cream/, 'droplets'], [/bath|face mask/, 'bath'], [/hiking|walking|pocket blanket/, 'mountain'], [/gym|resistance|massage|running|sports/, 'dumbbell'],
    [/jigsaw|puzzle/, 'puzzle'], [/chess|murder mystery|card games|board game|quiz/, 'dices'], [/gaming|controller|retro/, 'gamepad-2'],
    [/charger/, 'battery-charging'], [/cable/, 'cable'], [/phone|tracker|tech|gadget/, 'smartphone'], [/watercolour/, 'palette'], [/embroidery|crochet|craft|candle making/, 'scissors'],
    [/plant mister/, 'droplets'], [/plant|herb|bonsai|growing/, 'sprout'], [/dog/, 'dog'], [/cat/, 'cat'], [/speaker/, 'speaker'], [/vinyl/, 'disc-3'], [/music|guitar/, 'music'],
    [/map/, 'map'], [/luggage/, 'luggage'], [/travel/, 'plane'], [/pen|washi|stationery/, 'pen-tool'], [/desk/, 'lamp'], [/photo|frame/, 'image'],
    [/personalised|keepsake|memory/, 'heart-handshake'], [/funny|novelty|toys|coasters/, 'laugh'], [/multi tool|useful/, 'wrench'], [/letterbox/, 'package'],
  ];
  const pascal = s => s.split('-').map(x => x.charAt(0).toUpperCase() + x.slice(1)).join('');
  function pictureFor(query, fallback) {
    const hit = ICON_RULES.find(([re]) => re.test(query));
    return hit && (!window.lucide || window.lucide.icons[pascal(hit[1])]) ? hit[1] : fallback;
  }
  const tint = (query, hue) => { let n = 0; for (const ch of query) n = (n * 31 + ch.charCodeAt(0)) % 997; return hue + (n % 31) - 15; };

  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(pointer: fine)').matches;
  // Safari, and every browser on an iPhone or iPad, runs on WebKit
  const WEBKIT = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Safari/.test(navigator.userAgent) && !/Chrome|Chromium|Android|Edg/.test(navigator.userAgent));
  const G = window.gsap;
  const FIRST_VISIT = document.documentElement.classList.contains('first');      // set by a line at the top of the page
  const MOTION = !!G && !REDUCED;

  // ---------- Core mechanics ----------
  function shuffled(arr, rng = Math.random) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Returns an array where result[giver] = receiver (indices), or null if impossible.
  // `blocked` is an array of Sets: blocked[i] holds indices i must not draw.
  // Is any draw possible at all? Exactly: can every giver be matched to a different, allowed receiver.
  function drawable(n, blocked) {
    const owner = Array(n).fill(-1);
    const place = (g, seen) => {
      for (let r = 0; r < n; r++) {
        if (r === g || blocked[g].has(r) || seen[r]) continue;
        seen[r] = true;
        if (owner[r] < 0 || place(owner[r], seen)) { owner[r] = g; return true; }
      }
      return false;
    };
    for (let g = 0; g < n; g++) if (!place(g, Array(n).fill(false))) return false;
    return true;
  }
  function draw(n, blocked, rng = Math.random) {
    const ok = (g, r) => g !== r && !blocked[g].has(r);
    const ids = [...Array(n).keys()];

    // Uniformly random when a valid draw is easy to hit.
    for (let attempt = 0; attempt < 300; attempt++) {
      const perm = shuffled(ids, rng);
      if (perm.every((r, g) => ok(g, r))) return perm;
    }

    // Tight constraints: randomised backtracking, most-constrained givers first.
    const options = ids.map(g => ids.filter(r => ok(g, r)));
    const order = shuffled(ids, rng).sort((a, b) => options[a].length - options[b].length);
    const result = Array(n).fill(-1);
    const taken = Array(n).fill(false);
    const solve = k => {
      if (k === n) return true;
      const g = order[k];
      for (const r of shuffled(options[g], rng)) {
        if (taken[r]) continue;
        taken[r] = true; result[g] = r;
        if (solve(k + 1)) return true;
        taken[r] = false;
      }
      return false;
    };
    return solve(0) ? result : null;
  }

  // Link payloads are scrambled so the match isn't readable at a glance.
  // This is obfuscation, not encryption.
  const KEY = 'santa-shuffle';
  function encode(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let s = '';
    bytes.forEach((b, i) => { s += String.fromCharCode(b ^ KEY.charCodeAt(i % KEY.length)); });
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decode(str) {
    const s = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = Uint8Array.from(s, (c, i) => c.charCodeAt(0) ^ KEY.charCodeAt(i % KEY.length));
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  // ---------- Live: a Bad Santa game, followed from other phones ----------
  // The organiser's browser seals the game as it stands (AES-GCM, with a key made from the secret the invite link
  // carries after its "#", a part of an address that is never sent anywhere) and leaves that sealed note with a
  // small relay on our server (deploy/live.py). Each guest's browser is passed the note and opens it with the key
  // from their own copy of the link. The relay only ever holds text it cannot read. Where there is no relay (a
  // copy of this page saved to disk, say) an invite is simply still, as it always was.
  const LIVE = (() => {
    const set = window.SANTA_LIVE || (document.querySelector('meta[name="santa:live"]') || {}).content || '';
    if (set) return String(set).replace(/\/*$/, '/');
    return /^https?:$/.test(location.protocol) ? location.origin + '/live/' : '';
  })();
  const canLive = !!(LIVE && window.crypto && crypto.subtle && crypto.getRandomValues && window.fetch);
  const b64u = bytes => { let s = ''; bytes.forEach(b => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64u = text => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const randomText = n => b64u(crypto.getRandomValues(new Uint8Array(n)));
  const sha = async text => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  // From the link's secret: where the note is kept (all the relay is told), and the key that opens it (which it never is)
  const roomKeys = {};
  function roomOf(k) {
    if (!roomKeys[k]) roomKeys[k] = (async () => ({
      id: b64u((await sha('santa-shuffle room ' + k)).slice(0, 16)),
      key: await crypto.subtle.importKey('raw', await sha('santa-shuffle key ' + k), 'AES-GCM', false, ['encrypt', 'decrypt']),
    }))();
    return roomKeys[k];
  }
  async function seal(k, obj) {
    const { key } = await roomOf(k), iv = crypto.getRandomValues(new Uint8Array(12));
    const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj))));
    const all = new Uint8Array(12 + body.length); all.set(iv); all.set(body, 12);
    return b64u(all);
  }
  async function unseal(k, note) {
    const { key } = await roomOf(k), all = unb64u(note);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12) }, key, all.slice(12))));
  }

  const splitLikes = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  // A search on the visitor's own Amazon store, priced from half the budget up to it. A budget set in another currency
  // (a UK draw opened in Germany) is turned into the store's currency first.
  function priceRange(budget, currency = CURRENCY) {      // in pence (cents...), as Amazon counts
    const top = L.convert(budget, currency, SHOP.currency);
    return [Math.floor(top * 0.5) * 100, Math.ceil(top) * 100];
  }
  function amazonLink(query, budget, currency = CURRENCY) {
    const [lo, hi] = priceRange(budget, currency);
    const p = new URLSearchParams({ k: query, rh: `p_36:${lo}-${hi}` });
    if (SHOP.tag) p.set('tag', SHOP.tag);
    return `https://${SHOP.host}/s?${p}`;
  }

  // ---------- Real products on the gift ideas ----------
  // A ready-made idea ("scented candle") and the budget go to a small service on our server (deploy/shop.py), which
  // asks Amazon and hands back, for a few products, the address of a photo, the title, the price and Amazon's link.
  // Never sent: an interest somebody typed, a name, or who a gift is for. Nothing that comes back is stored: it is
  // held in this page's memory while the price is under an hour old, and a photo is always Amazon's own address.
  // Where the service is missing, not switched on, or does not serve this visitor's Amazon, cards keep their drawings.
  const shelf = (() => {
    const meta = name => (document.querySelector(`meta[name="${name}"]`) || {}).content || '';
    const set = window.SANTA_SHOP || meta('santa:shop');
    const base = set ? String(set).replace(/\/*$/, '/') : /^https?:$/.test(location.protocol) ? location.origin + '/shop/' : '';
    const markets = String(window.SANTA_SHOP_MARKETS || meta('santa:shop-markets')).split(/[\s,]+/).filter(Boolean);
    return { base, on: !!(base && window.fetch && markets.includes(SHOP.host)), kept: new Map(), asking: new Map(), first: null };
  })();
  const FRESH = 55 * 60;                       // seconds: a price is shown for under an hour after Amazon gave it
  const amazonHosts = [SHOP.host.replace(/^www\./, ''), 'amzn.to', 'amzn.eu', 'amzn.asia', 'a.co'];
  function goodProduct(p) {                    // only what a card can show, and only Amazon's own addresses
    try {
      const page = new URL(p.url), photo = new URL(p.img);
      return typeof p.title === 'string' && !!p.title && typeof p.price === 'string' && !!p.price && typeof p.asin === 'string'
        && page.protocol === 'https:' && amazonHosts.some(h => page.hostname === h || page.hostname.endsWith('.' + h))
        && photo.protocol === 'https:' && /(^|\.)(media-amazon|ssl-images-amazon|images-amazon)\.com$/.test(photo.hostname);
    } catch (e) { return false; }
  }
  const keptProducts = key => { const hit = shelf.kept.get(key); return hit && Date.now() < hit.until ? hit : null; };
  // Products for one idea: { items, at, until }, { busy: true } when there is a queue for Amazon, or null when there
  // is no shop window. The first question of a visit goes alone, because its answer says whether to ask at all.
  function products(query, lo, hi) {
    if (!shelf.on || !(lo < hi)) return Promise.resolve(null);
    const key = `${query}|${lo}|${hi}`, hit = keptProducts(key);
    if (hit) return Promise.resolve(hit);
    if (shelf.asking.has(key)) return shelf.asking.get(key);
    const opening = !shelf.first;
    const ask = async () => {
      if (!shelf.on) return null;
      let said = null, status = 0;
      try {
        const r = await fetch(`${shelf.base}items?${new URLSearchParams({ m: SHOP.host, q: query, lo, hi })}`, { credentials: 'omit', referrerPolicy: 'no-referrer' });
        status = r.status;
        if (r.ok) said = await r.json();
      } catch (e) { /* no answer */ }
      if (status === 400) said = { items: [], why: 'none' };            // an idea the service will not search for
      if (!said || typeof said !== 'object') { if (opening) shelf.on = false; return opening ? null : { busy: true }; }
      if (said.why === 'off') { shelf.on = false; return null; }
      if (said.why === 'busy') return { busy: true };
      const at = +said.at || Math.floor(Date.now() / 1000), age = Math.max(0, (+said.now || at) - at);
      const got = { items: (Array.isArray(said.items) ? said.items : []).filter(goodProduct), at, until: Date.now() + (FRESH - age) * 1000 };
      shelf.kept.set(key, got);
      return got;
    };
    const asked = (shelf.first || Promise.resolve()).then(ask).finally(() => shelf.asking.delete(key));
    if (opening) shelf.first = asked.catch(() => {});
    shelf.asking.set(key, asked);
    return asked;
  }

  // Every idea that fits the picks, dealt out in turn from each interest so any page is a mix.
  // picks = { traits: [English labels], custom: [{ label, on }], vibe: English label }
  // Each idea: id (the English search: its picture, colour and the name it is counted by), title (to read) and query (to search).
  const fill = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (m, k) => vars[k] || '').replace(/\s+/g, ' ').trim();
  function giftIdeas(picks, budget, currency = CURRENCY, bad = false) {
    const vi = Math.max(0, VIBES.findIndex(v => v[0] === picks.vibe)), vibe = VIBES[vi];
    const styled = (set, kw) => fill(set.styled, { style: set.vibes[vi][1], kw });
    const piles = [];
    // Bad Santa: there is nobody in particular to buy for, so the first ideas are ones a whole room would fight over
    if (bad) piles.push(EN.bad.map((id, n) => ({ id, title: WORDS.bad[n] || id, query: SEARCH.bad[n] || id, why: tx('mode.bad'), icon: 'party-popper', hue: 350 })));
    for (const c of picks.custom) if (c.on) {
      const k = L.lang === 'de' ? c.label : c.label.toLowerCase();      // German keeps the capital its nouns are written with
      const pile = (set) => [styled(set, k), ...set.custom.map(x => fill(x, { k }))];
      const ids = pile(EN), titles = pile(WORDS), queries = pile(SEARCH);
      piles.push(ids.map((id, n) => ({ id, title: titles[n], query: queries[n], why: c.label, icon: 'gift', hue: 42, own: true })));
    }
    for (const label of picks.traits) {
      const ti = TRAITS.findIndex(x => x[0] === label);
      if (ti < 0) continue;
      const tr = TRAITS[ti], pile = set => [...(vibe[1] ? [styled(set, set.traits[ti][1])] : []), ...set.traits[ti][2]];
      const ids = pile(EN), titles = pile(WORDS), queries = pile(SEARCH);
      piles.push(ids.map((id, n) => ({ id, title: titles[n] || id, query: queries[n] || id, why: WORDS.traits[ti][0], icon: tr[2], hue: tr[3] })));
    }
    const why = vibe[1] ? WORDS.vibes[vi][0] : WORDS.fallbackWhy;
    piles.push(vibe[4].map((id, n) => ({ id, title: WORDS.vibes[vi][2][n] || id, query: SEARCH.vibes[vi][2][n] || id, why, icon: vibe[2], hue: vibe[3] })));
    const out = [], seen = new Set();
    for (let i = 0; piles.some(p => i < p.length); i++) for (const p of piles) {
      if (i < p.length && !seen.has(p[i].id)) {
        const it = p[i]; seen.add(it.id);
        out.push({ ...it, icon: pictureFor(it.id, it.icon), hue: tint(it.id, it.hue), title: cap(it.title).replace(/secret santa/i, 'Secret Santa').replace(/bad santa/i, 'Bad Santa'), url: amazonLink(it.query, budget, currency) });
      }
    }
    return out;
  }

  Object.assign(window, { draw, encode, decode, amazonLink, giftIdeas });   // handy in the console and for tests

  const rnd = (a, b) => a + Math.random() * (b - a);

  // ---------- Sleigh bells ----------
  const sound = { on: true, ac: null };
  function audio() {
    if (!sound.on) return null;
    try {
      sound.ac = sound.ac || new (window.AudioContext || window.webkitAudioContext)();
      if (sound.ac.state === 'suspended') sound.ac.resume();
      return sound.ac;
    } catch (e) { return null; }
  }
  function bell(freq, delay = 0, dur = 0.9, vol = 0.06) {
    const ac = audio();
    if (!ac) return;
    const t = ac.currentTime + delay, gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    gain.connect(ac.destination);
    for (const [mult, type] of [[1, 'sine'], [2.76, 'sine'], [5.4, 'triangle']]) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = freq * mult; g.gain.value = mult === 1 ? 1 : 0.22;
      o.connect(g).connect(gain); o.start(t); o.stop(t + dur + 0.05);
    }
  }
  function jingle(len = 2) {
    for (let i = 0; i < 14; i++) bell([2093, 2637, 3136, 3520][i % 4] * rnd(0.985, 1.015), rnd(0, len), 0.22, 0.022);
  }
  const chime = notes => notes.forEach((f, i) => bell(f, i * 0.14, 1.8, 0.055));

  // Festive icons for the name circles, drawn as single-line 24px paths.
  const FESTIVE = {
    tree: 'M12 2.8 7 9h2.2L5.2 14h2.6L4.2 18.5h15.6L16.2 14h2.6L14.8 9H17ZM12 18.5V21.5',
    star: 'M12 2.8l2.7 6 6.5.7-4.9 4.4 1.4 6.4-5.7-3.3-5.7 3.3 1.4-6.4-4.9-4.4 6.5-.7Z',
    bell: 'M6 16.5c0-6.5 1.8-11 6-11s6 4.5 6 11l1.8 1.8H4.2ZM10 20.3a2 2 0 0 0 4 0M12 5.5V3.3',
    "candy cane": 'M5.7 21a2 2 0 0 1-3.5-2l8.6-14a6 6 0 0 1 10.4 6 2 2 0 1 1-3.464-2 2 2 0 1 0-3.464-2ZM17.75 7 15 2.1M10.9 4.8 13 9M7.9 9.7l2 4.4M4.9 14.7 7 18.9',      // after Lucide's candy-cane (ISC)
    gift: 'M4.5 11h15v9.5h-15ZM3.2 7.5h17.6V11H3.2ZM12 7.5v13M12 7.5C10.5 3.2 5.6 3.6 7.3 6.3c.8 1 4.7 1.2 4.7 1.2s3.9-.2 4.7-1.2C18.4 3.6 13.5 3.2 12 7.5',
    snowflake: 'M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9.6 4.3 12 6.3l2.4-2M9.6 19.7 12 17.7l2.4 2M3.9 10.6l3-.9-.7-3.1M20.1 13.4l-3 .9.7 3.1M3.9 13.4l3 .9-.7 3.1M20.1 10.6l-3-.9.7-3.1',
    bauble: 'M5.5 14.3a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0M10 7.9V5.6h4v2.3M12 5.6V3M6 12.6c3-1.8 9 2.4 12 .2M6.3 16.6c3 1.6 8.4-1.2 11.4.4',
    stocking: 'M9 3.2h6v9.3l3.4 2.8c1.6 1.4 1 4.7-1.7 5.2h-4.2C10.4 20.5 9 19 9 17ZM9 6.7h6M9.6 17.4c.6 1 1.7 1.6 3 1.5',
    candle: 'M9.2 10.5h5.6V21H9.2ZM12 10.5V8.6M12 7.8c-1.9-1.5-.9-3.3 0-5.9 1.7 1.9 3.5 0 5ZM6.8 21h10.4M9.2 14c1.2.8 1.8-.6 2.8.2',
    snowman: 'M8.7 7.6a3.3 3.3 0 1 0 6.6 0a3.3 3.3 0 1 0-6.6 0M7 16.2a5 5 0 1 0 10 0a5 5 0 1 0-10 0M9.3 4.7h5.4M10.3 4.6V2.3h3.4v2.3M10.9 7.3h.01M13.1 7.3h.01M12 14.6h.01M12 17.5h.01',
    wreath: 'M4.8 13a7.2 7.2 0 1 0 14.4 0a7.2 7.2 0 1 0-14.4 0M8.6 13a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0-6.8 0M12 6.2 8.8 3.2v4.6ZM12 6.2l3.2-3v4.6ZM12 6.2v2.2',
    mitten: 'M7.5 20.5V10.8a4.2 4.2 0 0 1 8.4 0v9.7ZM15.9 13.2l2.3-1.5a1.9 1.9 0 0 1 2.1 3.1l-4.4 3M7.5 17.3h8.4',
    "santa hat": 'M5 17.5h13v3H5ZM6.3 17.5C6.8 10 11.5 5.3 17 8.3l-1.9 1.9c1.3 2 1.8 4.5 1.8 7.3M16.7 7.5a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0',
    pudding: 'M4.3 18.7a7.7 7.7 0 0 1 15.4 0ZM5.3 14.3c2 2.2 3-1.2 5 1 1.6 1.8 3-1.8 5.2.2 1.3 1.2 2.4-.4 3.2-1.2M12 11V8.3M12 8.3l-2.6-1.8M12 8.3l2.6-1.8M3 21h18',
    cracker: 'M8.3 9h7.4v6H8.3ZM8.3 9 4.3 7.2 2.8 12l1.5 4.8L8.3 15M15.7 9l4-1.8 1.5 4.8-1.5 4.8-4-1.8M11 9v6M13 9v6',
    moon: 'M19.5 14.7A8 8 0 1 1 9.3 4.5a6.4 6.4 0 0 0 10.2 10.2ZM17 3.2l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z',
    cocoa: 'M5 9.5h11v7.5a3.2 3.2 0 0 1-3.2 3.2H8.2A3.2 3.2 0 0 1 5 17ZM16 11.5h1.4a2.3 2.3 0 0 1 0 4.6H16M8.3 6.5c0-1.6 1.6-1.6 1.6-3.2M12.3 6.5c0-1.6 1.6-1.6 1.6-3.2',
    cottage: 'M3.8 11.3 12 4l8.2 7.3M6 9.5V20.5h12V9.5M10.3 20.5v-5h3.4v5M15.5 6.8V4.3h2v4.3',
  };

  // ---------- Small helpers ----------
  const $ = id => document.getElementById(id);
  function el(tag, props = {}, ...kids) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  }
  // The budget slider's scale. The amounts in MARKS are spaced evenly along it (five stops between each), so the
  // dial rests exactly over the mark for the amount it shows: pound by pound up to £25, then in fives, then tens.
  const MARKS = [5, 10, 15, 20, 25, 50, 100], PER = 5;
  const poundsAt = stop => { const s = Math.min(MARKS.length - 2, Math.floor(stop / PER)); return Math.round(MARKS[s] + (stop - s * PER) / PER * (MARKS[s + 1] - MARKS[s])); };
  const stopFor = pounds => {
    const p = Math.max(MARKS[0], Math.min(MARKS[MARKS.length - 1], pounds)), s = Math.max(0, MARKS.findIndex((m, i) => i < MARKS.length - 1 && p <= MARKS[i + 1]));
    return s * PER + Math.round((p - MARKS[s]) / (MARKS[s + 1] - MARKS[s]) * PER);
  };
  const budget = () => poundsAt(Number($('budget').value));
  const setBudget = pounds => { $('budget').value = stopFor(pounds); };
  // An icon if the icon set loaded, otherwise plain text that says the same thing.
  // "Send this on": an arrow that curves up and away to the right. Drawn here, so it needs no icon library.
  function shareArrow() {
    const i = el('i', { className: 'curve', ariaHidden: 'true' });
    i.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 19.5C4.5 13 9 9.5 15.5 9.5H20.5"/><path d="M15.5 4.5l5 5-5 5"/></svg>';
    return i;
  }
  function ico(name, fallback) {
    const i = el('i');
    if (window.lucide) i.setAttribute('data-lucide', name); else i.textContent = fallback;
    return i;
  }
  // ---------- Analytics, by permission ----------
  // Google Analytics, only where an id is set (deploy/build.py writes it into the live pages) and only after the
  // visitor presses "Allow": until then nothing is fetched from Google and no cookie is set.
  // The id decides the route: "G-..." loads Google Analytics directly; "GTM-..." loads a Tag Manager container,
  // and whatever tags are set up inside it (a Google Analytics tag, normally) do the measuring.
  // Everything this page reports goes through track(): counts and fixed labels, never a name, a typed interest or
  // a match. The page's address is always given bare (no ?query, no #part), and a reveal link's private part has
  // been taken out of the address before any of this runs (see route()).
  const AMAZON_BADGE = (document.querySelector('meta[name="santa:amazon-badge"]') || {}).content || '';
  const GA_ID = window.SANTA_GA || (document.querySelector('meta[name="santa:ga"]') || {}).content || '';
  const VIA_GTM = GA_ID.startsWith('GTM-');
  const CONSENT_KEY = 'santa-shuffle-consent';
  const EVENT_FIELDS = ['page_title', 'people', 'budget', 'occasion', 'kept_apart', 'by', 'method', 'content_type', 'item_id', 'kind', 'label'];
  const analytics = { on: false, loaded: false, undecided: false, queue: [] };
  const bareAddress = () => location.origin + location.pathname;
  function gtag() { window.dataLayer.push(arguments); }      // Google's tag reads these "arguments" lists as they are
  function track(name, params = {}) {
    if (!GA_ID) return;
    if (!analytics.on) { if (analytics.undecided && analytics.queue.length < 40) analytics.queue.push([name, params]); return; }      // kept until they answer
    if (!VIA_GTM) { gtag('event', name, { ...params, page_location: bareAddress() }); return; }
    // Tag Manager: a plain event it can trigger tags on. It remembers values from one event to the next, so every
    // field is stated each time, filled or empty. A change of view is "santa_view" (its tag counts page loads itself).
    const row = { event: name === 'page_view' ? 'santa_view' : name, page_location: bareAddress() };
    for (const field of EVENT_FIELDS) row[field] = params[field];
    window.dataLayer.push(row);
  }
  function startAnalytics() {
    window['ga-disable-' + GA_ID] = false;
    if (!analytics.loaded) {
      analytics.loaded = true;
      window.dataLayer = window.dataLayer || [];
      gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
      if (VIA_GTM) window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      else {
        gtag('js', new Date());
        gtag('config', GA_ID, { send_page_view: false, page_location: bareAddress(), allow_google_signals: false, allow_ad_personalization_signals: false });
      }
      document.head.append(el('script', { async: true, src: `https://www.googletagmanager.com/${VIA_GTM ? 'gtm.js' : 'gtag/js'}?id=${encodeURIComponent(GA_ID)}` }));
    } else gtag('consent', 'update', { analytics_storage: 'granted' });
    analytics.on = true; analytics.undecided = false;
    for (const [name, params] of analytics.queue.splice(0)) track(name, params);
  }
  function stopAnalytics() {
    analytics.on = analytics.undecided = false; analytics.queue.length = 0;
    window['ga-disable-' + GA_ID] = true;
    if (analytics.loaded) gtag('consent', 'update', { analytics_storage: 'denied' });      // tells any tag already running to stop
    for (const part of document.cookie.split(';')) {             // clear Google's cookies, on this host and its parent
      const key = part.split('=')[0].trim();
      if (!key.startsWith('_ga')) continue;
      for (const domain of ['', location.hostname, '.' + location.hostname.split('.').slice(-3).join('.'), '.' + location.hostname.split('.').slice(-2).join('.')]) {
        document.cookie = `${key}=; Max-Age=0; path=/${domain ? '; domain=' + domain : ''}`;
      }
    }
  }
  function answerConsent(yes) {
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify({ analytics: yes, t: Date.now() })); } catch (e) { /* private window: asked again next time */ }
    $('consent').hidden = true;
    if (yes) startAnalytics(); else stopAnalytics();
  }
  const openPrivacy = () => { const d = $('privacy'); if (d.showModal) d.showModal(); else d.setAttribute('open', ''); };
  $('privacyOpen').onclick = openPrivacy;
  $('consentMore').onclick = openPrivacy;
  if (GA_ID) {
    let said = null;
    try {                                                        // an answer stands for a year, then we ask again
      const kept = JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null');
      if (kept && typeof kept.analytics === 'boolean' && Date.now() - kept.t < 365 * 864e5) said = kept.analytics;
    } catch (e) { /* no storage: ask */ }
    if (said === true) startAnalytics();
    else if (said === null) { analytics.undecided = true; $('consent').hidden = false; }
    $('consentYes').onclick = () => answerConsent(true);
    $('consentNo').onclick = () => answerConsent(false);
    $('privacyCookies').hidden = false;
    $('cookieSettings').onclick = () => { $('privacy').close(); $('consent').hidden = false; $('consentNo').focus(); };
  }

  // How far down the page the organiser's section starts. The stylesheet uses it to stand the globe's column in
  // the middle of the window, and to hold it there while a long list of names scrolls past.
  const stageTop = () => Math.round(document.querySelector('.page').offsetTop + $('setup').offsetTop);
  const measureStage = () => { if (!$('setup').hidden) document.documentElement.style.setProperty('--stage-top', stageTop() + 'px'); };
  measureStage(); window.addEventListener('resize', measureStage);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureStage);

  // ---------- Smooth scrolling (desktop) ----------
  // GSAP's ScrollSmoother eases the page under the mouse wheel. Phones and tablets keep their own native
  // scrolling, which is already smooth, and so does anyone who has asked for reduced motion.
  let smoother = null;
  // Not in Safari either: the smoother carries the whole page in one moving layer, and when a view is swapped inside
  // that layer (back from a match to the home view) Safari can fail to repaint it, leaving the page blank. Safari
  // scrolls smoothly by itself, so there it is left to do so.
  if (MOTION && FINE && !WEBKIT && window.ScrollTrigger && window.ScrollSmoother) {
    G.registerPlugin(window.ScrollTrigger, window.ScrollSmoother);
    document.documentElement.classList.add('smooth');
    smoother = window.ScrollSmoother.create({ wrapper: '#smooth-wrapper', content: '#smooth-content', smooth: 1.1, smoothTouch: false, effects: false });
    // The globe column stays in view while the card beside it scrolls, as position: sticky did.
    const stageEl = document.querySelector('.stage'), stepsEl = document.querySelector('.steps');
    G.matchMedia().add('(min-width: 941px)', () => {
      window.ScrollTrigger.create({
        trigger: stageEl, start: () => 'top ' + stageTop() + 'px', end: () => '+=' + Math.max(0, $('setup').offsetHeight - stageEl.offsetHeight - document.querySelector('.stepper').offsetHeight),
        pin: stageEl, pinSpacing: false, invalidateOnRefresh: true,
      });
    });
    let queued = false;
    new ResizeObserver(() => {          // the card grows and shrinks; re-measure once things settle
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; window.ScrollTrigger.refresh(); });
    }).observe(stepsEl);
  }
  // Bring something into view: 'center' puts it mid-screen, 'top' near the top, 'nearest' only moves if it has to.
  function bringIntoView(node, where) {
    if (!smoother) { node.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: where === 'top' ? 'start' : where }); return; }
    const r = node.getBoundingClientRect();
    if (where === 'nearest' && r.top >= 0 && r.bottom <= innerHeight) return;
    smoother.scrollTo(node, true, where === 'center' ? 'center center' : 'top 90px');
  }
  function backToTop() {
    if (smoother) { smoother.scrollTo(0, false); return; }
    // Straight to the top, and again over the next two frames: a smooth scroll still on its way somewhere (down to a
    // match that has just been revealed, say) would otherwise carry on and leave the new view scrolled out of sight.
    const jump = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    jump(); requestAnimationFrame(() => { jump(); requestAnimationFrame(jump); });
  }

  // ---------- Phones: the canvas scrolls with the page ----------
  // See .flow in styles.css. The canvas is one screen tall; if the globe's placeholder reaches lower than that
  // (a short or sideways phone) the canvas is made tall enough to hold it, with room for its fading lower edge.
  let FLOW = false;
  function fitCanvas() {
    if (!FLOW) return;
    const host = globe.host, style = document.documentElement.style;
    if (!host || host.offsetParent === null) { style.removeProperty('--gl-need'); return; }
    const bottom = host.getBoundingClientRect().bottom + window.scrollY;
    style.setProperty('--gl-need', Math.ceil((bottom + 40) / 0.8 / 16) * 16 + 'px');      // steps of 16px, so it rarely changes
  }

  const paintIcons = () => { try { if (window.lucide) window.lucide.createIcons(); } catch (e) { /* icons are optional */ } };
  // Things come into view where they stand, out of nothing, a touch large; nothing slides up into place.
  const appear = (targets, vars = {}) => { if (MOTION) G.from(targets, { opacity: 0, scale: 0.97, duration: 0.9, ease: 'power2.out', clearProps: 'transform,opacity', ...vars }); };

  // ---------- Words that appear by magic ----------
  // Headlines and names are conjured: each letter comes out of a soft blur, lit gold, one after the next, and a
  // few sparks twinkle over them as they land. The letters are wrapped only while this plays; afterwards the text
  // is put back exactly as it was, so nothing is left behind for screen readers, translation or line-breaking.
  const SOFT = MOTION && FINE && !WEBKIT;        // blurring live text is heavy on phones and unreliable in Safari
  const JOINED = /[֐-ࣿऀ-෿฀-࿿יִ-﷿ﹰ-﻿]/;      // scripts whose letters join up: a word stays whole
  const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  const lettersOf = word => JOINED.test(word) ? [word] : segmenter ? [...segmenter.segment(word)].map(x => x.segment) : Array.from(word);
  const casting = new WeakMap();                 // text mid-spell, so it can be put back early
  function settle(node) {
    const spell = casting.get(node);
    if (!spell) return;
    casting.delete(node);
    spell.tl.kill();
    if (spell.mine()) node.innerHTML = spell.html;
  }
  function conjure(node, o = {}) {
    if (!MOTION || !node) return null;
    const tl = G.timeline({ delay: o.delay || 0 });
    settle(node);
    const html = node.innerHTML, text = node.textContent, cells = [], words = [], range = document.createRange();
    const walk = parent => {
      for (const ch of [...parent.childNodes]) {
        if (ch.nodeType === 1) { walk(ch); continue; }
        if (ch.nodeType !== 3) continue;
        const frag = document.createDocumentFragment();
        let at = 0;
        for (const part of ch.textContent.split(/(\s+)/)) {
          const from = at;
          at += part.length;
          if (!part) continue;
          if (/^\s+$/.test(part)) { frag.append(part); continue; }
          range.setStart(ch, from); range.setEnd(ch, at);
          const word = el('span', { className: 'cw' });
          words.push({ word, was: range.getBoundingClientRect().width });
          for (const letter of lettersOf(part)) cells.push(word.appendChild(el('span', { className: 'cl', textContent: letter })));
          frag.append(word);
        }
        ch.replaceWith(frag);
      }
    };
    walk(node);
    // Letters wrapped one by one lose the fine spacing a typeface keeps between pairs (kerning). Each word is given
    // back the width it had, shared out between its letters, so nothing shifts when the text is put back.
    for (const w of words) { w.now = w.word.getBoundingClientRect().width; w.track = parseFloat(getComputedStyle(w.word).letterSpacing) || 0; }
    for (const w of words) {
      const off = w.was - w.now;
      if (w.was && Math.abs(off) > 0.04 && Math.abs(off) < 8) w.word.style.letterSpacing = (w.track + off / w.word.children.length).toFixed(3) + 'px';
    }
    if (!cells.length) { node.innerHTML = html; return tl; }
    const spell = { tl, html, mine: () => cells[0].isConnected && node.contains(cells[0]) && node.textContent === text };
    casting.set(node, spell);
    tl.eventCallback('onComplete', () => { if (casting.get(node) === spell) settle(node); });

    const each = Math.min(o.each || 0.045, (o.sweep || 0.9) / cells.length);      // the whole line is lit within the sweep
    const blur = SOFT && cells.length <= 60;
    G.set(cells, { '--glow': 1 });
    tl.fromTo(cells, { opacity: 0, scale: 1.4, ...(blur ? { filter: 'blur(9px)' } : {}) },
      { opacity: 1, scale: 1, ...(blur ? { filter: 'blur(0px)' } : {}), duration: 0.75, ease: 'power2.out', stagger: each }, 0)
      .to(cells, { '--glow': 0, duration: 1.2, ease: 'power1.inOut', stagger: each }, 0.3);

    // Sparks: small four-point stars that flare over a letter as it lands, and go out. They are sized from the
    // text but only up to a point: on a very large name they stay glints, and do not grow into stars of their own.
    const count = Math.min(o.sparks === undefined ? 6 : o.sparks, Math.ceil(cells.length / 2));
    const type = parseFloat(getComputedStyle(node).fontSize) || 32;
    for (let i = 0; i < count; i++) {
      const at = Math.min(cells.length - 1, Math.floor((i + Math.random()) * cells.length / count)), cell = cells[at];
      const star = el('i', { className: 'spark' });
      star.setAttribute('aria-hidden', 'true');
      star.style.left = (cell.offsetLeft + cell.offsetWidth * (0.15 + Math.random() * 0.7)).toFixed(1) + 'px';
      star.style.top = (8 + Math.random() * 74).toFixed(0) + '%';
      const big = Math.random();
      star.style.fontSize = Math.max(6, Math.min(type * (0.17 + big * 0.17), 13 + big * 9)).toFixed(1) + 'px';
      cell.parentNode.append(star);
      const when = at * each + 0.18 + Math.random() * 0.25;
      tl.fromTo(star, { scale: 0, rotation: -50, opacity: 1 }, { scale: 1, rotation: 15, duration: 0.32, ease: 'back.out(3)' }, when)
        .to(star, { scale: 0, rotation: 90, opacity: 0, duration: 0.6, ease: 'power2.in' }, when + 0.34);
    }
    return tl;
  }

  // ---------- The globe ----------
  // Used when the browser can't do 3D: the draw and the reveal still work, without the show.
  const flat = {
    host: null, fx: { power: 1, zoom: 1, rise: 0, aurora: 1, expo: 1 }, flip: { x: 0, y: 0, s: 1 },
    hold: 0, frost: 0, textA: 0, textS: 1, onShake: null, onChime: null,
    attach(h) { this.host = h; }, setTags() {}, setPlaque() {}, setName() {}, shake() {}, nudge() {}, emit() {}, burst() {}, redraw() {}, frame() {},
  };
  // WebKit needs gentler glass effects (see styles.css).
  if (WEBKIT) document.documentElement.classList.add('webkit');
  let globe = flat;
  // The village in the globe: 'british' (an inn, a stone cottage, a brick terrace, a phone box and a pillar box)
  // or 'european' (the painted Nordic cottages).
  const VILLAGE = window.SANTA_VILLAGE === 'european' ? 'european' : 'british';
  try { if (window.GlobeStage) globe = new window.GlobeStage($('gl'), REDUCED, { village: VILLAGE }); } catch (e) { console.warn('3D globe unavailable:', e); }
  const HAS3D = globe !== flat;
  document.documentElement.classList.toggle('no3d', !HAS3D);
  window.santa = { globe, has3d: HAS3D };
  if (HAS3D && !smoother && globe.lite) {
    FLOW = globe.flow = true;
    document.documentElement.classList.add('flow');
    let due = false;
    new ResizeObserver(() => {           // layout moved (fonts arrived, the phone turned): check the canvas still reaches
      if (due) return;
      due = true;
      requestAnimationFrame(() => { due = false; fitCanvas(); });
    }).observe(document.querySelector('.page'));
  }

  const STORE = 'santa-shuffle-draft';
  // mode: 'secret' (everyone is given one person to buy for) or 'bad' (Bad Santa: an order of play is drawn, and
  // gifts are opened or stolen in turn). i18n.js has already worked out which one this visit starts in.
  const state = { people: EXAMPLES.map(p => ({ ...p })), exclusions: [], examples: true, busy: false, badge: 'letter', icons: {}, drawn: null, mode: L.mode === 'bad' ? 'bad' : 'secret', game: null, keep: {}, held: null, room: null };
  const isBad = () => state.mode === 'bad';
  let view = '', beenHome = false;
  let revealData = null, revealedYet = false;
  let picks = { traits: [], custom: [], vibe: VIBES[0][0], saved: [], page: 0 };
  const picksKey = () => (revealData.m === 'bad' ? `santa-shuffle-picks:bad:${revealData.e || ''}` : `santa-shuffle-picks:${revealData.g}>${revealData.r}`);

  // A shake reveals the match, or makes the draw. Once links are out, only the button makes a new set,
  // so a stray shake can't replace links that have already been sent.
  globe.onShake = fromDrag => { if (view === 'reveal') reveal(true); else if (view === 'setup' && step === 'form') startDraw(fromDrag); };
  globe.onChime = () => bell([2637, 3136, 3520][Math.floor(rnd(0, 3))], 0, 0.2, 0.016);

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    globe.frame(dt, now / 1000);
    requestAnimationFrame(frame);
  }

  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify({
        people: state.people, exclusions: state.exclusions, examples: state.examples,
        budget: budget(), event: $('event').value, sound: sound.on, badge: state.badge, icons: state.icons, drawn: state.drawn, mode: state.mode, game: state.game, keep: state.keep, held: state.held, room: state.room,
      }));
    } catch (e) { /* private window */ }
    publish();      // and, for a Bad Santa with an invite out, to whoever is following it
  }

  // ---------- The organiser's side of a live game ----------
  // room = { k (the secret the invite link carries), w (what lets this browser, and only it, write the note),
  //          names (who it was made for), ok (the relay has taken a note: the invite really is live) }
  // It stays the same through redraws and small changes to the list, so an invite already sent keeps working;
  // a list of mostly different people is a different party, and gets a room of its own.
  function roomFor(names) {
    if (!canLive) return null;
    const r = state.room, kept = r ? r.names.filter(x => names.includes(x)).length : 0;
    if (!r || kept * 2 < r.names.length) { state.room = { k: randomText(16), w: randomText(24), names: names.slice(), ok: false }; pub.last = ''; }
    else r.names = names.slice();
    return state.room;
  }
  // What a guest is shown: who is playing, the budget and the occasion, and the game once there is one. (The order
  // itself is not sent until the game begins: it is the organiser's to announce.)
  function liveState() {
    const d = state.drawn;
    if (!state.room || !isBad() || !d || d.mode !== 'bad') return null;
    const g = state.game && sameOrder(state.game.order, d.order) ? { ...state.game, history: undefined } : null;
    return { v: 1, n: d.order.slice().sort((a, b) => a.localeCompare(b)), b: d.budget, c: d.currency || CURRENCY, e: d.event || '', g };
  }
  const pub = { timer: 0, last: '', busy: false, again: false, fails: 0 };
  function publish() {
    if (!canLive || !state.room) return;
    clearTimeout(pub.timer); pub.timer = setTimeout(push, 250);      // a flurry of changes goes out as one
  }
  async function push() {
    clearTimeout(pub.timer); pub.timer = 0;
    const s = liveState(), room = state.room;
    if (!s) return;
    const text = JSON.stringify(s);
    if (text === pub.last) return;
    if (pub.busy) { pub.again = true; return; }
    pub.busy = true;
    try {
      const { id } = await roomOf(room.k), note = await seal(room.k, { ...s, at: Date.now() });
      const r = await fetch(LIVE + 'r/' + id, { method: 'PUT', headers: { 'X-Write': room.w }, body: note, keepalive: true });
      if (!r.ok) throw new Error('refused ' + r.status);
      pub.last = text; pub.fails = 0;
      if (!room.ok && state.room === room) {      // the first note is in: the invite can say so
        room.ok = true; save();
        const says = document.querySelector('#links .letter small');
        if (says && says.textContent === tx('bad.inviteNote')) says.textContent = tx('bad.inviteNoteLive');
      }
    } catch (e) {      // no relay here, or no signal: try a few more times, further and further apart
      pub.fails += 1;
      if (pub.fails <= 6) pub.timer = setTimeout(push, Math.min(60000, 1500 * 2 ** pub.fails));
    } finally {
      pub.busy = false;
      if (pub.again) { pub.again = false; push(); }
    }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && pub.timer) push(); });      // put away mid-game: send what there is
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(STORE) || 'null');
      if (!d || !Array.isArray(d.people)) return;
      state.people = d.people.filter(p => p && p.name).map(p => ({ name: String(p.name), likes: String(p.likes || '') }));
      state.exclusions = Array.isArray(d.exclusions) ? d.exclusions : [];
      state.examples = !!d.examples;
      sound.on = d.sound !== false;
      state.badge = d.badge === 'icon' ? 'icon' : 'letter';
      if (d.icons && typeof d.icons === 'object') state.icons = d.icons;
      setBudget(Number(d.budget) || 20);
      $('event').value = d.event || '';
      if (d.drawn && (d.drawn.mode === 'bad' ? Array.isArray(d.drawn.order) : Array.isArray(d.drawn.names) && Array.isArray(d.drawn.to))) state.drawn = d.drawn;
      if (d.game && Array.isArray(d.game.order) && Array.isArray(d.game.gifts) && typeof d.game.phase === 'string') state.game = d.game;
      if (d.keep && typeof d.keep === 'object') state.keep = d.keep;
      if (d.held && Array.isArray(d.held.names) && Array.isArray(d.held.to) && d.held.form && Array.isArray(d.held.form.people)) state.held = d.held;
      if (d.room && typeof d.room.k === 'string' && typeof d.room.w === 'string' && Array.isArray(d.room.names)) state.room = d.room;
      // Saved in one game and opened on the other's page: that draw is put aside for its own game, not thrown away.
      if ((d.mode === 'bad' || d.mode === 'secret') && d.mode !== state.mode) {
        state.keep[d.mode] = { drawn: state.drawn, game: state.game };
        const back = state.keep[state.mode] || {};
        state.drawn = back.drawn || null; state.game = back.game || null;
      }
    } catch (e) { /* start fresh */ }
  }

  // ---------- Organiser ----------
  // The globe's speech bubble keeps out of the way: it shows while the pointer is on the globe (styles.css), and
  // for a few seconds whenever the globe has something to say or is touched. Then it goes back to its standing hint.
  let bubbleTimer = 0;
  const standingHint = () => tx(needsAsk && !FINE && motion.state !== 'granted' ? 'hint.tapThenShake' : motion.live ? 'hint.phoneShake' : 'hint.grab');
  function showBubble(node, seconds = 4.2) {
    node.classList.add('show');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      node.classList.remove('show');
      if (node.id === 'status' && step === 'form' && !state.busy) setTimeout(() => { if (!node.classList.contains('show')) node.textContent = standingHint(); }, 300);
    }, seconds * 1000);
  }
  function setStatus(msg) {
    $('status').textContent = msg; showBubble($('status'));
    if (MOTION) G.fromTo('#status', { scale: 0.6 }, { scale: 1, duration: 0.7, ease: 'back.out(2.2)', overwrite: true, clearProps: 'transform' });
  }
  for (const id of ['globe', 'globeR']) $(id).addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') showBubble($(id).querySelector('.bubble'), 3.5); });
  // What went wrong, said under the box the names are typed in, and brought into view if it is off the screen.
  function showError(msg) {
    $('error').textContent = msg || ''; $('error').hidden = !msg;
    if (!msg) return;
    if (MOTION) G.fromTo('#error', { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1.2, 0.3)' });
    if ($('error').offsetParent) bringIntoView($('error'), 'nearest');
  }
  const tooFew = () => { const n = state.people.length; return n ? tx('err.need', { n: 3 - n }) : tx('err.three'); };
  // Where the keyboard and a screen reader are after the card changes: on what has just arrived, not left behind on
  // a button that is no longer there. (It never scrolls the page: that is decided separately.)
  const focusOn = node => { try { if (node) node.focus({ preventScroll: true }); } catch (e) { /* nothing to focus */ } };
  const paneNode = () => $(pane === 'names' ? 'paneNames' : 'paneBudget');
  // How many of a draw's links have been copied or shared so far
  const sentCount = d => (d && d.sent ? Object.keys(d.sent).length : 0);
  // The card is a stepper. Steps 1 and 2 (names, then budget) are two panes of the form; step 3 is the links, which
  // take the form's place once the globe has been shaken.
  let step = 'form', pane = 'names';
  const STEPS = [['names', 'steps.names'], ['budget', 'steps.budget'], ['links', 'steps.links'], ['play', 'steps.play']];
  const hasOrder = () => isBad() && !!state.drawn && state.drawn.mode === 'bad';
  const stepLabel = (id, key) => tx(id === 'links' && isBad() ? 'steps.order' : key);
  // While a game is being played the headline gives way to the game itself: "Tom, you're first." stands in its place.
  const banner = () => $(step === 'game' ? 'gamePrompt' : 'headline');
  function paintBanner() {
    const playing = step === 'game';
    document.documentElement.classList.toggle('in-game', playing);
    $('headline').hidden = playing; $('gamePrompt').hidden = !playing;
  }
  function paintStepper() {
    const at = step === 'game' ? 3 : step === 'results' ? 2 : pane === 'budget' ? 1 : 0;
    $('toLinks').hidden = !state.drawn;      // links already made for what is on the form: there is a way back to them
    const go = id => (id === 'play' ? openGame() : id === 'links' ? showStep('results') : goPane(id));
    for (const list of document.querySelectorAll('.stepper')) {
      list.classList.toggle('four', isBad());
      list.replaceChildren(...STEPS.filter(([id]) => id !== 'play' || isBad()).map(([id, label], i) => {
        const off = i === at || (id === 'links' && !state.drawn) || (id === 'play' && !hasOrder());
        const b = el('button', { type: 'button', disabled: off, onclick: () => go(id) }, el('b', { textContent: String(i + 1) }), el('span', { className: 'lbl', textContent: stepLabel(id, label) }));
        if (i === at) b.setAttribute('aria-current', 'step'); else if (i < at || (id === 'links' && state.drawn)) b.className = 'done';      // (links already made are there to go back to)
        return el('li', {}, b);
      }));
    }
  }
  // Move between names and budget (from the links too). Going forward needs enough names to make a draw.
  function goPane(next) {
    if (next === 'budget' && state.people.length < 3) { showError(tooFew()); if (HAS3D) globe.nudge(); focusOn($('nameInput')); return; }
    if (next === 'budget' && !isBad() && !canDraw()) {       // checked here, on step 1, where it can be put right
      flagApart(); return;
    }
    showError('');
    const turn = next !== pane || step !== 'form';
    pane = next;
    $('paneNames').hidden = pane !== 'names'; $('paneBudget').hidden = pane !== 'budget';
    if (step !== 'form') showStep('form'); else { paintStepper(); if (turn) focusOn(paneNode()); }
    if (turn && MOTION) G.from(`#${pane === 'names' ? 'paneNames' : 'paneBudget'} > *`, { opacity: 0, scale: 0.98, duration: 0.6, stagger: 0.06, ease: 'power2.out', clearProps: 'transform,opacity' });
    if (turn && innerWidth <= 940) bringIntoView($('formCard'), 'nearest');
  }
  function showStep(next, then) {
    const cards = { form: $('formCard'), results: $('results'), game: $('gameCard') }, out = cards[step], inn = cards[next];
    if (step === next) { if (then) then(); return; }
    const was = step;
    if (next === 'form' && isBad() && view === 'setup') globe.setTags(state.people.map(p => p.name));      // the tags drop their numbers
    if (was === 'game') { leaveGame(); settle($('gamePrompt')); }
    else if (next === 'results' && hasOrder() && view === 'setup') globe.setTags(state.drawn.order.map((name, i) => `${i + 1}. ${name}`));      // ...and get them back
    step = next; paintStepper(); paintBanner();
    if (was === 'game') conjure($('headline'), { sweep: 0.7 });      // the headline comes back as it first arrived
    const swap = () => {
      out.hidden = true; inn.hidden = false;
      focusOn(next === 'form' ? paneNode() : next === 'results' ? $('resultsTitle') : $('gamePrompt'));
      if (then) then();
    };
    if (!MOTION) { swap(); return; }
    const rank = { form: 0, results: 1, game: 2 }, dir = rank[next] > rank[was] ? 1 : -1;
    G.to(out, { opacity: 0, x: -36 * dir, duration: 0.3, ease: 'power2.in', onComplete: () => {
      swap(); G.set(out, { clearProps: 'transform,opacity' });
      G.fromTo(inn, { opacity: 0, x: 44 * dir }, { opacity: 1, x: 0, duration: 0.7, ease: 'power3.out', clearProps: 'transform,opacity' });
    } });
  }
  function changed() {            // any edit goes back to the form; the next shake makes a fresh set of links
    forget();
    showStep('form');
    showError('');
    const had = state.drawn;
    // Links that have already gone out are not thrown away with the edit. They are held, with the names and budget
    // they were made for, so the next draw can ask first and offer them back (see redrawCosts).
    if (had && had.mode !== 'bad' && sentCount(had)) state.held = had;
    state.drawn = null;      // the links no longer match what is on the form
    state.game = null;       // ...nor does a game played to the old order
    if (had) paintStepper();
    save();
  }

  // Taking someone off the list can be taken back, until the next change is made. The offer sits in the list where
  // their row was ("Ben removed. Undo"), so nothing else moves: no other row slides under the finger that just tapped.
  let undo = null;
  const listAsIs = () => ({ people: state.people.map(p => ({ ...p })), exclusions: state.exclusions.map(pair => pair.slice()), examples: state.examples, drawn: state.drawn, game: state.game, held: state.held });
  function forget() { undo = null; const gone = $('people').querySelector('.gone'); if (gone) gone.remove(); }
  function offerUndo(text, before, at) {
    undo = before;
    const back = el('button', { type: 'button', className: 'link', id: 'undoBtn', textContent: tx('names.undo'), onclick: undoLast });
    back.setAttribute('aria-describedby', 'undoText');
    const row = el('li', { className: 'gone' }, el('span', { id: 'undoText', textContent: text }), back);
    $('people').insertBefore(row, $('people').children[at] || null);
    if (MOTION) G.from(row, { opacity: 0, duration: 0.45, ease: 'power2.out', clearProps: 'opacity' });
    focusOn(back);      // a button, not a text box: it is read out, and no keyboard springs up on a phone
  }
  function undoLast() {
    const before = undo;
    if (!before) return;
    forget();
    Object.assign(state, before);
    renderPeople();
    if (state.drawn) renderDrawn(state.drawn);      // the links (or the order) are good again
    paintStepper(); save();
    focusOn($('paneNames'));
  }
  function removePerson(p) {
    const i = state.people.indexOf(p);
    if (i < 0) return;
    const before = listAsIs();
    state.people.splice(i, 1); state.examples = false;
    renderPeople(); changed();
    offerUndo(tx('names.removed', { name: p.name }), before, i);
  }

  // Everything that depends on who is in: the count, the globe's tags and the keep-apart pickers.
  function syncPeople() {
    const names = state.people.map(p => p.name);
    $('count').textContent = names.length >= 3 ? tx('names.count', { n: names.length }) : names.length ? tx('names.need', { n: 3 - names.length }) : tx('names.none');
    $('exampleNote').hidden = !state.examples;
    if (view === 'setup') globe.setTags(names);
    state.exclusions = state.exclusions.filter(([a, b]) => names.includes(a) && names.includes(b));
    paintApart();
    $('apartCount').textContent = state.exclusions.length ? `(${state.exclusions.length})` : '';
    $('exList').replaceChildren(...state.exclusions.map(([a, b], i) =>
      el('span', { className: 'chip pair' }, `${a} + ${b}`,
        el('button', { type: 'button', className: 'x', textContent: '×', ariaLabel: tx('apart.removePair', { a, b }), onclick: () => {
          state.exclusions.splice(i, 1); syncPeople(); changed();
        } }))));
  }

  // ---------- Dropdowns ----------
  // On a computer each picker opens a panel of its own, in the site's style. The real <select> stays in the page,
  // out of sight, as the thing that holds the value. Phones keep their built-in picker, which suits a thumb better.
  const dropdowns = new Map();
  function dressSelect(sel) {
    if (!FINE) return;
    let d = dropdowns.get(sel);
    if (!d) {
      const trigger = el('button', { type: 'button', className: 'dd-trigger' }, el('span'));
      trigger.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 13 7" aria-hidden="true"><path d="M1 1 6.5 6 12 1Z" fill="currentColor" stroke="currentColor" stroke-width=".7" stroke-linejoin="round"/></svg>');
      trigger.setAttribute('aria-haspopup', 'listbox'); trigger.setAttribute('aria-expanded', 'false'); trigger.setAttribute('aria-label', sel.getAttribute('aria-label') || '');
      const list = el('ul', { className: 'dd-list', hidden: true }); list.setAttribute('role', 'listbox');
      const box = el('div', { className: 'dd has-dd' });
      sel.replaceWith(box); box.append(sel, trigger, list);
      sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
      d = { box, trigger, list };
      dropdowns.set(sel, d);
      d.close = focus => { list.hidden = true; trigger.setAttribute('aria-expanded', 'false'); if (focus) trigger.focus(); };
      const open = () => {
        for (const other of dropdowns.values()) if (other !== d && !other.list.hidden) other.close(false);
        list.hidden = false; trigger.setAttribute('aria-expanded', 'true');
        const first = list.querySelector('[aria-selected=true]:not([aria-disabled=true])') || list.querySelector('li:not([aria-disabled=true])');
        if (first) first.focus({ preventScroll: true });
      };
      const choose = li => { sel.value = li.dataset.v; d.close(true); sel.dispatchEvent(new Event('change', { bubbles: true })); };
      trigger.onclick = () => (list.hidden ? open() : d.close(true));
      trigger.onkeydown = e => { if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && list.hidden) { e.preventDefault(); open(); } };
      list.onclick = e => { const li = e.target.closest('li'); if (li && li.getAttribute('aria-disabled') !== 'true') choose(li); };
      list.onkeydown = e => {
        const items = [...list.querySelectorAll('li:not([aria-disabled=true])')], i = items.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') { e.preventDefault(); (items[i + 1] || items[0]).focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); (items[i - 1] || items[items.length - 1]).focus(); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (i >= 0) choose(items[i]); }
        else if (e.key === 'Escape') { e.preventDefault(); d.close(true); }
        else if (e.key === 'Tab') d.close(false);
      };
      document.addEventListener('pointerdown', e => { if (!list.hidden && !box.contains(e.target)) d.close(false); });
    }
    const now = sel.options[sel.selectedIndex];
    d.trigger.firstChild.textContent = now ? (now.dataset.name || now.textContent) : '';
    d.trigger.disabled = sel.disabled;
    d.list.replaceChildren(...[...sel.options].map(o => {
      const li = el('li', { tabIndex: -1 }, o.dataset.name || o.textContent, ...(o.dataset.why ? [el('small', { textContent: o.dataset.why })] : []));
      li.dataset.v = o.value; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', String(o.selected && !!o.value));
      if (o.disabled) li.setAttribute('aria-disabled', 'true');
      return li;
    }));
  }

  // Who may not draw whom, as the draw wants it; `extra` is one more pair being considered.
  function blockedWith(extra) {
    const index = new Map(state.people.map((p, i) => [p.name, i])), blocked = state.people.map(() => new Set());
    for (const [x, y] of extra ? [...state.exclusions, extra] : state.exclusions) { blocked[index.get(x)].add(index.get(y)); blocked[index.get(y)].add(index.get(x)); }
    return blocked;
  }
  const canDraw = extra => drawable(state.people.length, blockedWith(extra));
  const apart = (x, y) => state.exclusions.some(([p, q]) => (p === x && q === y) || (p === y && q === x));
  // The two pickers only ever offer a pair that can be added: never the same person twice, never a pair already
  // kept apart, and never one that would leave no possible draw. Those show greyed out, saying why.
  function paintApart() {
    const names = state.people.map(p => p.name), few = names.length < 4, sels = [$('exA'), $('exB')];
    const chosen = sels.map(s => (names.includes(s.value) ? s.value : ''));
    sels.forEach((sel, k) => {
      const other = chosen[1 - k];
      sel.replaceChildren(el('option', { value: '', textContent: tx(k ? 'apart.and' : 'apart.choose') }), ...names.filter(n => n !== other).map(n => {
        const why = !other ? '' : apart(n, other) ? tx('apart.already') : !canDraw([n, other]) ? tx('apart.noDraw') : '';
        const o = el('option', { value: n, textContent: why ? `${n} (${why})` : n, disabled: !!why });
        o.dataset.name = n; if (why) o.dataset.why = why;
        return o;
      }));
      const still = [...sel.options].find(o => o.value === chosen[k] && !o.disabled);
      sel.value = still ? chosen[k] : ''; sel.disabled = few;
      dressSelect(sel);
    });
    $('exAdd').disabled = few || !$('exA').value || !$('exB').value;
    const stuck = names.length >= 3 && state.exclusions.length > 0 && !canDraw();
    $('apartNote').hidden = !few && !stuck; $('apartNote').classList.toggle('warn', stuck);
    $('apartNote').textContent = stuck ? tx('apart.stuck') : few ? tx('apart.few') : '';
    if (stuck) $('apartBox').open = true;
  }

  // The pairs are in the way: open them up and point at the note that says so.
  function flagApart() {
    $('apartBox').open = true; paintApart(); globe.nudge();
    bringIntoView($('apartNote'), 'nearest');
    if (MOTION) G.fromTo('#apartNote', { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1.2, 0.3)' });
  }

  // A name edited in place. The row is left alone so focus can move on to the next field.
  function renamePerson(p, input) {
    const next = input.value.trim().slice(0, 30);
    if (!next || next === p.name) { input.value = p.name; return; }
    if (state.people.some(q => q !== p && q.name.toLowerCase() === next.toLowerCase())) {
      input.value = p.name;
      showError(tx('err.duplicate', { name: next }));
      return;
    }
    state.exclusions = state.exclusions.map(pair => pair.map(n => (n === p.name ? next : n)));
    p.name = input.value = next; state.examples = false;
    syncPeople(); changed();
    setStatus(tx('status.renamed', { name: next }));
  }

  function renderPeople(animateLast) {
    $('people').replaceChildren(...state.people.map((p, i) => {
      const name = el('input', { type: 'text', className: 'who', id: `name-${i}`, value: p.name, maxLength: 30, ariaLabel: tx('names.nameLabel', { n: i + 1 }), enterKeyHint: 'done', autocomplete: 'off', autocapitalize: 'words', spellcheck: false });
      name.setAttribute('autocorrect', 'off');      // a phone must not "correct" somebody's name
      name.onchange = () => renamePerson(p, name);
      name.onkeydown = e => { if (e.key === 'Enter') name.blur(); };
      const likes = el('input', { type: 'text', id: `likes-${i}`, value: p.likes, maxLength: 80, placeholder: tx('names.likesPlaceholder'), ariaLabel: tx('names.likesLabel', { name: p.name }), autocomplete: 'off' });
      likes.oninput = () => { p.likes = likes.value; state.examples = false; $('exampleNote').hidden = true; changed(); };
      return el('li', {}, name, likes,
        el('button', { type: 'button', className: 'x', textContent: '×', ariaLabel: tx('names.remove', { name: p.name }), onclick: () => removePerson(p) }));
    }));
    if (animateLast && MOTION) G.from([...$('people').children].slice(-animateLast), { height: 0, opacity: 0, x: -14, duration: 0.5, stagger: 0.05, ease: 'power3.out', clearProps: 'all' });
    syncPeople();
  }

  function addNames(raw) {
    const incoming = raw.split(/[\n,;]+/).map(s => s.trim().slice(0, 30)).filter(Boolean);
    if (!incoming.length) return;
    if (state.examples) { state.people = []; state.exclusions = []; state.examples = false; }
    let problem = '', added = 0;
    for (const name of incoming) {
      if (state.people.some(p => p.name.toLowerCase() === name.toLowerCase())) { problem = tx('err.duplicate', { name }); continue; }
      if (state.people.length >= MAX_PEOPLE) { problem = tx('err.max', { n: MAX_PEOPLE }); break; }
      state.people.push({ name, likes: '' }); added++;
    }
    renderPeople(added); changed();
    $('people').scrollTop = $('people').scrollHeight;      // a long list scrolls inside the card: show the newcomer
    if (added) { bell(1760, 0, 0.5, 0.04); globe.emit(12, 0.6, 0.6); }
    if (problem) showError(problem);
    else setStatus(incoming.length === 1 ? tx('status.oneIn', { name: incoming[0] }) : tx('status.manyIn', { n: incoming.length }));
  }

  const shown = { budget: 20 };
  function renderBudget() {
    const b = budget();
    $('budget').setAttribute('aria-valuetext', money(b));
    const paint = () => {             // the symbol small and raised, before the number or after it as the language writes it
      const m = L.moneyParts(Math.round(shown.budget), CURRENCY), cur = el('span', { className: m.after ? 'cur after' : 'cur', textContent: m.symbol });
      $('budgetOut').replaceChildren(...(m.after ? [m.number, cur] : [cur, m.number]));
    };
    if (MOTION) G.to(shown, { budget: b, duration: 0.4, ease: 'power2.out', onUpdate: paint, overwrite: true }); else { shown.budget = b; paint(); }
    for (const c of $('presets').children) c.setAttribute('aria-pressed', String(Number(c.dataset.v) === b));
    const occasion = $('event').value.trim();
    $('eventNote').textContent = occasion ? `(${occasion})` : '';
    if (view === 'setup') globe.setPlaque(occasion || (isBad() ? tx('mode.bad') : 'Santa Shuffle'), tx('plaque.perGift', { amount: money(b) }));
  }

  // What a new draw would spoil, if anything: links that have gone out (still showing, or held since an edit that
  // left at least one of the same people on the list), or a Bad Santa game that has begun.
  function redrawCosts() {
    if (isBad()) return hasOrder() && state.game && state.game.phase !== 'done' && state.game.history.length && sameOrder(state.game.order, state.drawn.order) ? 'game' : '';
    if (sentCount(state.drawn)) return 'sent';
    const h = state.held;
    return h && state.people.some(p => h.names.includes(p.name)) ? 'held' : '';
  }
  // Ask before spoiling it. Answers 'yes' (draw), 'no' (keep what there is) or '' (closed without choosing).
  function askAgain(cost) {
    const box = $('againSure'), game = cost === 'game';
    const text = game ? tx('again.game') : tx('again.sent', { n: sentCount(cost === 'held' ? state.held : state.drawn) }) + (cost === 'held' ? ' ' + tx('again.undo') : '');
    $('againTitle').textContent = tx(game ? 'again.badTitle' : 'again.title');
    $('againText').textContent = text;
    $('againNo').textContent = tx(game ? 'again.badKeep' : 'again.keep');
    $('againYes').textContent = tx(game ? 'bad.again' : 'again.go');
    return new Promise(done => {
      if (!box.showModal) { done(window.confirm(text) ? 'yes' : ''); return; }
      box.returnValue = '';
      box.addEventListener('close', () => done(box.returnValue), { once: true });
      box.showModal();
    });
  }
  // "Keep these": back to the links as they stand. If the form has been edited since, it goes back to how it was
  // when they were made, so they are the right links for what is on it.
  function keepDrawn(cost) {
    if (cost === 'held') {
      const h = state.held;
      state.people = h.form.people.map(q => ({ name: String(q.name), likes: String(q.likes || '') }));
      state.exclusions = (h.form.exclusions || []).map(pair => pair.slice());
      state.examples = false; state.drawn = h; state.held = null;
      setBudget(h.budget); $('event').value = h.event || '';
      forget(); showError('');
      renderPeople(); renderBudget();
      if (restoreDrawn()) { focusOn($('resultsTitle')); if (innerWidth <= 940) bringIntoView($('results'), 'top'); }
      save();
    } else if (step === 'form') showStep('results');
  }

  function startDraw(fromDrag, sure) {
    if (state.busy || $('againSure').open) return;
    showError('');
    const people = state.people, amount = budget();
    if (people.length < 3) {
      if (pane !== 'names') goPane('names');
      showError(tooFew()); globe.nudge();
      if (!fromDrag) focusOn($('nameInput'));
      return;
    }

    // Secret Santa gives everyone a person; Bad Santa only needs to know who goes when
    const bad = isBad(), event = $('event').value.trim();
    if (!bad && !canDraw()) { if (pane !== 'names') goPane('names'); flagApart(); return; }
    const cost = sure ? '' : redrawCosts();
    if (cost) { askAgain(cost).then(answer => { if (answer === 'yes') startDraw(fromDrag, true); else if (answer === 'no') keepDrawn(cost); }); return; }
    forget();
    const order = bad ? shuffled(people.map(p => p.name)) : null, result = bad ? null : draw(people.length, blockedWith());
    track('draw_made', { people: people.length, budget: amount, occasion: event ? 1 : 0, kept_apart: bad ? 0 : state.exclusions.length, by: fromDrag ? 'shake' : 'button', kind: bad ? 'bad_santa' : 'secret_santa' });

    state.busy = true; state.examples = false; $('exampleNote').hidden = true;
    $('drawBtn').disabled = $('againBtn').disabled = true;
    setStatus(tx('status.shuffling'));
    jingle(2);
    if (!fromDrag) { bringIntoView($('globe'), 'center'); globe.shake(1.3); }
    else globe.shake(0.6, false);
    if (MOTION) {
      G.timeline()
        .to(globe.fx, { zoom: 1.08, aurora: 2.6, duration: 0.9, ease: 'power2.out' })
        .to(globe.fx, { zoom: 1, aurora: 1, duration: 1.8, ease: 'power3.inOut' }, 1.5);
    }

    setTimeout(() => {
      globe.setTags(bad ? order.map((name, i) => `${i + 1}. ${name}`) : shuffled(people.map(p => p.name)));
      globe.burst(); chime([1319, 1568, 2093]);
      // (the draw is in place before its cards are made: each card notes on it when its link is sent. `form` is the
      // list as drawn, so a set that has gone out can be put back even after the list is edited.)
      state.drawn = bad ? { mode: 'bad', order, budget: amount, currency: CURRENCY, event }
        : { names: people.map(p => p.name), to: result, budget: amount, currency: CURRENCY, event, sent: {},
          form: { people: people.map(p => ({ name: p.name, likes: p.likes })), exclusions: state.exclusions.map(pair => pair.slice()) } };
      if (!bad) state.held = null;
      const cards = bad ? renderOrder(order, amount, CURRENCY, event) : renderLinks(people, result, amount);
      showStep('results', () => {
        if (MOTION) {
          for (const title of document.querySelectorAll('#results h2')) if (title.offsetParent) conjure(title, { sparks: 4 });
          G.from('#results .hint, #againBtn', { opacity: 0, duration: 0.9, stagger: 0.1, delay: 0.25, ease: 'power2.out', clearProps: 'opacity' });
          G.from(cards, { opacity: 0, scale: 0.94, rotationX: -50, transformOrigin: '50% 0%', duration: 0.9, stagger: 0.08, ease: 'back.out(1.5)', clearProps: 'transform,opacity' });
        }
        if (innerWidth <= 940 || $('results').getBoundingClientRect().top < 0) bringIntoView($('results'), 'top');
      });
      setStatus(bad ? tx('bad.done') : tx('status.done', { n: people.length }));
      $('drawBtn').disabled = $('againBtn').disabled = false; $('drawBtn').textContent = tx('drawAgainShort');
      state.busy = false; paintStepper(); save();
    }, REDUCED ? 0 : 2300);
  }

  // ---------- Name circles: an initial, or a festive icon ----------
  const ruler = document.createElement('canvas').getContext('2d');
  // Type sits on its baseline, not in the middle of its box, so a letter is nudged until its ink is centred.
  function centreGlyph(g) {
    const cs = getComputedStyle(g), fs = parseFloat(cs.fontSize);
    ruler.font = `${cs.fontStyle} ${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
    const m = ruler.measureText(g.textContent);
    if (m.actualBoundingBoxAscent === undefined || m.fontBoundingBoxAscent === undefined) return;
    const dx = m.width / 2 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
    const baseline = (fs - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
    const dy = fs / 2 - (baseline + (m.actualBoundingBoxDescent - m.actualBoundingBoxAscent) / 2);
    g.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`;
  }
  const centreGlyphs = () => { for (const g of document.querySelectorAll('.mono .glyph')) centreGlyph(g); };
  const festiveSvg = key => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${FESTIVE[key]}"/></svg>`;
  // Gives a person an icon nobody else has, while there are enough to go round.
  function pickIcon(name) {
    const keys = Object.keys(FESTIVE), mine = state.icons[name];
    const taken = new Set(state.people.filter(p => p.name !== name).map(p => state.icons[p.name]));
    let pool = keys.filter(k => k !== mine && !taken.has(k));
    if (!pool.length) pool = keys.filter(k => k !== mine);
    state.icons[name] = pool[Math.floor(Math.random() * pool.length)];
  }
  function badgeFor(p) {
    if (state.badge !== 'icon') return el('span', { className: 'mono', ariaHidden: 'true' }, el('span', { className: 'glyph', textContent: p.name.charAt(0).toUpperCase() }));
    if (!FESTIVE[state.icons[p.name]]) pickIcon(p.name);
    const b = el('button', { type: 'button', className: 'mono', title: tx('icon.swap'), ariaLabel: tx('icon.change', { name: p.name }) });
    b.innerHTML = festiveSvg(state.icons[p.name]);
    b.onclick = () => {
      pickIcon(p.name); b.innerHTML = festiveSvg(state.icons[p.name]); save();
      bell(1760, 0, 0.3, 0.03);
      if (MOTION) G.fromTo(b, { scale: 0.6, rotation: -25 }, { scale: 1, rotation: 0, duration: 0.7, ease: 'elastic.out(1.1, 0.45)' });
    };
    return b;
  }
  function paintBadges() {
    $('modeLetter').setAttribute('aria-pressed', String(state.badge !== 'icon'));
    $('modeIcon').setAttribute('aria-pressed', String(state.badge === 'icon'));
    $('iconHint').hidden = state.badge !== 'icon';
    for (const card of $('links').children) {
      const p = state.people.find(q => q.name === card.dataset.name);
      if (p) card.querySelector('.mono').replaceWith(badgeFor(p));
    }
    centreGlyphs(); save();
  }

  // Where links open. On the live site each kind has a page of its own (with its own share preview); elsewhere, this page.
  function linkBase(kind) {
    const meta = document.querySelector(`meta[name="santa:${kind}-path"]`);
    return meta && /^https?:$/.test(location.protocol) ? location.origin + meta.content : location.href.split('#')[0];
  }
  // One row on the links card: who it is for, and the ways to send it on (copy, share or WhatsApp) or peek at it.
  // o = { key, title, badge, url, msg, data, kind, s: { note, copied, status, below, label, peek, shared } }
  function linkCard(o) {
    const card = el('div', { className: 'letter' });
    card.dataset.name = o.key;
    // Which links have gone out is kept with the draw (drawn.sent), so it is still there after a reload.
    const d = state.drawn, key = o.key || 'invite', was = d && d.sent ? d.sent[key] : '';
    const copy = el('button', { type: 'button', textContent: tx(was === 'copy' ? 'link.copyAgain' : 'link.copy') });
    const note = el('small', { textContent: !was ? o.s.note : was === 'copy' ? o.s.copied : o.s.shared });
    if (was) card.classList.add('copied');
    const mark = how => {
      card.classList.add('copied');
      if (!d || state.drawn !== d) return;
      const first = !(d.sent && d.sent[key]);
      (d.sent = d.sent || {})[key] = how; save();
      paintSent(first);
    };
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(o.url);
        track('share', { method: 'copy', content_type: o.kind });
        copy.textContent = tx('link.copied'); setTimeout(() => { copy.textContent = tx('link.copyAgain'); }, 1500);
        note.textContent = o.s.copied;
        setStatus(o.s.status);
      } catch (e) {            // the browser refused: show the link so it can be copied by hand
        if (!card.querySelector('input')) card.append(el('input', { type: 'text', readOnly: true, value: o.url, ariaLabel: o.s.label }));
        card.querySelector('input').select();
        note.textContent = o.s.below;
      }
      mark('copy');
      if (MOTION) G.fromTo(note, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.5, ease: 'power3.out' });
    };
    // Peek opens the link in place, so it also works where the page can't change its own address.
    const peek = el('a', { className: window.lucide ? 'peek' : 'peek plain', href: o.url, ariaLabel: o.s.peek, onclick: e => { e.preventDefault(); openPeek(o.data); } },
      ...(window.lucide ? [ico('eye', '')] : []), el('span', { textContent: tx('link.peek') }));
    // Sending it on. A phone has its own share sheet (WhatsApp, Messages, email, whatever is installed), so that
    // is offered there; elsewhere, WhatsApp. Either way the message (with its link) is handed over on the tap,
    // not left in the page as an address.
    const send = !FINE && typeof navigator.share === 'function'
      ? el('button', { type: 'button', className: 'send', textContent: tx('link.share'), onclick: async () => {
        track('share', { method: 'sheet', content_type: o.kind });
        try { await navigator.share({ text: o.msg }); } catch (e) { return; }      // closed without sending
        note.textContent = o.s.shared; mark('share');
      } }, shareArrow())
      : el('a', { href: 'https://wa.me/', target: '_blank', rel: 'noopener', textContent: 'WhatsApp', onclick: e => {
        e.preventDefault(); track('share', { method: 'whatsapp', content_type: o.kind });
        window.open(`https://wa.me/?text=${encodeURIComponent(o.msg)}`, '_blank', 'noopener');
        note.textContent = o.s.shared; mark('whatsapp');
      } });
    card.append(o.badge, el('div', { className: 'to' }, el('b', { textContent: o.title }), note), peek, el('div', { className: 'acts' }, copy, send));
    return card;
  }

  // How far the sending has got: "3 of 6 sent", and a small cheer when the last one goes.
  function paintSent(justNow) {
    const d = state.drawn, n = d && d.mode !== 'bad' ? d.names.length : 0, sent = n ? sentCount(d) : 0, all = sent > 0 && sent >= n;
    $('sentCount').hidden = !sent;
    $('sentCount').classList.toggle('all', all);
    $('sentCount').textContent = !sent ? '' : all ? tx('results.allSent', { n }) : tx('results.sent', { sent, n });
    if (justNow && all) { setStatus(tx('results.allSent', { n })); chime([1568, 2093, 2637]); if (view === 'setup') globe.emit(26, 0.6, 0.8); }
  }
  const renderDrawn = d => (d.mode === 'bad' ? renderOrder(d.order, d.budget, d.currency || CURRENCY, d.event || '') : renderLinks(state.people, d.to, d.budget));

  // Secret Santa: a private link for each person, showing only who they are buying for
  function renderLinks(people, result, budget) {
    const base = linkBase('reveal'), event = $('event').value.trim();
    const cards = people.map((p, g) => {
      const r = people[result[g]], name = p.name;
      const data = { v: 1, g: name, r: r.name, l: splitLikes(r.likes), b: budget, c: CURRENCY, e: event };
      const url = `${base}#r=${encode(data)}`;
      return linkCard({ key: name, title: name, badge: badgeFor(p), url, data, kind: 'match_link',
        msg: tx(event ? 'link.messageFor' : 'link.message', { name, event, url }),
        s: { note: tx('link.private'), copied: tx('link.copiedNote', { name }), status: tx('status.copied', { name }), below: tx('link.copyBelow', { name }),
          label: tx('link.label', { name }), peek: tx('link.peekLabel', { name }), shared: tx('link.shared', { name }) } });
    });
    $('order').hidden = $('copyOrder').hidden = $('rulesBox').hidden = $('playGo').hidden = true;
    $('links').replaceChildren(...cards); paintIcons(); paintBadges(); paintSent();
    return cards;
  }

  // Bad Santa: the rules of the game, with the budget written in
  function fillRules(list, amount) {
    list.replaceChildren(...[1, 2, 3, 4, 5, 6].map(i => el('li', { textContent: tx(`bad.rule${i}`, { amount }) })));
  }
  // Bad Santa: the order of play, and one invite for the whole group (the budget, the rules and gift ideas).
  // The invite lists who is playing but not the order, so drawing again at the party leaves it exactly as it was.
  function renderOrder(order, budget, currency, event) {
    const data = { v: 1, m: 'bad', n: order.slice().sort((a, b) => a.localeCompare(b)), b: budget, c: currency, e: event };
    const had = state.room, room = roomFor(data.n);
    if (room) data.k = room.k;                   // with this, the invite can follow the game as it is played
    if (room !== had) save();
    const url = `${linkBase('invite')}#r=${encode(data)}`, amount = money(budget, currency);
    const badge = el('span', { className: 'mono', ariaHidden: 'true' });
    badge.innerHTML = festiveSvg('gift');
    const card = linkCard({ key: '', title: tx('bad.inviteName'), badge, url, data, kind: 'invite_link',
      msg: tx(event ? 'bad.messageFor' : 'bad.message', { event, amount, url }),
      s: { note: tx(room && room.ok ? 'bad.inviteNoteLive' : 'bad.inviteNote'), copied: tx('bad.inviteCopied'), status: tx('bad.inviteStatus'), below: tx('bad.inviteCopyBelow'),
        label: tx('bad.inviteLabel'), peek: tx('bad.invitePeek'), shared: tx('bad.inviteShared') } });
    const rows = order.map((name, i) => el('li', {}, el('b', { textContent: String(i + 1) }), el('span', { textContent: name })));
    $('order').replaceChildren(...rows); $('order').classList.toggle('wide', order.length > 6);
    $('order').hidden = $('copyOrder').hidden = $('rulesBox').hidden = $('playGo').hidden = false;
    $('playBtn').textContent = tx(state.game && state.game.phase !== 'done' && sameOrder(state.game.order, order) ? 'game.resume' : 'game.start');
    fillRules($('rulesHere'), amount);
    $('copyOrder').onclick = async () => {      // the order as plain text, for the group chat
      const text = [(event ? `${event} · ` : '') + tx('bad.orderText'), ...order.map((name, i) => `${i + 1}. ${name}`)].join('\n');
      try { await navigator.clipboard.writeText(text); track('share', { method: 'copy', content_type: 'play_order' }); setStatus(tx('bad.orderCopied')); }
      catch (e) { /* no clipboard here: the list is on screen to read out */ }
    };
    $('links').replaceChildren(card); paintIcons(); paintSent();
    return [...rows, card];
  }

  // Bring back what was drawn, if it still fits the names, budget and occasion on the form: the links, or the
  // order (and a game being played to it). Otherwise the card goes back to the form. Used at start-up, so closing
  // the tab half-way through loses nothing, and when switching back to a game.
  function restoreDrawn() {
    const d = state.drawn, names = state.people.map(p => p.name), n = names.length;
    let same = false;
    if (d) {
      const settled = n >= 3 && d.budget === budget() && (d.event || '') === $('event').value.trim();
      if (d.mode === 'bad') {
        same = isBad() && settled && Array.isArray(d.order) && d.order.length === n && new Set(d.order).size === n && names.every(x => d.order.includes(x));
      } else {
        same = !isBad() && settled && Array.isArray(d.names) && d.names.length === n && d.names.every((x, i) => x === names[i]) && d.to.length === n && new Set(d.to).size === n
          && d.to.every((r, g) => Number.isInteger(r) && r >= 0 && r < n && r !== g);
        // made for a list that has changed since (while the other game was showing, say): held, if any had gone out
        if (!same && !isBad() && sentCount(d) && d.form && Array.isArray(d.form.people)) state.held = d;
      }
      if (same) renderDrawn(d);
    }
    const playing = same && d.mode === 'bad' && state.game && sameOrder(state.game.order, d.order) && state.game.phase !== 'done';
    if (!same) { state.drawn = null; state.game = null; }
    else if (state.game && !(d.mode === 'bad' && sameOrder(state.game.order, d.order))) state.game = null;
    step = playing ? 'game' : same ? 'results' : 'form';
    if (same) { pane = 'budget'; $('paneNames').hidden = true; $('paneBudget').hidden = false; }
    $('formCard').hidden = step !== 'form'; $('results').hidden = step !== 'results'; $('gameCard').hidden = step !== 'game';
    $('drawBtn').textContent = same ? tx('drawAgainShort') : tx(isBad() ? 'bad.draw' : 'draw');
    paintBanner();
    if (view === 'setup') {                       // the globe belongs to whichever screen is showing
      if (playing) { globe.setTags([]); globe.textA = 1; paintGame(false); }
      else { globe.textA = 0; globe.setTags(same && d.mode === 'bad' ? d.order.map((name, i) => `${i + 1}. ${name}`) : names); }
    }
    paintStepper();
    return same;
  }

  // ---------- Bad Santa: the game, on the day ----------
  // One phone (or a laptop on the TV) runs it for the room. Everyone has brought a wrapped gift; in the order drawn,
  // each person opens a gift from the pile or steals one that is already open. Whoever is robbed goes again (open a
  // new one, or steal a different one: never the one just taken from them). After its third steal a gift is safe.
  // Once the last gift is open, number one, who could only open, may swap with anyone whose gift isn't safe.
  // game = { order, gifts: [{ n, label, holder, steals }], t (whose turn in the order), active (who is choosing),
  //          blocked (the gift they may not take back), robbed, phase: choose | name | final | done, log, history }
  const sameOrder = (a, b) => Array.isArray(a) && a.length === b.length && a.every((x, i) => x === b[i]);
  const giftName = g => g.label || tx('game.gift', { n: g.n });
  const snapshot = g => JSON.stringify({ ...g, history: undefined });
  function newGame(order) {
    return { order: order.slice(), gifts: [], t: 0, active: order[0], blocked: null, robbed: false, phase: 'choose', log: null, history: [] };
  }
  function act(change) {                       // every move can be undone
    const g = state.game;
    g.history = [...g.history.slice(-79), snapshot(g)];
    change(g);
    save(); paintGame(true);
  }
  function endTurn(g) {
    g.blocked = null; g.robbed = false;
    if (g.gifts.length >= g.order.length) { g.phase = 'final'; g.active = g.order[0]; }
    else { g.t += 1; g.active = g.order[g.t]; g.phase = 'choose'; }
  }
  function openGift() {
    act(g => { g.gifts.push({ n: g.gifts.length + 1, label: '', holder: g.active, steals: 0 }); g.phase = 'name'; });
    bell(1568, 0, 0.5, 0.04); chime([1319, 1568, 2093]); globe.burst(0.1);
    setTimeout(() => $('giftInput').focus(), 60);
  }
  function nameGift(label) {
    act(g => {
      const gift = g.gifts[g.gifts.length - 1];
      gift.label = label.slice(0, 40);
      g.log = { key: 'game.opened', vars: { name: gift.holder, gift: giftName(gift) } };
      endTurn(g);
    });
    if (state.game.phase === 'final') { jingle(1.2); globe.emit(30, 0.4, 1); }
  }
  function stealGift(n) {
    const g = state.game, gift = g.gifts.find(x => x.n === n);
    if (!gift || gift.holder === g.active) return;
    if (g.phase === 'final') {                 // number one's last word: a straight swap
      act(h => {
        const mine = h.gifts.find(x => x.holder === h.active), theirs = h.gifts.find(x => x.n === n), victim = theirs.holder;
        theirs.holder = h.active; if (mine) mine.holder = victim;
        h.log = { key: 'game.swapped', vars: { name: h.active, victim } };
        h.phase = 'done';
      });
      finishGame();
      return;
    }
    if (gift.steals >= 3 || g.blocked === n) return;
    act(h => {
      const it = h.gifts.find(x => x.n === n), victim = it.holder;
      it.steals += 1; it.holder = h.active;
      h.log = { key: 'game.stole', vars: { name: h.active, gift: giftName(it), victim } };
      h.active = victim; h.blocked = n; h.robbed = true;      // the robbed choose next, and may not take it straight back
    });
    bell(880, 0, 0.6, 0.05); bell(1319, 0.12, 0.6, 0.04);
    globe.shake(0.5, false); globe.burst(0.2);
  }
  function keepGift() {
    act(g => {
      const mine = g.gifts.find(x => x.holder === g.active);
      g.log = { key: 'game.kept', vars: { name: g.active, gift: mine ? giftName(mine) : '' } };
      g.phase = 'done';
    });
    finishGame();
  }
  function finishGame() {
    jingle(2); chime([1047, 1319, 1568, 2093]); globe.burst(-0.05);
    track('game_finished', { people: state.game.order.length });
  }
  function undoGame() {
    const g = state.game;
    if (!g || !g.history.length) return;
    const back = JSON.parse(g.history[g.history.length - 1]);
    state.game = { ...back, history: g.history.slice(0, -1) };
    save(); paintGame(false);
    bell(1175, 0, 0.3, 0.03);
  }

  // Where a game stands, in words: which turn, who is up and what they may do. (The organiser's game and a guest
  // watching it both say the same thing.)
  function gameWords(g) {
    // Robbed: even the player whose turn it is can be, when a run of steals comes back round to them
    const n = g.order.length, robbed = g.phase === 'choose' && (g.robbed || g.active !== g.order[g.t]);
    const turn = g.phase === 'done' ? tx('game.over') : g.phase === 'final' ? tx('game.finalTurn') : tx('game.turn', { n: g.t + 1, total: n });
    const [prompt, cue] = g.phase === 'done' ? ['game.done', 'game.doneCue'] : g.phase === 'final' ? ['game.final', 'game.finalCue']
      : g.phase === 'name' ? ['game.opening', 'game.openingCue'] : robbed ? ['game.robbed', 'game.robbedCue']
      : g.t === 0 && !g.gifts.length ? ['game.first', 'game.firstCue'] : ['game.up', 'game.upCue'];
    return { turn, prompt, cue, robbed, left: n - g.gifts.length };
  }
  // The prompt, as a headline: "Tom, you're first.", with the name picked out the way the headline's own key words are
  function promptInto(node, key, name) {
    const [before, after] = tx(key, { name: '\u0001' }).split('\u0001');
    node.replaceChildren(...(after === undefined ? [before] : [before, el('em', { textContent: name }), after]));
  }
  // One open gift: what it is, who holds it and how often it has been stolen. `can` says what the row ends in:
  // a button to steal it (the organiser's game), or only its standing (for someone watching).
  function giftRow(g, gift, steal) {
    const safe = gift.steals >= 3, mine = gift.holder === g.active, blocked = g.blocked === gift.n;
    const li = el('li', { className: 'gift' + (safe ? ' safe' : '') + (mine && g.phase !== 'done' ? ' mine' : '') });
    li.dataset.n = gift.n;
    const pips = el('span', { className: 'pips', title: tx('game.steals', { n: gift.steals }) }, ...[0, 1, 2].map(i => el('i', { className: i < gift.steals ? 'on' : '' })));
    pips.setAttribute('aria-label', tx('game.steals', { n: gift.steals }));
    const what = g.phase === 'done'
      ? el('div', { className: 'what' }, el('b', { textContent: gift.holder }), el('small', { textContent: giftName(gift) }))
      : el('div', { className: 'what' }, el('b', { textContent: giftName(gift) }), el('small', {}, tx('game.with', { name: gift.holder }), ' ', pips));
    let end = null;
    if (g.phase === 'choose' || g.phase === 'final') {
      if (!steal) end = safe ? el('span', { className: 'tag safe', textContent: tx('game.safe') }) : null;      // watching: nothing to press
      else if (mine) end = el('span', { className: 'tag', textContent: tx('game.yours') });
      else if (safe) end = el('span', { className: 'tag safe', textContent: tx('game.safe') });
      else if (blocked) end = el('span', { className: 'tag', textContent: tx('game.justTaken') });
      else end = el('button', { type: 'button', className: 'btn small steal', textContent: tx(g.phase === 'final' ? 'game.swap' : 'game.steal'), onclick: () => steal(gift.n) });
    }
    const num = g.phase === 'done' ? g.order.indexOf(gift.holder) + 1 : gift.n;      // at the end: their place in the order
    li.append(el('span', { className: 'gnum', textContent: String(num) }), what, ...(end ? [end] : []));
    return li;
  }
  // The gifts: in the order they were opened; at the end, in the order of play, as who got what
  const giftRows = (g, steal) => (g.phase === 'done' ? g.order.map(name => g.gifts.find(x => x.holder === name)).filter(Boolean) : g.gifts.slice().reverse())
    .map(gift => giftRow(g, gift, steal));

  // Draw the game as it stands: whose turn, what they can do, and every gift that is open
  function paintGame(moved) {
    const g = state.game;
    if (!g) return;
    const { turn, prompt, cue, robbed, left } = gameWords(g);
    $('gameTurn').textContent = turn;
    promptInto($('gamePrompt'), prompt, g.active);
    $('gamePrompt').classList.toggle('robbed', robbed);
    $('gameCue').textContent = tx(cue);
    $('gameCard').classList.toggle('robbed', robbed);
    $('gameUndo').disabled = !g.history.length;
    $('giftForm').hidden = g.phase !== 'name';
    if (g.phase !== 'name') $('giftInput').value = '';
    const cta = $('gameCta');
    $('gameMain').hidden = g.phase === 'name';
    if (g.phase === 'choose') { cta.textContent = tx('game.open'); cta.onclick = openGift; cta.disabled = left < 1; }
    else if (g.phase === 'final') { cta.textContent = tx('game.keep'); cta.onclick = keepGift; cta.disabled = false; }
    else { cta.textContent = tx('game.again'); cta.onclick = () => startGame(true); cta.disabled = false; }
    $('pileLeft').textContent = g.phase === 'choose' ? tx('game.left', { n: left }) : '';
    $('gameLog').textContent = g.log ? tx(g.log.key, g.log.vars) : '';
    $('copyResults').hidden = g.phase !== 'done';

    $('gifts').replaceChildren(...giftRows(g, stealGift));
    paintIcons();
    // The globe says whose turn it is, in its glass
    globe.setName(turn, g.phase === 'done' ? '' : g.active);
    if (MOTION && moved) {
      conjure($('gamePrompt'), { sweep: 0.45, sparks: 3 });
      G.fromTo(globe, { textS: 0.6 }, { textS: 1, duration: 1.1, ease: 'elastic.out(1, 0.5)' });
      const fresh = $('gifts').firstElementChild;
      if (fresh && g.phase !== 'done') G.from(fresh, { x: -14, opacity: 0, duration: 0.5, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
  }
  // Into the game: carry on one in progress for this order, or start afresh
  function startGame(fresh) {
    const order = state.drawn.order;
    if (fresh || !state.game || !sameOrder(state.game.order, order)) {
      state.game = newGame(order); save();
      track('game_started', { people: order.length });
    }
    if (step !== 'game') showStep('game', () => { if (innerWidth <= 940) bringIntoView($('gamePrompt'), 'top'); });
    globe.setTags([]);
    if (MOTION) G.to(globe, { textA: 1, duration: 0.6, ease: 'power2.out', overwrite: true }); else globe.textA = 1;
    paintGame(true);
  }
  function openGame() { if (hasOrder()) startGame(false); }
  function leaveGame() {                       // back to the order: the game is kept, and the tags come back
    if (MOTION) G.to(globe, { textA: 0, duration: 0.5, ease: 'power2.out', overwrite: true }); else globe.textA = 0;
    if (state.drawn && state.drawn.mode === 'bad') globe.setTags(state.drawn.order.map((name, i) => `${i + 1}. ${name}`));
    $('playBtn').textContent = tx(state.game && state.game.phase !== 'done' ? 'game.resume' : 'game.start');
  }

  // ---------- Reveal ----------
  function persistPicks() { try { localStorage.setItem(picksKey(), JSON.stringify(picks)); } catch (e) { /* private window */ } }

  // A card leans toward the pointer and catches the light.
  function tilt(card) {
    if (!MOTION || !FINE) return;
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      G.to(card, { rotationY: x * 12, rotationX: -y * 12, y: -5, transformPerspective: 900, duration: 0.4, ease: 'power2.out' });
      card.style.setProperty('--gx', `${(x + 0.5) * 100}%`); card.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
    });
    card.addEventListener('pointerleave', () => G.to(card, { rotationY: 0, rotationX: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.55)' }));
  }

  const isSaved = id => picks.saved.some(s => (s.id || s.query) === id);
  function paintHeart(btn, on, title) {
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', tx(on ? 'idea.unsave' : 'idea.save', { title }));
  }
  function toggleSave(i, btn) {
    const id = i.id || i.query, on = !isSaved(id);
    picks.saved = on ? [...picks.saved, { id, query: i.query, title: i.title, why: i.why, icon: i.icon, hue: i.hue, own: i.own }] : picks.saved.filter(s => (s.id || s.query) !== id);
    bell(on ? 2093 : 1319, 0, 0.35, 0.035);
    if (on) track('idea_saved');
    for (const card of document.querySelectorAll('.idea')) if (card.dataset.q === id) paintHeart(card.querySelector('.save'), on, i.title);
    if (MOTION && btn.isConnected) G.fromTo(btn, { scale: 0.5 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1.2, 0.4)' });
    renderSaved(on); persistPicks();
  }

  function ideaCard(i) {
    const card = el('article', { className: 'idea' });
    const id = i.id || i.query;
    card.idea = i; card.dataset.q = id; card.style.setProperty('--h', i.hue);
    const art = el('div', { className: 'art', ariaHidden: 'true' });
    if (window.lucide) { const ic = el('i'); ic.setAttribute('data-lucide', i.icon); art.append(ic); } else art.textContent = i.title.charAt(0);
    const heart = el('button', { type: 'button', className: 'save' });
    if (window.lucide) { const ic = el('i'); ic.setAttribute('data-lucide', 'heart'); heart.append(ic); } else heart.textContent = '♥';
    paintHeart(heart, isSaved(id), i.title);
    heart.onclick = () => toggleSave(i, heart);
    card.append(art, heart,
      // An idea built from something the Santa typed is counted without its words.
      el('a', { className: 'body', href: amazonLink(i.query, revealData.b, revealData.c), target: '_blank', rel: 'noopener sponsored',
        onclick: () => track('select_content', { content_type: 'gift_idea', item_id: i.own ? '(own interest)' : id, budget: revealData.b, kind: card.classList.contains('product') ? 'product' : 'search' }) },
        el('span', { className: 'name', textContent: i.title }),
        el('small', { textContent: tx('idea.meta', { why: i.why, amount: money(revealData.b, revealData.c) }) }),
        // Amazon lets affiliates show its "available at Amazon" badge (not its logo). Where the site has that file, it
        // stands in for the words.
        el('span', { className: 'shop' }, AMAZON_BADGE ? el('img', { className: 'badge', src: AMAZON_BADGE, alt: tx('idea.badge'), loading: 'lazy' }) : tx('idea.shop'),
          ...(window.lucide ? [ico('arrow-up-right', '')] : []))));
    tilt(card);
    return card;
  }

  // ---------- A real product on a card ----------
  // The card keeps its heart, its place and its idea; the drawing gives way to Amazon's photo, the idea's name to the
  // product's, "up to £20" to the price, and the search to the link Amazon gave for the product (used as it came).
  function dress(card, p, got) {
    const i = card.idea, img = new Image();
    const show = settled => {
      if (!card.isConnected || card.classList.contains('product')) return;
      const art = card.querySelector('.art'), link = card.querySelector('.body');
      card.classList.add('product'); card.dataset.asin = p.asin; card.until = got.until; card.at = got.at;
      art.classList.add('photo'); art.append(img);
      link.href = p.url; link.title = p.title;
      link.querySelector('.name').textContent = p.title;
      link.querySelector('small').replaceChildren(el('b', { className: 'price', textContent: p.price }), ' ', el('span', { className: 'of', textContent: i.title }));
      if (MOTION && !settled) G.from(img, { opacity: 0, scale: 1.08, duration: 0.6, ease: 'power2.out', clearProps: 'transform,opacity' });
      priceNote();
    };
    img.alt = ''; img.decoding = 'async'; img.referrerPolicy = 'no-referrer';
    if (p.w > 0 && p.h > 0) { img.width = p.w; img.height = p.h; }
    img.onload = () => show(false);             // a photo that never arrives leaves the card as it was drawn
    img.src = p.img;
    if (img.complete && img.naturalWidth) { img.onload = null; show(true); }
  }
  // Each card takes the first product no other idea on the page is showing (the same idea, saved, shows the same one)
  function place(card, got) {
    if (!card.isConnected || card.classList.contains('product')) return;
    const others = [...document.querySelectorAll('.idea.product')];
    const twin = others.find(c => c.dataset.q === card.dataset.q);
    const taken = new Set(others.filter(c => c.dataset.q !== card.dataset.q).map(c => c.dataset.asin));
    const p = (twin && got.items.find(x => x.asin === twin.dataset.asin)) || got.items.find(x => !taken.has(x.asin));
    if (p) dress(card, p, got);
  }
  async function fillCard(card, again) {
    const [lo, hi] = priceRange(revealData.b, revealData.c);
    const got = await products(card.idea.query, lo, hi);
    if (!got || !card.isConnected) return;
    if (got.busy) { if (!again) setTimeout(() => { if (card.isConnected) fillCard(card, true); }, 5000); return; }
    place(card, got);
  }
  // The searches we wrote ourselves, in this store's language. Only these are ever asked about: an idea made from
  // words somebody typed is marked as such, but this is the check that does not depend on the mark.
  let catalogue = null;
  function readyMade(query) {
    if (!catalogue) {
      catalogue = new Set();
      for (const set of [SEARCH, EN]) {
        for (const q of set.bad || []) catalogue.add(q);
        for (const t of set.traits) for (const q of t[2] || []) catalogue.add(q);
        for (const v of set.vibes) {
          for (const q of v[2] || []) catalogue.add(q);
          if (v[1]) for (const t of set.traits) catalogue.add(fill(set.styled, { style: v[1], kw: t[1] }));
        }
      }
      for (const v of VIBES) for (const q of v[4] || []) catalogue.add(q);
    }
    return catalogue.has(query);
  }
  // Cards on show: what is already known goes on at once. The rest is asked for only when a card comes near the
  // screen (Amazon allows a set number of questions a day), and after a moment's pause, so a flurry of taps on the
  // interests asks about nothing but where it comes to rest. An idea made from typed words is never asked about.
  let stockTimer = 0;
  const due = new Set();
  const askDue = () => { const cards = [...due]; due.clear(); for (const card of cards) if (card.isConnected && !card.classList.contains('product')) fillCard(card, false); };
  const lookout = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { lookout.unobserve(e.target); due.add(e.target); }
    if (due.size) { clearTimeout(stockTimer); stockTimer = setTimeout(askDue, 350); }
  }, { rootMargin: '300px 0px' }) : null;
  function stock() {
    clearTimeout(stockTimer); due.clear();
    if (lookout) lookout.disconnect();
    priceNote();
    if (!shelf.on || !revealData) return;
    const [lo, hi] = priceRange(revealData.b, revealData.c);
    for (const card of document.querySelectorAll('.idea:not(.product)')) {
      if (!card.idea || card.idea.own || !readyMade(card.idea.query)) continue;
      const hit = keptProducts(`${card.idea.query}|${lo}|${hi}`);
      if (hit) place(card, hit); else if (lookout) lookout.observe(card); else due.add(card);
    }
    if (due.size) stockTimer = setTimeout(askDue, 350);
  }
  // Amazon asks that a price is shown with the time it was right, and these words
  function priceNote() {
    const times = [...document.querySelectorAll('.idea.product')].map(c => c.at).filter(Boolean);
    $('priceNote').hidden = !times.length;
    if (times.length) $('priceNote').textContent = tx('reveal.prices', { when: new Date(Math.min(...times) * 1000)
      .toLocaleString(L.htmlLang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }) });
  }
  // A page left open: once a price on show is nearly an hour old, the cards are drawn again and ask afresh
  function freshen() {
    if (document.hidden || !revealData) return;
    if ([...document.querySelectorAll('.idea.product')].some(c => Date.now() > c.until)) { renderIdeas(false); renderSaved(false); }
  }
  setInterval(freshen, 60000);
  document.addEventListener('visibilitychange', freshen);

  function renderSaved(added) {
    $('savedBox').hidden = !picks.saved.length;
    $('savedTitle').textContent = revealData.m === 'bad' ? tx('bad.savedTitle', { n: picks.saved.length }) : tx('reveal.savedTitle', { name: revealData.r, n: picks.saved.length });
    const cards = picks.saved.map(ideaCard);
    $('saved').replaceChildren(...cards);
    paintIcons(); stock();
    if (added && MOTION && cards.length) G.from(cards[cards.length - 1], { opacity: 0, scale: 0.86, duration: 0.7, ease: 'back.out(1.6)', clearProps: 'transform,opacity' });
  }

  function renderIdeas(animate) {
    const all = giftIdeas(picks, revealData.b, revealData.c, revealData.m === 'bad'), pages = Math.max(1, Math.ceil(all.length / PAGE));
    picks.page %= pages;
    $('refreshBtn').hidden = pages < 2;
    const cards = all.slice(picks.page * PAGE, picks.page * PAGE + PAGE).map(ideaCard);
    const old = [...$('ideas').children];
    const swap = () => {
      $('ideas').replaceChildren(...cards); paintIcons(); stock();
      if (MOTION && animate) G.from(cards, { opacity: 0, scale: 0.92, rotationX: -18, transformPerspective: 900, duration: 0.75, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity' });
    };
    if (MOTION && animate && old.length) G.to(old, { opacity: 0, scale: 0.95, duration: 0.2, stagger: 0.025, ease: 'power2.in', onComplete: swap }); else swap();
    persistPicks();
  }

  function renderChips() {
    const chip = (label, on, toggle) => {
      const b = el('button', { type: 'button', className: 'chip', textContent: label });
      b.setAttribute('aria-pressed', String(on));
      b.onclick = () => {
        toggle(b); picks.page = 0;
        bell(b.getAttribute('aria-pressed') === 'true' ? 1760 : 1319, 0, 0.3, 0.03);
        if (MOTION) G.fromTo(b, { scale: 0.86 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1.1, 0.45)' });
        renderIdeas(true);
      };
      return b;
    };
    // Interests come a couple of rows at a time, never the whole list. Anything already picked, and anything
    // typed in, always shows; suggestions fill what is left, and "Show more" lets in a couple more rows.
    const chosen = TRAITS.map(t => t[0]).filter(label => picks.traits.includes(label));
    const offers = TRAITS.map(t => t[0]).filter(label => !picks.traits.includes(label));
    const trait = (label, offered) => {
      const b = chip(WORDS.traits[TRAITS.findIndex(x => x[0] === label)][0], picks.traits.includes(label), () => {
        const on = !picks.traits.includes(label);
        picks.traits = on ? [...picks.traits, label] : picks.traits.filter(x => x !== label);
        if (on) track('interest_picked', { kind: 'suggested', label });
        b.setAttribute('aria-pressed', String(on));
      });
      if (offered) b.classList.add('offer');
      if (window.lucide) b.prepend(ico(TRAITS.find(t => t[0] === label)[2], ''));      // a small picture of the interest
      return b;
    };
    $('traitList').replaceChildren(
      ...picks.custom.map(c => {
        const b = chip(c.label, c.on, () => { c.on = !c.on; b.setAttribute('aria-pressed', String(c.on)); });
        if (window.lucide) b.prepend(ico('sparkles', ''));                               // their own: no set picture, so a sparkle
        return b;
      }),
      ...chosen.map(label => trait(label, false)),
      ...offers.map(label => trait(label, true)));
    paintIcons();
    fitTraits();
    $('vibes').replaceChildren(...VIBES.map(([label], vi) => {
      const b = chip(WORDS.vibes[vi][0], picks.vibe === label, () => {
        picks.vibe = label;
        track('style_picked', { label });
        for (const c of $('vibes').children) c.setAttribute('aria-pressed', String(c.dataset.id === label));
      });
      b.dataset.id = label;
      return b;
    }));
  }

  // Trim the suggestions to what fits in a couple of rows (plus any asked for with "Show more"), leaving room
  // for "Show more" and "Add your own".
  function fitTraits() {
    const box = $('traits'), more = $('moreTraits');
    if (box.offsetParent === null) return;                       // not on screen yet: nothing to measure
    const offered = [...box.querySelectorAll('.chip.offer')];
    for (const c of offered) c.hidden = false;
    more.hidden = false;
    const rows = () => {                                         // a new row starts wherever a chip sits left of the one before
      let n = 0, edge = Infinity;
      for (const node of [...$('traitList').children, more, $('customOpen'), $('customForm')]) {
        if (node.hidden) continue;
        if (node.offsetLeft <= edge) n++;
        edge = node.offsetLeft;
      }
      return n;
    };
    more.hidden = true;
    const limit = (innerWidth < 620 ? 3 : 2) + picks.rows;
    if (rows() <= limit) return;                                 // everything fits: nothing more to offer
    more.hidden = false;
    let last = offered.length;
    while (last > 2 && rows() > limit) offered[--last].hidden = true;
  }

  function showReveal(data) {
    revealData = data; revealedYet = false;
    const likes = Array.isArray(data.l) ? data.l.map(String) : [];
    if (!data.c) data.c = 'GBP';                 // links made before budgets carried their currency were all in pounds
    unfollow(); live = null;
    for (const id of ['inviteRules', 'inviteWho', 'liveBoard', 'livePill']) $(id).hidden = true;
    $('matchWho').hidden = false; $('reveal').classList.remove('playing'); $('hello').classList.remove('robbed');
    $('whoCue').textContent = tx('reveal.buyingFor');
    $('hello').textContent = tx('reveal.hello', { name: data.g });
    $('revealLede').textContent = data.e ? tx('reveal.ledeAt', { event: data.e }) : tx('reveal.lede');
    $('receiver').textContent = data.r;
    $('facts').textContent = tx('reveal.budget', { amount: money(data.b, data.c) });
    $('likeCue').textContent = tx('reveal.likeCue', { name: data.r });
    $('ideasTitle').textContent = tx('reveal.ideasTitle');
    picks = { traits: [], custom: likes.map(l => ({ label: cap(l), on: true })), vibe: VIBES[0][0], saved: [], page: 0, rows: 0 };
    try {                          // carry on where this Santa left off
      const kept = JSON.parse(localStorage.getItem(picksKey()) || 'null');
      if (kept && Array.isArray(kept.traits) && Array.isArray(kept.custom)) picks = { ...picks, ...kept, saved: Array.isArray(kept.saved) ? kept.saved : [], page: 0, rows: 0 };
    } catch (e) { /* start fresh */ }
    renderChips(); renderIdeas(false); renderSaved(false);
    $('revealBtn').hidden = false; $('revealHint').hidden = false; $('revealed').hidden = true;
    globe.setTags([]);
    globe.setPlaque(data.e || 'Santa Shuffle', tx('plaque.forOnly', { name: data.g }));
    globe.setName(tx('reveal.buyingFor'), String(data.r));
    Object.assign(globe, { hold: REDUCED ? 0 : 0.5, frost: 0.95, textA: 0, textS: 1 });
  }

  // A Bad Santa invite: nothing is hidden, so there is nothing to shake for. What to bring, how to play, and ideas.
  // What an invite says whatever the game is doing: what to bring, how many are playing, the rules
  function inviteBasics() {
    const data = revealData, amount = money(data.b, data.c);
    $('whoCue').textContent = tx('bad.bring');
    $('receiver').textContent = tx('plaque.upTo', { amount });
    $('facts').textContent = tx('bad.playing', { n: data.n.length });
    fillRules($('rulesThere'), amount);
    globe.setPlaque(data.e || tx('mode.bad'), tx('plaque.upTo', { amount }));
  }
  // The part of an invite that follows the game. Before it starts: who is playing. While it is on: whose turn it is
  // (as the headline, and in the globe), what has just happened, every open gift and who holds it. Then who got what.
  // live = { game, seen (something has arrived from the organiser), on (the line to the relay is open) }
  let live = null, watching = null;
  function paintWatch(moved) {
    const data = revealData, g = live && live.game, playing = !!g, done = playing && g.phase === 'done';
    const hello = $('hello'), before = hello.textContent;
    $('reveal').classList.toggle('playing', playing);
    $('livePill').hidden = !(live && live.seen);
    $('livePill').classList.toggle('off', !(live && live.on));
    $('liveWord').textContent = tx(live && live.on ? 'live.on' : 'live.off');
    $('matchWho').hidden = playing; $('liveBoard').hidden = !playing;
    $('inviteWho').hidden = done; $('liveWait').hidden = playing || !(live && live.seen);
    settle(hello);
    if (playing) {
      const { turn, prompt, cue, robbed, left } = gameWords(g);
      promptInto(hello, prompt, g.active); hello.classList.toggle('robbed', robbed);
      // under it, the last thing that happened; failing that, what the player may do
      $('revealLede').textContent = g.phase === 'done' || g.phase === 'final' ? tx(cue) : g.log ? tx(g.log.key, g.log.vars) : g.phase === 'name' ? '' : tx(cue);
      $('liveTurn').textContent = turn;
      $('liveLeft').textContent = g.phase === 'done' ? '' : tx('game.left', { n: left });
      $('liveNone').hidden = g.gifts.length > 0;
      $('liveGifts').replaceChildren(...giftRows(g, null));
      $('whoTitle').textContent = tx('steps.order');
      $('cast').replaceChildren(...g.order.map((name, i) => el('li', { className: name === g.active && !done ? 'now' : i < g.t || g.phase === 'final' ? 'went' : '' },
        el('b', { textContent: String(i + 1) }), el('span', { textContent: name }))));
      globe.setTags([]); globe.setName(turn, done ? '' : g.active);
    } else {
      hello.textContent = data.e || tx('mode.bad'); hello.classList.remove('robbed');
      $('revealLede').textContent = tx('bad.inviteLede');
      $('whoTitle').textContent = tx('live.who');
      $('cast').replaceChildren(...data.n.map(name => el('li', {}, el('span', { textContent: name }))));
      globe.setTags(data.n); globe.setName('', '');
    }
    $('cast').classList.toggle('numbered', playing);
    if (MOTION && moved) {
      G.to(globe, { textA: playing ? 1 : 0, duration: 0.6, ease: 'power2.out', overwrite: 'auto' });
      if (hello.textContent !== before) conjure(hello, { sweep: 0.45, sparks: 3 });
      if (playing) G.fromTo(globe, { textS: 0.6 }, { textS: 1, duration: 1.1, ease: 'elastic.out(1, 0.5)' });
    } else globe.textA = playing ? 1 : 0;
    fitCanvas();
  }
  // What arrives is only shown if it has the shape of a game: it has come a long way
  const LOGS = ['game.opened', 'game.stole', 'game.swapped', 'game.kept'], PHASES = ['choose', 'name', 'final', 'done'];
  const short = (v, max) => String(v == null ? '' : v).slice(0, max);
  function gameFrom(g) {
    if (!g || !Array.isArray(g.order) || !Array.isArray(g.gifts) || !PHASES.includes(g.phase)) return null;
    const order = g.order.slice(0, MAX_PEOPLE).map(x => short(x, 30));
    if (order.length < 2 || !Number.isInteger(g.t) || g.t < 0 || g.t >= order.length) return null;
    const gifts = g.gifts.slice(0, MAX_PEOPLE).filter(Boolean).map(x => ({ n: Number(x.n) || 0, label: short(x.label, 40), holder: short(x.holder, 30), steals: Math.max(0, Math.min(3, Number(x.steals) || 0)) }));
    const vars = g.log && g.log.vars;
    const log = vars && LOGS.includes(g.log.key) ? { key: g.log.key, vars: { name: short(vars.name, 30), gift: short(vars.gift, 40), victim: short(vars.victim, 30) } } : null;
    return { order, gifts, t: g.t, active: short(g.active, 30), blocked: g.blocked == null ? null : Number(g.blocked), robbed: !!g.robbed, phase: g.phase, log };
  }
  // Listen for the organiser's notes for as long as this invite is on show
  function follow(data) {
    unfollow();
    if (!canLive || typeof data.k !== 'string' || !window.EventSource) return;
    const w = watching = { k: data.k, es: null, timer: 0, tries: 0, at: 0, open: () => {} };
    roomOf(w.k).then(({ id }) => {
      w.open = () => {
        if (watching !== w) return;
        clearTimeout(w.timer); if (w.es) w.es.close();
        const es = w.es = new EventSource(LIVE + 'r/' + id + '/events');
        es.onopen = () => { w.tries = 0; if (watching === w && live && !live.on) { live.on = true; paintWatch(false); } };
        es.onmessage = async e => {
          let s = null;
          try { s = await unseal(w.k, e.data); } catch (err) { return; }      // not sealed with this invite's key: not for us
          if (watching !== w || !s || typeof s !== 'object' || !(s.at >= w.at) || revealData !== data) return;
          w.at = s.at;
          if (Array.isArray(s.n) && s.n.length) data.n = s.n.slice(0, MAX_PEOPLE).map(x => short(x, 30));
          if (s.b > 0 && s.b < 1e6) data.b = Number(s.b);
          if (/^[A-Z]{3}$/.test(s.c || '')) data.c = s.c;
          Object.assign(live, { game: gameFrom(s.g), seen: true, on: true });
          try { inviteBasics(); } catch (err) { /* a currency this browser has not heard of: the amounts stay as they were */ }
          paintWatch(true);
        };
        es.onerror = () => {
          if (watching !== w) return;
          if (live && live.on) { live.on = false; paintWatch(false); }
          if (es.readyState === 2) {      // turned away (no relay, or a full house): ask again later, less and less often
            w.tries += 1; w.timer = setTimeout(w.open, Math.min(120000, 4000 * 2 ** Math.min(w.tries, 5)));
          }
        };
      };
      w.open();
    }).catch(() => { /* no way to make the key here: the invite stays still */ });
  }
  function unfollow() {
    if (!watching) return;
    if (watching.es) watching.es.close();
    clearTimeout(watching.timer); watching = null;
  }
  window.addEventListener('pagehide', unfollow);
  document.addEventListener('visibilitychange', () => {      // back on screen after the phone was put down: pick the line up again at once
    if (!document.hidden && watching && (!watching.es || watching.es.readyState === 2)) watching.open();
  });

  function showInvite(data) {
    revealData = data; revealedYet = true;
    if (!data.c) data.c = 'GBP';
    data.n = data.n.slice(0, MAX_PEOPLE).map(String);
    live = { game: null, seen: false, on: false };
    inviteBasics();
    $('inviteRules').hidden = false;
    $('likeCue').textContent = tx('bad.likeCue');
    $('ideasTitle').textContent = tx('reveal.ideasTitle');
    picks = { traits: [], custom: [], vibe: VIBES[0][0], saved: [], page: 0, rows: 0 };
    try {                          // carry on where this guest left off
      const kept = JSON.parse(localStorage.getItem(picksKey()) || 'null');
      if (kept && Array.isArray(kept.traits) && Array.isArray(kept.custom)) picks = { ...picks, ...kept, saved: Array.isArray(kept.saved) ? kept.saved : [], page: 0, rows: 0 };
    } catch (e) { /* start fresh */ }
    $('revealBtn').hidden = true; $('revealHint').hidden = true; $('revealed').hidden = false;
    renderChips(); renderIdeas(false); renderSaved(false);
    Object.assign(globe, { hold: 0, frost: 0, textA: 0, textS: 1 });
    paintWatch(false);
    follow(data);
  }

  function showMatch() {
    $('revealed').hidden = false;
    fitTraits();
    bringIntoView($('revealed'), 'top');
    focusOn($('matchWho'));      // the button that was pressed has gone: reading carries on from the name
    if (!MOTION) return;
    G.from('#revealed .eyebrow, #facts', { opacity: 0, duration: 0.9, stagger: 0.6, ease: 'power2.out', clearProps: 'opacity' });
    conjure($('receiver'), { delay: 0.15, each: 0.07, sparks: 7 });
    appear('#revealed > .field', { stagger: 0.14, delay: 0.5 });
    G.from('#traits .chip, #vibes .chip', { scale: 0.5, opacity: 0, duration: 0.55, stagger: 0.016, ease: 'back.out(2.2)', delay: 0.6, clearProps: 'transform,opacity' });
    G.from('#ideas .idea', { opacity: 0, scale: 0.94, rotationX: -25, transformPerspective: 900, duration: 0.9, stagger: 0.07, ease: 'power3.out', delay: 0.9, clearProps: 'transform,opacity' });
  }

  function reveal(fromDrag) {
    if (revealedYet || !revealData) return;
    revealedYet = true;
    track('match_revealed', { by: fromDrag ? 'shake' : 'button', budget: revealData.b });
    const named = () => {
      globe.burst(-0.05); chime([1047, 1319, 1568, 2093]);
      globe.setPlaque(revealData.e || 'Santa Shuffle', tx('plaque.upTo', { amount: money(revealData.b, revealData.c) }));
      $('revealLede').textContent = tx('reveal.after');
    };
    globe.hold = 0;
    globe.shake(fromDrag ? 0.5 : 1.2, !fromDrag);
    jingle(1.2);
    if (MOTION) {
      G.to('#revealBtn, #revealHint', { opacity: 0, scale: 0.8, duration: 0.35, ease: 'power2.in', onComplete: () => { $('revealBtn').hidden = true; $('revealHint').hidden = true; G.set('#revealBtn, #revealHint', { clearProps: 'all' }); } });
      G.timeline()
        .to(globe, { frost: 0, duration: 1.8, ease: 'power2.inOut' }, 0)
        .to(globe.fx, { zoom: 1.1, aurora: 2.8, duration: 1.3, ease: 'power2.out' }, 0)
        .add(named, 1.0)
        .fromTo(globe, { textA: 0 }, { textA: 1, duration: 0.7, ease: 'power2.out' }, 1.0)
        .fromTo(globe, { textS: 0.5 }, { textS: 1, duration: 1.5, ease: 'elastic.out(1, 0.5)' }, 1.0)
        .to(globe.fx, { zoom: 1, aurora: 1.2, duration: 2, ease: 'power3.inOut' }, 1.9)
        .add(showMatch, 2.7);
    } else {
      $('revealBtn').hidden = true; $('revealHint').hidden = true;
      Object.assign(globe, { frost: 0, textA: 1, textS: 1 });
      setTimeout(named, REDUCED ? 0 : 900);
      setTimeout(showMatch, REDUCED ? 0 : 2600);
    }
  }

  // ---------- Typeface ----------
  // Grenze for headings and names, Manuale for text: both by Omnibus-Type, Open Font License, served by Google Fonts.
  // Sizes live in styles.css; this tells the globe what to letter its tags, plaque and reveal name in.
  const GLOBE_TYPE = { display: "'Grenze'", weight: 400, accent: "'Grenze'", accentStyle: 'normal', accentWeight: 400, accentScale: 1.05, text: "'Manuale'" };

  // ---------- Views ----------
  // The entrance. `first` is the arrival itself: the globe rises and lights, and the top bar fades in around the logo
  // (which has been showing all along). After that it plays again, more quietly, whenever a screen is opened.
  function introSetup(first) {
    if (!MOTION) return;
    const tl = G.timeline({ defaults: { ease: 'power2.out' } });
    if (first) {
      tl.fromTo(globe.fx, { power: 0 }, { power: 1, duration: 2.6, ease: 'power2.inOut' }, 0.3)
        .fromTo(globe.fx, { rise: 80, zoom: 0.78 }, { rise: 0, zoom: 1, duration: 2.4, ease: 'expo.out' }, 0)
        .fromTo(globe.fx, { aurora: 0 }, { aurora: 1, duration: 3, ease: 'power2.out' }, 0)
        .from('.menu, .sound', { opacity: 0, duration: 1.1, stagger: 0.15, clearProps: 'opacity' }, 0.25)
        .from('.stepper', { opacity: 0, duration: 1.1, clearProps: 'opacity' }, 1.1);
    }
    const card = { form: '#formCard', results: '#results', game: '#gameCard' }[step] || '#formCard';
    tl.add(conjure(banner()), 0.15)
      .from(card, { opacity: 0, scale: 0.97, duration: 1.2, clearProps: 'transform,opacity' }, 0.5);
    if (step === 'form') tl.from('#formCard .pane:not([hidden]) > .field', { opacity: 0, duration: 0.9, stagger: 0.1, clearProps: 'opacity' }, 0.75);
    tl.from('#status', { scale: 0, opacity: 0, duration: 0.8, ease: 'back.out(2)', clearProps: 'transform,opacity' }, 1.9);
  }
  function introReveal(first) {
    if (!MOTION) return;
    const tl = G.timeline({ defaults: { ease: 'power2.out' } });
    if (first) {
      tl.fromTo(globe.fx, { rise: 80, zoom: 0.78 }, { rise: 0, zoom: 1, duration: 2.4, ease: 'expo.out' }, 0)
        .fromTo(globe.fx, { aurora: 0 }, { aurora: 1, duration: 3, ease: 'power2.out' }, 0)
        .from('.menu, .sound', { opacity: 0, duration: 1.1, stagger: 0.15, clearProps: 'opacity' }, 0.25);
    }
    tl.add(conjure($('hello'), { each: 0.05 }), 0.2)
      .from('#revealLede', { opacity: 0, duration: 1.1, clearProps: 'opacity' }, 0.7);
    if (!$('revealBtn').hidden) {
      tl.from('#revealBtn', { opacity: 0, scale: 0.92, duration: 0.9, clearProps: 'transform,opacity' }, 1.0)
        .from('#revealHint', { scale: 0, opacity: 0, duration: 0.8, ease: 'back.out(2)', clearProps: 'transform,opacity' }, 1.5);
    }
    if (revealData && revealData.m === 'bad') {      // an invite: nothing to shake for, so what to bring is here already
      tl.add(conjure($('receiver'), { sparks: 5 }), 0.7);
      appear('#revealed > *', { stagger: 0.12, delay: 0.6 });
    }
  }

  let peeking = false;                 // the organiser looking at a match from their own list
  // A peek is a step in the browser's history, so the browser's own Back button (or a swipe back on a phone)
  // returns to the links, as the arrow in the corner does, and does not walk off the site.
  let peekData = null, skipPop = false;
  function openPeek(data) {
    peekData = data;
    try { if (!(history.state && history.state.peek)) history.pushState({ peek: true }, ''); } catch (e) { /* a sandboxed page: stays in place */ }
    peeking = true; openView('reveal', data); peeking = false;
  }
  function leavePeek() {               // going back by a button on the page: take that step out of the history too
    if (!(history.state && history.state.peek)) return;
    skipPop = true;
    try { history.back(); } catch (e) { skipPop = false; }
  }
  window.addEventListener('popstate', e => {
    if (skipPop) { skipPop = false; return; }
    const st = e.state || {};
    if (st.peek && peekData && view === 'setup') { peeking = true; openView('reveal', peekData); peeking = false; }      // Forward, into the peek again
    else if (!st.peek && !st.r && view === 'reveal' && beenHome) openView('setup');                                     // Back, out of it
  });
  // Coming back to this page with the Back button, a browser may show a kept copy of it whose 3D picture has been
  // thrown away, leaving it blank. Start afresh instead: the list and any links made are saved, so nothing is lost.
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  function openView(next, data) {
    const first = !view, prev = view;
    const from = globe.host && globe.host.offsetParent ? globe.host.getBoundingClientRect() : null;
    view = next;
    if (view === 'setup') beenHome = true;
    $('backBtn').hidden = view === 'setup' || !beenHome;      // only for someone who came from their own draw
    document.documentElement.classList.remove('opening');
    const invite = !!data && data.m === 'bad';
    if (view !== 'reveal') { unfollow(); live = null; }
    // The page is dressed for what is on show: an invite is Bad Santa's and a match is Secret Santa's, whichever
    // game this device last organised.
    const bad = view === 'reveal' ? invite : isBad();
    if (L.look) L.look(bad ? 'bad' : 'secret');
    if (MOTION && !first) G.to(globe.fx, { mood: bad ? 1 : 0, duration: 1.2, ease: 'power2.inOut' }); else globe.fx.mood = bad ? 1 : 0;
    for (const id of ['setup', 'reveal', 'broken']) $(id).hidden = id !== view;
    $('about').hidden = $('aboutBad').hidden = view !== 'setup';
    measureStage();
    track('page_view', { page_title: { setup: 'Organise a draw', reveal: invite ? 'A Bad Santa invite' : peeking ? 'A match, peeked at' : 'A match to reveal', broken: 'Broken link' }[view] });
    backToTop();
    if (view === 'reveal') { globe.attach($('globeR')); (invite ? showInvite : showReveal)(data); }
    else if (view === 'setup') {
      globe.attach($('globe'));
      if (MOTION && !first) G.to(globe, { frost: 0, textA: 0, duration: 0.8, ease: 'power2.out', overwrite: true }); else Object.assign(globe, { frost: 0, textA: 0 });
      globe.hold = 0;
      globe.setTags(state.people.map(p => p.name)); renderBudget();
      if (step === 'game') { globe.setTags([]); globe.textA = 1; paintGame(false); }      // back from a peek, mid-game
      else if (step === 'results' && hasOrder()) globe.setTags(state.drawn.order.map((name, i) => `${i + 1}. ${name}`));
    } else globe.attach(null);
    fitCanvas();

    if (MOTION && from && globe.host && prev !== view) {      // the globe glides from where it was
      const to = globe.host.getBoundingClientRect();
      G.fromTo(globe.flip,
        { x: from.left + from.width / 2 - (to.left + to.width / 2), y: from.top + from.height / 2 - (to.top + to.height / 2), s: from.width / to.width },
        { x: 0, y: 0, s: 1, duration: 1.3, ease: 'power3.inOut' });
    }
    if (first) return;                     // the first screen makes its entrance when the page is let in: see arrive()
    if (view === 'setup') introSetup(false); else if (view === 'reveal') introReveal(false);
    focusOn(view === 'reveal' ? $('hello') : view === 'setup' && step === 'results' ? $('resultsTitle') : null);
  }

  // A reveal link carries its match after "#r=". That part is read once, then taken out of the address bar and kept
  // with this tab's history entry instead: it still survives a reload or the back button, but it is no longer on
  // show, saved in the browser's history, or readable by anything that looks at the page's address.
  // The pages that only ever open someone's link: a match, or a Bad Santa invite
  const onLinkPage = () => ['reveal', 'invite'].some(kind => {
    const meta = document.querySelector(`meta[name="santa:${kind}-path"]`);
    return !!meta && location.pathname.startsWith(meta.content);
  });
  function route() {
    const m = location.hash.match(/^#r=(.+)$/);
    let secret = m ? m[1] : null;
    if (m) { try { history.replaceState({ r: secret }, '', location.pathname + location.search); } catch (e) { /* a sandboxed page: it stays put */ } }
    else if (history.state && typeof history.state.r === 'string') secret = history.state.r;
    if (!secret) return openView(onLinkPage() ? 'broken' : 'setup');      // on a page links open, arriving without one means the link was cut short
    try {
      const data = decode(secret);
      const whole = data.m === 'bad' ? Array.isArray(data.n) && data.n.length > 0 : data.g && data.r;
      if (!whole || !(data.b > 0)) throw new Error('incomplete');
      openView('reveal', data);
    } catch (e) { openView('broken'); }
  }

  // ---------- Wiring ----------
  globe.fx.mood = isBad() ? 1 : 0;               // Bad Santa's sky: crimson and magenta instead of green and violet
  setBudget(CURRENCY === 'USD' ? 25 : 20);       // until a saved draft says otherwise
  load();
  if (globe.setType) globe.setType(GLOBE_TYPE);
  $('presets').replaceChildren(...MARKS.map((v, i) => {
    const c = el('button', { type: 'button', className: 'chip', textContent: money(v) });
    c.dataset.v = v; c.style.setProperty('--at', i / (MARKS.length - 1));
    c.onclick = () => { setBudget(v); renderBudget(); changed(); if (MOTION) G.fromTo(c, { scale: 0.86 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1.1, 0.45)' }); };
    return c;
  }));
  shown.budget = budget();
  renderPeople();
  renderBudget();
  paintIcons();
  $('soundBtn').setAttribute('aria-pressed', String(sound.on));

  $('addForm').addEventListener('submit', e => { e.preventDefault(); addNames($('nameInput').value); $('nameInput').value = ''; });
  $('nameInput').addEventListener('paste', e => {
    const text = e.clipboardData && e.clipboardData.getData('text');
    if (text && /\n/.test(text)) { e.preventDefault(); addNames(text); }
  });
  $('clearBtn').onclick = () => { state.people = []; state.exclusions = []; state.examples = false; renderPeople(); changed(); $('nameInput').focus(); };
  $('budget').addEventListener('input', () => { renderBudget(); changed(); });
  $('event').addEventListener('input', () => { renderBudget(); changed(); });
  $('exAdd').onclick = () => {
    const a = $('exA').value, b = $('exB').value;
    if (!a || !b || a === b || apart(a, b) || !canDraw([a, b])) return;      // the pickers never offer these; checked all the same
    state.exclusions.push([a, b]);
    $('exA').value = $('exB').value = '';
    renderPeople(); changed();
  };
  for (const id of ['exA', 'exB']) $(id).addEventListener('change', paintApart);
  for (const tip of document.querySelectorAll('.tip')) {       // tap to open on touch screens; hover and focus are handled in CSS
    tip.addEventListener('click', e => { e.stopPropagation(); tip.setAttribute('aria-expanded', String(tip.getAttribute('aria-expanded') !== 'true')); });
    tip.addEventListener('blur', () => tip.setAttribute('aria-expanded', 'false'));
    document.addEventListener('click', () => tip.setAttribute('aria-expanded', 'false'));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') tip.setAttribute('aria-expanded', 'false'); });
  }
  if (!FINE) $('nameInput').placeholder = tx('names.placeholderShort');      // no Enter key to speak of on a phone, and less room
  // Secret Santa or Bad Santa. Changing game keeps the names and the budget; anything already drawn belongs to the
  // other game, so the card goes back to the form.
  function setMode(next) {
    if (next === state.mode || state.busy) return;
    forget();
    state.keep[state.mode] = { drawn: state.drawn, game: state.game };      // put this game's draw (and any game) aside
    if (step === 'game') leaveGame();
    state.mode = next;
    settle($('headline')); settle($('gamePrompt'));      // should either still be mid-spell
    L.setMode(next);                               // every piece of text that differs between the two
    const back = state.keep[next] || {};
    state.drawn = back.drawn || null; state.game = back.game || null;
    showError('');
    restoreDrawn();                                // the other game's draw, if it still fits the names and budget
    syncPeople(); renderBudget(); save();
    if (MOTION) {
      conjure(banner(), { sweep: 0.7 });
      G.to(globe.fx, { mood: next === 'bad' ? 1 : 0, duration: 1.6, ease: 'power2.inOut' });
    } else globe.fx.mood = next === 'bad' ? 1 : 0;
    if (view === 'setup') globe.emit(14, 0.6, 0.6);
    setStatus(standingHint());
    bell(next === 'bad' ? 1319 : 1760, 0, 0.4, 0.04);
    document.title = tx(next === 'bad' ? 'meta.badTitle' : 'meta.title');
    track('mode_picked', { kind: next === 'bad' ? 'bad_santa' : 'secret_santa' });
    try {                                          // on the live site each game has its own address, in each language
      const here = location.pathname, base = (here.match(/^\/(de|fr|es|it|ro)\//) || ['/'])[0];
      const to = next === 'bad' ? base + 'bad-santa/' : base;
      if (/^https?:$/.test(location.protocol) && (here === base || here === base + 'bad-santa/') && here !== to) history.replaceState(history.state, '', to);
    } catch (e) { /* a sandboxed page: the address stays as it is */ }
  }
  // The menu works from any screen. On a page that only opens someone's link it goes to that game's front page;
  // anywhere else it switches in place.
  for (const opt of document.querySelectorAll('[data-mode]')) opt.onclick = e => {
    e.preventDefault();
    if (view !== 'setup') {
      if (onLinkPage()) { location.assign(opt.getAttribute('href')); return; }
      if (history.state && history.state.peek) leavePeek();
      else { try { history.replaceState(null, '', location.href.split('#')[0]); } catch (err) { /* sandboxed */ } }
      openView('setup');
    }
    if (opt.dataset.mode === state.mode) { bringIntoView($('setup'), 'top'); return; }
    setMode(opt.dataset.mode);
  };
  $('playBtn').onclick = () => startGame(false);
  $('gameBack').onclick = () => showStep('results');
  $('gameUndo').onclick = undoGame;
  $('giftForm').addEventListener('submit', e => { e.preventDefault(); nameGift($('giftInput').value.trim()); });
  $('copyResults').onclick = async () => {        // who got what, as plain text for the group chat
    const g = state.game;
    const lines = g.order.map(name => { const gift = g.gifts.find(x => x.holder === name); return `${name}: ${gift ? giftName(gift) : ''}`; });
    try { await navigator.clipboard.writeText([tx('game.resultsText'), ...lines].join('\n')); setStatus(tx('game.copied')); } catch (e) { /* the list is on screen */ }
  };
  $('drawBtn').onclick = () => startDraw(false);
  $('nextBtn').onclick = () => goPane('budget');
  $('backNames').onclick = () => goPane('names');
  $('toLinks').onclick = () => showStep('results');
  $('againSure').addEventListener('click', e => { if (e.target === $('againSure')) $('againSure').close(); });      // a tap outside the box closes it, choosing nothing
  paintStepper();
  $('againBtn').onclick = () => startDraw(false);
  $('editBtn').onclick = () => showStep('form');
  $('modeLetter').onclick = () => { state.badge = 'letter'; paintBadges(); };
  $('modeIcon').onclick = () => { state.badge = 'icon'; paintBadges(); if (MOTION) G.from('#links .mono', { scale: 0.4, rotation: -40, duration: 0.7, stagger: 0.05, ease: 'back.out(2)', clearProps: 'transform' }); };
  $('backBtn').onclick = () => { leavePeek(); openView('setup'); };
  $('revealBtn').onclick = () => reveal(false);
  $('refreshBtn').onclick = () => {
    track('ideas_refreshed');
    picks.page++; bell(1760, 0, 0.3, 0.03);
    if (MOTION) G.fromTo('#refreshBtn svg', { rotation: 0 }, { rotation: 360, duration: 0.7, ease: 'power3.out' });
    renderIdeas(true);
  };
  $('moreTraits').onclick = () => {                 // two more rows of suggestions, added to the ones already showing
    const showing = () => [...$('traits').querySelectorAll('.chip.offer')].filter(c => !c.hidden);
    const before = new Set(showing());
    picks.rows += 2;
    fitTraits();
    track('suggestions_more');
    const fresh = showing().filter(c => !before.has(c));
    bell(1760, 0, 0.3, 0.03);
    if (MOTION && fresh.length) G.from(fresh, { scale: 0.6, opacity: 0, duration: 0.45, stagger: 0.03, ease: 'back.out(2)', clearProps: 'transform,opacity' });
    if ($('moreTraits').hidden) $('customOpen').focus();      // the button has gone: keep keyboard focus somewhere sensible
  };
  const closeCustom = () => { $('customForm').hidden = true; $('customOpen').hidden = false; fitTraits(); };
  $('customOpen').onclick = () => { $('customOpen').hidden = true; $('customForm').hidden = false; fitTraits(); $('customInput').focus(); };
  $('customInput').addEventListener('keydown', e => { if (e.key === 'Escape') { $('customInput').value = ''; closeCustom(); $('customOpen').focus(); } });
  $('customForm').addEventListener('focusout', () => setTimeout(() => {      // left empty and walked away from: fold it up again
    if (!$('customForm').contains(document.activeElement) && !$('customInput').value.trim()) closeCustom();
  }, 150));
  $('customForm').addEventListener('submit', e => {
    e.preventDefault();
    const label = cap($('customInput').value.trim());
    $('customInput').value = '';
    if (!label || !revealData) return;
    const have = picks.custom.find(c => c.label.toLowerCase() === label.toLowerCase());
    if (have) have.on = true; else picks.custom.unshift({ label, on: true });
    track('interest_picked', { kind: 'own' });
    picks.page = 0; renderChips(); renderIdeas(true);
  });
  let refit = 0;
  window.addEventListener('resize', () => { clearTimeout(refit); refit = setTimeout(fitTraits, 150); });
  $('soundBtn').onclick = () => {
    sound.on = !sound.on;
    $('soundBtn').setAttribute('aria-pressed', String(sound.on));
    if (sound.on) chime([1568, 2093]);
    save();
  };
  for (const a of document.querySelectorAll('a.home')) a.onclick = e => {
    e.preventDefault();
    if (view !== 'setup') track('organise_own_click');
    if (onLinkPage()) { location.assign(revealData && revealData.m === 'bad' ? '/bad-santa/' : '/'); return; }      // from someone's link page, go to the front page
    if (history.state && history.state.peek) leavePeek();
    else { try { history.replaceState(null, '', location.href.split('#')[0]); } catch (err) { /* sandboxed */ } }      // forget the match this tab was showing
    if (view !== 'setup') openView('setup');
  };

  // Silent night: the logo arrives lit, drifts off to dark a few seconds later, and warms up again
  // whenever the cursor's light comes close.
  if (FINE) {
    const mark = document.querySelector('.wordmark');
    let near = 0, asleep = false;
    const paint = () => mark.style.setProperty('--near', (asleep ? near : 1).toFixed(3));
    window.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = mark.getBoundingClientRect();
      const gap = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
      near = Math.max(0, Math.min(1, 1 - (gap - 20) / 230));
      paint();
    }, { passive: true });
    setTimeout(() => {
      asleep = true; mark.classList.add('dozing'); paint();      // a slow fade for the first falling-asleep only
      setTimeout(() => mark.classList.remove('dozing'), 3200);
    }, 4500);
  }

  // Buttons that lean toward the pointer, and a soft light that follows it.
  if (MOTION && FINE) {
    for (const btn of document.querySelectorAll('.cta')) {
      const xTo = G.quickTo(btn, 'x', { duration: 0.5, ease: 'power3' }), yTo = G.quickTo(btn, 'y', { duration: 0.5, ease: 'power3' });
      btn.addEventListener('pointermove', e => { const r = btn.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.16); yTo((e.clientY - r.top - r.height / 2) * 0.3); });
      btn.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    }
    const gx = G.quickTo('#glow', 'x', { duration: 0.7, ease: 'power3' }), gy = G.quickTo('#glow', 'y', { duration: 0.7, ease: 'power3' });
    window.addEventListener('pointermove', e => { gx(e.clientX); gy(e.clientY); }, { passive: true });
    window.addEventListener('pointermove', () => G.to('#glow', { opacity: 1, duration: 1 }), { once: true });
  }

  // ---------- Shaking the phone ----------
  // The accelerometer shakes the globe and the gyroscope tilts it, with no button of ours. Android shares
  // both freely. An iPhone only shares them after a tap, so every tap asks until Apple's one-time prompt has
  // been answered (a touch that turns into a scroll doesn't count as a tap, so that one is tried again).
  // Where the browser shares neither, dragging still works. Add ?debug to the address to see what arrives.
  const needsAsk = typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function';
  const motion = { live: false, state: needsAsk ? 'not asked yet' : 'no permission needed', asking: false, events: 0, mag: 0, peak: 0, t: 0, energy: 0, grav: { x: 0, y: 0, z: 0 } };
  function motionIsLive() {
    if (motion.live) return;
    motion.live = true;
    $('revealHint').textContent = tx('reveal.hintPhone');
    if (view === 'setup' && step === 'form' && !state.busy) setStatus(tx('hint.phoneShake'));
  }
  const askForMotion = () => {
    if (!needsAsk || motion.asking || motion.state === 'granted' || motion.state === 'denied') return;
    motion.asking = true;
    let asked;
    try {
      asked = DeviceMotionEvent.requestPermission();
      if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().catch(() => {});
    } catch (err) { motion.asking = false; return; }
    asked.then(answer => {
      motion.state = answer;
      if (answer === 'granted' && view === 'setup' && step === 'form' && !state.busy) setStatus(tx('hint.nowShake'));
    }).catch(() => { /* not a clean tap: the next one asks again */ }).then(() => { motion.asking = false; });
  };
  for (const type of ['touchend', 'click']) document.addEventListener(type, askForMotion, { capture: true, passive: true });

  window.addEventListener('devicemotion', e => {
    const g = e.accelerationIncludingGravity, a = e.acceleration;
    let x, y, z;
    if (a && a.x !== null && a.x !== undefined) { x = a.x || 0; y = a.y || 0; z = a.z || 0; }
    else if (g && g.x !== null && g.x !== undefined) {      // no gravity-free reading: subtract a slow average instead
      const s = motion.grav;
      s.x += (g.x - s.x) * 0.1; s.y += (g.y - s.y) * 0.1; s.z += (g.z - s.z) * 0.1;
      x = g.x - s.x; y = g.y - s.y; z = g.z - s.z;
    } else return;
    const now = performance.now(), dt = Math.min(0.1, Math.max(0.004, (now - (motion.t || now - 16)) / 1000));
    motion.t = now; motion.events++;
    motion.mag = Math.hypot(x, y, z); motion.peak = Math.max(motion.peak * 0.985, motion.mag);
    if (needsAsk) motion.state = 'granted';
    motionIsLive();
    if (HAS3D) { globe.jolt(x, y, motion.mag, dt); return; }
    motion.energy = motion.energy * Math.exp(-1.8 * dt) + Math.min(6, Math.max(0, motion.mag - 3)) * 700 * dt;      // no 3D: keep count here
    if (motion.energy > 600 && now > (motion.cool || 0) && globe.onShake) { motion.cool = now + 3000; motion.energy = 0; globe.onShake(true); }
  });
  window.addEventListener('deviceorientation', e => {
    if (e.gamma === null || e.gamma === undefined || !HAS3D) return;
    globe.tilt(e.gamma / 35, ((e.beta || 0) - 50) / 45);
  });

  if (/[?&#]debug\b/.test(location.search + location.hash)) {      // a small readout for sorting out a phone that won't shake
    const box = el('pre', { id: 'debugBox' });
    box.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:30;margin:0;padding:8px 10px;font:12px/1.5 ui-monospace,monospace;color:#dff7ee;background:#000c;border-radius:6px;pointer-events:none;white-space:pre';
    document.body.append(box);
    setInterval(() => {
      box.textContent = [
        `secure page: ${window.isSecureContext}   3D: ${HAS3D}`,
        `motion api: ${typeof DeviceMotionEvent !== 'undefined'}   permission: ${motion.state}`,
        `events: ${motion.events}   now: ${motion.mag.toFixed(1)}   peak: ${motion.peak.toFixed(1)} m/s2`,
        `shake energy: ${Math.round(HAS3D ? globe.energy : motion.energy)} / 600   step: ${view}/${step}`,
      ].join('\n');
    }, 250);
  }

  window.addEventListener('hashchange', route);
  route();
  // Links already made, and not changed since, come back after a reload: closing the tab half-way through sending
  // them out loses nothing. (They are rebuilt from the saved draw, so they are the very same links.)
  restoreDrawn();
  publish();      // a game in progress is put back on the relay, should it have lost it
  if (needsAsk && !FINE && view === 'setup') $('status').textContent = tx('hint.tapThenShake');

  // ---------- Arriving ----------
  // Until this point only the logo has been showing (see the top of index.html). Now the names, the globe, the
  // icons and the words are all in place, so the page is let in, once, and makes its entrance. A first-time
  // visitor is behind the welcome curtain instead, and gets the entrance when it lifts.
  const enter = () => { if (view === 'setup') introSetup(true); else if (view === 'reveal') introReveal(true); };
  let arrived = false;
  const arrive = () => {
    if (arrived) return;
    arrived = true;
    const mark = document.querySelector('.barleft'), dim = mark ? getComputedStyle(mark).opacity : 1;      // mid-pulse, as it waited
    document.documentElement.classList.remove('loading');
    if (FIRST_VISIT) return;
    if (MOTION && mark && dim < 1) G.fromTo(mark, { opacity: dim }, { opacity: 1, duration: 0.7, ease: 'power2.out', clearProps: 'opacity' });
    enter();
  };
  if (FIRST_VISIT || !MOTION || !document.fonts || !document.fonts.load) arrive();
  else {      // a moment's grace for the typefaces, so the headline is conjured in its own letters
    const faces = Promise.all(["400 1em 'Grenze'", "400 1em 'Manuale'"].map(f => document.fonts.load(f))).catch(() => {});
    Promise.race([faces, new Promise(done => setTimeout(done, 1200))]).then(arrive);
  }

  // ---------- A welcome for first-time visitors ----------
  // The logo fills with gold while the page's files arrive and snow falls behind it (the filling itself is run
  // by the few lines at the top of the page). Once everything is here the fill tops up and the curtain lifts.
  // Browsers only allow sound after a tap, so the jingle plays on the visitor's first touch of the page.
  if (FIRST_VISIT) {
    const curtain = $('intro'), load = window.santaLoad || {}, began = performance.now();
    let lifted = false;
    const lift = () => {
      if (lifted) return;
      lifted = true; load.over = true;
      try { localStorage.setItem('santa-shuffle-seen', '1'); } catch (e) { /* private window */ }
      const gone = () => { document.documentElement.classList.remove('first'); document.documentElement.style.removeProperty('--fill'); curtain.remove(); };
      if (MOTION) {
        G.to('.intro-logo', { scale: 1.06, duration: 0.9, ease: 'power2.in' });
        G.to(curtain, { opacity: 0, duration: 0.9, ease: 'power2.inOut', onComplete: gone });
      } else gone();
      enter();
    };
    const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise(done => window.addEventListener('load', done, { once: true }));
    Promise.all([loaded, document.fonts && document.fonts.ready]).then(() => setTimeout(() => {
      load.onfull = () => setTimeout(lift, 450);      // full, a beat to glow, then up
      load.ready = true;
    }, Math.max(0, 1400 - (performance.now() - began))));
    setTimeout(lift, 9000);                           // whatever happens, never keep anyone waiting
    window.addEventListener('pointerdown', () => { jingle(1.6); chime([1319, 1568, 2093, 2637]); }, { once: true, capture: true });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { globe.redraw(); centreGlyphs(); });
  requestAnimationFrame(frame);
})();
