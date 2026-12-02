
/* ==========================================
   REINIEL & JANINE WEDDING WEBSITE
   December 18, 2026
========================================== */

// GOOGLE FORM RSVP LINK
const GOOGLE_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSf6QnHOtj4JjtXvdnh-CreqM_2uf4KHf9JktUlK9IPTTTePFg/viewform?usp=dialog";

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


// ==========================================
// 4. GOOGLE FORMS RSVP CONNECTION
// ==========================================

const rsvpLink = $("rsvpLink");
const rsvpHelp = $("rsvpHelp");

if (rsvpLink) {

  if (
    GOOGLE_FORM_URL &&
    GOOGLE_FORM_URL.startsWith(
      "https://docs.google.com/forms/"
    )
  ) {

    rsvpLink.href = GOOGLE_FORM_URL;
    rsvpLink.target = "_blank";
    rsvpLink.rel = "noopener noreferrer";

    if (rsvpHelp) {
      rsvpHelp.textContent =
        "Thank you for taking the time to respond. We can't wait to celebrate with you!";
    }

  } else {

    rsvpLink.addEventListener("click", (event) => {

      event.preventDefault();

      alert(
        "The wedding RSVP form link will be available soon."
      );

    });

  }

}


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
