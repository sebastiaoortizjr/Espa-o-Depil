(() => {
  "use strict";

  // WhatsApp: coloque aqui o número com 55 + DDD, só números (ex.: "5543999999999").
  // Ele é aplicado em todos os links do WhatsApp do site (botões dos procedimentos, pacotes e rodapé).
  const WHATSAPP_NUMBER = "";

  if (/^\d{10,15}$/.test(WHATSAPP_NUMBER)) {
    document.querySelectorAll('a[href^="https://wa.me/"]').forEach((link) => {
      link.href = link.getAttribute("href").replace("https://wa.me/", `https://wa.me/${WHATSAPP_NUMBER}`);
    });
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileQuery = window.matchMedia("(max-width: 640px)");

  /* ---------- animação com easing (rolagem fluida) ---------- */
  const ease = (t) => -(Math.cos(Math.PI * t) - 1) / 2; // seno suave: começa e termina devagar

  function animateValue(from, to, apply, done) {
    const distance = Math.abs(to - from);
    const duration = Math.min(2800, Math.max(1500, distance * 1.8));
    let frame = 0;
    let cancelled = false;
    let start = null;

    const step = (now) => {
      if (cancelled) return;
      if (start === null) start = now;
      const t = Math.min(1, (now - start) / duration);
      apply(from + (to - from) * ease(t));
      if (t < 1) frame = requestAnimationFrame(step);
      else if (done) done();
    };

    frame = requestAnimationFrame(step);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }

  /* ---------- bolha líquida do menu (física de mola) ---------- */
  // Cada borda da bolha é uma mola. A borda da frente avança primeiro, com um leve balanço;
  // a de trás escorre depois, sem balanço. Isso dá o esticamento de água.
  // Quanto MENOR o omega, mais LENTO. zeta 1 = sem balanço; menor que 1 = balança um pouco.
  const NAV_SPRING = {
    lead: { omega: 2.6, zeta: 0.8 },
    trail: { omega: 1.7, zeta: 1.0 }
  };

  // lê --t-fade-out do CSS (ex.: "1.8s") para sincronizar o sumiço com a animação
  function fadeOutMs() {
    const raw = getComputedStyle(document.documentElement).getPropertyValue("--t-fade-out").trim();
    const value = parseFloat(raw);
    if (Number.isNaN(value)) return 1800;
    return raw.endsWith("ms") ? value : value * 1000;
  }

  function createNavPill(nav) {
    const links = [...nav.querySelectorAll("a")];
    const goo = document.createElement("span");
    const pill = document.createElement("span");
    goo.className = "nav-goo";
    pill.className = "nav-pill";
    goo.setAttribute("aria-hidden", "true");
    goo.appendChild(pill);
    nav.prepend(goo);

    // l = esquerda, r = direita, t = topo, b = base (coordenadas dentro do menu)
    const edges = {
      l: { x: 0, v: 0, to: 0, omega: 1, zeta: 1 },
      r: { x: 0, v: 0, to: 0, omega: 1, zeta: 1 },
      t: { x: 0, v: 0, to: 0, omega: 1, zeta: 1 },
      b: { x: 0, v: 0, to: 0, omega: 1, zeta: 1 }
    };
    const all = Object.values(edges);

    let hovered = null;
    let placed = false;
    let leaveTimer = 0;
    let raf = 0;
    let last = 0;

    const current = () => nav.querySelector('a[aria-current="true"]') || links[0];

    function render() {
      const width = Math.max(0, edges.r.x - edges.l.x);
      const height = Math.max(0, edges.b.x - edges.t.x);
      // transform fica na GPU; largura e altura só mudam em um elemento absoluto pequeno
      pill.style.transform = `translate3d(${edges.l.x.toFixed(2)}px, ${edges.t.x.toFixed(2)}px, 0)`;
      pill.style.width = `${width.toFixed(2)}px`;
      pill.style.height = `${height.toFixed(2)}px`;
    }

    function stepEdge(edge, dt) {
      const stiffness = edge.omega * edge.omega;
      const damping = 2 * edge.zeta * edge.omega;
      const substeps = 4;
      const h = dt / substeps;
      for (let i = 0; i < substeps; i += 1) {
        edge.v += (-stiffness * (edge.x - edge.to) - damping * edge.v) * h;
        edge.x += edge.v * h;
      }
    }

    function frame(now) {
      const dt = Math.min(0.034, (now - last) / 1000);
      last = now;
      let moving = false;
      all.forEach((edge) => {
        stepEdge(edge, dt);
        if (Math.abs(edge.x - edge.to) > 0.04 || Math.abs(edge.v) > 0.04) moving = true;
      });
      if (!moving) all.forEach((edge) => { edge.x = edge.to; edge.v = 0; });
      render();
      raf = moving ? requestAnimationFrame(frame) : 0;
    }

    function kick() {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    function snap() {
      cancelAnimationFrame(raf);
      raf = 0;
      all.forEach((edge) => { edge.x = edge.to; edge.v = 0; });
      render();
    }

    function place(link, animated) {
      if (!link || !link.offsetWidth) return; // menu escondido: nada a medir
      const to = {
        l: link.offsetLeft,
        r: link.offsetLeft + link.offsetWidth,
        t: link.offsetTop,
        b: link.offsetTop + link.offsetHeight
      };
      const forward = to.l > edges.l.to || to.t > edges.t.to;
      const moved = to.l !== edges.l.to || to.t !== edges.t.to || to.r !== edges.r.to || to.b !== edges.b.to;

      const lead = NAV_SPRING.lead;
      const trail = NAV_SPRING.trail;
      const leading = forward ? ["r", "b"] : ["l", "t"];
      Object.keys(edges).forEach((key) => {
        const spring = leading.includes(key) ? lead : trail;
        edges[key].to = to[key];
        edges[key].omega = spring.omega;
        edges[key].zeta = spring.zeta;
      });

      links.forEach((item) => item.classList.toggle("is-lit", item === link));

      if (!animated || !placed || reduceMotion.matches) snap();
      else if (moved) kick();

      goo.classList.add("ready");
      placed = true;
    }

    function sync(animated = true) {
      if (leaveTimer) return; // a bolha está sumindo: ela reaparece no item atual
      place(hovered || current(), animated);
    }

    // aparece aos poucos, já no item atual
    function appear() {
      clearTimeout(leaveTimer);
      leaveTimer = 0;
      hovered = null;
      goo.classList.add("no-fade", "is-fading");
      place(current(), false);
      void goo.offsetWidth;
      goo.classList.remove("no-fade");
      requestAnimationFrame(() => requestAnimationFrame(() => goo.classList.remove("is-fading")));
    }

    // some devagar e reaparece, também devagar, no item atual
    function rest() {
      hovered = null;
      clearTimeout(leaveTimer);
      goo.classList.add("is-fading");
      leaveTimer = setTimeout(() => {
        leaveTimer = 0;
        goo.classList.add("no-fade");
        place(current(), false);
        void goo.offsetWidth;
        goo.classList.remove("no-fade");
        goo.classList.remove("is-fading");
      }, fadeOutMs());
    }

    function enter(link) {
      if (hovered === link && !leaveTimer) return;
      clearTimeout(leaveTimer);
      leaveTimer = 0;
      hovered = link;
      goo.classList.remove("is-fading");
      place(link, true);
    }

    nav.addEventListener("pointerover", (event) => {
      if (event.pointerType === "touch") return;
      const link = event.target.closest("a");
      if (link && nav.contains(link)) enter(link);
    });

    nav.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "touch") return;
      rest();
    });

    nav.addEventListener("focusin", (event) => {
      const link = event.target.closest("a");
      if (link) enter(link);
    });

    nav.addEventListener("focusout", (event) => {
      if (!nav.contains(event.relatedTarget)) rest();
    });

    return { sync, appear };
  }

  const desktopNav = document.querySelector(".desktop-nav");
  const mobileMenu = document.getElementById("mobileNav");
  const menuButton = document.getElementById("menuToggle");
  const desktopPill = createNavPill(desktopNav);
  const mobilePill = createNavPill(mobileMenu);

  /* ---------- menu móvel ---------- */
  function setMenuOpen(isOpen) {
    mobileMenu.hidden = !isOpen;
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
    if (isOpen) mobilePill.appear();
  }

  menuButton.addEventListener("click", () => setMenuOpen(mobileMenu.hidden));

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  document.addEventListener("click", (event) => {
    if (mobileMenu.hidden) return;
    if (!mobileMenu.contains(event.target) && !menuButton.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !mobileMenu.hidden) {
      setMenuOpen(false);
      menuButton.focus();
    }
  });

  mobileQuery.addEventListener("change", (event) => {
    if (!event.matches) setMenuOpen(false);
    desktopPill.sync(false);
  });

  /* ---------- rolagem suave entre seções ---------- */
  let cancelPageScroll = null;

  function stopPageScroll() {
    if (cancelPageScroll) {
      cancelPageScroll();
      cancelPageScroll = null;
    }
  }

  ["wheel", "touchstart", "keydown"].forEach((type) =>
    window.addEventListener(type, stopPageScroll, { passive: true })
  );

  function scrollToTarget(target) {
    stopPageScroll();
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const top = Math.min(maxScroll, Math.max(0, target.getBoundingClientRect().top + window.scrollY - padding));

    if (reduceMotion.matches) {
      window.scrollTo(0, top);
      return;
    }
    cancelPageScroll = animateValue(window.scrollY, top, (value) => window.scrollTo(0, value), () => {
      cancelPageScroll = null;
    });
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const id = link.getAttribute("href").slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;

    event.preventDefault();
    scrollToTarget(target);
    if (location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);

    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });

  /* ---------- item ativo do menu (onde estou?) ---------- */
  const navLinks = [...document.querySelectorAll(".desktop-nav a, .mobile-nav a")];
  const sectionIds = ["inicio", "cuidados", "procedimentos", "contato"];
  const sectionEls = sectionIds.map((id) => document.getElementById(id));
  let spyQueued = false;
  let sectionTops = [];
  let lastCurrent = "";

  function measureSections() {
    sectionTops = sectionEls.map((el) => (el ? el.getBoundingClientRect().top + window.scrollY : 0));
  }

  function updateActiveLink() {
    spyQueued = false;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    let current = sectionIds[0];

    if (atBottom) {
      current = sectionIds[sectionIds.length - 1];
    } else {
      const line = window.innerHeight * 0.4;
      sectionTops.forEach((top, index) => {
        if (top - window.scrollY <= line) current = sectionIds[index];
      });
    }

    if (current === lastCurrent) return; // nada mudou: evita medir o layout a cada rolagem
    lastCurrent = current;

    navLinks.forEach((link) => {
      if (link.getAttribute("href") === `#${current}`) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });

    desktopPill.sync(true);
    mobilePill.sync(true);
  }

  function queueActiveLink() {
    if (!spyQueued) {
      spyQueued = true;
      requestAnimationFrame(updateActiveLink);
    }
  }

  window.addEventListener("scroll", queueActiveLink, { passive: true });
  window.addEventListener("resize", () => {
    measureSections();
    queueActiveLink();
    desktopPill.sync(false);
  });
  if ("ResizeObserver" in window) new ResizeObserver(measureSections).observe(document.body);
  measureSections();
  updateActiveLink();
  desktopPill.appear();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measureSections();
      desktopPill.sync(false);
    });
  }

  /* ---------- carrossel de procedimentos ---------- */
  const track = document.getElementById("procedureTrack");
  const cards = [...track.querySelectorAll(".procedure-card")];
  const dotsBox = document.getElementById("procedureDots");
  const prevButton = document.getElementById("prevProcedure");
  const nextButton = document.getElementById("nextProcedure");

  let stops = [0];
  let active = 0;
  let dots = [];
  let scrollQueued = false;
  let cancelTrackScroll = null;

  cards.forEach((card, index) => {
    card.setAttribute("role", "group");
    card.setAttribute("aria-roledescription", "slide");
    card.setAttribute("aria-label", `${index + 1} de ${cards.length}`);
  });

  function computeStops() {
    const max = Math.max(0, track.scrollWidth - track.clientWidth);
    const padLeft = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    const raw = cards
      .map((card) => Math.min(max, Math.max(0, card.offsetLeft - padLeft)))
      .sort((a, b) => a - b);

    const result = [];
    raw.forEach((value) => {
      if (!result.length || value - result[result.length - 1] > 4) result.push(value);
    });
    if (max - result[result.length - 1] > 4) result.push(max);
    else result[result.length - 1] = max;
    return result;
  }

  function nearestStop(position) {
    let closest = 0;
    let best = Infinity;
    stops.forEach((stop, index) => {
      const distance = Math.abs(stop - position);
      if (distance < best) {
        best = distance;
        closest = index;
      }
    });
    return closest;
  }

  function buildDots() {
    if (dots.length === stops.length) return;
    dotsBox.replaceChildren();
    dots = stops.map((_, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "dot";
      dot.setAttribute("aria-label", `Ir para a posição ${index + 1} de ${stops.length}`);
      dot.addEventListener("click", () => goTo(index));
      dotsBox.appendChild(dot);
      return dot;
    });
  }

  function updateState(force) {
    scrollQueued = false;
    const next = nearestStop(track.scrollLeft);
    if (!force && next === active && dots.length) return;
    active = next;

    dots.forEach((dot, index) => {
      const isActive = index === active;
      dot.classList.toggle("active", isActive);
      if (isActive) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });

    prevButton.disabled = active === 0;
    nextButton.disabled = active === stops.length - 1;
  }

  function refresh() {
    stops = computeStops();
    buildDots();
    updateState(true);
  }

  function stopTrackScroll() {
    if (cancelTrackScroll) {
      cancelTrackScroll();
      cancelTrackScroll = null;
    }
    track.classList.remove("is-animating");
  }

  function goTo(index) {
    const target = Math.max(0, Math.min(index, stops.length - 1));
    stopTrackScroll();
    if (reduceMotion.matches) {
      track.scrollLeft = stops[target];
      return;
    }
    track.classList.add("is-animating");
    cancelTrackScroll = animateValue(track.scrollLeft, stops[target], (value) => {
      track.scrollLeft = value;
    }, () => {
      cancelTrackScroll = null;
      track.classList.remove("is-animating");
    });
  }

  prevButton.addEventListener("click", () => goTo(active - 1));
  nextButton.addEventListener("click", () => goTo(active + 1));

  track.addEventListener("scroll", () => {
    if (!scrollQueued) {
      scrollQueued = true;
      requestAnimationFrame(() => updateState(false));
    }
  }, { passive: true });

  ["wheel", "touchstart"].forEach((type) =>
    track.addEventListener(type, stopTrackScroll, { passive: true })
  );

  // Arrastar com o mouse (no celular o toque já rola nativamente)
  let drag = null;

  track.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    stopTrackScroll();
    drag = { x: event.clientX, left: track.scrollLeft, startIndex: active, moved: false };
    track.setPointerCapture(event.pointerId);
  });

  track.addEventListener("pointermove", (event) => {
    if (!drag) return;
    const delta = event.clientX - drag.x;
    if (Math.abs(delta) > 4) {
      drag.moved = true;
      track.classList.add("is-dragging");
    }
    if (drag.moved) track.scrollLeft = drag.left - delta;
  });

  function endDrag(event) {
    if (!drag) return;
    const { moved, startIndex, x } = drag;
    const delta = event.clientX - x;
    drag = null;
    track.classList.remove("is-dragging");
    if (!moved) return;

    let index = nearestStop(track.scrollLeft);
    if (index === startIndex && Math.abs(delta) > 40) {
      index = startIndex + (delta < 0 ? 1 : -1);
    }
    goTo(index);
  }

  track.addEventListener("pointerup", endDrag);
  track.addEventListener("pointercancel", endDrag);

  if ("ResizeObserver" in window) {
    new ResizeObserver(() => requestAnimationFrame(refresh)).observe(track);
  } else {
    window.addEventListener("resize", refresh);
  }

  refresh();
})();
