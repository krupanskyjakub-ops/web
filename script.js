(() => {
  const body = document.body;
  const root = document.documentElement;
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("menu");
  const hero = document.querySelector(".hero");
  const progressBar = document.querySelector(".scroll-progress");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Scroll: header, ukazatel postupu, linka kroků ---------- */
  const steps = document.querySelector(".steps");
  const stepItems = [...document.querySelectorAll(".step")];
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 12);
    if (hero && y < hero.offsetHeight * 0.5) document.querySelectorAll("#menu > a.is-active").forEach((l) => l.classList.remove("is-active"));
    const max = document.documentElement.scrollHeight - innerHeight;
    progressBar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    if (steps) {
      const r = steps.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / (r.height * 0.9)));
      steps.style.setProperty("--progress", p.toFixed(3));
      stepItems.forEach((el, i) => el.classList.toggle("is-lit", p >= i / Math.max(1, stepItems.length - 1) - 0.02));
    }
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* ---------- Mobilní menu ---------- */
  const setMenu = (open) => {
    body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Zavřít menu" : "Otevřít menu");
  };
  toggle.addEventListener("click", () => setMenu(!body.classList.contains("nav-open")));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  window.matchMedia("(min-width: 901px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

  /* ---------- Aktivní položka menu ---------- */
  const links = [...nav.querySelectorAll(':scope > a[href^="#"]')];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + entry.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  links.forEach((l) => { const s = document.querySelector(l.getAttribute("href")); if (s) spy.observe(s); });

  /* ---------- Postupné zobrazení při scrollu ---------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
      el.style.transitionDelay = `${Math.max(0, siblings.indexOf(el)) * 70}ms`;
      el.classList.add("is-visible");
      setTimeout(() => (el.style.transitionDelay = ""), 900);
      revealObserver.unobserve(el);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  /* ---------- Efekty myši (jen počítač) ---------- */
  if (finePointer && !reduceMotion) {
    body.classList.add("has-pointer");
    const glow = document.querySelector(".cursor-glow");
    const portrait = document.querySelector("[data-parallax]");
    let tx = innerWidth / 2, ty = innerHeight / 3, gx = tx, gy = ty;

    window.addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      root.style.setProperty("--mx", tx + "px");
      root.style.setProperty("--my", ty + "px");
    }, { passive: true });

    const loop = () => {
      gx += (tx - gx) * 0.12;
      gy += (ty - gy) * 0.12;
      glow.style.setProperty("--gx", gx + "px");
      glow.style.setProperty("--gy", gy + "px");
      requestAnimationFrame(loop);
    };
    loop();

    // Fotka se jemně hýbe proti myši
    if (portrait && hero) {
      hero.addEventListener("pointermove", (e) => {
        const r = hero.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - 0.5;
        const dy = (e.clientY - r.top) / r.height - 0.5;
        portrait.style.setProperty("--px", `${dx * -18}px`);
        portrait.style.setProperty("--py", `${dy * -12}px`);
      });
      hero.addEventListener("pointerleave", () => {
        portrait.style.setProperty("--px", "0px");
        portrait.style.setProperty("--py", "0px");
      });
    }

    // Světlo a červený okraj pod kurzorem
    document.querySelectorAll(".spot").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--x", `${e.clientX - r.left}px`);
        el.style.setProperty("--y", `${e.clientY - r.top}px`);
      });
    });

    // 3D náklon karet
    document.querySelectorAll(".tilt").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - 0.5;
        const dy = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `rotateX(${dy * -7}deg) rotateY(${dx * 9}deg) translateY(-4px)`;
      });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });

    // Magnetická tlačítka
    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx * 0.18}px, ${dy * 0.28}px)`;
      });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });
  }

  /* ---------- Tlačítka "Chci konzultaci" → formulář ---------- */
  document.querySelectorAll("[data-focus-form]").forEach((a) =>
    a.addEventListener("click", () => {
      if (finePointer) setTimeout(() => document.querySelector('#contact-form [name="name"]')?.focus({ preventScroll: true }), 700);
    })
  );

  /* ---------- Rozbalení služeb ---------- */
  document.querySelectorAll(".service-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".service-card");
      const open = !card.classList.contains("is-open");
      card.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
      btn.firstChild.textContent = open ? "Méně " : "Zjistit více ";
    });
  });

  /* ---------- Hypoteční kalkulačka ---------- */
  const fmt = new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 0 });
  const czk = (n) => fmt.format(Math.round(n)) + " Kč";
  const yearsLabel = (y) => (y < 5 ? "roky" : "let");
  const amount = document.getElementById("c-amount");
  const years = document.getElementById("c-years");
  const rate = document.getElementById("c-rate");
  const out = (id) => document.getElementById(id);
  let last = null;
  let shown = 0;

  const animateNumber = (el, to) => {
    if (reduceMotion) { el.textContent = czk(to); shown = to; return; }
    const from = shown, start = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - start) / 350);
      const v = from + (to - from) * (1 - Math.pow(1 - k, 3));
      el.textContent = czk(v);
      if (k < 1) requestAnimationFrame(step); else shown = to;
    };
    requestAnimationFrame(step);
  };

  const calc = () => {
    const P = +amount.value, n = +years.value * 12, r = +rate.value / 100 / 12;
    const m = r === 0 ? P / n : (P * r) / (1 - Math.pow(1 + r, -n));
    const total = m * n;
    const rateText = (+rate.value).toLocaleString("cs-CZ", { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + " %";

    const ia = out("i-amount"), iy = out("i-years"), ir = out("i-rate");
    if (document.activeElement !== ia) ia.value = fmt.format(P);
    if (document.activeElement !== iy) iy.value = years.value;
    if (document.activeElement !== ir) ir.value = (+rate.value).toLocaleString("cs-CZ", { minimumFractionDigits: 1, maximumFractionDigits: 2 });
    out("u-years").textContent = yearsLabel(+years.value);
    animateNumber(out("r-payment"), m);
    out("r-total").textContent = czk(total);
    out("r-interest").textContent = czk(total - P);
    out("r-bar").style.width = (P / total) * 100 + "%";
    [amount, years, rate].forEach((i) => i.style.setProperty("--p", ((i.value - i.min) / (i.max - i.min)) * 100 + "%"));
    last = { P, y: years.value, rateText, m };
  };
  [amount, years, rate].forEach((i) => i.addEventListener("input", calc));

  /* Ruční zadání hodnot do políček */
  const parseNum = (s) => parseFloat(String(s).replace(/\s/g, "").replace(/Kč|%|let|roky?/gi, "").replace(",", "."));
  [["i-amount", amount], ["i-years", years], ["i-rate", rate]].forEach(([id, slider]) => {
    const field = out(id);
    const apply = (final) => {
      let v = parseNum(field.value);
      if (isNaN(v)) { if (final) calc(); return; }
      const min = +slider.min, max = +slider.max;
      if (final) v = Math.min(max, Math.max(min, v));
      else if (v < min || v > max) return;
      slider.value = v;
      calc();
    };
    field.addEventListener("input", () => apply(false));
    field.addEventListener("change", () => apply(true));
    field.addEventListener("blur", () => { apply(true); calc(); });
    field.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); field.blur(); } });
    field.addEventListener("focus", () => field.select());
  });
  calc();

  /* ---------- Formulář ---------- */
  const form = document.getElementById("contact-form");
  document.getElementById("calc-cta").addEventListener("click", () => {
    form.elements.topic.value = "Hypotéka a bydlení";
    if (last && !form.elements.message.value.trim()) {
      form.elements.message.value =
        `Dobrý den, zajímá mě hypotéka ve výši ${czk(last.P)} na ${last.y} let. ` +
        `Orientační splátka z kalkulačky vychází ${czk(last.m)} měsíčně (sazba ${last.rateText}). Můžete mi připravit přesnou nabídku?`;
    }
  });

  /* Odesílání přímo z webu přes Web3Forms.
     Klíč získáte zdarma na https://web3forms.com (zadáte svůj e-mail a klíč vám přijde).
     Dokud klíč není vyplněný, formulář otevře e-mail jako dřív. */
  const WEB3FORMS_KEY = "50a77eac-9037-4f4a-b386-39b8d0f99e79";
  const status = form.querySelector(".form-status");
  const submitBtn = form.querySelector(".form-submit span");
  const success = document.getElementById("form-success");

  const mailtoFallback = (d) => {
    const subject = encodeURIComponent(`Poptávka z webu: ${d.get("topic")}`);
    const text = `Jméno: ${d.get("name")}\nE-mail: ${d.get("email")}\nTelefon: ${d.get("phone") || "-"}\nTéma: ${d.get("topic")}\n\nZpráva:\n${d.get("message")}`;
    window.location.href = `mailto:jakub.krupansky@bcas.cz?subject=${subject}&body=${encodeURIComponent(text)}`;
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    form.classList.add("was-validated");
    status.textContent = "";
    if (!form.checkValidity()) {
      form.querySelector(":invalid")?.focus();
      return;
    }
    const d = new FormData(form);
    if (d.get("botcheck")) return;
    if (!WEB3FORMS_KEY || WEB3FORMS_KEY === "SEM_VLOZTE_KLIC") {
      mailtoFallback(d);
      return;
    }

    submitBtn.textContent = "Odesílám…";
    form.classList.add("is-sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `Poptávka z webu: ${d.get("topic")}`,
          from_name: "jakubkrupansky.cz",
          replyto: d.get("email"),
          "Jméno": d.get("name"),
          "E-mail": d.get("email"),
          "Telefon": d.get("phone") || "-",
          "Téma": d.get("topic"),
          "Zpráva": d.get("message"),
          botcheck: false,
        }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok || result.success === false) throw new Error(result.message || res.status);
      form.reset();
      form.classList.remove("was-validated");
      form.hidden = true;
      success.hidden = false;
      success.focus();
    } catch (err) {
      status.innerHTML = 'Zprávu se nepodařilo odeslat. Zkuste to prosím znovu, nebo mi zavolejte na <a href="tel:+420608070473">608 070 473</a>.';
    } finally {
      submitBtn.textContent = "Odeslat zprávu";
      form.classList.remove("is-sending");
    }
  });

  document.getElementById("form-again")?.addEventListener("click", () => {
    success.hidden = true;
    form.hidden = false;
    form.querySelector('[name="name"]').focus();
  });

  /* ---------- Google Analytics se souhlasem ----------
     ID měření najdete v Google Analytics: Správce > Datové proudy > váš web (začíná na G-). */
  const GA_ID = "G-HH4CDHQR19";
  const CONSENT_KEY = "jk-cookies";
  const gaReady = /^G-[A-Z0-9]+$/.test(GA_ID);
  const readConsent = () => { try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; } };
  const saveConsent = (v) => { try { localStorage.setItem(CONSENT_KEY, v); } catch (e) {} };
  let gaLoaded = false;

  const loadGA = () => {
    if (gaLoaded || !gaReady) return;
    gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID);
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(s);
  };

  const showBanner = () => {
    if (document.getElementById("cookie-bar")) return;
    const bar = document.createElement("div");
    bar.id = "cookie-bar";
    bar.className = "cookie-bar";
    bar.setAttribute("role", "dialog");
    bar.setAttribute("aria-label", "Souhlas s cookies");
    bar.innerHTML = `
      <p>Rád bych věděl, jak web používáte, abych ho mohl zlepšovat. K tomu používám Google Analytics, který ukládá cookies. Souhlasíte? <a href="cookies.html">Více o cookies</a></p>
      <div class="cookie-actions">
        <button type="button" class="btn btn-outline" data-consent="denied"><span>Odmítnout</span></button>
        <button type="button" class="btn btn-primary" data-consent="granted"><span>Přijmout</span></button>
      </div>`;
    document.body.appendChild(bar);
    requestAnimationFrame(() => bar.classList.add("is-visible"));
    bar.querySelectorAll("[data-consent]").forEach((b) =>
      b.addEventListener("click", () => {
        const v = b.dataset.consent;
        saveConsent(v);
        if (v === "granted") loadGA();
        bar.classList.remove("is-visible");
        setTimeout(() => bar.remove(), 400);
      })
    );
  };

  if (gaReady) {
    const c = readConsent();
    if (c === "granted") loadGA();
    else if (c !== "denied") setTimeout(showBanner, 1200);
    const settings = document.getElementById("cookie-settings");
    if (settings) {
      settings.hidden = false;
      settings.addEventListener("click", (e) => { e.preventDefault(); showBanner(); });
    }
  }

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
