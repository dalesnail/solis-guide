// The guide's "Try it yourself" boxes: real Solis windows to click in. A box is a paragraph in a page:
//   **Try it yourself.** What there is to try.
//   {: .try data-demo="raider"}
// This adds its button. The window is downloaded when it's pressed, once a page, and opens in the box.
// Who you are, the steps and what counts as done come from the scene in the Solis repo (design/web/<name>.lua).
// Made by tools/webdemo in the Solis repo: change it there.
"use strict";
(() => {
  const me = document.currentScript, BASE = new URL(".", me.src).href, version = me.dataset.version;
  // How big each scene's window is, in the game's units, with 4 to spare on every side.
  const SIZES = { aboutme: [328, 478], loot: [384, 500] }, SIDE = [488, 478];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const button = (cls, text, press) => { const b = el("button", cls, text); b.type = "button"; b.onclick = press; return b; };
  const scripts = {};
  const script = name => scripts[name] ??= new Promise((ok, fail) => {
    const s = el("script");
    s.src = `${BASE}${name}?v=${version}`;
    s.onload = ok;
    s.onerror = () => { delete scripts[name]; s.remove(); fail(new Error(name)); };
    document.head.append(s);
  });

  for (const about of document.querySelectorAll("[data-demo]")) {
    const scene = about.dataset.demo, [W, H] = SIZES[scene] || SIDE;
    const box = el("div", "demo"), start = button("start", "Open the window", open);
    box.style.setProperty("--w", W * 1.3 + "px"); // past that it only looks blown up
    about.before(box);
    box.append(about, start);

    async function open() {
      start.disabled = true;
      start.textContent = "Loading";
      const live = el("div", "live"), screen = el("div", "screen"), side = el("div", "side"), canvas = el("canvas");
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", "A Solis window you can click in");
      screen.append(canvas);
      live.append(screen, side);
      try {
        await Promise.all([script("engine.js"), script("stage.js")]);
        // In place but unseen until it has drawn, so the page moves once.
        live.style.cssText = "position:absolute;visibility:hidden;left:0;right:0";
        box.append(live);
        const list = el("ol"), finished = el("p", "finished", "That's all of it. Keep playing, nothing here is real.");
        const shut = button("start", "Open the window again", () => stage.run("open"));
        shut.hidden = finished.hidden = true;
        const onState = s => {
          shut.hidden = s !== "closed";
          if (s !== "closed") [...list.children].forEach((li, i) => li.classList.toggle("done", s[i] === "1"));
          finished.hidden = !list.children.length || [...list.children].some(li => !li.classList.contains("done"));
        };
        const stage = await EasyDraftStage.start(canvas, {
          base: BASE, version, scene: "web/" + scene, width: W, height: H, unit: canvas.clientWidth / W, background: [8, 13, 24], onState,
          onProgress: p => { if (p < 1) start.textContent = `Loading ${Math.round(p * 100)}%`; },
        });
        box.stage = stage;
        for (const step of stage.run("steps").split("\n")) list.append(el("li", "", step));
        side.append(list, finished);
        if (matchMedia("(pointer: coarse)").matches) {
          if (/right-click/i.test(list.textContent)) side.append(el("p", "", "On a phone, press and hold to right-click."));
          if (/\bdrag\b/i.test(list.textContent)) side.append(el("p", "", "To drag, start sideways. Up and down scrolls."));
        }
        const row = el("div", "row");
        row.append(
          button("", "Start over", () => { for (const li of list.children) li.classList.remove("done"); stage.restart(); }),
          button("", "Close", () => { live.hidden = true; start.hidden = false; start.focus(); }));
        side.append(row);
        screen.append(shut);
        live.style.cssText = "";
        start.hidden = true;
        start.disabled = false;
        start.textContent = "Open the window";
        start.onclick = () => { live.hidden = false; start.hidden = true; };
        stage.after();
      } catch (e) {
        console.error(e);
        live.remove();
        start.disabled = false;
        start.textContent = "Couldn't load. Try again";
      }
    }
  }
})();
