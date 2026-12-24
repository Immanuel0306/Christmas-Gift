// CHRISTMAS GIFT FOR SHERILL — interactions
const $ = (selector) => document.querySelector(selector);

const welcomeScreen = $("#welcomeScreen");
const giftScreen = $("#giftScreen");
const momentsScreen = $("#momentsScreen");
const giftBox = $("#giftBox");
const giftMessage = $("#giftMessage");
const clickHint = $("#clickHint");
const backgroundMusic = $("#backgroundMusic");
const musicToggle = $("#musicToggle");
const musicLabel = musicToggle.querySelector(".music-label");
const memoryVideo = $("#memoryVideo");

// Soft snowfall: fewer, smaller flakes with slower movement.
const snowContainer = $("#snow-container");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!prefersReducedMotion) {
  for (let i = 0; i < 25; i += 1) {
    const flake = document.createElement("span");
    flake.className = "snowflake";
    flake.textContent = Math.random() > 0.72 ? "✧" : "❄";
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.fontSize = `${5 + Math.random() * 6}px`;
    flake.style.opacity = `${0.16 + Math.random() * 0.22}`;
    flake.style.animationDuration = `${15 + Math.random() * 13}s`;
    flake.style.animationDelay = `${-Math.random() * 24}s`;
    snowContainer.appendChild(flake);
  }
}

// Move through the gift experience.
$("#openGift").addEventListener("click", async () => {
  welcomeScreen.classList.add("hidden");
  giftScreen.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });

  // The opening button is a user gesture, so browsers may allow music to start here.
  if (backgroundMusic.paused) {
    try {
      await backgroundMusic.play();
      setMusicState(true);
    } catch (error) {
      // If the browser blocks playback, the visible music button remains available.
      setMusicState(false);
    }
  }
});

giftBox.addEventListener("click", () => {
  if (giftBox.classList.contains("opened")) return;
  giftBox.classList.add("opened");
  giftBox.setAttribute("aria-label", "Christmas gift opened");
  clickHint.classList.add("hidden");
  window.setTimeout(() => giftMessage.classList.remove("hidden"), 520);
});

$("#continueToMoments").addEventListener("click", () => {
  giftScreen.classList.add("hidden");
  momentsScreen.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Background music controls.
const musicVolume = $("#musicVolume");
backgroundMusic.volume = Number(musicVolume.value);

function setMusicState(isPlaying) {
  musicToggle.classList.toggle("is-playing", isPlaying);
  musicLabel.textContent = isPlaying ? "Pause music" : "Play Silent Night";
  musicToggle.setAttribute("aria-label", isPlaying ? "Pause Silent Night background music" : "Play Silent Night background music");
}
musicVolume.addEventListener("input", () => {
  backgroundMusic.volume = Number(musicVolume.value);
});

musicToggle.addEventListener("click", async () => {
  if (backgroundMusic.paused) {
    // Keep the video soundtrack and the piano background from playing together.
    if (!memoryVideo.paused && !memoryVideo.ended) {
      resumeMusicAfterVideo = false;
      memoryVideo.pause();
    }
    try {
      await backgroundMusic.play();
      setMusicState(true);
    } catch (error) {
      setMusicState(false);
      console.warn("Background music could not start. Check the audio file path.", error);
    }
  } else {
    backgroundMusic.pause();
    setMusicState(false);
  }
});
backgroundMusic.addEventListener("ended", () => setMusicState(false));

// Pause background music while the memory video plays to avoid overlapping sound.
let resumeMusicAfterVideo = false;
memoryVideo.addEventListener("play", () => {
  resumeMusicAfterVideo = !backgroundMusic.paused;
  if (resumeMusicAfterVideo) {
    backgroundMusic.pause();
    setMusicState(false);
  }
});
memoryVideo.addEventListener("pause", async () => {
  if (resumeMusicAfterVideo && memoryVideo.currentTime < memoryVideo.duration) {
    try {
      await backgroundMusic.play();
      setMusicState(true);
    } catch (_) {
      setMusicState(false);
    }
  }
  resumeMusicAfterVideo = false;
});
memoryVideo.addEventListener("ended", async () => {
  if (resumeMusicAfterVideo) {
    try {
      await backgroundMusic.play();
      setMusicState(true);
    } catch (_) {
      setMusicState(false);
    }
  }
  resumeMusicAfterVideo = false;
});

// Photo lightbox with previous/next navigation.
const photoButtons = [...document.querySelectorAll(".polaroid")];
const lightbox = $("#lightbox");
const lightboxImage = $("#lightboxImage");
const lightboxCaption = $("#lightboxCaption");
let activePhotoIndex = 0;

function showPhoto(index) {
  activePhotoIndex = (index + photoButtons.length) % photoButtons.length;
  const button = photoButtons[activePhotoIndex];
  const image = button.querySelector("img");
  lightboxImage.src = image.src;
  lightboxImage.alt = image.alt;
  lightboxCaption.textContent = button.dataset.caption || "";
}
function closeLightbox() {
  lightbox.classList.add("hidden");
  lightboxImage.src = "";
}
photoButtons.forEach((button, index) => {
  button.addEventListener("click", () => {
    showPhoto(index);
    lightbox.classList.remove("hidden");
    $("#closeLightbox").focus();
  });
});
$("#closeLightbox").addEventListener("click", closeLightbox);
$("#prevPhoto").addEventListener("click", () => showPhoto(activePhotoIndex - 1));
$("#nextPhoto").addEventListener("click", () => showPhoto(activePhotoIndex + 1));
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

// Reveal the hidden note and final letter.
const secretButton = $("#secretButton");
const secretMessage = $("#secretMessage");
secretButton.addEventListener("click", () => {
  const isOpen = !secretMessage.classList.contains("hidden");
  secretMessage.classList.toggle("hidden", isOpen);
  secretButton.setAttribute("aria-expanded", String(!isOpen));
  secretButton.querySelector(".secret-hint").textContent = isOpen ? "TAP TO REVEAL" : "A LITTLE MESSAGE FOR YOU";
});

const letterButton = $("#letterButton");
const letterContent = $("#letterContent");
letterButton.addEventListener("click", () => {
  const isOpen = !letterContent.classList.contains("hidden");
  letterContent.classList.toggle("hidden", isOpen);
  letterButton.classList.toggle("opened", !isOpen);
  letterButton.setAttribute("aria-expanded", String(!isOpen));
  if (!isOpen) {
    window.setTimeout(() => letterContent.scrollIntoView({ behavior: "smooth", block: "center" }), 250);
  }
});

// Keyboard support for the lightbox.
document.addEventListener("keydown", (event) => {
  if (lightbox.classList.contains("hidden")) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") showPhoto(activePhotoIndex - 1);
  if (event.key === "ArrowRight") showPhoto(activePhotoIndex + 1);
});
