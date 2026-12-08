(() => {
  "use strict";

  // WhatsApp da Kelly (+55 42 9942-7587) já está gravado direto nos links
  // do site (botões dos procedimentos e rodapé), cada um com sua mensagem pronta.

  const mobileQuery = window.matchMedia("(max-width: 640px)");

  /* ---------- modo claro/escuro (igual ao site da Thais) ----------
     Claro é o padrão; a escolha fica salva e não segue o sistema.
     O script no <head> já aplica o tema salvo antes da página pintar;
     aqui ficam o botão lua/sol do topo e a troca ao clicar. */
  const themeToggle = document.getElementById("themeToggle");
  const metaThemeColor = document.getElementById("metaThemeColor");

  function applyTheme(theme) {
    const dark = theme === "escuro";
    document.documentElement.setAttribute("data-tema", dark ? "escuro" : "claro");
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(dark));
      themeToggle.setAttribute("aria-label", dark ? "Ativar modo claro" : "Ativar modo escuro");
    }
    if (metaThemeColor) metaThemeColor.setAttribute("content", dark ? "#1c2a21" : "#f4f1e6");
  }

  applyTheme(document.documentElement.getAttribute("data-tema") === "escuro" ? "escuro" : "claro");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-tema") === "escuro" ? "claro" : "escuro";
      applyTheme(next);
      try { localStorage.setItem("kelly-tema", next); } catch (e) { /* sem salvar, o tema vale só nesta visita */ }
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
    /* o alvo do "Início" é o cabeçalho, que é fixo: o retângulo dele
       está sempre no alto da tela, então a conta comum mirava a
       posição atual da rolagem e clicar em "Início" não voltava ao
       topo — a página ficava onde estava (e o menu, em "Cuidados").
       Alvo fixo neste site é o topo da página: destino é o 0. A
       regra vale pelo id do alvo ("inicio") E pela posição fixa —
       as duas juntas, para o destino ser o topo de verdade em
       qualquer navegador, no desktop e no celular, de uma vez só. */
    const targetTop = target.id === "inicio" || getComputedStyle(target).position === "fixed"
      ? 0
      : target.getBoundingClientRect().top + window.scrollY - padding;
    const top = Math.min(maxScroll, Math.max(0, targetTop));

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
  /* o "início" é medido pelo bloco do topo (.top: cabeçalho + hero),
     NÃO pelo cabeçalho em si: o cabeçalho é fixo, então o retângulo
     dele está sempre colado no alto da tela e a posição medida dele
     mudava conforme a rolagem do momento da medição — era isso que
     bagunçava o item ativo. O .top começa no documento na posição 0
     e não se move, então a medida dele é estável em qualquer rolagem */
  const sectionEls = sectionIds.map((id) =>
    id === "inicio" ? document.querySelector(".top") : document.getElementById(id)
  );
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
      /* linha de leitura logo abaixo do cabeçalho fixo (o respiro de
         âncora da página, scroll-padding-top, mais uma folga pequena):
         uma seção só vira a ativa quando o topo dela chega de fato ao
         alto da tela, embaixo do cabeçalho. Antes a linha ficava em
         40% da altura da tela e "Cuidados" acendia com a página ainda
         no topo — o hero ocupando a tela e a seção Cuidados só
         aparecendo embaixo. No topo, quem está na tela é o hero,
         então o item ativo é "Início"; e ao clicar num item do menu
         a seção para exatamente nessa linha, então ela acende na hora */
      const line = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + 8;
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
  if ("ResizeObserver" in window) new ResizeObserver(() => { measureSections(); queueActiveLink(); }).observe(document.body);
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

  /* ---------- Cuidados: o Pré-epilação nasce destacado, fechado ----------
     Ele é o cuidado essencial antes de qualquer sessão, então a página
     carrega com o botão dele destacado (verde forte, classe .destaque),
     mas com o painel FECHADO — quem abre é a pessoa, apertando o botão;
     o Pós-epilação fica disponível, sem destaque. No primeiro clique em
     qualquer um dos dois botões o destaque inicial sai e vale a regra
     de sempre: um cuidado por vez, apertar o mesmo botão fecha.
     Abrir = o painel cresce PARA BAIXO a partir do botão, de forma
     suave: a altura é animada de 0 até a altura real do conteúdo
     (medida na hora, vale igual para o Pré e para o Pós-epilação),
     enquanto o conteúdo desliza para baixo e entra com fade.
     Fechar = altura, margem, respiros e bordas recolhem juntos até
     0 (uma caixa nunca fica menor que padding + borda, então animar
     só a altura fazia o painel parar nesse piso e pular no fim) e
     só então o painel sai da página (hidden), sem salto nenhum. */
  const careToggles = [...document.querySelectorAll(".care-toggle")];
  const CARE_MS = 560;

  // estado inicial: os dois painéis já nascem fechados no HTML (o Pré
  // só com o destaque visual no botão) — aqui só registramos isso na
  // marca que o clique usa para saber o que fechar
  careToggles.forEach((toggle) => {
    const panel = document.getElementById(toggle.getAttribute("aria-controls"));
    if (panel) panel._careOpen = !panel.hidden;
  });

  function clearCareStyles(panel) {
    panel.style.height = "";
    panel.style.marginTop = "";
    panel.style.paddingTop = "";
    panel.style.paddingBottom = "";
    panel.style.borderTopWidth = "";
    panel.style.borderBottomWidth = "";
    panel.style.opacity = "";
    panel.style.transform = "";
  }

  function setCare(toggle, open) {
    const panel = document.getElementById(toggle.getAttribute("aria-controls"));
    if (!panel) return;
    toggle.setAttribute("aria-expanded", String(open));
    if (panel._careTimer) {
      clearTimeout(panel._careTimer);
      panel._careTimer = null;
    }
    panel._careOpen = open;

    if (open) {
      if (!panel.hidden && !panel._careClosing) return;
      const wasHidden = panel.hidden;
      panel._careClosing = false;
      panel.hidden = false;
      // ponto de partida: onde o painel está agora (0 se estava
      // escondido; o ponto do meio do caminho, com margem, respiros
      // e bordas atuais, se ele estava fechando) — medido ANTES de
      // limpar qualquer estilo, para a reabertura nunca dar salto
      const now = getComputedStyle(panel);
      const startHeight = wasHidden ? 0 : panel.getBoundingClientRect().height;
      const startMargin = wasHidden ? "0px" : now.marginTop;
      const startPadTop = wasHidden ? "0px" : now.paddingTop;
      const startPadBottom = wasHidden ? "0px" : now.paddingBottom;
      const startBorderTop = wasHidden ? "0px" : now.borderTopWidth;
      const startBorderBottom = wasHidden ? "0px" : now.borderBottomWidth;
      // altura, margem, respiros e bordas finais do painel aberto
      // (medidos na hora, com os estilos naturais valendo)
      clearCareStyles(panel);
      const targetHeight = panel.scrollHeight;
      const natural = getComputedStyle(panel);
      const targetMargin = natural.marginTop;
      const targetPadTop = natural.paddingTop;
      const targetPadBottom = natural.paddingBottom;
      const targetBorderTop = natural.borderTopWidth;
      const targetBorderBottom = natural.borderBottomWidth;
      // começa do ponto medido e anima abrindo para baixo, com fade…
      panel.style.height = `${startHeight}px`;
      panel.style.marginTop = startMargin;
      panel.style.paddingTop = startPadTop;
      panel.style.paddingBottom = startPadBottom;
      panel.style.borderTopWidth = startBorderTop;
      panel.style.borderBottomWidth = startBorderBottom;
      panel.style.opacity = "0";
      panel.style.transform = "translateY(-8px)";
      // …força o navegador a registrar esse estado e anima
      void panel.offsetHeight;
      panel.style.height = `${targetHeight}px`;
      panel.style.marginTop = targetMargin;
      panel.style.paddingTop = targetPadTop;
      panel.style.paddingBottom = targetPadBottom;
      panel.style.borderTopWidth = targetBorderTop;
      panel.style.borderBottomWidth = targetBorderBottom;
      panel.style.opacity = "1";
      panel.style.transform = "translateY(0)";
      panel._careTimer = setTimeout(() => {
        panel._careTimer = null;
        // limpa os estilos fixos: o painel volta a acompanhar o conteúdo
        clearCareStyles(panel);
      }, CARE_MS);
    } else {
      if (panel.hidden) return;
      panel._careClosing = true;
      // parte do ponto ATUAL na tela (mesmo se ele ainda estava
      // abrindo), para o fechamento nunca dar um salto para trás:
      // fixa altura, respiros e bordas nos valores deste instante
      const now = getComputedStyle(panel);
      panel.style.height = `${panel.getBoundingClientRect().height}px`;
      panel.style.paddingTop = now.paddingTop;
      panel.style.paddingBottom = now.paddingBottom;
      panel.style.borderTopWidth = now.borderTopWidth;
      panel.style.borderBottomWidth = now.borderBottomWidth;
      void panel.offsetHeight;
      // recolhe para cima de forma suave e contínua: altura, margem,
      // respiros e bordas vão a zero JUNTOS, com o fade — se o
      // respiro e a borda ficassem, a caixa pararia em padding +
      // borda (38px no celular, 54px no desktop) e esse resto
      // sumiria de uma vez no fim: era o travamento com pulo
      panel.style.height = "0px";
      panel.style.marginTop = "0px";
      panel.style.paddingTop = "0px";
      panel.style.paddingBottom = "0px";
      panel.style.borderTopWidth = "0px";
      panel.style.borderBottomWidth = "0px";
      panel.style.opacity = "0";
      panel.style.transform = "translateY(-8px)";
      panel._careTimer = setTimeout(() => {
        panel._careTimer = null;
        panel._careClosing = false;
        panel.hidden = true;
        clearCareStyles(panel);
      }, CARE_MS);
    }
  }

  careToggles.forEach((toggle) => {
    toggle.addEventListener("click", () => {
      // a pessoa interagiu: o destaque inicial do Pré sai e, daqui em
      // diante, quem está destacado é só o cuidado que estiver aberto
      careToggles.forEach((item) => item.classList.remove("destaque"));
      const panel = document.getElementById(toggle.getAttribute("aria-controls"));
      const willOpen = panel ? !panel._careOpen : false;
      // um cuidado por vez: abrir um fecha o outro; apertar o mesmo botão fecha
      careToggles.forEach((item) => setCare(item, false));
      if (willOpen) setCare(toggle, true);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") careToggles.forEach((item) => setCare(item, false));
  });

})();

