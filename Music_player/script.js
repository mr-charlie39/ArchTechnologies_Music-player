const seedTracks = [
  {
    id: "seed-1",
    title: "Tera Roothna",
    artist: "Ashir",
    category: "Romantic",
    durationLabel: "--:--",
    cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=300&q=80",
    src: "assets/ashir-music-romantic-song-tera-roothna-by-ashir-hindi-top-trending-viral-song-231771.mp3",
    isLocal: false
  },
  {
    id: "seed-2",
    title: "Bollywood Hindi Song",
    artist: "FreeMusicForVideo",
    category: "Bollywood",
    durationLabel: "--:--",
    cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=300&q=80",
    src: "assets/freemusicforvideo-bollywood-indian-hindi-song-music-515565.mp3",
    isLocal: false
  },
  {
    id: "seed-3",
    title: "Snow On The Windowsill",
    artist: "Kaazoom",
    category: "Holiday",
    durationLabel: "--:--",
    cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=300&q=80",
    src: "assets/kaazoom-snow-on-the-windowsill-romantic-christmas-song-437856.mp3",
    isLocal: false
  },
  {
    id: "seed-4",
    title: "Khwaab Ka Musafir",
    artist: "MusicLaundry",
    category: "Hindi",
    durationLabel: "--:--",
    cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=300&q=80",
    src: "assets/musiclaundry-khwaab-ka-musafir-romantic-hindi-song-ai-music-original-lyrics-477286.mp3",
    isLocal: false
  },
  {
    id: "seed-5",
    title: "Ballad Of The Forsaken",
    artist: "Ribhav Agrawal",
    category: "Emotional",
    durationLabel: "--:--",
    cover: "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=300&q=80",
    src: "assets/ribhavagrawal-ballad-of-the-forsaken-emotional-song-no-copyright-no-copyright-324308.mp3",
    isLocal: false
  },
  {
    id: "seed-6",
    title: "Nobody Is You",
    artist: "Sonican",
    category: "Country",
    durationLabel: "--:--",
    cover: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=300&q=80",
    src: "assets/sonican-country-song-nobody-is-you-334647.mp3",
    isLocal: false
  },
  {
    id: "seed-7",
    title: "Hanuman Song",
    artist: "U_t60o3simia",
    category: "Devotional",
    durationLabel: "--:--",
    cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=300&q=80",
    src: "assets/u_t60o3simia-hanuman-song-maker-song-abhi-404570.mp3",
    isLocal: false
  }
];

const STORAGE_KEYS = {
  customTracks: "aurora.customTracks.v1",
  favorites: "aurora.favorites.v1",
  prefs: "aurora.preferences.v1",
  activeTrackId: "aurora.activeTrackId.v1"
};

const DB_NAME = "auroraBeatsDB";
const DB_STORE = "audioFiles";

const localPlaceholderCover =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Crect width='100%25' height='100%25' fill='%23144553'/%3E%3Ccircle cx='150' cy='150' r='66' fill='%2319d3a9' opacity='0.35'/%3E%3Ccircle cx='150' cy='150' r='34' fill='%23f7b34d' opacity='0.55'/%3E%3C/svg%3E";

const audioPlayer = document.getElementById("audioPlayer");
const playlistElement = document.getElementById("playlist");
const trackCountElement = document.getElementById("trackCount");
const trackTitleElement = document.getElementById("trackTitle");
const trackArtistElement = document.getElementById("trackArtist");
const coverArtElement = document.getElementById("coverArt");
const playerCard = document.querySelector(".player-card");
const playPauseBtn = document.getElementById("playPauseBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const volumeBar = document.getElementById("volumeBar");
const progressBar = document.getElementById("progressBar");
const currentTimeElement = document.getElementById("currentTime");
const durationElement = document.getElementById("duration");
const searchInput = document.getElementById("searchInput");
const categoryChips = document.getElementById("categoryChips");
const fileUpload = document.getElementById("fileUpload");
const favoritesFilterBtn = document.getElementById("favoritesFilterBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const repeatBtn = document.getElementById("repeatBtn");

let customTracks = [];
let tracks = [...seedTracks];
let currentTrackIndex = 0;
let selectedCategory = "All";
let favoritesOnly = false;
let shuffleEnabled = false;
let repeatMode = "off";
let favoritesSet = new Set();

function safeParse(rawValue, fallback) {
  try {
    return JSON.parse(rawValue);
  } catch (_error) {
    return fallback;
  }
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) {
    return "0:00";
  }

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function openAudioDb() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }

    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(DB_STORE)) {
        request.result.createObjectStore(DB_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function idbPut(key, value) {
  const db = await openAudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, "readwrite");
    tx.objectStore(DB_STORE).put(value, key);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

async function idbGet(key) {
  const db = await openAudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, "readonly");
    const req = tx.objectStore(DB_STORE).get(key);
    req.onsuccess = () => {
      db.close();
      resolve(req.result);
    };
    req.onerror = () => {
      db.close();
      reject(req.error);
    };
  });
}

function persistCustomTracks() {
  localStorage.setItem(STORAGE_KEYS.customTracks, JSON.stringify(customTracks));
}

function persistFavorites() {
  localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify([...favoritesSet]));
}

function persistPrefs() {
  const prefs = {
    selectedCategory,
    favoritesOnly,
    shuffleEnabled,
    repeatMode,
    volume: Number(volumeBar.value)
  };
  localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(prefs));
}

function persistActiveTrackId() {
  const activeTrack = tracks[currentTrackIndex];
  if (activeTrack) {
    localStorage.setItem(STORAGE_KEYS.activeTrackId, activeTrack.id);
  }
}

function rebuildTracks() {
  tracks = [...seedTracks, ...customTracks];
}

function getCategories() {
  const uniqueCategories = [...new Set(tracks.map((track) => track.category))];
  return ["All", ...uniqueCategories];
}

function getFilteredTrackIndexes() {
  const query = searchInput.value.trim().toLowerCase();

  return tracks
    .map((track, index) => ({ track, index }))
    .filter(({ track }) => {
      const textMatches =
        query.length === 0 ||
        `${track.title} ${track.artist} ${track.category}`.toLowerCase().includes(query);
      const categoryMatches = selectedCategory === "All" || track.category === selectedCategory;
      const favoritesMatch = !favoritesOnly || favoritesSet.has(track.id);
      return textMatches && categoryMatches && favoritesMatch;
    })
    .map(({ index }) => index);
}

function updateModeButtons() {
  shuffleBtn.textContent = `Shuffle: ${shuffleEnabled ? "On" : "Off"}`;
  shuffleBtn.classList.toggle("active", shuffleEnabled);
  shuffleBtn.setAttribute("aria-pressed", String(shuffleEnabled));

  const repeatLabel = repeatMode === "off" ? "Off" : repeatMode === "all" ? "All" : "One";
  repeatBtn.textContent = `Repeat: ${repeatLabel}`;
  repeatBtn.classList.toggle("active", repeatMode !== "off");

  favoritesFilterBtn.textContent = `Favorites Only: ${favoritesOnly ? "On" : "Off"}`;
  favoritesFilterBtn.classList.toggle("active", favoritesOnly);
  favoritesFilterBtn.setAttribute("aria-pressed", String(favoritesOnly));
}

function renderCategoryChips() {
  const chipsMarkup = getCategories()
    .map(
      (category) =>
        `<button class="chip ${category === selectedCategory ? "active" : ""}" data-category="${category}">${category}</button>`
    )
    .join("");

  categoryChips.innerHTML = chipsMarkup;
}

function renderPlaylist() {
  const filteredIndexes = getFilteredTrackIndexes();
  trackCountElement.textContent = `${filteredIndexes.length} song${filteredIndexes.length === 1 ? "" : "s"}`;

  if (filteredIndexes.length === 0) {
    playlistElement.innerHTML = '<li class="muted">No tracks match your filters.</li>';
    return;
  }

  playlistElement.innerHTML = filteredIndexes
    .map((trackIndex) => {
      const track = tracks[trackIndex];
      const isFavorite = favoritesSet.has(track.id);
      return `
        <li class="track-item ${trackIndex === currentTrackIndex ? "active" : ""}" data-track-index="${trackIndex}">
          <img class="track-thumb" src="${track.cover}" alt="${track.title} cover" loading="lazy" />
          <div>
            <div class="track-name">${track.title}</div>
            <div class="track-meta">${track.artist} • ${track.category}</div>
          </div>
          <div class="track-side">
            <span class="track-duration">${track.durationLabel}</span>
            <button class="fav-btn ${isFavorite ? "active" : ""}" data-favorite-id="${track.id}" aria-label="Toggle favorite">${isFavorite ? "★" : "☆"}</button>
          </div>
        </li>
      `;
    })
    .join("");
}

function setTrack(trackIndex, shouldAutoPlay = false) {
  const track = tracks[trackIndex];
  if (!track) {
    return;
  }

  currentTrackIndex = trackIndex;
  audioPlayer.src = track.src;
  trackTitleElement.textContent = track.title;
  trackArtistElement.textContent = `${track.artist} • ${track.category}`;
  coverArtElement.src = track.cover;
  coverArtElement.alt = `${track.title} cover art`;
  progressBar.value = 0;
  currentTimeElement.textContent = "0:00";
  durationElement.textContent = track.durationLabel;
  persistActiveTrackId();
  renderPlaylist();

  if (shouldAutoPlay) {
    audioPlayer.play();
  }
}

function updatePlayButton() {
  const isPlaying = !audioPlayer.paused;
  playPauseBtn.textContent = isPlaying ? "❚❚" : "▶";
  playPauseBtn.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
  if (playerCard) {
    playerCard.classList.toggle("is-playing", isPlaying);
  }
}

function getActiveSequence() {
  const filtered = getFilteredTrackIndexes();
  return filtered.length > 0 ? filtered : tracks.map((_, index) => index);
}

function getRandomIndex(sequence) {
  if (sequence.length <= 1) {
    return sequence[0];
  }

  const candidates = sequence.filter((index) => index !== currentTrackIndex);
  const randomPos = Math.floor(Math.random() * candidates.length);
  return candidates[randomPos];
}

function skipTrack(direction, shouldAutoPlay = true) {
  const sequence = getActiveSequence();
  if (sequence.length === 0) {
    return;
  }

  if (shuffleEnabled) {
    setTrack(getRandomIndex(sequence), shouldAutoPlay);
    return;
  }

  const currentPos = sequence.indexOf(currentTrackIndex);
  const startPos = currentPos === -1 ? 0 : currentPos;
  const nextPos = (startPos + direction + sequence.length) % sequence.length;
  setTrack(sequence[nextPos], shouldAutoPlay);
}

function handleTrackEnd() {
  const sequence = getActiveSequence();
  if (sequence.length === 0) {
    return;
  }

  if (repeatMode === "one") {
    audioPlayer.currentTime = 0;
    audioPlayer.play();
    return;
  }

  if (shuffleEnabled) {
    setTrack(getRandomIndex(sequence), true);
    return;
  }

  const currentPos = sequence.indexOf(currentTrackIndex);
  const isLast = currentPos === sequence.length - 1;

  if (isLast && repeatMode === "off") {
    audioPlayer.pause();
    audioPlayer.currentTime = 0;
    updatePlayButton();
    return;
  }

  const nextPos = isLast ? 0 : currentPos + 1;
  setTrack(sequence[nextPos], true);
}

function generateLocalId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return `local-${window.crypto.randomUUID()}`;
  }
  return `local-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function getDurationFromFile(file) {
  return new Promise((resolve) => {
    const tempAudio = document.createElement("audio");
    const objectUrl = URL.createObjectURL(file);
    tempAudio.src = objectUrl;
    tempAudio.preload = "metadata";

    tempAudio.onloadedmetadata = () => {
      const duration = tempAudio.duration;
      URL.revokeObjectURL(objectUrl);
      resolve(Number.isFinite(duration) ? duration : null);
    };

    tempAudio.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(null);
    };
  });
}

async function addLocalTrack(file) {
  const id = generateLocalId();
  const baseName = file.name.replace(/\.[^.]+$/, "");
  const durationSeconds = await getDurationFromFile(file);
  const durationLabel = durationSeconds ? formatTime(durationSeconds) : "--:--";

  await idbPut(id, file);

  const track = {
    id,
    title: baseName || "Local Track",
    artist: "You",
    category: "Uploaded",
    durationLabel,
    durationSeconds,
    cover: localPlaceholderCover,
    src: URL.createObjectURL(file),
    isLocal: true
  };

  customTracks.unshift(track);
  persistCustomTracks();
  rebuildTracks();
  renderCategoryChips();
  renderPlaylist();
}

async function restoreLocalTracks() {
  const savedTracks = safeParse(localStorage.getItem(STORAGE_KEYS.customTracks), []);
  if (!Array.isArray(savedTracks) || savedTracks.length === 0) {
    return;
  }

  const restored = [];
  for (const track of savedTracks) {
    if (!track || !track.id) {
      continue;
    }

    try {
      const blob = await idbGet(track.id);
      if (!blob) {
        continue;
      }

      restored.push({
        ...track,
        src: URL.createObjectURL(blob),
        isLocal: true,
        cover: track.cover || localPlaceholderCover
      });
    } catch (_error) {
      // Ignore broken local audio blobs and continue restoring available tracks.
    }
  }

  customTracks = restored;
  persistCustomTracks();
}

function restoreState() {
  const savedFavorites = safeParse(localStorage.getItem(STORAGE_KEYS.favorites), []);
  if (Array.isArray(savedFavorites)) {
    favoritesSet = new Set(savedFavorites);
  }

  const savedPrefs = safeParse(localStorage.getItem(STORAGE_KEYS.prefs), {});
  if (typeof savedPrefs === "object" && savedPrefs) {
    selectedCategory = typeof savedPrefs.selectedCategory === "string" ? savedPrefs.selectedCategory : "All";
    favoritesOnly = Boolean(savedPrefs.favoritesOnly);
    shuffleEnabled = Boolean(savedPrefs.shuffleEnabled);
    repeatMode = ["off", "all", "one"].includes(savedPrefs.repeatMode) ? savedPrefs.repeatMode : "off";

    if (typeof savedPrefs.volume === "number") {
      volumeBar.value = String(Math.min(1, Math.max(0, savedPrefs.volume)));
    }
  }
}

function setTrackById(trackId, shouldAutoPlay = false) {
  const index = tracks.findIndex((track) => track.id === trackId);
  if (index >= 0) {
    setTrack(index, shouldAutoPlay);
    return;
  }
  setTrack(0, shouldAutoPlay);
}

playPauseBtn.addEventListener("click", () => {
  if (audioPlayer.paused) {
    audioPlayer.play();
  } else {
    audioPlayer.pause();
  }
});

prevBtn.addEventListener("click", () => skipTrack(-1));
nextBtn.addEventListener("click", () => skipTrack(1));

shuffleBtn.addEventListener("click", () => {
  shuffleEnabled = !shuffleEnabled;
  updateModeButtons();
  persistPrefs();
});

repeatBtn.addEventListener("click", () => {
  const cycle = ["off", "all", "one"];
  const currentIndex = cycle.indexOf(repeatMode);
  repeatMode = cycle[(currentIndex + 1) % cycle.length];
  updateModeButtons();
  persistPrefs();
});

favoritesFilterBtn.addEventListener("click", () => {
  favoritesOnly = !favoritesOnly;
  updateModeButtons();
  persistPrefs();
  renderPlaylist();
});

fileUpload.addEventListener("change", async (event) => {
  const files = [...(event.target.files || [])];
  if (files.length === 0) {
    return;
  }

  for (const file of files) {
    try {
      await addLocalTrack(file);
    } catch (_error) {
      // Skip any file that fails and continue processing the rest.
    }
  }

  fileUpload.value = "";
  persistPrefs();
});

volumeBar.addEventListener("input", () => {
  audioPlayer.volume = Number(volumeBar.value);
  persistPrefs();
});

audioPlayer.addEventListener("timeupdate", () => {
  const progress = audioPlayer.duration ? (audioPlayer.currentTime / audioPlayer.duration) * 100 : 0;
  progressBar.value = progress;
  currentTimeElement.textContent = formatTime(audioPlayer.currentTime);
  durationElement.textContent = formatTime(audioPlayer.duration);
});

audioPlayer.addEventListener("loadedmetadata", () => {
  const track = tracks[currentTrackIndex];
  if (!track || !Number.isFinite(audioPlayer.duration)) {
    return;
  }

  const label = formatTime(audioPlayer.duration);
  track.durationLabel = label;
  durationElement.textContent = label;

  if (track.isLocal) {
    customTracks = customTracks.map((item) => (item.id === track.id ? { ...item, durationLabel: label } : item));
    persistCustomTracks();
  }

  renderPlaylist();
});

progressBar.addEventListener("input", () => {
  if (!audioPlayer.duration) {
    return;
  }

  const seekTime = (Number(progressBar.value) / 100) * audioPlayer.duration;
  audioPlayer.currentTime = seekTime;
});

audioPlayer.addEventListener("play", updatePlayButton);
audioPlayer.addEventListener("pause", updatePlayButton);
audioPlayer.addEventListener("ended", handleTrackEnd);

searchInput.addEventListener("input", () => {
  renderPlaylist();
});

categoryChips.addEventListener("click", (event) => {
  const chip = event.target.closest("button[data-category]");
  if (!chip) {
    return;
  }

  selectedCategory = chip.dataset.category;
  renderCategoryChips();
  renderPlaylist();
  persistPrefs();
});

playlistElement.addEventListener("click", (event) => {
  const favoriteButton = event.target.closest("button[data-favorite-id]");
  if (favoriteButton) {
    const favoriteId = favoriteButton.dataset.favoriteId;
    if (favoritesSet.has(favoriteId)) {
      favoritesSet.delete(favoriteId);
    } else {
      favoritesSet.add(favoriteId);
    }
    persistFavorites();
    renderPlaylist();
    return;
  }

  const row = event.target.closest("li[data-track-index]");
  if (!row) {
    return;
  }

  const index = Number(row.dataset.trackIndex);
  setTrack(index, true);
});

async function initPlayer() {
  restoreState();
  await restoreLocalTracks();
  rebuildTracks();

  renderCategoryChips();
  updateModeButtons();

  const savedTrackId = localStorage.getItem(STORAGE_KEYS.activeTrackId);
  if (savedTrackId) {
    setTrackById(savedTrackId, false);
  } else {
    setTrack(0, false);
  }

  if (!getCategories().includes(selectedCategory)) {
    selectedCategory = "All";
    renderCategoryChips();
    persistPrefs();
  }

  audioPlayer.volume = Number(volumeBar.value);
  updatePlayButton();
  renderPlaylist();
}

initPlayer();
