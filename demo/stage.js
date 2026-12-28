// Runs an addon in a <canvas>: EasyDraft's stand-in and renderer, compiled for the browser.
//   const stage = await EasyDraftStage.start(canvas, { base: "demo/", scene: "raider", view: () => ({...}) });
// The engine and the addon are downloaded once a page, on the first start; every stage on the page is
// its own copy of the addon, so what is done in one doesn't show in another.
"use strict";
(() => {
  // Some hosts unpack a .gz file on the way: then it is used as it comes.
  const gunzip = async bytes => {
    const b = new Uint8Array(bytes);
    return b[0] === 0x1f && b[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : bytes;
  };
  const downloads = {};

  // The compiled engine and the unpacked files, with progress from 0 to 1.
  // asText: from engine.wasm.txt and pack.txt, the same files in base64, for a host that won't serve .gz files.
  // version: added to the addresses, so a page never mixes an old file with a new one.
  function download(base, onProgress, asText, version) {
    const d = downloads[base] ??= { got: 0, total: 1, watch: new Set() };
    if (onProgress) d.watch.add(onProgress);
    const tell = () => d.watch.forEach(f => f(Math.min(1, d.got / d.total)));
    const counted = async name => {
      const r = await fetch(base + name + (version ? "?v=" + version : ""));
      if (!r.ok) throw new Error(`${name}: ${r.status}`);
      d.total += Number(r.headers.get("Content-Length")) || 0;
      const count = new TransformStream({ transform(part, c) { d.got += part.byteLength; tell(); c.enqueue(part); } });
      const whole = new Response(r.body.pipeThrough(count));
      return gunzip(asText ? Uint8Array.from(atob(await whole.text()), c => c.charCodeAt(0)).buffer : await whole.arrayBuffer());
    };
    const kind = asText ? ".txt" : ".gz";
    d.done ??= (async () => {
      const [wasm, pack] = await Promise.all([counted("engine.wasm" + kind).then(b => WebAssembly.compile(b)), counted("pack" + kind)]);
      const bytes = new Uint8Array(pack), end = bytes.indexOf(10);
      let at = end + 1;
      const files = Object.entries(JSON.parse(new TextDecoder().decode(bytes.subarray(0, end)))).map(([path, size]) => [path, bytes.subarray(at, at += size)]);
      return { wasm, files };
    })();
    d.done.catch(() => delete downloads[base]); // try again on the next start
    return d.done;
  }

  class Stage {
    static async start(canvas, options) {
      const { base = "", asText = false, version, onProgress } = options;
      const { wasm, files } = await download(base, onProgress, asText, version);
      const engine = await EasyDraftEngine({
        instantiateWasm: (imports, done) => { WebAssembly.instantiate(wasm, imports).then(i => done(i, wasm)); return {}; },
        print: () => {}, printErr: t => { if (!t.startsWith("chat ")) console.warn("[addon]", t); },
      });
      for (const [path, data] of files) {
        engine.FS.mkdirTree(path.slice(0, path.lastIndexOf("/")));
        engine.FS.writeFile(path, data);
      }
      engine.FS.mkdirTree("/game");
      return new Stage(engine, canvas, options);
    }

    // options: scene; width, height (UI units shown); unit (CSS pixels per UI unit); background [r, g, b];
    // onState(text): what the scene's state() says, after every change.
    constructor(engine, canvas, options) {
      this.engine = engine; this.canvas = canvas; this.options = options;
      this.ctx = canvas.getContext("2d", { alpha: false });
      this.field = Object.assign(document.createElement("input"), { type: "text", autocomplete: "off", spellcheck: false, tabIndex: -1 });
      this.field.setAttribute("aria-label", "Text in the window");
      this.field.setAttribute("autocapitalize", "off");
      // 16px: a phone zooms the page to a smaller field.
      this.field.style.cssText = "position:absolute;width:1px;height:1px;padding:0;border:0;opacity:0;font-size:16px;pointer-events:none";
      canvas.after(this.field);
      this.listen();
      this.restart(options.scene);
    }

    call(name, type, ...args) {
      return this.engine.ccall("stage_" + name, type, args.map(a => typeof a === "string" ? "string" : typeof a === "boolean" ? "boolean" : "number"), args);
    }

    // Start a scene from the beginning.
    restart(scene = this.scene) {
      const { width, height, unit, background: [r, g, b] } = this.options;
      // Past 2 it only gets slower, not visibly sharper.
      const ratio = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
      this.scene = scene;
      this.perUnit = unit * ratio;
      this.canvas.width = Math.round(width * this.perUnit);
      this.canvas.height = Math.round(height * this.perUnit);
      this.canvas.style.aspectRatio = `${this.canvas.width} / ${this.canvas.height}`;
      const wrong = this.call("start", "string", `/scenes/${scene}.lua`, this.canvas.width, this.canvas.height, this.perUnit, r << 16 | g << 8 | b);
      if (wrong) throw new Error(wrong);
      this.last = performance.now();
      this.after();
      const problems = this.call("problems", "string").split("\n").filter(p => p.startsWith("error"));
      if (problems.length) console.warn(problems.join("\n"));
    }

    // Draw what changed, now: called after every click, move and key, and on every frame while in sight.
    draw() {
      const now = performance.now();
      const elapsed = Math.min(0.1, (now - this.last) / 1000);
      this.last = now;
      let p = this.call("frame", "number", elapsed);
      if (!p) return false;
      let at = this.call("parts", "number") >> 2;
      const parts = this.engine.HEAP32.slice(at + 1, at + 1 + 4 * this.engine.HEAP32[at]);
      for (let i = 0; i < parts.length; i += 4) {
        const [l, t, r, b] = parts.subarray(i, i + 4), size = (r - l) * (b - t) * 4;
        this.ctx.putImageData(new ImageData(new Uint8ClampedArray(this.engine.HEAPU8.buffer, p, size), r - l, b - t), l, t);
        p += size;
      }
      return true;
    }

    after() {
      const state = this.call("call", "string", "state"); // it may tidy up what is drawn next
      this.draw();
      this.options.onState?.(state);
    }

    // Run one of the scene's own functions.
    run(name) { const r = this.call("call", "string", name); this.after(); return r; }

    // Where something the scene names is, in CSS pixels in the canvas, or null.
    place(name) {
      const p = this.call("place", "string", name);
      if (!p) return null;
      const k = this.canvas.clientWidth / this.canvas.width, [x, y, w, h] = p.split(" ").map(v => v * k);
      return { x, y, w, h };
    }

    listen() {
      const c = this.canvas, on = (el, type, f, o) => el.addEventListener(type, f, o);
      const at = e => {
        const r = c.getBoundingClientRect();
        return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height];
      };
      // ------------------------------------------------ mouse
      let held = false;
      on(c, "mousedown", e => {
        if (e.button === 1) return;
        e.preventDefault(); // keeps the focus where it is until the click is done
        held = true;
        this.call("down", null, ...at(e), e.button === 2);
        this.after();
      });
      on(window, "mouseup", e => {
        if (!held) return;
        held = false;
        this.call("up", null, ...at(e));
        this.focus();
        this.after();
      });
      on(window, "mousemove", e => {
        if (e.target !== c && !held) return;
        this.call("move", null, ...at(e));
        c.style.cursor = this.call("clickable", "boolean") ? "pointer" : "default";
        this.moved = true;
      });
      on(c, "mouseleave", () => { if (!held) { this.call("leave", null); this.moved = true; } });
      on(c, "contextmenu", e => e.preventDefault());
      on(c, "wheel", e => {
        if (e.ctrlKey) return;
        // A notch is about 100 pixels in most browsers; the addon scrolls a list by whole notches.
        const lines = e.deltaMode === 1 ? e.deltaY / 3 : e.deltaY / 100;
        if (this.call("wheel", "boolean", ...at(e), -lines)) { e.preventDefault(); this.moved = true; }
      }, { passive: false });

      // ------------------------------------------------ touch: tap, hold for a right-click, drag to scroll,
      // sideways to pick up what can be dragged (up and down stays scrolling)
      let t = null, hold, away;
      const end = () => { clearTimeout(hold); t = null; };
      on(c, "touchstart", e => {
        clearTimeout(away);
        if (e.touches.length > 1) return end();
        const p = e.touches[0];
        t = { x: p.clientX, y: p.clientY, last: p.clientY, at: at(p) };
        hold = setTimeout(() => {
          if (!t) return;
          t.done = true;
          this.call("down", null, ...t.at, true);
          this.call("up", null, ...t.at);
          this.call("leave", null);
          this.after();
        }, 500);
      }, { passive: true });
      on(c, "touchmove", e => {
        if (!t) return;
        const p = e.touches[0];
        if (t.drag) { e.preventDefault(); this.call("move", null, ...at(p)); t.at = at(p); this.moved = true; return; }
        const [dx, dy] = [p.clientX - t.x, p.clientY - t.y];
        if (!t.scroll && !t.done && Math.hypot(dx, dy) < 8) return;
        clearTimeout(hold);
        if (!t.scroll && !t.done && Math.abs(dx) > Math.abs(dy) && this.call("drags", "boolean", ...t.at)) {
          e.preventDefault();
          t.drag = true;
          this.call("down", null, ...t.at, false);
          this.call("move", null, ...at(p));
          t.at = at(p);
          this.moved = true;
          return;
        }
        if (t.done) { e.preventDefault(); return; }
        // 40 units a notch: the list follows the finger. At its end the page scrolls instead.
        const units = (p.clientY - t.last) * c.width / c.clientWidth / this.perUnit;
        const moved = this.call("wheel", "boolean", ...t.at, units / 40);
        if (!t.scroll && !moved) return end();
        t.scroll = true; t.last = p.clientY; this.moved = true;
        e.preventDefault();
      }, { passive: false });
      on(c, "touchend", e => {
        if (!t) return;
        e.preventDefault(); // no mouse events after it
        const { at, scroll, done, drag } = t;
        end();
        if (drag) {
          this.call("up", null, ...at);
          this.call("leave", null);
          this.after();
          return;
        }
        if (done) return;
        if (!scroll) {
          this.call("down", null, ...at, false);
          this.call("up", null, ...at);
          this.focus();
          this.after();
        }
        // The tooltip of what was tapped stays a moment.
        away = setTimeout(() => { this.call("leave", null); this.moved = true; }, scroll ? 0 : 1800);
      }, { passive: false });
      on(c, "touchcancel", () => { if (t?.drag) this.call("up", null, -1, -1); end(); });

      // ------------------------------------------------ typing, through a real field so phones show a keyboard
      const f = this.field;
      const typed = () => { this.call("type", null, f.value, [...f.value.slice(0, f.selectionStart ?? f.value.length)].length); this.after(); };
      on(f, "input", () => { typed(); const kept = this.typing(); if (kept !== null && kept !== f.value) f.value = kept; });
      on(f, "keyup", typed);
      on(f, "keydown", e => {
        if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); this.call("key", null, e.key); this.focus(); this.after(); }
      });
      on(f, "blur", () => { if (this.typing() !== null) { this.call("key", null, ""); this.after(); } });

      // ------------------------------------------------ time, only while in sight
      let changed = false, told = 0;
      const tick = () => {
        if (!this.seen) return;
        // What changes by itself, such as a timer, is told about twice a second.
        if (this.moved) { this.moved = false; this.after(); } else changed = this.draw() || changed;
        if (changed && performance.now() - told > 500) { changed = false; told = performance.now(); this.after(); }
        requestAnimationFrame(tick);
      };
      new IntersectionObserver(([e]) => {
        const was = this.seen;
        this.seen = e.isIntersecting;
        if (this.seen && !was) { this.last = performance.now(); tick(); }
      }).observe(c);
    }

    // The text of the edit box in use, or null without one (as a string, a null would come back empty).
    typing() { return this.call("typing", "number") ? this.call("typing", "string") : null; }

    // Give the hidden field the keyboard while an edit box in the window has the focus.
    focus() {
      const text = this.typing(), f = this.field;
      if (text === null) { if (document.activeElement === f) f.blur(); return; }
      f.value = text;
      f.style.top = this.canvas.offsetTop + "px"; f.style.left = this.canvas.offsetLeft + "px";
      f.focus({ preventScroll: true });
      f.setSelectionRange(text.length, text.length);
      this.call("type", null, text, [...text].length);
    }
  }
  window.EasyDraftStage = Stage;
})();
