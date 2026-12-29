/* ==========================================================
   Joyería Fina by Verónica — script.js
   Vanilla JS · sin dependencias · todo degrada con gracia
   ========================================================== */
(() => {
  "use strict";

  /* ---- Número de WhatsApp (única constante, formato 52 + 10 dígitos) ---- */
  const WHATSAPP = "527444522913";

  const root = document.documentElement;
  root.classList.add("js");

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const smooth = (t) => t * t * (3 - 2 * t);
  const safe = (fn) => { try { fn(); } catch (e) { if (window.console) console.warn(e); } };

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const desktopMQ = matchMedia("(min-width: 1024px)");
  let vw = innerWidth, vh = innerHeight;
  const state = { ready: false };
  const ptr = { x: -9999, y: -9999, nx: 0, ny: 0 };

  /* ---------------- WhatsApp ---------------- */
  const waLink = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg || "")}`;
  function setupWA() {
    const els = $$("[data-wa]");
    if (!WHATSAPP) {
      els.forEach((e) => e.classList.add("wa-off"));
      const sub = $("#waSubmit"); if (sub) sub.classList.add("wa-off");
      const st = $("#formStatus"); if (st) st.textContent = "Pronto activaremos WhatsApp.";
      return;
    }
    els.forEach((a) => {
      a.href = waLink(a.dataset.msg || "");
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  /* ---------------- Revelado con respaldo ---------------- */
  const revealEls = $$("[data-reveal]");
  const showEl = (el) => el.classList.add("is-in");
  function sweep() {
    revealEls.forEach((el) => {
      if (el.classList.contains("is-in")) return;
      if (el.hasAttribute("data-hero") && !state.ready) return;
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      if (r.top < vh * 0.92 && r.bottom > 0) showEl(el);
    });
  }
  function setupReveal() {
    if (reduced || !("IntersectionObserver" in window)) {
      revealEls.forEach(showEl);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        if (e.target.hasAttribute("data-hero") && !state.ready) return;
        showEl(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach((el) => io.observe(el));
    let q = false;
    const queue = () => { if (q) return; q = true; requestAnimationFrame(() => { q = false; sweep(); }); };
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    setTimeout(sweep, 2000);
    setTimeout(sweep, 4000);
  }

  /* ---------------- Cargador ---------------- */
  function ready() {
    if (state.ready) return;
    state.ready = true;
    document.body.classList.add("is-ready");
    sweep();
  }
  function setupLoader() {
    const el = $("#loader");
    const num = $("#loaderNum");
    if (!el) { ready(); return; }
    const MIN = 1400, MAX = 1900;
    const t0 = performance.now();
    let done = false, loaded = document.readyState === "complete";
    addEventListener("load", () => { loaded = true; });
    const count = () => {
      const p = Math.min((performance.now() - t0) / MIN, 1);
      if (num) num.textContent = Math.round(easeIO(p) * 100);
      if (!done && p < 1) requestAnimationFrame(count);
    };
    count();
    const go = () => {
      if (done) return;
      done = true;
      if (num) num.textContent = "100";
      el.classList.add("is-out");
      setTimeout(ready, 350);
      setTimeout(() => { el.classList.add("is-gone"); }, 1000);
    };
    setTimeout(() => { if (loaded) go(); else addEventListener("load", go, { once: true }); }, MIN);
    setTimeout(go, MAX);
  }

  /* ---------------- Destellos ---------------- */
  function setupSparkles() {
    const NS = "http://www.w3.org/2000/svg";
    $$("[data-sparkles]").forEach((c) => {
      const n = parseInt(c.dataset.sparkles, 10) || 6;
      for (let i = 0; i < n; i++) {
        const s = document.createElementNS(NS, "svg");
        s.setAttribute("class", "spark");
        s.setAttribute("aria-hidden", "true");
        const u = document.createElementNS(NS, "use");
        u.setAttribute("href", "#sp");
        s.appendChild(u);
        const size = 8 + Math.random() * 16;
        s.style.width = s.style.height = size + "px";
        s.style.left = (4 + Math.random() * 90) + "%";
        s.style.top = (4 + Math.random() * 90) + "%";
        s.style.setProperty("--dur", (2.4 + Math.random() * 1.8).toFixed(2) + "s");
        s.style.setProperty("--del", (-Math.random() * 4).toFixed(2) + "s");
        c.appendChild(s);
      }
    });
  }

  /* ---------------- Polvo de oro (canvas) ---------------- */
  const dusts = [];
  function initDust(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dark = canvas.dataset.tone === "dark";
    const baseCount = parseInt(canvas.dataset.count, 10) || 26;
    const basePetals = parseInt(canvas.dataset.petals, 10) || 0;
    const d = { canvas, ctx, dark, visible: false, W: 0, H: 0, parts: [], petals: [], baseCount, basePetals };
    const build = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      d.W = canvas.clientWidth; d.H = canvas.clientHeight;
      if (!d.W || !d.H) return;
      canvas.width = d.W * dpr; canvas.height = d.H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const big = vw >= 768;
      const n = big ? Math.round(baseCount * 2.46) : baseCount;
      const pn = basePetals ? (big ? Math.min(14, basePetals + 4) : basePetals) : 0;
      d.parts = Array.from({ length: n }, () => ({
        x: Math.random() * d.W, y: Math.random() * d.H,
        r: 1 + Math.random() * 2, vy: 6 + Math.random() * 14,
        ph: Math.random() * 6.28, tw: 1 + Math.random() * 2.2, sw: 0.4 + Math.random() * 0.8
      }));
      d.petals = Array.from({ length: pn }, () => ({
        x: Math.random() * d.W, y: Math.random() * d.H,
        rx: 5 + Math.random() * 4, ry: 2.4 + Math.random() * 2,
        vx: 8 + Math.random() * 10, vy: 14 + Math.random() * 14,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 1.6, ph: Math.random() * 6.28
      }));
      if (reduced) draw(d, 0, 0);
    };
    d.build = build;
    build();
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((en) => { d.visible = en[0].isIntersecting; }, { rootMargin: "100px" }).observe(canvas);
    } else d.visible = true;
    dusts.push(d);
  }
  function draw(d, dt, now) {
    const { ctx, W, H, dark } = d;
    if (!W || !H) return;
    ctx.clearRect(0, 0, W, H);
    const rect = d.canvas.getBoundingClientRect();
    const px = ptr.x - rect.left, py = ptr.y - rect.top;
    const col = dark ? "235,208,143" : "201,162,77";
    for (const p of d.parts) {
      p.y -= p.vy * dt;
      p.x += Math.sin(p.ph + now * p.sw) * 0.18;
      if (p.y < -6) { p.y = H + 6; p.x = Math.random() * W; }
      const dx = p.x - px, dy = p.y - py, dist = Math.hypot(dx, dy);
      if (dist < 90 && dist > 0.1) { const f = (90 - dist) * 0.04; p.x += (dx / dist) * f; p.y += (dy / dist) * f; }
      const a = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(now * p.tw + p.ph));
      ctx.fillStyle = `rgba(${col},${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
    }
    ctx.fillStyle = dark ? "rgba(196,104,106,.55)" : "rgba(242,181,176,.7)";
    for (const p of d.petals) {
      p.x += (p.vx + Math.sin(p.ph + now) * 6) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      if (p.y > H + 12 || p.x > W + 12) { p.y = -12; p.x = Math.random() * W * 0.8 - 20; }
      const dx = p.x - px, dy = p.y - py, dist = Math.hypot(dx, dy);
      if (dist < 90 && dist > 0.1) { const f = (90 - dist) * 0.04; p.x += (dx / dist) * f; p.y += (dy / dist) * f; }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.beginPath(); ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, 6.2832); ctx.fill();
      ctx.restore();
    }
  }

  /* ---------------- Torus 3D ---------------- */
  function buildTorus() {
    const ring = $("#torusRing"), torus = $("#torus");
    if (!ring || !torus) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 36; i++) {
      const e = document.createElement("i");
      e.style.setProperty("--i", i);
      frag.appendChild(e);
    }
    ring.appendChild(frag);
    torus.classList.add("is-3d");
  }

  /* ---------------- Manifiesto palabra por palabra ---------------- */
  let words = [];
  function splitWords() {
    const p = $("#manifestP");
    if (!p) return;
    const walk = (node, key) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((s) => {
            if (!s) return;
            if (/^\s+$/.test(s)) frag.appendChild(document.createTextNode(s));
            else {
              const sp = document.createElement("span");
              sp.className = "w" + (key ? " key" : "");
              sp.textContent = s;
              frag.appendChild(sp);
            }
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n, key || n.classList.contains("key"));
      });
    };
    walk(p, false);
    words = $$(".w", p);
    if (reduced) words.forEach((w) => w.classList.add("on"));
  }

  /* ---------------- Galería ---------------- */
  const gal = $("#coleccion"), rail = $("#rail");
  const galCur = $("#galCur"), galBar = $("#galBar");
  let pinned = false, galDist = 0;
  function setupGallery() {
    if (!gal || !rail) return;
    const want = desktopMQ.matches && !reduced;
    if (want !== pinned) { pinned = want; gal.classList.toggle("is-pinned", pinned); rail.scrollLeft = 0; }
    if (pinned) {
      rail.style.transform = "translate3d(0,0,0)";
      galDist = Math.max(0, rail.scrollWidth - innerWidth);
      gal.style.height = (innerHeight + galDist) + "px";
    } else {
      gal.style.height = "";
      rail.style.transform = "";
    }
  }
  function setGalUI(idx, p) {
    if (galCur) galCur.textContent = String(idx).padStart(2, "0");
    if (galBar) galBar.parentElement.style.setProperty("--gp", clamp(p).toFixed(3));
    if (galBar) galBar.style.setProperty("--gp", clamp(p).toFixed(3));
  }
  function updateRailMobile() {
    if (pinned || !rail) return;
    const panels = $$(".panel[data-i]", rail);
    const c = rail.getBoundingClientRect();
    const mid = c.left + c.width / 2;
    let best = 0, bd = 1e9;
    panels.forEach((p, i) => {
      const r = p.getBoundingClientRect();
      const dd = Math.abs(r.left + r.width / 2 - mid);
      if (dd < bd) { bd = dd; best = i; }
    });
    panels.forEach((p, i) => p.classList.toggle("is-active", i === best));
    const max = rail.scrollWidth - rail.clientWidth;
    setGalUI(best + 1, max > 0 ? rail.scrollLeft / max : 0);
  }

  /* ---------------- Marquesina ---------------- */
  const marq = [];
  function setupMarquee() {
    const wrap = $(".marquee");
    if (!wrap || reduced) return;
    wrap.classList.add("is-js");
    $$("[data-marquee]", wrap).forEach((t) => {
      const m = { t, dir: parseInt(t.dataset.marquee, 10), pos: 0, half: 0, hover: false };
      t.parentElement.addEventListener("mouseenter", () => { m.hover = true; });
      t.parentElement.addEventListener("mouseleave", () => { m.hover = false; });
      marq.push(m);
    });
    measureMarquee();
  }
  function measureMarquee() {
    marq.forEach((m) => {
      m.half = m.t.scrollWidth / 2;
      if (m.dir > 0 && m.pos === 0) m.pos = -m.half;
    });
  }

  /* ---------------- Encabezado, menú, FAQ, acordeón, formulario ---------------- */
  const header = $("#header");
  function setupMenu() {
    const burger = $("#burger"), menu = $("#menu");
    if (!burger || !menu) return;
    const set = (open) => {
      document.body.classList.toggle("menu-open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      menu.setAttribute("aria-hidden", String(!open));
    };
    burger.addEventListener("click", () => set(!document.body.classList.contains("menu-open")));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => set(false)));
    addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
    desktopMQ.addEventListener && desktopMQ.addEventListener("change", () => set(false));
  }
  function setupFaq() {
    const items = $$(".faq__item");
    items.forEach((it) => {
      const b = $("button", it);
      b.addEventListener("click", () => {
        const open = !it.classList.contains("is-open");
        items.forEach((o) => { o.classList.remove("is-open"); $("button", o).setAttribute("aria-expanded", "false"); });
        if (open) { it.classList.add("is-open"); b.setAttribute("aria-expanded", "true"); }
      });
    });
  }
  function setupMoments() {
    const list = $("#moments");
    if (!list) return;
    const items = $$(".moment", list);
    items.forEach((it) => {
      const b = $(".moment__head", it);
      b.addEventListener("click", () => {
        if (desktopMQ.matches) return;
        const open = !it.classList.contains("is-open");
        items.forEach((o) => { o.classList.remove("is-open"); $(".moment__head", o).setAttribute("aria-expanded", "false"); });
        if (open) { it.classList.add("is-open"); b.setAttribute("aria-expanded", "true"); }
      });
    });
    if (!desktopMQ.matches && items[0]) {
      items[0].classList.add("is-open");
      $(".moment__head", items[0]).setAttribute("aria-expanded", "true");
    }
    // Vista previa que sigue al cursor (escritorio)
    const prev = $("#momPreview");
    if (!prev || !fine || reduced) return;
    const imgs = $$("img", prev);
    list.addEventListener("pointerenter", () => { if (desktopMQ.matches) prev.classList.add("is-on"); });
    list.addEventListener("pointerleave", () => prev.classList.remove("is-on"));
    items.forEach((it) => it.addEventListener("pointerenter", () => {
      const k = parseInt(it.dataset.img, 10);
      imgs.forEach((im, i) => im.classList.toggle("is-on", i === k));
    }));
    prevState.el = prev;
  }
  const prevState = { el: null, x: 0, y: 0, rot: 0 };

  function setupForm() {
    const form = $("#waForm");
    if (!form) return;
    const nombre = $("#f-nombre"), err = $("#err-nombre"), status = $("#formStatus");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = nombre.value.trim();
      if (!name) {
        err.textContent = "Cuéntanos tu nombre para poder saludarte.";
        nombre.setAttribute("aria-invalid", "true");
        nombre.focus();
        return;
      }
      err.textContent = ""; nombre.removeAttribute("aria-invalid");
      if (!WHATSAPP) { status.textContent = "Pronto activaremos WhatsApp."; return; }
      const pieza = $("#f-pieza").value;
      const extra = $("#f-msg").value.trim();
      const msg = `Hola, soy ${name}. Vi su página de Joyería Fina by Verónica y me interesa: ${pieza}. ${extra ? extra + " " : ""}¿Me pueden compartir disponibilidad y detalles?`;
      window.open(waLink(msg), "_blank", "noopener");
      status.textContent = "¡Listo! Abriendo WhatsApp…";
    });
    nombre.addEventListener("input", () => { err.textContent = ""; nombre.removeAttribute("aria-invalid"); });
  }
  function setupFloat() {
    const bubble = $("#waBubble");
    if (!bubble || !WHATSAPP) return;
    setTimeout(() => {
      bubble.classList.add("is-on");
      setTimeout(() => bubble.classList.remove("is-on"), 5000);
    }, 6000);
  }

  /* ---------------- Interacciones de puntero ---------------- */
  const cur = { ring: null, dot: null, x: 0, y: 0 };
  function setupPointer() {
    addEventListener("pointermove", (e) => {
      ptr.x = e.clientX; ptr.y = e.clientY;
      ptr.nx = (e.clientX / vw - 0.5) * 2;
      ptr.ny = (e.clientY / vh - 0.5) * 2;
    }, { passive: true });
    if (!fine || reduced) return;

    cur.ring = document.createElement("div"); cur.ring.className = "cursor";
    cur.dot = document.createElement("div"); cur.dot.className = "cursor-dot";
    cur.ring.setAttribute("aria-hidden", "true"); cur.dot.setAttribute("aria-hidden", "true");
    document.body.append(cur.ring, cur.dot);
    document.body.classList.add("has-cursor");
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest && e.target.closest("a,button,select,input,textarea,.panel,.moment");
      cur.ring.classList.toggle("is-hover", !!t);
    });
    document.addEventListener("mouseleave", () => document.body.classList.remove("has-cursor"));
    document.addEventListener("mouseenter", () => document.body.classList.add("has-cursor"));

    // Botones magnéticos
    $$("[data-magnetic]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = clamp((e.clientX - (r.left + r.width / 2)) / r.width * 16, -8, 8);
        const y = clamp((e.clientY - (r.top + r.height / 2)) / r.height * 16, -8, 8);
        el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      });
      el.addEventListener("pointerleave", () => { el.style.translate = ""; });
    });

    // Póster con inclinación 3D
    const poster = $("#poster"), card = $("#posterCard");
    if (poster && card) {
      poster.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = clamp((e.clientX - r.left) / r.width), y = clamp((e.clientY - r.top) / r.height);
        card.style.setProperty("--ty", ((x - 0.5) * 20).toFixed(2) + "deg");
        card.style.setProperty("--tx", (-(y - 0.5) * 20).toFixed(2) + "deg");
        card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      });
      poster.addEventListener("pointerleave", () => {
        card.style.setProperty("--ty", "0deg"); card.style.setProperty("--tx", "0deg");
      });
    }
  }

  /* ---------------- Bucle único de scroll ---------------- */
  const S = {};
  const lastParallax = new Map();
  let lastY = -1, lastScrollDir = 0, vel = 0, last = performance.now();
  const stageInner = () => S.stageInner || (S.stageInner = $("#stageInner"));
  const rot = { rx: 0, ry: 0 };

  function cacheEls() {
    S.hero = $("#inicio"); S.heroCopy = $("#heroCopy"); S.ringText = $("#ringText");
    S.prog = $("#progress");
    S.manifestP = $("#manifestP");
    S.par = $$("[data-parallax]");
    S.portal = $("#portal"); S.pwin = $("#portalWin"); S.pphoto = $("#portalPhoto"); S.pbg = $("#portalBg");
    S.cards = $$(".card");
    S.gold = $("#oro"); S.torusSpin = $("#torusSpin"); S.callouts = $$(".callout");
    S.steps = $("#steps"); S.stepEls = $$(".step");
    S.footer = $("#footer"); S.wordmark = $("#wordmark"); S.float = $("#waFloat");
    S.lastCallout = -1; S.lastWords = -1;
  }

  function onScroll(y) {
    const dir = y > lastY ? 1 : -1;
    // progreso global
    const max = document.documentElement.scrollHeight - vh;
    if (S.prog) S.prog.style.setProperty("--prog", max > 0 ? (y / max).toFixed(4) : 0);

    // encabezado
    if (header) {
      header.classList.toggle("is-scrolled", y > 40);
      const menuOpen = document.body.classList.contains("menu-open");
      if (!menuOpen) {
        if (dir > 0 && y > 320 && y - lastY > 3) header.classList.add("is-hidden");
        else if (dir < 0 || y < 320) header.classList.remove("is-hidden");
      }
    }

    // hero
    if (S.hero) {
      const hh = S.hero.offsetHeight || vh;
      const hp = clamp(y / hh);
      if (y < hh * 1.3) {
        if (S.heroCopy && !reduced) S.heroCopy.style.transform = `translate3d(0,${(y * 0.4).toFixed(1)}px,0)`;
        const si = stageInner();
        if (si) {
          si.style.setProperty("--ss", (1 - 0.08 * hp).toFixed(4));
          si.style.setProperty("--sr", (-3 * hp).toFixed(3) + "deg");
        }
        if (S.ringText) S.ringText.style.setProperty("--rr", (y * 0.18).toFixed(1));
      }
    }

    // manifiesto palabra a palabra
    if (words.length && S.manifestP && !reduced) {
      const r = S.manifestP.getBoundingClientRect();
      const p = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.1));
      const n = Math.round(p * words.length * 1.04);
      if (n !== S.lastWords) {
        words.forEach((w, i) => w.classList.toggle("on", i < n));
        S.lastWords = n;
      }
    }

    // parallax suave
    S.par.forEach((el) => {
      const f = parseFloat(el.dataset.parallax) || 0.15;
      const r = el.getBoundingClientRect();
      if (r.bottom < -300 || r.top > vh + 300) return;
      const prev = lastParallax.get(el) || 0;
      const base = r.top - prev;
      const ty = -(base + r.height / 2 - vh / 2) * f;
      lastParallax.set(el, ty);
      const rotz = el.id === "manifestPhoto" ? ((base + r.height / 2 - vh / 2) / vh) * -6 : 0;
      el.style.transform = `translate3d(0,${ty.toFixed(1)}px,0) rotate(${rotz.toFixed(2)}deg)`;
    });

    // galería horizontal fijada
    if (pinned && gal) {
      const r = gal.getBoundingClientRect();
      const total = r.height - vh;
      const p = total > 0 ? clamp(-r.top / total) : 0;
      rail.style.transform = `translate3d(${(-p * galDist).toFixed(1)}px,0,0)`;
      const panels = $$(".panel[data-i]", rail);
      let best = 0, bd = 1e9;
      panels.forEach((pl, i) => {
        const pr = pl.getBoundingClientRect();
        const dd = Math.abs(pr.left + pr.width / 2 - vw / 2);
        if (dd < bd) { bd = dd; best = i; }
      });
      panels.forEach((pl, i) => pl.classList.toggle("is-active", i === best));
      setGalUI(Math.min(4, Math.floor(p * 4) + 1), p);
    }

    // portal
    if (S.portal && S.pwin && !reduced) {
      const r = S.portal.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) {
        const p = clamp(-r.top / Math.max(1, r.height - vh));
        const open = easeIO(clamp(p / 0.55));
        const small = vw < 1024;
        const a = small ? [18, 14, 16, 14] : [16, 34, 12, 34];
        const k = 1 - open;
        S.pwin.style.clipPath = open >= 0.999
          ? "inset(0 0 0 0 round 0)"
          : `inset(${(a[0] * k).toFixed(2)}% ${(a[1] * k).toFixed(2)}% ${(a[2] * k).toFixed(2)}% ${(a[3] * k).toFixed(2)}% round ${(999 * k).toFixed(0)}px ${(999 * k).toFixed(0)}px ${(28 * k).toFixed(1)}px ${(28 * k).toFixed(1)}px)`;
        const po = smooth(clamp((p - 0.35) / 0.35));
        if (S.pphoto) {
          S.pphoto.style.transform = `scale(${(1.15 - 0.15 * open).toFixed(3)})`;
          S.pphoto.style.opacity = (1 - 0.85 * po).toFixed(3);
          S.pphoto.style.filter = `blur(${(po * 14).toFixed(1)}px)`;
        }
        if (S.pbg) S.pbg.style.opacity = po.toFixed(3);
        S.portal.style.setProperty("--pt", clamp((p - 0.6) / 0.3).toFixed(3));
      }
    }

    // tarjetas apiladas
    S.cards.forEach((card, i) => {
      const next = S.cards[i + 1];
      if (!next) { card.style.setProperty("--cover", 0); return; }
      const cr = card.getBoundingClientRect(), nr = next.getBoundingClientRect();
      const d = nr.top - cr.top;
      card.style.setProperty("--cover", clamp(1 - (d - 16) / (cr.height * 0.9)).toFixed(3));
    });

    // oro 3D
    if (S.gold) {
      const r = S.gold.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) {
        const p = clamp(-r.top / Math.max(1, r.height - vh));
        if (S.torusSpin) {
          S.torusSpin.style.setProperty("--trx", (62 - 42 * p).toFixed(2) + "deg");
          S.torusSpin.style.setProperty("--try", (-20 + 50 * p).toFixed(2) + "deg");
        }
        const idx = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
        if (idx !== S.lastCallout) {
          S.callouts.forEach((c, i) => c.classList.toggle("is-active", i === idx));
          S.lastCallout = idx;
        }
      }
    }

    // línea de pasos
    if (S.steps) {
      const r = S.steps.getBoundingClientRect();
      if (r.top < vh && r.bottom > -100) {
        const p = clamp((vh * 0.7 - r.top) / (r.height * 0.75));
        S.steps.style.setProperty("--p", p.toFixed(3));
        S.stepEls.forEach((s, i) => s.classList.toggle("is-lit", p >= i / 2 - 0.02 && p > 0.02));
      }
    }

    // pie
    if (S.footer) {
      const r = S.footer.getBoundingClientRect();
      if (S.float) S.float.classList.toggle("is-up", r.top < vh - 40);
      if (S.wordmark && r.top < vh && !reduced) {
        const p = clamp((vh - r.top) / (vh * 0.8));
        S.wordmark.style.setProperty("--wx", ((p - 0.5) * -70).toFixed(1) + "px");
      }
    }
  }

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const y = window.scrollY || window.pageYOffset || 0;
    if (y !== lastY) {
      safe(() => onScroll(y));
      vel = lerp(vel, (y - lastY) / Math.max(dt, 0.001), 0.2);
      lastY = y;
    } else vel *= 0.9;

    if (!reduced) {
      // parallax 3D del escenario con el puntero
      const si = stageInner();
      if (si && fine) {
        rot.ry = lerp(rot.ry, ptr.nx * 6, 0.06);
        rot.rx = lerp(rot.rx, -ptr.ny * 6, 0.06);
        si.style.setProperty("--ry", rot.ry.toFixed(2) + "deg");
        si.style.setProperty("--rx", rot.rx.toFixed(2) + "deg");
      }
      // cursor
      if (cur.ring) {
        cur.x = lerp(cur.x, ptr.x, 0.18); cur.y = lerp(cur.y, ptr.y, 0.18);
        cur.ring.style.transform = `translate3d(${cur.x.toFixed(1)}px,${cur.y.toFixed(1)}px,0)`;
        cur.dot.style.transform = `translate3d(${ptr.x}px,${ptr.y}px,0)`;
      }
      // marquesina
      const boost = clamp(Math.abs(vel) * 0.3, 0, 900);
      marq.forEach((m) => {
        if (!m.half) return;
        const speed = m.hover ? 0 : m.half / 38 + boost;
        m.pos += m.dir * speed * dt;
        if (m.dir < 0) { if (m.pos <= -m.half) m.pos += m.half; }
        else { if (m.pos >= 0) m.pos -= m.half; }
        m.t.style.transform = `translate3d(${m.pos.toFixed(1)}px,0,0)`;
      });
      // vista previa de momentos
      if (prevState.el && prevState.el.classList.contains("is-on")) {
        prevState.x = lerp(prevState.x, ptr.x, 0.14);
        prevState.y = lerp(prevState.y, ptr.y, 0.14);
        prevState.rot = lerp(prevState.rot, clamp((ptr.x - prevState.x) * 0.12, -14, 14), 0.2);
        prevState.el.style.transform = `translate3d(${(prevState.x + 28).toFixed(1)}px,${(prevState.y - 170).toFixed(1)}px,0) rotate(${prevState.rot.toFixed(2)}deg)`;
      }
      // polvo de oro
      dusts.forEach((d) => { if (d.visible && !document.hidden) draw(d, dt, now / 1000); });
    }
    requestAnimationFrame(frame);
  }

  /* ---------------- Resize ---------------- */
  let rq = false;
  function onResize() {
    if (rq) return; rq = true;
    requestAnimationFrame(() => {
      rq = false;
      vw = innerWidth; vh = innerHeight;
      setupGallery(); measureMarquee();
      dusts.forEach((d) => d.build && d.build());
      lastY = -1;
      updateRailMobile();
    });
  }

  /* ---------------- Arranque ---------------- */
  function init() {
    safe(setupWA);
    safe(setupSparkles);
    safe(buildTorus);
    safe(splitWords);
    safe(setupReveal);
    safe(setupLoader);
    safe(setupMenu);
    safe(setupFaq);
    safe(setupMoments);
    safe(setupForm);
    safe(setupFloat);
    safe(setupPointer);
    safe(setupMarquee);
    safe(cacheEls);
    safe(setupGallery);
    safe(() => $$("canvas[data-dust]").forEach(initDust));
    if (rail) rail.addEventListener("scroll", () => requestAnimationFrame(updateRailMobile), { passive: true });
    safe(updateRailMobile);
    $("#toTop") && $("#toTop").addEventListener("click", () => scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));
    addEventListener("resize", onResize);
    addEventListener("load", () => { onResize(); setTimeout(sweep, 2000); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onResize);
    // respaldos de seguridad
    setTimeout(ready, 3200);
    setTimeout(() => { const l = $("#loader"); if (l) l.classList.add("is-gone"); }, 3000);
    requestAnimationFrame(frame);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
