
/* ==========================================
   REINIEL & JANINE WEDDING WEBSITE
   December 18, 2026
========================================== */


// WEDDING DATE
const weddingDate = new Date(2026, 11, 18, 0, 0, 0);

// ELEMENT SELECTOR
const $ = (id) => document.getElementById(id);

// REDUCED MOTION PREFERENCE
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;


// ==========================================
// 1. WEDDING COUNTDOWN
// ==========================================

function updateCountdown() {
  const days = $("days");
  const hours = $("hours");
  const minutes = $("minutes");
  const seconds = $("seconds");

  if (!days || !hours || !minutes || !seconds) return;

  const diff = Math.max(
    0,
    weddingDate.getTime() - Date.now()
  );

  days.textContent = String(
    Math.floor(diff / 86400000)
  ).padStart(3, "0");

  hours.textContent = String(
    Math.floor((diff % 86400000) / 3600000)
  ).padStart(2, "0");

  minutes.textContent = String(
    Math.floor((diff % 3600000) / 60000)
  ).padStart(2, "0");

  seconds.textContent = String(
    Math.floor((diff % 60000) / 1000)
  ).padStart(2, "0");

  if (diff === 0 && $("countdownNote")) {
    $("countdownNote").textContent =
      "TODAY IS THE DAY — LET'S CELEBRATE!";
  }
}

updateCountdown();

window.setInterval(updateCountdown, 1000);


// ==========================================
// 2. ENVELOPE OPENING AND WEBSITE TRANSITION
// ==========================================

const gate = $("invitationGate");
const envelope = $("openInvitation");
const invitationHint = $("invitationHint");

let envelopeOpened = false;

function openWeddingWebsite() {

  if (!gate) return;

  // Begin fading out the invitation screen
  gate.classList.add("leaving");

  document.body.classList.add("site-entered");

  // Remove the opening screen after the transition
  window.setTimeout(() => {

    gate.hidden = true;

    // Ensure the main page starts at the top
    window.scrollTo({
      top: 0,
      behavior: "instant"
    });

    // Reveal the main website
    document.body.classList.add("website-visible");

  }, prefersReducedMotion ? 50 : 1000);

}

if (gate && envelope) {

  envelope.addEventListener("click", () => {

    if (envelopeOpened) return;

    envelopeOpened = true;

    // Prevent repeated clicking
    envelope.disabled = true;

    // Open the envelope
    envelope.classList.add("opened");

    // Update opening hint
    if (invitationHint) {
      invitationHint.textContent =
        "WITH LOVE, REINIEL & JANINE";

      invitationHint.style.opacity = "0";
    }

    // Start music directly from the guest's click
    startMusic();

    // Give the envelope time to open before fading
    window.setTimeout(() => {

      openWeddingWebsite();

    }, prefersReducedMotion ? 50 : 1500);

  });

}


// ==========================================
// 3. BACKGROUND MUSIC
// ==========================================

const music = $("music");
const soundButton = $("sound");

function updateSoundButton() {

  if (!music || !soundButton) return;

  const playing = !music.paused;

  soundButton.innerHTML = playing
    ? '♫ <span>SOUND ON</span>'
    : '♫ <span>SOUND OFF</span>';

  soundButton.setAttribute(
    "aria-pressed",
    String(playing)
  );

  soundButton.setAttribute(
    "aria-label",
    playing
      ? "Turn background music off"
      : "Turn background music on"
  );

}

async function startMusic() {

  if (!music) return;

  try {

    await music.play();

  } catch (error) {

    console.warn(
      "Background music could not be played:",
      error
    );

  }

  updateSoundButton();

}

function stopMusic() {

  if (!music) return;

  music.pause();

  updateSoundButton();

}

if (music && soundButton) {

  soundButton.addEventListener("click", async () => {

    if (music.paused) {

      await startMusic();

    } else {

      stopMusic();

    }

  });

  music.addEventListener("play", updateSoundButton);
  music.addEventListener("pause", updateSoundButton);

  updateSoundButton();

}



/* ==========================================
   WEDDING RSVP AND PUBLIC GUEST WALL
========================================== */

const GUESTBOOK_URL =
  "https://script.google.com/macros/s/AKfycbzZfBo-OVfdL7UFW7fpdCqqGI_CIpGy42mOnCWdlZQu6cwJqIWEmrKgrZSbu5__GryQKQ/exec";

const guestbookForm = $("guestbookForm");
const guestbookStatus = $("guestbookStatus");
const guestbookSubmit = $("guestbookSubmit");
const guestWallList = $("guestWallList");


// ==========================================
// LOAD GUEST WALL
// ==========================================

function loadGuestWall() {

  if (!guestWallList) return;

  guestWallList.replaceChildren();

  const script = document.createElement("script");

  window.renderWeddingGuestWall = function(data) {

    guestWallList.replaceChildren();

    if (!data || !data.success || !Array.isArray(data.guests)) {
      guestWallList.textContent =
        "Unable to load messages. Please refresh the page.";
      return;
    }

    const guests = data.guests.filter(guest =>
      guest.attendance === "Attending" &&
      String(guest.message || "").trim().length > 0
    );

    if (!guests.length) {
      const empty = document.createElement("p");
      empty.className = "guest-wall-loading";
      empty.textContent =
        "Be the first to leave a loving message for Reiniel & Janine. ♡";

      guestWallList.appendChild(empty);
      return;
    }

    guests.forEach((guest) => {

      // MESSAGE CARD
      const card = document.createElement("article");
      card.className = "guest-message-card";

      // CARD HEADER
      const top = document.createElement("div");
      top.className = "guest-message-top";

      const avatar = document.createElement("div");
      avatar.className = "guest-avatar";
      avatar.textContent =
        (guest.name || "?").trim().charAt(0).toUpperCase();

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

      // MESSAGE
      const messageWrapper = document.createElement("div");
      messageWrapper.className = "guest-message-wrapper";

      const message = document.createElement("p");
      message.className = "guest-message-text";
      message.textContent = guest.message;

      messageWrapper.appendChild(message);

      // READ MORE FOR LONG MESSAGES
      if (guest.message.length > 110) {

        const readMore = document.createElement("button");

        readMore.type = "button";
        readMore.className = "guest-read-more";
        readMore.textContent = "Read more";

        readMore.setAttribute("aria-expanded", "false");

        readMore.addEventListener("click", () => {

          const expanded =
            message.classList.toggle("expanded");

          card.classList.toggle("message-expanded", expanded);

          readMore.textContent = expanded
            ? "Read less"
            : "Read more";

          readMore.setAttribute(
            "aria-expanded",
            String(expanded)
          );

        });

        messageWrapper.appendChild(readMore);
      }

      // ATTENDANCE
      const attendance = document.createElement("small");
      attendance.className = "guest-attendance";
      attendance.textContent = "Joyfully accepts";

      // ADD ALL ELEMENTS TO CARD
      card.append(top, messageWrapper, attendance);

      // IMPORTANT: ADD CARD TO GUEST WALL
      guestWallList.appendChild(card);

    });

  };

  script.onerror = function() {

    guestWallList.textContent =
      "We couldn't load the guest messages. Please refresh the page.";

    script.remove();

  };

  script.src =
    GUESTBOOK_URL +
    "?callback=renderWeddingGuestWall&t=" +
    Date.now();

  document.body.appendChild(script);

  script.onload = function() {
    script.remove();
  };

}


// ==========================================
// SUBMIT RSVP
// ==========================================

if (guestbookForm) {

  guestbookForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const formData = new FormData(guestbookForm);

    const name = String(
      formData.get("name") || ""
    ).trim();

    const attendance = String(
      formData.get("attendance") || ""
    ).trim();

    const message = String(
      formData.get("message") || ""
    ).trim();

    // Name and attendance are required.
    // Message is optional.
    if (!name || !attendance) {

      guestbookStatus.textContent =
        "Please enter your name and select your attendance.";

      return;
    }

    guestbookSubmit.disabled = true;
    guestbookSubmit.textContent = "SENDING YOUR RSVP...";

    guestbookStatus.textContent = "";

    const payload = new URLSearchParams({
      name,
      attendance,
      message
    });

    try {

      await fetch(GUESTBOOK_URL, {
        method: "POST",
        mode: "no-cors",
        body: payload
      });

      guestbookStatus.textContent =
        "Thank you! Your RSVP has been submitted. ♡";

      guestbookForm.reset();

      // Refresh the Guest Wall after submission.
      window.setTimeout(loadGuestWall, 2500);

    } catch (error) {

      guestbookStatus.textContent =
        "Something went wrong. Please try again.";

      console.error("RSVP submission error:", error);

    } finally {

      guestbookSubmit.disabled = false;

      guestbookSubmit.innerHTML =
        'SUBMIT MY RSVP <span aria-hidden="true">→</span>';

    }

  });

}


function formatGuestDate(dateValue) {

  if (!dateValue) return "";

  const parsedDate = new Date(dateValue);

  if (Number.isNaN(parsedDate.getTime())) {
    return String(dateValue);
  }

  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(parsedDate);

}

// INITIALIZE GUEST WALL
loadGuestWall();



// ==========================================
// 5. SCROLL REVEAL ANIMATIONS
// ==========================================

const revealItems =
  document.querySelectorAll(".reveal");

if (
  "IntersectionObserver" in window &&
  !prefersReducedMotion
) {

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {

      entries.forEach((entry) => {

        if (entry.isIntersecting) {

          entry.target.classList.add("visible");

          currentObserver.unobserve(entry.target);

        }

      });

    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px"
    }
  );

  revealItems.forEach((item) => {
    observer.observe(item);
  });

} else {

  revealItems.forEach((item) => {
    item.classList.add("visible");
  });

}


// ==========================================
// 6. MOBILE NAVIGATION
// ==========================================

const menuButton = $("menuBtn");
const nav = $("nav");

if (menuButton && nav) {

  function closeMenu() {

    nav.classList.remove("open");

    menuButton.setAttribute(
      "aria-expanded",
      "false"
    );

    menuButton.setAttribute(
      "aria-label",
      "Open navigation"
    );

    menuButton.textContent = "☰";

  }

  menuButton.addEventListener("click", () => {

    const isOpen = nav.classList.toggle("open");

    menuButton.setAttribute(
      "aria-expanded",
      String(isOpen)
    );

    menuButton.setAttribute(
      "aria-label",
      isOpen
        ? "Close navigation"
        : "Open navigation"
    );

    menuButton.textContent = isOpen
      ? "×"
      : "☰";

  });

  nav.querySelectorAll("a").forEach((link) => {

    link.addEventListener("click", closeMenu);

  });

  // Close menu when clicking outside
  document.addEventListener("click", (event) => {

    if (
      nav.classList.contains("open") &&
      !nav.contains(event.target) &&
      !menuButton.contains(event.target)
    ) {

      closeMenu();

    }

  });

  // Close menu when pressing Escape
  document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {
      closeMenu();
    }

  });

}


// ==========================================
// END OF REINIEL & JANINE WEDDING WEBSITE
// ==========================================
