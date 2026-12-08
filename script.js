/* =========================================================
   REINIEL & JANINE — WEDDING WEBSITE
   January 20, 2027
========================================================= */
"use strict";

const weddingDate = new Date(2027, 0, 20, 0, 0, 0);
const $ = (id) => document.getElementById(id);
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Countdown */
function updateCountdown() {
  const days = $("days"), hours = $("hours"), minutes = $("minutes"), seconds = $("seconds");
  if (!days || !hours || !minutes || !seconds) return;
  const diff = Math.max(0, weddingDate.getTime() - Date.now());
  days.textContent = String(Math.floor(diff / 86400000)).padStart(3, "0");
  hours.textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, "0");
  minutes.textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
  seconds.textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
  if (diff === 0 && $("countdownNote")) $("countdownNote").textContent = "TODAY IS THE DAY — LET'S CELEBRATE!";
}
updateCountdown();
window.setInterval(updateCountdown, 1000);

/* Music */
const music = $("music");
const soundButton = $("sound");
function updateSoundButton() {
  if (!music || !soundButton) return;
  const playing = !music.paused;
  soundButton.innerHTML = playing ? '♫ <span>SOUND ON</span>' : '♫ <span>SOUND OFF</span>';
  soundButton.setAttribute("aria-pressed", String(playing));
  soundButton.setAttribute("aria-label", playing ? "Turn background music off" : "Turn background music on");
}
async function startMusic() {
  if (!music) return;
  try { await music.play(); } catch (error) { console.warn("Background music could not be played:", error); }
  updateSoundButton();
}
function stopMusic() {
  if (!music) return;
  music.pause();
  updateSoundButton();
}
if (music && soundButton) {
  soundButton.addEventListener("click", async () => music.paused ? startMusic() : stopMusic());
  music.addEventListener("play", updateSoundButton);
  music.addEventListener("pause", updateSoundButton);
  updateSoundButton();
}

/* Envelope opening and transition */
const gate = $("invitationGate");
const envelope = $("openInvitation");
const invitationHint = $("invitationHint");
let envelopeOpened = false;

function enterWebsite() {
  if (!gate) return;
  document.body.classList.add("site-entered");
  gate.classList.add("leaving");
  window.setTimeout(() => {
    gate.hidden = true;
    window.scrollTo({ top: 0, behavior: "auto" });
  }, prefersReducedMotion ? 50 : 950);
}
if (gate && envelope) {
  envelope.addEventListener("click", () => {
    if (envelopeOpened) return;
    envelopeOpened = true;
    envelope.disabled = true;
    envelope.classList.add("opened");
    if (invitationHint) invitationHint.textContent = "WITH LOVE, REINIEL & JANINE";
    startMusic();
    window.setTimeout(enterWebsite, prefersReducedMotion ? 50 : 1450);
  });
}

/* RSVP and public Guest Wall */
const GUESTBOOK_URL = "https://script.google.com/macros/s/AKfycbzZfBo-OVfdL7UFW7fpdCqqGI_CIpGy42mOnCWdlZQu6cwJqIWEmrKgrZSbu5__GryQKQ/exec";
const guestbookForm = $("guestbookForm");
const guestbookStatus = $("guestbookStatus");
const guestbookSubmit = $("guestbookSubmit");
const guestWallList = $("guestWallList");

function formatGuestDate(value) {
  if (!value) return "";
  // Apps Script may return a date string or ISO timestamp.
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila", day: "numeric", month: "long", year: "numeric"
  }).format(parsed);
}

function showGuestWallMessage(message) {
  if (!guestWallList) return;
  const p = document.createElement("p");
  p.className = "guest-wall-loading";
  p.textContent = message;
  guestWallList.replaceChildren(p);
}

function renderWeddingGuestWall(data) {
  if (!guestWallList) return;
  guestWallList.replaceChildren();

  if (!data || !data.success || !Array.isArray(data.guests)) {
    showGuestWallMessage("Unable to load messages right now. Please refresh the page.");
    return;
  }

  // Only attending guests with a non-empty message appear on the public wall.
  const guests = data.guests.filter((guest) =>
    String(guest.attendance || "").toLowerCase() === "attending" &&
    String(guest.message || "").trim().length > 0
  );

  if (!guests.length) {
    showGuestWallMessage("Be the first to leave a loving message for Reiniel & Janine. ♡");
    return;
  }

  // The endpoint should already return newest first. Sort here if it provides dates.
  guests.sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());

  guests.forEach((guest) => {
    const card = document.createElement("article");
    card.className = "guest-message-card";

    const top = document.createElement("div");
    top.className = "guest-message-top";

    const avatar = document.createElement("div");
    avatar.className = "guest-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = String(guest.name || "Guest").trim().charAt(0).toUpperCase() || "?";

    const nameBlock = document.createElement("div");
    const name = document.createElement("h3");
    name.textContent = guest.name || "Guest";
    const date = document.createElement("small");
    date.className = "guest-date";
    date.textContent = formatGuestDate(guest.date);
    nameBlock.append(name, date);

    const heart = document.createElement("span");
    heart.className = "guest-heart";
    heart.textContent = "♡";
    heart.setAttribute("aria-hidden", "true");
    top.append(avatar, nameBlock, heart);

    const wrapper = document.createElement("div");
    wrapper.className = "guest-message-wrapper";
    const message = document.createElement("p");
    message.className = "guest-message-text";
    message.textContent = String(guest.message || "").trim();
    wrapper.appendChild(message);

    if (message.textContent.length > 110) {
      const readMore = document.createElement("button");
      readMore.type = "button";
      readMore.className = "guest-read-more";
      readMore.textContent = "Read more";
      readMore.setAttribute("aria-expanded", "false");
      readMore.addEventListener("click", () => {
        const expanded = message.classList.toggle("expanded");
        card.classList.toggle("message-expanded", expanded);
        readMore.textContent = expanded ? "Read less" : "Read more";
        readMore.setAttribute("aria-expanded", String(expanded));
      });
      wrapper.appendChild(readMore);
    }

    const attendance = document.createElement("small");
    attendance.className = "guest-attendance";
    attendance.textContent = "Joyfully accepts";
    card.append(top, wrapper, attendance);
    guestWallList.appendChild(card);
  });
}

function loadGuestWall() {
  if (!guestWallList) return;
  showGuestWallMessage("Loading messages from our loved ones...");

  // JSONP is used because the published Apps Script endpoint is cross-origin.
  const oldScript = document.getElementById("guestWallJsonp");
  if (oldScript) oldScript.remove();

  const callbackName = "renderWeddingGuestWall";
  window[callbackName] = renderWeddingGuestWall;

  const script = document.createElement("script");
  script.id = "guestWallJsonp";
  script.src = `${GUESTBOOK_URL}?callback=${callbackName}&t=${Date.now()}`;
  script.onerror = () => {
    showGuestWallMessage("We couldn't load the guest messages. Please refresh the page.");
    script.remove();
  };
  script.onload = () => script.remove();
  document.body.appendChild(script);
}

if (guestbookForm) {
  guestbookForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(guestbookForm);
    const name = String(formData.get("name") || "").trim();
    const attendance = String(formData.get("attendance") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!name || !attendance) {
      if (guestbookStatus) guestbookStatus.textContent = "Please enter your name and select your attendance.";
      return;
    }

    if (!GUESTBOOK_URL) {
      if (guestbookStatus) guestbookStatus.textContent = "The RSVP form is temporarily unavailable.";
      return;
    }

    if (guestbookSubmit) {
      guestbookSubmit.disabled = true;
      guestbookSubmit.textContent = "SENDING YOUR RSVP...";
    }
    if (guestbookStatus) guestbookStatus.textContent = "";

    const payload = new URLSearchParams({ name, attendance, message });

    try {
      // Apps Script web apps commonly accept URL-encoded POST requests.
      // no-cors prevents reading the response; success text means the request was sent,
      // not that the spreadsheet write was independently verified.
      await fetch(GUESTBOOK_URL, { method: "POST", mode: "no-cors", body: payload });
      if (guestbookStatus) {
        guestbookStatus.textContent = "Thank you! Your RSVP has been sent. Your response will be reflected once it is saved.";
      }
      guestbookForm.reset();
      window.setTimeout(loadGuestWall, 3000);
    } catch (error) {
      console.error("RSVP submission error:", error);
      if (guestbookStatus) guestbookStatus.textContent = "Something went wrong. Please try again.";
    } finally {
      if (guestbookSubmit) {
        guestbookSubmit.disabled = false;
        guestbookSubmit.innerHTML = 'SUBMIT MY RSVP <span aria-hidden="true">→</span>';
      }
    }
  });
}
loadGuestWall();

/* Scroll reveal */
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

/* Mobile navigation */
const menuButton = $("menuBtn");
const nav = $("nav");
if (menuButton && nav) {
  function closeMenu() {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
    menuButton.textContent = "☰";
  }
  menuButton.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    menuButton.textContent = isOpen ? "×" : "☰";
  });
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("click", (event) => {
    if (nav.classList.contains("open") && !nav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}
