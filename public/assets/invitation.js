(() => {
  "use strict";

  const settings = window.weddingConfig;
  if (!settings) return;

  const $ = (selector) => document.querySelector(selector);
  const all = (selector) => Array.from(document.querySelectorAll(selector));
  const valueAt = (object, path) => path.split(".").reduce((value, key) => value?.[key], object);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const opening = $("#opening");
  const openButton = $("#open-invitation");
  const music = $("#music");
  const paper = $("#paper");
  const menu = $("#wedding-navigation");
  const menuToggle = $("#menu-toggle");
  const form = $("#rsvp-form");
  const submit = $("#rsvp-submit");
  const error = $("#rsvp-error");
  const success = $("#rsvp-success");
  const start = Date.parse(settings.start);
  const counts = all("[data-count]");

  let language = "en";
  let musicPreference;
  let musicRequest = 0;
  let fade = 0;
  let openingTimer = 0;
  let sending = false;
  let errorLabel = "";
  let assetsShown = false;
  let openedEnvelope = false;

  const text = () => settings.copy[language];

  function updateIcon(control, name) {
    control.querySelector("use").setAttribute("href", "#ico-" + name);
  }

  function createIcon(name) {
    const namespace = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(namespace, "svg");
    const use = document.createElementNS(namespace, "use");
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", "#ico-" + name);
    svg.append(use);
    return svg;
  }

  function isMusicPlaying() {
    return !music.paused && !music.ended && !music.error && music.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA;
  }

  function syncSound() {
    const playing = isMusicPlaying();
    for (const button of all("[data-sound]")) {
      const label = playing ? text().pauseMusic : text().playMusic;
      button.setAttribute("aria-label", label);
      button.title = label;
      updateIcon(button, playing ? "volume" : "mute");
    }
  }

  function applyLanguage() {
    document.documentElement.lang = language;
    for (const element of all("[data-copy]")) element.textContent = valueAt(text(), element.dataset.copy);
    for (const element of all("[data-placeholder]")) element.placeholder = valueAt(text(), element.dataset.placeholder);
    for (const element of all("[data-alt]")) element.alt = valueAt(text(), element.dataset.alt);
    for (const control of all("[data-language]")) {
      const label = control.querySelector("span");
      label.lang = language === "en" ? "si" : "en";
      label.textContent = language === "en" ? "සිංහල" : "English";
    }
    menuToggle.setAttribute("aria-label", text().menu);
    menu.setAttribute("aria-label", text().invitation);
    submit.querySelector("span").textContent = sending ? text().sending : text().send;
    if (errorLabel) error.textContent = text()[errorLabel];
    syncSound();
  }

  function applyConfiguration() {
    for (const element of all("[data-config]")) element.textContent = valueAt(settings, element.dataset.config);
    for (const element of all("[data-link]")) element.href = valueAt(settings, element.dataset.link);
    for (const element of all("[data-date]")) element.dateTime = settings.start.slice(0, 10);
    for (const [section, enabled] of Object.entries(settings.sections)) {
      const region = document.getElementById(section);
      const link = menu.querySelector('a[href="#' + section + '"]');
      if (region) region.hidden = !enabled;
      if (link) link.hidden = !enabled;
    }
    $("#footer-message").hidden = settings.sections.illustration;

    if (settings.media.music) music.src = settings.media.music;
    if (settings.media.paper) paper.src = settings.media.paper;
    for (const button of all("[data-sound]")) button.hidden = !settings.media.music;

    const contactLinks = $("#contact-links");
    const whatsapp = $("#whatsapp-buttons");
    settings.contacts.forEach((contact, index) => {
      const call = document.createElement("a");
      call.className = "text-link";
      call.href = "tel:+" + contact.whatsapp;
      call.append(createIcon("phone"), contact.name + " " + contact.phone);
      contactLinks.append(call);

      const button = document.createElement("button");
      const label = document.createElement("span");
      button.type = "button";
      button.className = "button button-outline";
      label.dataset.copy = "whatsapp." + index;
      button.append(createIcon("whatsapp"), label);
      button.addEventListener("click", () => sendWhatsApp(contact));
      whatsapp.append(button);
    });
  }

  async function beginMusic() {
    if (!settings.media.music || (!music.paused && !music.error)) return;
    if (music.error) music.load();
    const request = ++musicRequest;
    cancelAnimationFrame(fade);
    music.volume = 0.035;
    try {
      await music.play();
    } catch {
      syncSound();
      return;
    }
    if (musicRequest !== request || music.paused) return;
    const started = performance.now();
    const step = (now) => {
      if (!isMusicPlaying() || musicRequest !== request) return;
      const progress = Math.min(1, (now - started) / 1800);
      music.volume = 0.035 + 0.37 * progress;
      if (progress < 1) fade = requestAnimationFrame(step);
    };
    fade = requestAnimationFrame(step);
    syncSound();
  }

  for (const event of ["play", "playing", "waiting", "pause", "ended", "error", "emptied"]) {
    music.addEventListener(event, syncSound);
  }

  for (const button of all("[data-sound]")) {
    button.addEventListener("click", () => {
      if (!music.paused && !music.error) {
        musicPreference = "muted";
        musicRequest++;
        cancelAnimationFrame(fade);
        music.pause();
        paper.pause();
      } else {
        musicPreference = "enabled";
        void beginMusic();
      }
    });
  }

  function showMainAssets() {
    if (assetsShown) return;
    assetsShown = true;

    const photo = $("#couple-portrait");
    photo.addEventListener("error", () => {
      photo.hidden = true;
      photo.parentElement.classList.add("asset-failed");
    }, { once: true });
    photo.srcset = encodeURI(settings.media.portraitSmall) + " 720w, " + encodeURI(settings.media.portrait) + " 1800w";
    photo.src = settings.media.portrait;
    if (settings.sections.illustration) {
      const illustration = $("#wedding-illustration");
      illustration.addEventListener("error", () => {
        $("#illustration").hidden = true;
        $("#footer-message").hidden = false;
      }, { once: true });
      illustration.src = settings.media.illustration;
    }
    $("#map").src = settings.mapEmbed;
  }

  function revealInvitation() {
    clearTimeout(openingTimer);
    if (opening.open) opening.close();
    document.documentElement.classList.remove("envelope-visible");
    showMainAssets();
    if (openedEnvelope) $(".hero").classList.add("hero-entered");

    const linkedSection = location.hash && document.getElementById(location.hash.slice(1));
    if (linkedSection instanceof HTMLElement && !linkedSection.hidden) {
      linkedSection.tabIndex = -1;
      linkedSection.focus({ preventScroll: true });
      linkedSection.scrollIntoView({ behavior: "instant" });
    } else {
      $(".hero-names").focus({ preventScroll: true });
    }

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      }, { threshold: 0.08 });
      all("[data-reveal]").forEach((element) => observer.observe(element));
    }
  }

  openButton.addEventListener("click", () => {
    if (opening.classList.contains("is-opening")) return;
    if (musicPreference !== "muted") {
      void beginMusic();
      if (settings.media.paper && !reducedMotion.matches) void paper.play().catch(() => {});
    }

    openedEnvelope = true;
    showMainAssets();
    if (reducedMotion.matches) {
      revealInvitation();
      return;
    }
    opening.classList.add("is-opening");
    openButton.setAttribute("aria-disabled", "true");
    openingTimer = setTimeout(revealInvitation, 2850);
  });

  opening.addEventListener("animationend", (event) => {
    if (event.target === opening && event.animationName === "invitation-out") revealInvitation();
  });
  $("#skip-opening").addEventListener("click", revealInvitation);
  opening.addEventListener("cancel", (event) => {
    event.preventDefault();
    revealInvitation();
  });

  for (const button of all("[data-language]")) {
    button.addEventListener("click", () => {
      language = language === "en" ? "si" : "en";
      applyLanguage();
    });
  }

  function toggleMenu(open) {
    menu.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    updateIcon(menuToggle, open ? "close" : "menu");
  }

  menuToggle.addEventListener("click", () => toggleMenu(!menu.classList.contains("menu-open")));
  for (const anchor of menu.querySelectorAll("a")) anchor.addEventListener("click", () => toggleMenu(false));
  menu.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      toggleMenu(false);
      menuToggle.focus();
    }
  });

  function refreshCountdown() {
    const remaining = Math.max(0, Math.floor((start - Date.now()) / 1000));
    const digits = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60];
    counts.forEach((node, index) => { node.textContent = String(digits[index]).padStart(2, "0"); });
  }

  function calendarTimestamp(iso) {
    return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  }

  const calendarText = (value) => value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/[,;]/g, "\\$&");

  $("#calendar").addEventListener("click", (event) => {
    if (!URL.createObjectURL) return;
    event.preventDefault();
    const calendar = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invitation//EN", "BEGIN:VEVENT",
      "UID:" + settings.calendarUid,
      "DTSTAMP:" + settings.calendarTimestamp,
      "DTSTART:" + calendarTimestamp(settings.start),
      "DTEND:" + calendarTimestamp(settings.end),
      "SUMMARY:" + calendarText("Wedding of " + settings.couple.names),
      "DESCRIPTION:" + calendarText("Join us to celebrate the wedding of " + settings.couple.names + "!"),
      "LOCATION:" + calendarText(settings.venue + ", " + settings.address),
      "END:VEVENT", "END:VCALENDAR", "",
    ].join("\r\n");
    const path = URL.createObjectURL(new Blob([calendar], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = path;
    link.download = "Upeksha_and_Sam_Wedding.ics";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(path), 10000);
  });

  function sendWhatsApp(contact) {
    const values = new FormData(form);
    const name = String(values.get("Guest Name") || "").trim() || "(Not entered yet)";
    const status = values.get("Participation Status") || "(Not selected yet)";
    const greeting = String(values.get("Greetings Message") || "").trim();
    const lines = [
      "Wedding RSVP - " + settings.couple.names + " (" + settings.copy.en.overlayDate + ")",
      "Guest Name: " + name,
      "Status: " + status,
    ];
    if (greeting) lines.push("Greetings: " + greeting);
    window.open("https://wa.me/" + contact.whatsapp + "?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener,noreferrer");
  }

  function showError(key) {
    errorLabel = key;
    error.textContent = text()[key];
    error.hidden = false;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending) return;
    sending = true;
    errorLabel = "";
    error.hidden = true;
    submit.disabled = true;
    submit.querySelector("span").textContent = text().sending;
    const guest = { ...Object.fromEntries(new FormData(form)), Language: language };

    try {
      const response = await fetch(settings.rsvp.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          ...guest,
          access_key: settings.rsvp.accessKey,
          subject: "New Wedding RSVP Confirmation!",
          from_name: settings.couple.names + " Wedding Site",
        }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        showError("rsvpError");
        return;
      }

      void fetch(settings.rsvp.backup, {
        method: "POST",
        mode: "no-cors",
        keepalive: true,
        body: JSON.stringify(guest),
      }).catch(() => {});
      form.reset();
      form.hidden = true;
      success.hidden = false;
      success.focus();
    } catch {
      showError("networkError");
    } finally {
      sending = false;
      submit.disabled = false;
      submit.querySelector("span").textContent = text().send;
    }
  });

  applyConfiguration();
  applyLanguage();
  refreshCountdown();
  if (settings.sections.countdown) setInterval(refreshCountdown, 1000);

  if (typeof opening.showModal === "function") {
    opening.showModal();
    document.documentElement.classList.add("envelope-visible");
    $("#envelope-title").focus({ preventScroll: true });
  } else {
    showMainAssets();
  }
})();
