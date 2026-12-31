// The guide's search. It reads search.json (every page's text, made by GitHub with each update)
// the first time someone opens it, and searches it in the browser. Nothing is sent anywhere.
(() => {
  // Words players type, and what the guide calls them. Add your own: "typed": ["what the guide says"].
  const SAME = {
    sr: ["soft reserve"], softres: ["soft reserve"], hr: ["hard reserve"], fr: ["free roll"], freeroll: ["free roll"], purple: ["nebula"], stars: ["nebula"], hardres: ["hard reserve"], res: ["reserve"],
    ml: ["master looter"], gm: ["guild master"], ms: ["main spec"], os: ["off spec"], de: ["disenchant"], dis: ["disenchant"],
    ony: ["onyxia"], bd: ["barrow deeps"], hs: ["hyjal summit"], bis: ["reserve"], motd: ["message day"],
    recurring: ["repeat"], recur: ["repeat"], weekly: ["weekly", "repeat"], duplicate: ["duplicates", "same item"], duplicates: ["duplicates", "same item"], dupe: ["duplicates"], dupes: ["duplicates"], copies: ["copies", "duplicates"], reschedule: ["continue", "edit"], extend: ["continue"], lockout: ["continue"],
    vacation: ["away"], holiday: ["away"], absent: ["away"], afk: ["away"], leave: ["away"],
    theme: ["skin"], themes: ["skin"], color: ["skin"], colors: ["skin"], colour: ["skin"], appearance: ["skin"], ui: ["skin", "window"],
    profession: ["crafting"], professions: ["crafting"], recipe: ["recipe", "crafting"], enchanter: ["crafting"],
    gbank: ["guild bank"], gold: ["gold", "bank"], alt: ["character", "another character"], alts: ["character", "another character"], main: ["main"], twink: ["character"],
    rsvp: ["sign up", "answer"], signup: ["signups", "answer"], attend: ["answer", "confirm"], attendance: ["signups"],
    alert: ["notification"], alerts: ["notification"], toast: ["notification"], popup: ["popup", "notification"], popups: ["popup", "notification"],
    bug: ["bug"], error: ["bug", "error"], broken: ["bug", "missing"], issue: ["bug"], update: ["update", "version"], changelog: ["new"], patch: ["version"],
    remove: ["remove", "delete"], group: ["group", "lineup"], groups: ["group", "lineup"], roster: ["lineup", "members"], bench: ["bench"],
    keybind: ["key"], hotkey: ["key"], slash: ["commands"], command: ["commands"], timezone: ["time zone"], tz: ["time zone"],
    demo: ["practice", "try"], tutorial: ["practice", "try"], interactive: ["practice", "try"],
    unlock: ["lock"], cancel: ["cancel"], move: ["move", "drag"], install: ["install"], outsider: ["pug"], nonguild: ["pug"], random: ["pug"], split: ["split"], overfull: ["split"], full: ["full", "split"], bronze: ["forever"], surname: ["last names", "full name"], two: ["two", "several"], multiple: ["several"], 2: ["2", "two", "several"], history: ["drops", "history"], log: ["rolls", "log"], disputed: ["rolls"], dispute: ["rolls"],
  };
  const SKIP = new Set("a an and are as at be but by can do does for from get got have how i if in into is it its me my of on or our so that the their them they this to us was we what when where which who whom why will with would you your".split(" "));

  const slug = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
  const words = s => s.toLowerCase().replace(/[’']/g, "").match(/\+?[\p{L}\p{N}]+/gu) || [];
  const stem = w => { for (const e of ["ing", "ed", "es", "s", "e"]) if (w.endsWith(e) && w.length - e.length >= 3) return w.slice(0, -e.length); return w; };

  // ---- questions in a fold can be linked to: page.html#q-the-question opens it
  const folds = [...document.querySelectorAll("main details:not(.toc, .toc *)")];
  for (const d of folds) d.id ||= "q-" + slug(d.querySelector("summary").textContent);
  const unfold = () => { const d = folds.find(d => d.id === decodeURIComponent(location.hash.slice(1))); if (d) { d.open = true; d.scrollIntoView(); } };
  addEventListener("hashchange", unfold); unfold();

  // ---- the text, cut into sections
  let entries, vocab, loading;
  const load = () => loading ||= fetch(dialog.dataset.index).then(r => { if (!r.ok) throw r.status; return r.json(); }).then(pages => {
    entries = [];
    for (const page of pages) {
      const doc = new DOMParser().parseFromString(page.html, "text/html");
      let now;
      const start = (head, hash, under) => entries.push(now = { head, page: page.title, under, url: page.url + (hash ? "#" + hash : ""), blocks: [], news: page.url.includes("whats-new") });
      start(page.title, "", "");
      let h2 = "";
      const text = e => e.textContent.replace(/\s+/g, " ").trim();
      const walk = parent => {
        for (const e of parent.children) {
          if (/^H[23]$/.test(e.tagName)) { if (e.tagName === "H2") h2 = text(e); start(text(e), e.id, e.tagName === "H3" ? h2 : ""); }
          else if (e.tagName === "DETAILS") {
            const back = now, q = text(e.querySelector("summary"));
            start(q, "q-" + slug(q), "");
            for (const c of e.children) if (c.tagName !== "SUMMARY" && text(c)) now.blocks.push(text(c));
            now = back;
          } else if (e.tagName === "TR") { const t = [...e.children].map(text).filter(Boolean).join(" · "); if (t && !e.querySelector("th")) now.blocks.push(t); }
          else if (/^(P|LI|PRE)$/.test(e.tagName)) { if (text(e)) now.blocks.push(text(e)); }
          else walk(e);
        }
      };
      walk(doc.body);
    }
    entries = entries.filter(e => e.blocks.length);
    vocab = new Set();
    for (const e of entries) {
      e.headWords = words(e.head); e.pageWords = words(e.page + " " + e.under); e.blockWords = e.blocks.map(words);
      for (const w of [...e.headWords, ...e.pageWords, ...e.blockWords.flat()]) vocab.add(w);
    }
  }).catch(err => { loading = null; throw err; });

  // ---- matching: 1 the word itself, less for other endings, beginnings
  const fits = (typed, w) => w === typed ? 1 : stem(w) === stem(typed) ? .9 : typed.length >= 3 && w.startsWith(typed) ? .7 : 0;
  const best = (typed, list) => list.reduce((m, w) => Math.max(m, fits(typed, w)), 0);
  // letters to change, add, drop or swap to get from a to b
  const typos = (a, b) => {
    let p2, p = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const r = [i];
      for (let j = 1; j <= b.length; j++) {
        r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], p2[j - 2] + 1);
      }
      p2 = p; p = r;
    }
    return p[b.length];
  };
  const known = [...Object.keys(SAME)];
  // each typed word -> the ways the guide may say it, every way a list of words
  const ways = typed => {
    const all = SAME[typed] ? SAME[typed].map(words) : [];
    if (!all.some(w => w[0] === typed) && [...vocab].some(w => fits(typed, w))) all.unshift([typed]);
    if (all.length || typed.length < 4) return { list: all.length ? all : [[typed]] };
    const most = typed.length >= 8 ? 2 : 1;
    let near = [], low = most + 1;
    for (const w of [...vocab, ...known]) {
      if (w.length < 3 || Math.abs(w.length - typed.length) > most) continue;
      const n = typos(typed, w);
      if (n < low) { low = n; near = [w]; } else if (n === low && n <= most) near.push(w);
    }
    return near.length ? { list: near.flatMap(w => SAME[w] ? SAME[w].map(words) : [[w]]), read: near.sort((a, b) => a.length - b.length)[0] } : { list: [[typed]] };
  };

  const search = text => {
    const all = [...new Set(words(text))], kept = all.filter(w => !SKIP.has(w)), typed = kept.length ? kept : all;
    const terms = typed.map(t => ({ t, ...ways(t) }));
    const score = (term, list) => Math.max(...term.list.map((way, i) => { const s = way.map(w => best(w, list)); return Math.min(...s) * (i ? .85 : 1); }));
    // a word that is in few sections says more than one that is everywhere, such as "raid"
    for (const t of terms) t.weight = .4 + Math.log(entries.length / (1 + entries.filter(e => score(t, e.headWords) || e.blockWords.some(b => score(t, b))).length)) / 2;
    const found = [];
    for (const e of entries) {
      let sum = 0, hits = 0, bestBlock = 0, blockTop = -1;
      const inBlock = e.blockWords.map(() => 0);
      let headHits = 0;
      for (const term of terms) {
        const h = score(term, e.headWords), p = score(term, e.pageWords);
        let b = 0;
        e.blockWords.forEach((bw, i) => { const s = score(term, bw); if (s) inBlock[i] += s * term.weight * (score(term, bw.slice(0, 3)) ? 1.5 : 1); b = Math.max(b, s); });
        if (h || p || b) hits++;
        if (h) headHits++;
        sum += (h * 10 + p * 4 + b * 3) * term.weight;
      }
      if (!hits) continue;
      inBlock.forEach((s, i) => { if (s > blockTop) { blockTop = s; bestBlock = i; } });
      sum += blockTop * 2 + (headHits === terms.length ? 8 + 4 * headHits / e.headWords.length : 0);
      if (e.news) sum *= .5;
      sum *= (hits / terms.length) ** 2;
      found.push({ e, sum, hits, block: e.blocks[bestBlock] });
    }
    return { terms, results: found.filter(f => f.hits >= terms.length * .6).sort((a, b) => b.sum - a.sum).slice(0, 8), read: terms.some(t => t.read) ? text.toLowerCase().replace(/[\p{L}\p{N}]+/gu, w => terms.find(t => t.t === w)?.read || w) : "" };
  };

  // ---- the box
  const dialog = document.getElementById("search"), input = dialog.querySelector("input"), list = dialog.querySelector("ul"), note = dialog.querySelector("p");
  const button = document.getElementById("open-search");
  button.hidden = false;
  const make = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
  // the text with the words that were found marked, cut around the first one
  const marked = (text, terms, cut) => {
    const looks = terms.flatMap(t => t.list.flat());
    const hit = w => looks.some(l => fits(l, w.toLowerCase().replace(/[’']/g, "")));
    if (cut && text.length > 150) {
      let at = 0; for (const m of text.matchAll(/\+?[\p{L}\p{N}’']+/gu)) if (hit(m[0])) { at = m.index; break; }
      const from = at < 90 ? 0 : text.lastIndexOf(" ", at - 50) + 1;
      let to = from + 150; if (to < text.length) to = text.lastIndexOf(" ", to);
      text = (from ? "… " : "") + text.slice(from, to) + (to < text.length ? " …" : "");
    }
    const out = []; let last = 0;
    for (const m of text.matchAll(/\+?[\p{L}\p{N}’']+/gu)) if (hit(m[0])) { out.push(text.slice(last, m.index), make("mark", "", m[0])); last = m.index + m[0].length; }
    return [...out, text.slice(last)];
  };
  let picked = 0;
  const pick = n => {
    const rows = [...list.querySelectorAll("a")];
    if (!rows.length) { input.removeAttribute("aria-activedescendant"); return; }
    picked = (n + rows.length) % rows.length;
    rows.forEach((r, i) => r.setAttribute("aria-selected", i === picked));
    rows[picked].scrollIntoView({ block: "nearest" });
    input.setAttribute("aria-activedescendant", rows[picked].id);
  };
  const HINT = note.textContent;
  const show = () => {
    const text = input.value.trim();
    list.replaceChildren();
    if (!text) { note.textContent = HINT; note.hidden = false; return pick(0); }
    if (!entries) { note.textContent = "Loading…"; note.hidden = false; return; }
    const { terms, results, read } = search(text);
    note.hidden = results.length > 0 && !read;
    note.textContent = results.length ? `Showing results for “${read}”.` : "Nothing found. Try fewer or simpler words.";
    results.forEach(({ e, block }, i) => {
      const a = make("a", "", make("strong", "", ...marked(e.head, terms)), make("small", "", e.head === e.page ? "Page" : [e.page, e.under].filter(Boolean).join(" › ")), make("span", "", ...marked(block, terms, true)));
      a.href = e.url; a.id = "result-" + i; a.setAttribute("role", "option"); a.tabIndex = -1;
      a.addEventListener("pointermove", () => { if (picked !== i) pick(i); });
      list.append(make("li", "", a)); list.lastChild.setAttribute("role", "none");
    });
    pick(0);
  };
  const open = () => {
    if (dialog.open) return;
    dialog.showModal(); input.select(); show();
    load().then(show, () => { note.textContent = "Search couldn't load. Check your connection and try again."; note.hidden = false; });
  };
  button.addEventListener("click", open);
  input.addEventListener("input", show);
  input.addEventListener("keydown", e => {
    if (e.key === "Escape") { e.preventDefault(); dialog.close(); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); pick(picked + (e.key === "ArrowDown" ? 1 : -1)); }
    else if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); list.querySelectorAll("a")[picked]?.click(); }
  });
  dialog.addEventListener("click", e => { if (e.target === dialog || e.target.closest("a, .close")) dialog.close(); });
  addEventListener("keydown", e => {
    const typing = e.target.closest?.("input, textarea, [contenteditable]");
    if ((e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) || (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey))) { e.preventDefault(); open(); }
  });
})();
