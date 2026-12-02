
// ==========================================
// REINIEL & JANINE WEDDING WEBSITE
// December 18, 2026
// ==========================================

// GOOGLE FORM RSVP LINK
const GOOGLE_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSf6QnHOtj4JjtXvdnh-CreqM_2uf4KHf9JktUlK9IPTTTePFg/viewform?usp=dialog";

// WEDDING DATE
const weddingDate = new Date(2026, 11, 18, 0, 0, 0);

// ELEMENT SELECTOR
const $ = (id) => document.getElementById(id);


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
// 2. INVITATION ENVELOPE OPENING
// ==========================================

const gate = $("invitationGate");
const envelope = $("openInvitation");
const message = $("invitationMessage");

let envelopeOpened = false;

if (gate && envelope && message) {

  envelope.addEventListener("click", () => {

    if (envelopeOpened) return;

    envelopeOpened = true;

    envelope.classList.add("opened");

    if ($("invitationHint")) {
      $("invitationHint").textContent =
        "YOUR INVITATION IS OPEN";
    }

    window.setTimeout(() => {

      message.classList.add("show");

      message.setAttribute("aria-hidden", "false");

      if ($("enterWebsite")) {
        $("enterWebsite").focus();
      }

    }, 650);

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

if (soundButton && music) {

  soundButton.addEventListener("click", async () => {

    if (music.paused) {

      await startMusic();

    } else {

      music.pause();

      updateSoundButton();

    }

  });

  music.addEventListener(
    "play",
    updateSoundButton
  );

  music.addEventListener(
    "pause",
    updateSoundButton
  );

  updateSoundButton();

}


// ==========================================
// 4. ENTER WEDDING WEBSITE
// ==========================================

const enterWebsite = $("enterWebsite");

if (enterWebsite && gate) {

  enterWebsite.addEventListener("click", async () => {

    document.body.classList.add("site-entered");

    gate.classList.add("leaving");

    // Start music after the guest clicks.
    await startMusic();

    window.setTimeout(() => {

      gate.hidden = true;

      const home = $("home");

      if (home) {
        home.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }

    }, 850);

  });

}


// ==========================================
// 5. GOOGLE FORMS RSVP CONNECTION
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

    // Connect Google Form.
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
// 6. SCROLL REVEAL ANIMATIONS
// ==========================================

const revealItems =
  document.querySelectorAll(".reveal");

if (
  "IntersectionObserver" in window &&
  !window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches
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
      threshold: 0.12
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
// 7. MOBILE NAVIGATION
// ==========================================

const menuButton = $("menuBtn");
const nav = $("nav");

if (menuButton && nav) {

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

    link.addEventListener("click", () => {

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

    });

  });

}


// ==========================================
// END OF REINIEL & JANINE WEDDING WEBSITE
// ==========================================
