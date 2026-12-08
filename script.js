
(() => {
  "use strict";

  // WhatsApp da Kelly (+55 42 9942-7587) já está gravado direto nos links
  // do site (botões dos procedimentos e rodapé), cada um com sua mensagem pronta.

  const mobileQuery = window.matchMedia("(max-width: 640px)");

  /* ---------- modo claro/escuro (claro é o padrão; escolha salva, não segue o sistema) ----------
     Mesmo padrão do site da Thais: o tema salvo é lido e aplicado antes
     da primeira pintura por tema.js; aqui o botão alterna, salva a
     escolha e atualiza o rótulo, o ícone (lua/sol troca por CSS) e a
     cor da barra do navegador. */
  const temaToggle = document.getElementById("temaToggle");
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function aplicarTema(tema) {
    const escuro = tema === "escuro";
    document.documentElement.setAttribute("data-tema", escuro ? "escuro" : "claro");
    if (themeColorMeta) themeColorMeta.setAttribute("content", escuro ? "#1d2a22" : "#f4f1e6");
    if (temaToggle) {
      temaToggle.setAttribute("aria-pressed", String(escuro));
      temaToggle.setAttribute("aria-label", escuro ? "Ativar modo claro" : "Ativar modo escuro");
    }
  }

  (function iniciarTema() {
    let salvo = null;
    try { salvo = localStorage.getItem("espaco-depil-tema"); } catch (e) {}
    aplicarTema(salvo === "escuro" ? "escuro" : "claro");
  })();

  if (temaToggle) {
    temaToggle.addEventListener("click", () => {
      const escuro = document.documentElement.getAttribute("data-tema") === "escuro";
      const novo = escuro ? "claro" : "escuro";
      aplicarTema(novo);
      try { localStorage.setItem("espaco-depil-tema", novo); } catch (e) {}
    });
  }

  /* ---------- animação com easing (rolagem fluida) ---------- */
  const ease = (t) => -(Math.cos(Math.PI * t) - 1) / 2; // seno suave: começa e termina devagar

  function animateValue(from, to, apply, done) {
    const distance = Math.abs(to - from);
    const duration = Math.min(900, Math.max(380, distance * 0.55));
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

  /* ---------- menu: indicador deslizante (mesmo padrão do site da Thais) ----------
     Uma única bolha verde desliza de um item ao outro com a transição de
     .78s do CSS. Ao passar o mouse ela acompanha o item; ao sair, volta
     deslizando para a seção atual da página. */
  function createNavIndicator(nav) {
    if (!nav) return { sync() {}, appear() {} };
    const links = [...nav.querySelectorAll("a")];
    const indicator = document.createElement("span");
    indicator.className = "nav-indicator";
    indicator.setAttribute("aria-hidden", "true");
    nav.prepend(indicator);

    let hovered = null;
    const current = () => nav.querySelector('a[aria-current="true"]') || links[0];

    function place(link) {
      if (!link || !link.offsetWidth) return;
      indicator.style.width = `${link.offsetWidth}px`;
      indicator.style.left = `${link.offsetLeft}px`;
      links.forEach((item) => item.classList.toggle("is-active", item === link));
      indicator.classList.add("ready");
    }

    function sync() { place(hovered || current()); }
    function appear() { place(current()); }

    nav.addEventListener("pointerover", (event) => {
      if (event.pointerType === "touch") return;
      const link = event.target.closest("a");
      if (link && nav.contains(link)) {
        hovered = link;
        place(link);
      }
    });

    nav.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "touch") return;
      hovered = null;
      place(current());
    });

    nav.addEventListener("focusin", (event) => {
      const link = event.target.closest("a");
      if (link) {
        hovered = link;
        place(link);
      }
    });

    nav.addEventListener("focusout", (event) => {
      if (!nav.contains(event.relatedTarget)) {
        hovered = null;
        place(current());
      }
    });

    return { sync, appear };
  }

  const desktopNav = document.querySelector(".desktop-nav");
  const mobileMenu = document.getElementById("mobileNav");
  const menuButton = document.getElementById("menuToggle");
  const desktopPill = createNavIndicator(desktopNav);
  const mobilePill = { sync() {}, appear() {} };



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

    // sempre a mesma rolagem animada do celular, sem pulo instantâneo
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

  // topo de cada seção no documento, medido pela cadeia de offsetTop:
  // getBoundingClientRect().top + scrollY falha para o #inicio, porque
  // ele é o cabeçalho fixo (sticky) e o retângulo dele fica sempre em 0
  function measureSections() {
    sectionTops = sectionEls.map((el) => {
      if (!el) return 0;
      let top = 0;
      let node = el;
      while (node) {
        top += node.offsetTop;
        node = node.offsetParent;
      }
      return top;
    });
  }

  function updateActiveLink() {
    spyQueued = false;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    let current = sectionIds[0];

    if (atBottom) {
      current = sectionIds[sectionIds.length - 1];
    } else {
      // a linha de detecção fica logo abaixo do cabeçalho fixo (mesma
      // folga da rolagem das âncoras): uma seção só vira a atual quando
      // o topo dela chega embaixo do cabeçalho. Antes a linha era 40%
      // da altura da tela, e como as seções são próximas ela marcava a
      // próxima seção antes dela aparecer (Cuidados ainda no hero,
      // Serviços com o Cuidados logo abaixo do cabeçalho).
      const line = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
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
  // realinha a pílula do menu quando tudo termina de carregar
  // (fonte/imagens podem mudar a largura dos itens depois do primeiro sync)
  window.addEventListener("load", () => {
    measureSections();
    desktopPill.sync(false);
  });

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

    // no celular, o procedimento da posição atual ganha o zoom de destaque
    // e o zoom passa para o próximo quando a posição muda; fora do celular,
    // nenhum card fica destacado
    const highlight = mobileQuery.matches ? active : -1;
    cards.forEach((card, index) => {
      card.classList.toggle("is-current", index === highlight);
    });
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
    // sempre a mesma animação suave do celular, sem pulo instantâneo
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
    if (event.target.closest(".more-btn") || event.target.closest(".procedure-more")) return;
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

  /* ---------- "Ver mais": descrição breve do procedimento (um painel por vez) ---------- */
  function setMore(card, open) {
    card.classList.toggle("aberto", open);
    const btn = card.querySelector(".more-btn");
    if (!btn) return;
    btn.setAttribute("aria-expanded", String(open));
    const label = btn.querySelector("span");
    if (label) label.textContent = open ? "Ver menos" : "Ver mais";
  }

  document.querySelectorAll(".more-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".procedure-card");
      if (!card) return;
      const open = !card.classList.contains("aberto");
      cards.forEach((item) => setMore(item, false));
      setMore(card, open);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") cards.forEach((item) => setMore(item, false));
  });

  /* ---------- Cuidados: o Pré-epilação já nasce destacado, mas com o
     painel fechado ----------
     O cuidado antes da sessão é essencial e precisa atrair a atenção
     primeiro, mas a pessoa é quem aperta para abrir: o destaque é só
     visual (classe .is-destaque no botão) e some no primeiro toque,
     quando o destaque passa a seguir o botão aberto. O Pós-epilação
     fica disponível, sem destaque, para a cliente ver depois da
     sessão. Um por vez: abrir um fecha o outro; apertar o mesmo
     botão fecha. */
  const careToggles = [...document.querySelectorAll(".care-toggle")];
  /* duração da transição de fechamento (igual ao .is-closing do CSS) */
  const CARE_CLOSE_MS = 350;

  /* limpa o estado de um fechamento em andamento: cancela o timer,
     tira a classe e os estilos inline do encolhimento */
  function clearCareClose(panel) {
    if (panel._careCloseTimer) {
      clearTimeout(panel._careCloseTimer);
      panel._careCloseTimer = null;
    }
    panel.classList.remove("is-closing");
    panel.style.height = "";
    panel.style.minHeight = "";
    panel.style.marginTop = "";
    panel.style.paddingTop = "";
    panel.style.paddingBottom = "";
    panel.style.opacity = "";
    panel.style.overflow = "";
  }

  function setCare(toggle, open, animateClose = true) {
    const panel = document.getElementById(toggle.getAttribute("aria-controls"));
    if (!panel) return;
    /* cancela um fechamento em andamento (a pessoa reabriu antes de sumir) */
    clearCareClose(panel);
    if (open) {
      panel.hidden = false;
    } else if (!panel.hidden) {
      if (animateClose) {
        /* fecha suave e sem pulo: fixa a altura atual em estilo inline
           (com min-height 0, senão o min-height do card travaria o
           encolhimento) e anima altura, margem, preenchimento e
           opacidade até 0 juntos — o painel só sai do layout quando
           a transição termina, então nada some de repente no fim */
        const cs = getComputedStyle(panel);
        panel.style.height = panel.offsetHeight + "px";
        panel.style.minHeight = "0px";
        panel.style.marginTop = cs.marginTop;
        panel.style.paddingTop = cs.paddingTop;
        panel.style.paddingBottom = cs.paddingBottom;
        panel.style.overflow = "hidden";
        void panel.offsetHeight; /* força o reflow antes de animar */
        panel.classList.add("is-closing");
        panel.style.height = "0px";
        panel.style.marginTop = "0px";
        panel.style.paddingTop = "0px";
        panel.style.paddingBottom = "0px";
        panel.style.opacity = "0";
        panel._careCloseTimer = setTimeout(() => {
          panel._careCloseTimer = null;
          panel.hidden = true;
          clearCareClose(panel);
        }, CARE_CLOSE_MS);
      } else {
        /* na troca de painel, o que sai some na hora e o novo entra animado */
        panel.hidden = true;
      }
    }
    toggle.setAttribute("aria-expanded", String(open));
  }

  careToggles.forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const panel = document.getElementById(toggle.getAttribute("aria-controls"));
      /* um painel no meio do fechamento conta como fechado: apertar
         de novo cancela o fechamento e reabre, em vez de fechar
         de novo */
      const willOpen = panel ? (panel.hidden || panel.classList.contains("is-closing")) : false;
      /* o destaque de sugestão do Pré só vale ao entrar no site: no
         primeiro toque ele sai e o destaque passa a seguir o botão
         que estiver aberto (senão o Pré ficaria destacado para sempre,
         até com o Pós aberto) */
      careToggles.forEach((item) => item.classList.remove("is-destaque"));
      // um cuidado por vez: abrir um fecha o outro; apertar o mesmo botão fecha
      careToggles.forEach((item) => setCare(item, false, !willOpen));
      if (willOpen) setCare(toggle, true);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      careToggles.forEach((item) => {
        item.classList.remove("is-destaque");
        setCare(item, false);
      });
    }
  });

})();

