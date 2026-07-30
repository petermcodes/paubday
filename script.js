const countdownTargetDate = "2027-01-14T18:00:00";
const countdownTarget = new Date(countdownTargetDate).getTime();
const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");

// Envelope opening animation
const envelopeOverlay = document.getElementById("envelope-overlay");
const envelope = document.querySelector(".envelope");
const envelopeContainer = document.querySelector(".envelope-container");
let envelopeOpened = false;

function playEnvelopeSound() {
  if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
  if (audioContext.state === "suspended") audioContext.resume();
  const now = audioContext.currentTime + 0.05;
  createNote(329.63, now, 0.1);
  createNote(440.0, now + 0.15, 0.15);
  createNote(587.33, now + 0.35, 0.25);
}

function createEnvelopeRipple(e) {
  const rect = envelope.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  const ripple = document.createElement("div");
  ripple.className = "envelope-ripple";
  ripple.style.left = (x - 200) + "px";
  ripple.style.top = (y - 200) + "px";
  envelope.appendChild(ripple);
  
  setTimeout(() => ripple.remove(), 600);
}

function openEnvelope(e) {
  if (envelopeOpened) return;
  envelopeOpened = true;
  
  if (e) {
    createEnvelopeRipple(e);
    envelope.classList.add("tapped");
    setTimeout(() => envelope.classList.remove("tapped"), 400);
  }
  
  setTimeout(() => {
    playEnvelopeSound();
    envelopeOverlay.classList.add("opened");
  }, 150);
  
  setTimeout(() => {
    envelopeOverlay.setAttribute("aria-hidden", "true");
  }, 1200);
}

if (envelopeOverlay) {
  envelope?.addEventListener("click", openEnvelope);
  setTimeout(() => {
    if (!envelopeOpened) openEnvelope();
  }, 3500);
}

const swanIllustration = document.querySelector(".swan-illustration");
let petClickCount = 0, petClickTimer = null;

const petResponses = [
  { text: "Happy!", color: "#e8b5d0" },
  { text: "Lovely!", color: "#d5b16e" },
  { text: "Beautiful!", color: "#f9e5d9" },
  { text: "Graceful!", color: "#e8b5d0" },
  { text: "Magical!", color: "#d5b16e" },
];

const hearts = ["💕", "✨", "💖", "🌹"];
const petSounds = {
  happy: [[523.25, 0, 0.15], [659.25, 0.18, 0.15], [783.99, 0.36, 0.25]],
  excited: [[659.25, 0, 0.1], [783.99, 0.12, 0.1], [1046.5, 0.24, 0.2]],
};

function createPetFeedback(x, y) {
  const response = petResponses[Math.floor(Math.random() * petResponses.length)];
  const feedback = document.createElement("div");
  feedback.className = "pet-feedback";
  feedback.textContent = response.text;
  feedback.style.color = response.color;
  feedback.style.left = x + "px";
  feedback.style.top = y + "px";
  swanIllustration.parentElement.appendChild(feedback);
  setTimeout(() => feedback.remove(), 1200);
}

function createPetHearts(x, y) {
  for (let i = 0; i < 3; i++) {
    const heart = document.createElement("div");
    heart.className = "pet-heart";
    heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
    heart.style.left = (x + (Math.random() - 0.5) * 60) + "px";
    heart.style.top = y + "px";
    heart.style.animationDelay = (i * 0.1) + "s";
    swanIllustration.parentElement.appendChild(heart);
    setTimeout(() => heart.remove(), 1300);
  }
}

function createPetSparkles(x, y) {
  const TAU = Math.PI * 2, dist = 40;
  for (let i = 0; i < 6; i++) {
    const sparkle = document.createElement("div");
    sparkle.className = "pet-sparkle";
    const angle = (i / 6) * TAU;
    sparkle.style.left = x + "px";
    sparkle.style.top = y + "px";
    sparkle.style.setProperty("--tx", Math.cos(angle) * dist + "px");
    sparkle.style.setProperty("--ty", Math.sin(angle) * dist + "px");
    swanIllustration.parentElement.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 800);
  }
}

function playPetSound(type = "happy") {
  if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
  if (audioContext.state === "suspended") audioContext.resume();
  const now = audioContext.currentTime + 0.05;
  petSounds[type]?.forEach(([freq, delay, duration]) => createNote(freq, now + delay, duration));
}

function petSwanClicked(event) {
  const {left, top} = swanIllustration.getBoundingClientRect();
  const x = event.clientX - left, y = event.clientY - top;
  petClickCount++;
  
  if (petClickCount === 1) {
    swanIllustration.classList.add("pet-active");
    playPetSound("happy");
    createPetFeedback(x, y);
    createPetHearts(x, y);
    petClickTimer = setTimeout(() => {petClickCount = 0;}, 800);
  } else if (petClickCount === 2) {
    clearTimeout(petClickTimer);
    swanIllustration.classList.remove("pet-active", "pet-happy");
    void swanIllustration.offsetWidth;
    swanIllustration.classList.add("pet-happy");
    playPetSound("excited");
    createPetHearts(x, y);
    createPetSparkles(x, y);
    setTimeout(() => {swanIllustration.classList.remove("pet-happy"); petClickCount = 0;}, 800);
  }
}

swanIllustration?.addEventListener("click", petSwanClicked);

function updateCountdown() {
  const now = new Date().getTime();
  const diff = countdownTarget - now;

  if (diff <= 0) {
    daysEl.textContent = hoursEl.textContent = minutesEl.textContent = secondsEl.textContent = "00";
    return;
  }

  daysEl.textContent = String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, "0");
  hoursEl.textContent = String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, "0");
  minutesEl.textContent = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, "0");
  secondsEl.textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
}

updateCountdown();
setInterval(updateCountdown, 1000);

const backToTop = document.getElementById("back-to-top");
const musicToggle = document.getElementById("music-toggle");
const openRsvpButton = document.getElementById("open-rsvp-button");
const countdownCard = document.getElementById("countdown-card");
const googleFormUrl = "https://forms.gle/SkGqS9LggbQM55be6";

let audioContext = null, musicInterval = null, musicPlaying = false;

function handleScroll() {
  window.scrollY > 380 ? backToTop.classList.add("show") : backToTop.classList.remove("show");
}

function revealCountdownAndRedirect() {
  if (countdownCard) {
    countdownCard.classList.remove("is-hidden");
  }

  requestAnimationFrame(() => {
    window.open(googleFormUrl, "_blank", "noopener");
  });
}

function createNote(frequency, startTime, duration) {
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = "sine";
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(0.06, startTime + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.connect(gain).connect(audioContext.destination);
  osc.start(startTime);
  osc.stop(startTime + duration);
}

function runWaltz() {
  if (!audioContext) return;
  const now = audioContext.currentTime + 0.1;
  [261.63, 329.63, 392.0, 349.23, 293.66].forEach((freq, i) => createNote(freq, now + i * 0.6, 0.9));
}

function startMusic() {
  if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
  if (audioContext.state === "suspended") audioContext.resume();
  runWaltz();
  musicInterval = setInterval(runWaltz, 3600);
  musicToggle.textContent = "Pause Waltz";
  musicToggle.setAttribute("aria-pressed", "true");
  musicPlaying = true;
}

function stopMusic() {
  if (musicInterval) clearInterval(musicInterval), musicInterval = null;
  if (audioContext && audioContext.state !== "closed") audioContext.suspend();
  musicToggle.textContent = "Play Waltz";
  musicToggle.setAttribute("aria-pressed", "false");
  musicPlaying = false;
}

openRsvpButton?.addEventListener("click", revealCountdownAndRedirect);

backToTop?.addEventListener("click", () => window.scrollTo({top: 0, behavior: "smooth"}));
window.addEventListener("scroll", handleScroll);
musicToggle?.addEventListener("click", () => musicPlaying ? stopMusic() : startMusic());
