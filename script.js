// =============================================
// THE VINYL LOUNGE - 90s Jukebox
// =============================================

const SONGS = [
  // 90s Pop
  { id: 1,  title: "Wannabe",               artist: "Spice Girls",          genre: "pop",  videoId: "gJLIiF15wjQ", duration: "2:53" },
  { id: 2,  title: "...Baby One More Time",  artist: "Britney Spears",       genre: "pop",  videoId: "C-u5WLJ9Yk4", duration: "3:31" },
  { id: 3,  title: "No Scrubs",              artist: "TLC",                  genre: "pop",  videoId: "FrLequ6dUdM", duration: "3:36" },
  { id: 4,  title: "MMMBop",                 artist: "Hanson",               genre: "pop",  videoId: "NHozn0YXAeE", duration: "4:28" },
  { id: 5,  title: "Believe",                artist: "Cher",                 genre: "pop",  videoId: "nZXRV4MsEfc", duration: "3:59" },
  { id: 6,  title: "Livin' La Vida Loca",    artist: "Ricky Martin",         genre: "pop",  videoId: "p47fEXGabaY", duration: "4:03" },
  { id: 7,  title: "Genie in a Bottle",      artist: "Christina Aguilera",   genre: "pop",  videoId: "kIDWgqDBNXA", duration: "3:37" },

  // 90s R&B
  { id: 8,  title: "No Diggity",             artist: "Blackstreet",          genre: "rnb",  videoId: "3KL9mRus19o", duration: "3:55" },
  { id: 9,  title: "Waterfalls",             artist: "TLC",                  genre: "rnb",  videoId: "8WEtxJ4-sh8", duration: "4:39" },
  { id: 10, title: "End of the Road",        artist: "Boyz II Men",          genre: "rnb",  videoId: "zDKO6XYXioc", duration: "5:51" },
  { id: 11, title: "Un-Break My Heart",      artist: "Toni Braxton",         genre: "rnb",  videoId: "p2Rch6WvPJE", duration: "4:30" },
  { id: 12, title: "Pony",                   artist: "Ginuwine",             genre: "rnb",  videoId: "lbnoG2dsUhA", duration: "4:21" },
  { id: 13, title: "Nice & Slow",            artist: "Usher",                genre: "rnb",  videoId: "rYJ_GLOQC3A", duration: "4:18" },
  { id: 14, title: "Always Be My Baby",      artist: "Mariah Carey",         genre: "rnb",  videoId: "LfRNRymrv9k", duration: "4:18" },

  // 90s Rock
  { id: 15, title: "Smells Like Teen Spirit", artist: "Nirvana",             genre: "rock", videoId: "hTWKbfoikeg", duration: "5:01" },
  { id: 16, title: "Under the Bridge",       artist: "Red Hot Chili Peppers", genre: "rock", videoId: "GLvohMXgcBo", duration: "4:24" },
  { id: 17, title: "Wonderwall",             artist: "Oasis",                genre: "rock", videoId: "bx1Bh8ZvH84", duration: "4:18" },
  { id: 18, title: "Creep",                  artist: "Radiohead",            genre: "rock", videoId: "XFkzRNyygfk", duration: "3:58" },
  { id: 19, title: "Black Hole Sun",         artist: "Soundgarden",          genre: "rock", videoId: "3mbBbFH9fAg", duration: "5:18" },
  { id: 20, title: "Semi-Charmed Life",      artist: "Third Eye Blind",      genre: "rock", videoId: "beINamVRGy4", duration: "4:28" },
  { id: 21, title: "Basket Case",            artist: "Green Day",            genre: "rock", videoId: "NUTGr5t3MoY", duration: "3:01" },
];

// ---- State ----
let player = null;
let currentSong = null;
let isPlaying = false;
let isShuffle = false;
let currentGenre = "all";
let progressInterval = null;

// ---- DOM Elements ----
const vinyl = document.getElementById("vinyl");
const vinylLabel = document.getElementById("vinylLabel");
const labelTitle = document.getElementById("labelTitle");
const labelArtist = document.getElementById("labelArtist");
const tonearm = document.getElementById("tonearm");
const powerLed = document.getElementById("powerLed");
const npTitle = document.getElementById("npTitle");
const npArtist = document.getElementById("npArtist");
const songList = document.getElementById("songList");
const btnPlay = document.getElementById("btnPlay");
const btnNext = document.getElementById("btnNext");
const btnPrev = document.getElementById("btnPrev");
const btnShuffle = document.getElementById("btnShuffle");
const volumeSlider = document.getElementById("volumeSlider");
const progressFill = document.getElementById("progressFill");
const progressKnob = document.getElementById("progressKnob");
const progressContainer = document.getElementById("progressContainer");
const currentTimeEl = document.getElementById("currentTime");
const durationEl = document.getElementById("duration");
const iconPlay = btnPlay.querySelector(".icon-play");
const iconPause = btnPlay.querySelector(".icon-pause");

// ---- YouTube IFrame API ----
function loadYouTubeAPI() {
  const tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(tag);
}

window.onYouTubeIframeAPIReady = function () {
  player = new YT.Player("ytPlayer", {
    height: "1",
    width: "1",
    playerVars: {
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      fs: 0,
      modestbranding: 1,
      rel: 0,
    },
    events: {
      onReady: onPlayerReady,
      onStateChange: onPlayerStateChange,
      onError: onPlayerError,
    },
  });
};

function onPlayerReady() {
  player.setVolume(parseInt(volumeSlider.value));
  powerLed.classList.add("on");
}

function onPlayerStateChange(event) {
  switch (event.data) {
    case YT.PlayerState.PLAYING:
      setPlayingState(true);
      startProgressTracking();
      break;
    case YT.PlayerState.PAUSED:
      setPlayingState(false);
      stopProgressTracking();
      break;
    case YT.PlayerState.ENDED:
      playNext();
      break;
  }
}

function onPlayerError(event) {
  console.warn("YouTube player error:", event.data, "- skipping track");
  setPlayingState(false);
  setTimeout(() => playNext(), 1000);
}

// ---- Playback ----

function playSong(song) {
  if (!player || !player.loadVideoById) return;

  currentSong = song;
  player.loadVideoById(song.videoId);
  player.setVolume(parseInt(volumeSlider.value));

  updateNowPlaying(song);
  updateVinylLabel(song);
  renderSongList();
}

function togglePlay() {
  if (!player) return;

  if (!currentSong) {
    // Play first visible song
    const visibleSongs = getFilteredSongs();
    if (visibleSongs.length > 0) {
      playSong(visibleSongs[0]);
    }
    return;
  }

  if (isPlaying) {
    player.pauseVideo();
  } else {
    player.playVideo();
  }
}

function playNext() {
  if (!currentSong) return;
  const songs = getFilteredSongs();
  if (songs.length === 0) return;

  if (isShuffle) {
    const otherSongs = songs.filter(s => s.id !== currentSong.id);
    const pool = otherSongs.length > 0 ? otherSongs : songs;
    playSong(pool[Math.floor(Math.random() * pool.length)]);
    return;
  }

  const currentIndex = songs.findIndex((s) => s.id === currentSong.id);
  const nextIndex = (currentIndex + 1) % songs.length;
  playSong(songs[nextIndex]);
}

function playPrev() {
  if (!currentSong) return;
  const songs = getFilteredSongs();
  if (songs.length === 0) return;

  // If more than 3 seconds in, restart current song
  if (player && player.getCurrentTime && player.getCurrentTime() > 3) {
    player.seekTo(0);
    return;
  }

  const currentIndex = songs.findIndex((s) => s.id === currentSong.id);
  const prevIndex = (currentIndex - 1 + songs.length) % songs.length;
  playSong(songs[prevIndex]);
}

// ---- UI Updates ----

function setPlayingState(playing) {
  isPlaying = playing;

  if (playing) {
    vinyl.classList.add("spinning");
    tonearm.classList.add("playing");
    iconPlay.style.display = "none";
    iconPause.style.display = "block";
  } else {
    vinyl.classList.remove("spinning");
    tonearm.classList.remove("playing");
    iconPlay.style.display = "block";
    iconPause.style.display = "none";
  }
}

function updateNowPlaying(song) {
  npTitle.textContent = song.title;
  npArtist.textContent = song.artist;
}

function updateVinylLabel(song) {
  labelTitle.textContent = song.title.toUpperCase();
  labelArtist.textContent = song.artist;

  // Update label color based on genre
  vinylLabel.className = "vinyl-label";
  vinylLabel.classList.add(`genre-${song.genre}`);
}

function updateSongListHighlight(song) {
  document.querySelectorAll(".song-item").forEach((item) => {
    item.classList.toggle("active", parseInt(item.dataset.id) === song.id);
  });
}

// ---- Progress ----

function startProgressTracking() {
  stopProgressTracking();
  progressInterval = setInterval(updateProgress, 500);
}

function stopProgressTracking() {
  if (progressInterval) {
    clearInterval(progressInterval);
    progressInterval = null;
  }
}

function updateProgress() {
  if (!player || !player.getCurrentTime || !player.getDuration) return;

  const current = player.getCurrentTime();
  const total = player.getDuration();

  if (total > 0) {
    const pct = (current / total) * 100;
    progressFill.style.width = pct + "%";
    progressKnob.style.left = pct + "%";
    currentTimeEl.textContent = formatTime(current);
    durationEl.textContent = formatTime(total);
  }
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

// ---- Song List Rendering ----

function getFilteredSongs() {
  if (currentGenre === "all") return SONGS;
  return SONGS.filter((s) => s.genre === currentGenre);
}

function renderSongList() {
  const songs = getFilteredSongs();
  songList.innerHTML = "";

  songs.forEach((song, index) => {
    const item = document.createElement("div");
    item.className = "song-item" + (currentSong && currentSong.id === song.id ? " active" : "");
    item.dataset.id = song.id;

    item.innerHTML = `
      <div class="song-number"><span>${index + 1}</span></div>
      <div class="song-info">
        <div class="song-title">${song.title}</div>
        <div class="song-artist">${song.artist}</div>
      </div>
      ${currentGenre === "all" ? `<span class="genre-badge ${song.genre}">${song.genre === "rnb" ? "R&B" : song.genre}</span>` : ""}
      <div class="song-duration">${song.duration}</div>
    `;

    item.addEventListener("click", () => playSong(song));
    songList.appendChild(item);
  });
}

// ---- Genre Tabs ----

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    currentGenre = tab.dataset.genre;
    renderSongList();
  });
});

// ---- Progress Bar Click ----

document.querySelector(".progress-bar").addEventListener("click", (e) => {
  if (!player || !player.getDuration) return;
  const total = player.getDuration();
  if (total <= 0) return;
  const rect = e.currentTarget.getBoundingClientRect();
  const pct = (e.clientX - rect.left) / rect.width;
  player.seekTo(pct * total, true);
});

// ---- Controls ----

btnPlay.addEventListener("click", togglePlay);
btnNext.addEventListener("click", playNext);
btnPrev.addEventListener("click", playPrev);

btnShuffle.addEventListener("click", () => {
  isShuffle = !isShuffle;
  btnShuffle.classList.toggle("active", isShuffle);
});

volumeSlider.addEventListener("input", () => {
  if (player && player.setVolume) {
    player.setVolume(parseInt(volumeSlider.value));
  }
});

// ---- Keyboard Shortcuts ----

document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT") return;
  switch (e.code) {
    case "Space":
      e.preventDefault();
      togglePlay();
      break;
    case "ArrowRight":
      playNext();
      break;
    case "ArrowLeft":
      playPrev();
      break;
    case "ArrowUp":
      e.preventDefault();
      volumeSlider.value = Math.min(100, parseInt(volumeSlider.value) + 5);
      volumeSlider.dispatchEvent(new Event("input"));
      break;
    case "ArrowDown":
      e.preventDefault();
      volumeSlider.value = Math.max(0, parseInt(volumeSlider.value) - 5);
      volumeSlider.dispatchEvent(new Event("input"));
      break;
  }
});

// ---- Init ----

renderSongList();
loadYouTubeAPI();
