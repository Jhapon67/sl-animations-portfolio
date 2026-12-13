const siteConfig = {
  commissionsOpen: false,
  commissionForm: "https://forms.gle/kHN2oymUV1bW3zKf6",
  kofi: "https://ko-fi.com/sl1821",
  tiktok: "https://www.tiktok.com/@slartandanimation",
  youtube: "https://youtube.com/@slartandanimation",
  x: "https://x.com/STICK_LEGEND_21"
};

document.querySelectorAll("[data-link]").forEach((link) => {
  const destination = siteConfig[link.dataset.link];
  if (destination) {
    link.href = destination;
    link.rel = "noopener noreferrer";
  } else {
    link.removeAttribute("href");
    link.setAttribute("aria-disabled", "true");
    link.classList.add("unavailable");
  }
});

const status = document.querySelector("[data-commission-status]");
const description = document.querySelector("[data-commission-description]");
const formLink = document.querySelector('[data-link="commissionForm"]');
if (siteConfig.commissionsOpen) {
  status.textContent = "Commissions open";
  status.classList.add("is-open");
} else {
  status.textContent = "Commissions closed";
  description.textContent = "Commission requests are closed for now. Check back later or follow my social accounts for updates.";
  formLink.removeAttribute("href");
  formLink.setAttribute("aria-disabled", "true");
  formLink.classList.add("unavailable");
  formLink.textContent = "Requests are closed";
}

document.querySelector("[data-year]").textContent = new Date().getFullYear();

let audio;
let audioReady = false;
let audioResumePending = false;
let pendingTone = null;
let audioUnavailable = false;

function flushPendingTone() {
  if (!audio || audio.state !== "running") return;
  audioReady = true;
  if (!pendingTone) return;

  const tone = pendingTone;
  pendingTone = null;
  playTone(tone.frequency, tone.duration);
}

function resumeAudio() {
  if (!audio || audio.state === "closed" || audioResumePending) return;
  if (audio.state === "running") {
    flushPendingTone();
    return;
  }
  if (audio.state !== "suspended") return;

  audioResumePending = true;
  audio.resume().then(() => {
    audioResumePending = false;
    flushPendingTone();
  }).catch((error) => {
    audioResumePending = false;
    console.error("Could not start interface sounds.", error);
  });
}

function playTone(frequency, duration) {
  if (!audio || audio.state === "closed") return;
  if (!audioReady || audio.state !== "running") {
    pendingTone = { frequency, duration };
    resumeAudio();
    return;
  }

  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const now = audio.currentTime;
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.03, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
}

function enableSounds() {
  if (audioUnavailable) return;
  if (audio) {
    resumeAudio();
    return;
  }
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    audioUnavailable = true;
    console.warn("Interface sounds are unavailable in this browser.");
    return;
  }

  try {
    audio = new AudioContextClass();
    resumeAudio();
  } catch (error) {
    console.error("Could not create interface sounds.", error);
  }
}

document.addEventListener("pointerdown", (event) => {
  enableSounds();
  if (event.target.closest("a, button")) playTone(260, 0.075);
});
document.addEventListener("keydown", enableSounds);
document.addEventListener("pointerover", (event) => {
  const control = event.target.closest("a, button");
  if (control && !control.contains(event.relatedTarget)) playTone(780, 0.045);
});
document.addEventListener("click", (event) => {
  if (event.detail === 0 && event.target.closest("a, button")) playTone(260, 0.075);
});

const artworkGallery = document.querySelector("[data-artwork-gallery]");
if (artworkGallery) {
  const artworks = window.artworks;
  const galleryImage = artworkGallery.querySelector("[data-artwork-image]");
  const galleryError = artworkGallery.querySelector("[data-gallery-error]");
  const previousButton = artworkGallery.querySelector("[data-gallery-previous]");
  const nextButton = artworkGallery.querySelector("[data-gallery-next]");
  const autoplayInterval = 9000;
  let currentArtwork = 0;
  let shuffleQueue = [];
  let transitionSequence = 0;
  let transitionTimer = null;

  function prepareShuffleQueue() {
    shuffleQueue = artworks.map((_, index) => index).filter((index) => index !== currentArtwork);
    for (let index = shuffleQueue.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffleQueue[index], shuffleQueue[swapIndex]] = [shuffleQueue[swapIndex], shuffleQueue[index]];
    }
  }

  function releaseIncomingArtwork(sequence) {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (sequence !== transitionSequence) return;
        galleryImage.classList.remove("is-entering-left", "is-entering-right");
      });
    });
  }

  function showArtwork(index, direction = "next") {
    if (transitionTimer !== null) {
      window.clearTimeout(transitionTimer);
      transitionTimer = null;
    }
    const sequence = ++transitionSequence;
    currentArtwork = (index + artworks.length) % artworks.length;
    const artwork = artworks[currentArtwork];
    const isNext = direction === "next";
    const exitingClass = isNext ? "is-exiting-left" : "is-exiting-right";
    const enteringClass = isNext ? "is-entering-right" : "is-entering-left";

    galleryImage.classList.remove("is-exiting-left", "is-exiting-right", "is-entering-left", "is-entering-right");
    galleryImage.classList.add(exitingClass);
    galleryError.hidden = true;
    const transitionDelay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 240;
    transitionTimer = window.setTimeout(() => {
      if (sequence !== transitionSequence) return;
      transitionTimer = null;
      galleryImage.classList.remove(exitingClass);
      galleryImage.classList.add(enteringClass);
      galleryImage.alt = `${artwork.title}, artwork by SL Animations`;
      galleryImage.src = artwork.src;
      if (galleryImage.complete && galleryImage.naturalWidth > 0) releaseIncomingArtwork(sequence);
    }, transitionDelay);
  }

  galleryImage.addEventListener("load", () => {
    galleryError.hidden = true;
    if (galleryImage.classList.contains("is-entering-left") || galleryImage.classList.contains("is-entering-right")) {
      releaseIncomingArtwork(transitionSequence);
    }
  });
  galleryImage.addEventListener("error", () => {
    galleryImage.classList.remove("is-exiting-left", "is-exiting-right", "is-entering-left", "is-entering-right");
    galleryError.textContent = "This artwork could not be loaded. Check that its PNG is in assets/artwork.";
    galleryError.hidden = false;
    console.error("Could not load artwork image:", galleryImage.currentSrc);
  });
  previousButton.addEventListener("click", () => {
    showArtwork(currentArtwork - 1, "previous");
    prepareShuffleQueue();
  });
  nextButton.addEventListener("click", () => {
    showArtwork(currentArtwork + 1, "next");
    prepareShuffleQueue();
  });

  galleryImage.alt = `${artworks[currentArtwork].title}, artwork by SL Animations`;
  prepareShuffleQueue();
  window.setInterval(() => {
    if (document.hidden) return;
    if (shuffleQueue.length === 0) prepareShuffleQueue();
    showArtwork(shuffleQueue.shift(), Math.random() < 0.5 ? "previous" : "next");
  }, autoplayInterval);
}
