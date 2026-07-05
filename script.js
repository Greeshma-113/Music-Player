// Song Data Configuration
const SONGS = [
    {
        id: 1,
        title: "Naatu Naatu",
        artist: "M. M. Keeravani, Rahul Sipligunj, Kaala Bhairava",
        album: "RRR (Telugu)",
        category: "Dance",
        source: "music/song1.mp3",
        cover: "images/cover1.png",
        lyrics: "lyrics/song1.txt",
        year: 2022,
        duration: "3:42"
    },
    {
        id: 2,
        title: "Butta Bomma",
        artist: "Armaan Malik",
        album: "Ala Vaikunthapurramuloo",
        category: "Romantic",
        source: "music/song2.mp3",
        cover: "images/cover2.png",
        lyrics: "lyrics/song2.txt",
        year: 2020,
        duration: "3:53"
    },
    {
        id: 3,
        title: "Samajavaragamana",
        artist: "Sid Sriram",
        album: "Ala Vaikunthapurramuloo",
        category: "Melody",
        source: "music/song3.mp3",
        cover: "images/cover3.png",
        lyrics: "lyrics/song3.txt",
        year: 2020,
        duration: "3:40"
    },
    {
        id: 4,
        title: "Kurchi Madathapetti",
        artist: "Sri Krishna, Sahithi Chaganti",
        album: "Guntur Kaaram",
        category: "Mass",
        source: "music/song4.mp3",
        cover: "images/cover4.png",
        lyrics: "lyrics/song4.txt",
        year: 2024,
        duration: "3:10"
    }
];

// App State Variables
let currentSongIndex = 0;
let isPlaying = false;
let isMuted = false;
let currentVolume = 0.8;
let repeatMode = 2; // 0: No Repeat, 1: Repeat One, 2: Repeat All (Default)
let isShuffle = false;
let favorites = [];
let recentlyPlayed = [];
let lyricsData = [];

// Audio Element
const audio = document.getElementById("main-audio");

// DOM Selections
const songCover = document.getElementById("player-song-cover");
const songTitle = document.getElementById("player-song-title");
const songArtist = document.getElementById("player-song-artist");
const songLoader = document.getElementById("song-loader");
const playPauseBtn = document.getElementById("btn-play-pause");
const prevBtn = document.getElementById("btn-prev");
const nextBtn = document.getElementById("btn-next");
const shuffleBtn = document.getElementById("btn-shuffle");
const repeatBtn = document.getElementById("btn-repeat");
const repeatBadge = document.getElementById("repeat-badge");
const favoriteToggle = document.getElementById("favorite-toggle");

const timeCurrent = document.getElementById("time-current");
const timeTotal = document.getElementById("time-total");
const seekSlider = document.getElementById("seek-slider");
const seekProgress = document.getElementById("seek-progress");
const seekContainer = document.getElementById("seek-container");

const volumeIcon = document.getElementById("volume-icon");
const volumeSlider = document.getElementById("volume-slider");
const volumeProgress = document.getElementById("volume-progress");

const songsGrid = document.getElementById("songs-grid");
const recentList = document.getElementById("recent-list");
const categoryChips = document.querySelectorAll(".chip, .category-item");
const searchInput = document.getElementById("search-input");
const searchClearBtn = document.getElementById("search-clear-btn");
const themeToggle = document.getElementById("theme-toggle");

const lyricsPanel = document.getElementById("lyrics-panel");
const lyricsToggleBtn = document.getElementById("lyrics-toggle-btn");
const closeLyricsBtn = document.getElementById("close-lyrics-btn");
const lyricsText = document.getElementById("lyrics-text");
const lyricsSongCover = document.getElementById("lyrics-song-cover");
const lyricsSongTitle = document.getElementById("lyrics-song-title");
const lyricsSongArtist = document.getElementById("lyrics-song-artist");

const sidebar = document.getElementById("sidebar");
const sidebarToggleBtn = document.getElementById("sidebar-toggle-btn");
const toastContainer = document.getElementById("toast-container");
const equalizer = document.getElementById("equalizer");
const bannerPlayBtn = document.getElementById("banner-play-btn");

// Initialization
document.addEventListener("DOMContentLoaded", () => {
    loadSettings();
    renderSongs();
    loadSong(currentSongIndex, false);
    setupEventListeners();
    updateFavoritesUI();
    renderRecentlyPlayed();
    showToast("Welcome to KG Music!", "fa-music");
});

// Load Settings from Local Storage
function loadSettings() {
    // 1. Theme Switcher loading
    const savedTheme = localStorage.getItem("kg-theme") || "dark";
    if (savedTheme === "light") {
        document.body.classList.remove("dark-theme");
        document.body.classList.add("light-theme");
        themeToggle.checked = false;
        const themeLabel = document.querySelector(".theme-label");
        themeLabel.innerHTML = `<i class="fa-solid fa-sun"></i> Light Mode`;
    } else {
        document.body.classList.remove("light-theme");
        document.body.classList.add("dark-theme");
        themeToggle.checked = true;
    }

    // 2. Favorites loading
    favorites = JSON.parse(localStorage.getItem("kg-favorites")) || [];

    // 3. Recently played loading
    recentlyPlayed = JSON.parse(localStorage.getItem("kg-recently-played")) || [];

    // 4. Volume loading
    currentVolume = parseFloat(localStorage.getItem("kg-volume"));
    if (isNaN(currentVolume)) currentVolume = 0.8;
    audio.volume = currentVolume;
    volumeSlider.value = currentVolume;
    updateVolumeUI(currentVolume);

    // 5. Repeat & Shuffle loading
    repeatMode = parseInt(localStorage.getItem("kg-repeat-mode"));
    if (isNaN(repeatMode)) repeatMode = 2; // Default to Repeat All
    updateRepeatBtnUI();

    isShuffle = localStorage.getItem("kg-shuffle") === "true";
    if (isShuffle) {
        shuffleBtn.classList.add("active");
    } else {
        shuffleBtn.classList.remove("active");
    }

    // 6. Last Played Song loading
    const lastPlayedId = parseInt(localStorage.getItem("kg-last-song-id"));
    if (!isNaN(lastPlayedId)) {
        const index = SONGS.findIndex(s => s.id === lastPlayedId);
        if (index !== -1) {
            currentSongIndex = index;
        }
    }
}

// Save Settings to Local Storage
function saveSettings() {
    localStorage.setItem("kg-favorites", JSON.stringify(favorites));
    localStorage.setItem("kg-recently-played", JSON.stringify(recentlyPlayed));
    localStorage.setItem("kg-volume", currentVolume);
    localStorage.setItem("kg-repeat-mode", repeatMode);
    localStorage.setItem("kg-shuffle", isShuffle);
    localStorage.setItem("kg-last-song-id", SONGS[currentSongIndex].id);
}

// Render the Main grid of Songs
function renderSongs(categoryFilter = "all", searchQuery = "") {
    songsGrid.innerHTML = "";
    
    const filteredSongs = SONGS.filter(song => {
        const matchesCategory = categoryFilter === "all" || song.category.toLowerCase() === categoryFilter.toLowerCase();
        
        let matchesSearch = true;
        if (searchQuery.trim() !== "") {
            const query = searchQuery.toLowerCase().trim();
            matchesSearch = song.title.toLowerCase().includes(query) || 
                            song.artist.toLowerCase().includes(query) || 
                            song.album.toLowerCase().includes(query);
        }
        
        return matchesCategory && matchesSearch;
    });

    if (filteredSongs.length === 0) {
        songsGrid.innerHTML = `<div class="empty-state">No matching songs found.</div>`;
        return;
    }

    filteredSongs.forEach(song => {
        const isCurrent = isPlaying && SONGS[currentSongIndex].id === song.id;
        const songCard = document.createElement("div");
        songCard.className = `song-card ${isCurrent ? "playing-active" : ""}`;
        songCard.setAttribute("data-id", song.id);

        // Text highlighting logic if searching
        let highlightedTitle = song.title;
        let highlightedArtist = song.artist;
        
        if (searchQuery.trim() !== "") {
            const regex = new RegExp(`(${escapeRegExp(searchQuery)})`, "gi");
            highlightedTitle = song.title.replace(regex, '<span class="highlight">$1</span>');
            highlightedArtist = song.artist.replace(regex, '<span class="highlight">$1</span>');
        }

        songCard.innerHTML = `
            <div class="song-img-wrapper">
                <img src="${song.cover}" alt="${song.title}" class="song-img" loading="lazy">
                <div class="play-overlay">
                    <button class="play-circle-btn"><i class="fa-solid ${isCurrent ? "fa-pause" : "fa-play"}"></i></button>
                </div>
            </div>
            <h3>${highlightedTitle}</h3>
            <p>${highlightedArtist}</p>
        `;

        // Card Click Handler
        songCard.addEventListener("click", (e) => {
            // If play overlay button was clicked
            const index = SONGS.findIndex(s => s.id === song.id);
            if (index !== -1) {
                if (currentSongIndex === index) {
                    togglePlay();
                } else {
                    currentSongIndex = index;
                    playSong();
                }
            }
        });

        songsGrid.appendChild(songCard);
    });
}

// Render Recently Played Section
function renderRecentlyPlayed() {
    recentList.innerHTML = "";
    
    if (recentlyPlayed.length === 0) {
        recentList.innerHTML = `<p class="empty-state">No songs played recently.</p>`;
        return;
    }

    // Render up to 5 unique recent songs, ordered by time
    recentlyPlayed.forEach(recent => {
        const song = SONGS.find(s => s.id === recent.id);
        if (!song) return;

        const recentCard = document.createElement("div");
        recentCard.className = "recent-card";
        recentCard.innerHTML = `
            <img src="${song.cover}" alt="${song.title}" class="recent-img">
            <div class="recent-info">
                <h4>${song.title}</h4>
                <p>${song.artist}</p>
            </div>
            <div class="recent-time">${formatTimeAgo(recent.time)}</div>
        `;

        recentCard.addEventListener("click", () => {
            const index = SONGS.findIndex(s => s.id === song.id);
            if (index !== -1) {
                currentSongIndex = index;
                playSong();
            }
        });

        recentList.appendChild(recentCard);
    });
}

// Record recently played song
function recordRecentPlay(songId) {
    const timestamp = Date.now();
    
    // Remove previous instance if any
    recentlyPlayed = recentlyPlayed.filter(item => item.id !== songId);
    
    // Add to top
    recentlyPlayed.unshift({ id: songId, time: timestamp });
    
    // Keep max 6 items
    if (recentlyPlayed.length > 6) {
        recentlyPlayed.pop();
    }
    
    saveSettings();
    renderRecentlyPlayed();
}

// Helpers for regex escaping
function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Helper: Format relative time
function formatTimeAgo(timestamp) {
    const diff = Date.now() - timestamp;
    const mins = Math.floor(diff / 60000);
    
    if (mins < 1) return "Just now";
    if (mins === 1) return "1m ago";
    if (mins < 60) return `${mins}m ago`;
    
    const hours = Math.floor(mins / 60);
    if (hours === 1) return "1h ago";
    if (hours < 24) return `${hours}h ago`;
    
    return "Yesterday";
}

// Load Song Details without Auto-playing (initial state)
function loadSong(index, shouldPlay = false) {
    const song = SONGS[index];
    if (!song) return;

    audio.src = song.source;
    songTitle.innerText = song.title;
    songArtist.innerText = song.artist;
    songCover.src = song.cover;
    songCover.classList.remove("loaded");
    
    // Update active highlight class in grids
    document.querySelectorAll(".song-card").forEach(card => {
        if (parseInt(card.getAttribute("data-id")) === song.id) {
            card.classList.add("playing-active");
            const btn = card.querySelector(".play-circle-btn i");
            if (btn) btn.className = `fa-solid ${shouldPlay ? "fa-pause" : "fa-play"}`;
        } else {
            card.classList.remove("playing-active");
            const btn = card.querySelector(".play-circle-btn i");
            if (btn) btn.className = "fa-solid fa-play";
        }
    });

    // Reset progress slider values
    timeCurrent.innerText = "0:00";
    timeTotal.innerText = song.duration;
    seekSlider.value = 0;
    seekProgress.style.width = "0%";
    const seekSliderContainer = document.getElementById("seek-container");
    seekSliderContainer.style.setProperty("--seek-pos", "0%");

    // Set cover for lyrics view
    lyricsSongCover.src = song.cover;
    lyricsSongTitle.innerText = song.title;
    lyricsSongArtist.innerText = song.artist;

    // Fetch and parse lyrics
    fetchLyrics(song.lyrics);
    updateFavoritesUI();

    // Loading State Visual Handler
    songCover.onload = () => {
        songCover.classList.add("loaded");
    };

    if (shouldPlay) {
        playAudio();
    }
}

// Play Audio
function playAudio() {
    isPlaying = true;
    document.body.classList.add("playing");
    playPauseBtn.innerHTML = `<i class="fa-solid fa-pause"></i>`;
    
    // Play audio safely handling browser auto-play constraints
    const playPromise = audio.play();
    if (playPromise !== undefined) {
        playPromise.catch(error => {
            console.log("Audio play request interrupted/prevented: ", error);
            isPlaying = false;
            document.body.classList.remove("playing");
            playPauseBtn.innerHTML = `<i class="fa-solid fa-play"></i>`;
        });
    }

    // Sync play buttons in page lists
    syncPlayIconsUI(true);
}

// Pause Audio
function pauseAudio() {
    isPlaying = false;
    document.body.classList.remove("playing");
    audio.pause();
    playPauseBtn.innerHTML = `<i class="fa-solid fa-play"></i>`;
    syncPlayIconsUI(false);
}

// Sync playlist play/pause overlay icons
function syncPlayIconsUI(isPlayingState) {
    const activeSong = SONGS[currentSongIndex];
    document.querySelectorAll(".song-card").forEach(card => {
        const btn = card.querySelector(".play-circle-btn i");
        if (!btn) return;
        
        if (parseInt(card.getAttribute("data-id")) === activeSong.id) {
            btn.className = `fa-solid ${isPlayingState ? "fa-pause" : "fa-play"}`;
            card.classList.add("playing-active");
        } else {
            btn.className = "fa-solid fa-play";
            card.classList.remove("playing-active");
        }
    });
}

// Load and Play Song
function playSong(index = currentSongIndex, record = true) {
    if (index !== currentSongIndex) {
        currentSongIndex = index;
    }
    loadSong(currentSongIndex, true);
    if (record) {
        recordRecentPlay(SONGS[currentSongIndex].id);
    }
    showToast(`Now Playing: ${SONGS[currentSongIndex].title}`, "fa-play");
    saveSettings();
}

// Toggle Play/Pause state
function togglePlay() {
    if (isPlaying) {
        pauseAudio();
    } else {
        playAudio();
    }
}

// Next Song
function nextSong() {
    if (isShuffle) {
        // Pick random song
        let randomIndex = currentSongIndex;
        while (randomIndex === currentSongIndex && SONGS.length > 1) {
            randomIndex = Math.floor(Math.random() * SONGS.length);
        }
        currentSongIndex = randomIndex;
    } else {
        currentSongIndex++;
        if (currentSongIndex >= SONGS.length) {
            if (repeatMode === 2) { // Repeat All
                currentSongIndex = 0;
            } else {
                currentSongIndex = SONGS.length - 1;
                pauseAudio();
                return;
            }
        }
    }
    playSong();
}

// Previous Song
function prevSong() {
    // If the song is already 3 seconds in, restart it instead of going back
    if (audio.currentTime > 3) {
        audio.currentTime = 0;
        showToast("Restarted song", "fa-rotate-left");
        return;
    }

    if (isShuffle) {
        let randomIndex = currentSongIndex;
        while (randomIndex === currentSongIndex && SONGS.length > 1) {
            randomIndex = Math.floor(Math.random() * SONGS.length);
        }
        currentSongIndex = randomIndex;
    } else {
        currentSongIndex--;
        if (currentSongIndex < 0) {
            if (repeatMode === 2) { // Repeat All
                currentSongIndex = SONGS.length - 1;
            } else {
                currentSongIndex = 0;
            }
        }
    }
    playSong();
}

// Seek position change
function seekAudio() {
    const seekTime = (seekSlider.value / 100) * audio.duration;
    if (!isNaN(seekTime)) {
        audio.currentTime = seekTime;
    }
}

// Volume controls and slider syncs
function adjustVolume() {
    currentVolume = parseFloat(volumeSlider.value);
    audio.volume = currentVolume;
    isMuted = currentVolume === 0;
    updateVolumeUI(currentVolume);
    saveSettings();
}

function updateVolumeUI(volume) {
    // Update Slider track fills
    const volumePct = volume * 100;
    volumeProgress.style.width = `${volumePct}%`;
    
    const sliderContainer = document.querySelector(".volume-slider-container");
    sliderContainer.style.setProperty("--vol-pos", `${volumePct}%`);
    
    // Dynamic volume icons
    if (volume === 0 || isMuted) {
        volumeIcon.innerHTML = `<i class="fa-solid fa-volume-xmark"></i>`;
    } else if (volume < 0.4) {
        volumeIcon.innerHTML = `<i class="fa-solid fa-volume-low"></i>`;
    } else {
        volumeIcon.innerHTML = `<i class="fa-solid fa-volume-high"></i>`;
    }
}

// Mute / Unmute Toggle
function toggleMute() {
    isMuted = !isMuted;
    if (isMuted) {
        audio.volume = 0;
        volumeSlider.value = 0;
        updateVolumeUI(0);
        showToast("Muted", "fa-volume-xmark");
    } else {
        audio.volume = currentVolume;
        volumeSlider.value = currentVolume;
        updateVolumeUI(currentVolume);
        showToast(`Volume: ${Math.round(currentVolume * 100)}%`, "fa-volume-high");
    }
}

// Repeat Cycle Modes
function cycleRepeatMode() {
    repeatMode = (repeatMode + 1) % 3; // 0: No Repeat, 1: Repeat One, 2: Repeat All
    updateRepeatBtnUI();
    saveSettings();
}

function updateRepeatBtnUI() {
    repeatBtn.classList.remove("active", "active-one");
    repeatBadge.style.display = "none";
    
    if (repeatMode === 1) { // Repeat One
        repeatBtn.classList.add("active", "active-one");
        repeatBadge.style.display = "flex";
        repeatBadge.innerText = "1";
        showToast("Repeat Mode: Repeat One", "fa-repeat");
    } else if (repeatMode === 2) { // Repeat All
        repeatBtn.classList.add("active");
        showToast("Repeat Mode: Repeat All", "fa-repeat");
    } else {
        showToast("Repeat Mode: No Repeat", "fa-repeat");
    }
}

// Shuffle Mode Toggle
function toggleShuffle() {
    isShuffle = !isShuffle;
    if (isShuffle) {
        shuffleBtn.classList.add("active");
        showToast("Shuffle Mode: Enabled", "fa-shuffle");
    } else {
        shuffleBtn.classList.remove("active");
        showToast("Shuffle Mode: Disabled", "fa-shuffle");
    }
    saveSettings();
}

// Favorite songs list manager
function toggleFavorite() {
    const songId = SONGS[currentSongIndex].id;
    const index = favorites.indexOf(songId);
    
    if (index === -1) {
        favorites.push(songId);
        showToast("Added to Favorites ❤️", "fa-heart");
    } else {
        favorites.splice(index, 1);
        showToast("Removed from Favorites", "fa-heart-crack");
    }
    
    updateFavoritesUI();
    saveSettings();
}

function updateFavoritesUI() {
    const songId = SONGS[currentSongIndex].id;
    if (favorites.includes(songId)) {
        favoriteToggle.innerHTML = `<i class="fa-solid fa-heart"></i>`;
        favoriteToggle.classList.add("favorited");
    } else {
        favoriteToggle.innerHTML = `<i class="fa-regular fa-heart"></i>`;
        favoriteToggle.classList.remove("favorited");
    }
}

// Real-time toast system
function showToast(message, iconClass = "fa-info-circle") {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `
        <i class="fa-solid ${iconClass}"></i>
        <span>${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    // Automatically remove after animation finishes (3 seconds total)
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Local Lyrics Fallback (in case of CORS block on file:// protocol)
const LYRICS_FALLBACK = {
    1: `[00:00] Naatu Naatu - RRR
[00:05] Music: M. M. Keeravani
[00:10] Singers: Rahul Sipligunj, Kaala Bhairava
[00:15] 
[00:18] Poleramma Jatharaalo Potharaju Ooghinattu
[00:22] Kirru Serri Cheppulu Vesukoni Kurraadu Thoniginattu
[00:26] Marichettu Needalona Gundaalodu Gunginattu
[00:30] Karra Billa Aata Lona Chinnodu Yegirinattu
[00:34] 
[00:35] Naatu Naatu Naatu Naatu Naatu Veera Naatu
[00:39] Naatu Naatu Naatu Oora Naatu Naatu
[00:43] Naatu Naatu Naatu Pichi Naatu Naatu
[00:47] Dummu Dhulipe Naatu Naatu Veera Naatu
[00:51] 
[00:52] Yee Pata Paadi Yee Aata Aadi Naatu Naatu Naatu...
[00:58] Gunde Kasi Theere Laaga Rendu Kaallu Kudhuranattu
[01:03] Dhummu Lepi Dhoolu Lepi Dhummu Dhoolu Lepi
[01:07] Naatu Naatu Naatu Oora Naatu Naatu!`,
    2: `[00:00] Butta Bomma - Ala Vaikunthapurramuloo
[00:04] Music: Thaman S
[00:08] Singer: Armaan Malik
[00:12] 
[00:15] Inthakanna Manchi Polika Edi Naku Thattalede
[00:20] Anduke Ee Maata Anesa...
[00:24] Butta Bomma Butta Bomma Nannu Suttukovve
[00:28] Zindagi Ke Aata Bommaai Pove
[00:32] Mulavalu Leni Pilla Muddhuga Undhi Malli Malli
[00:37] Kotha Kothaga Nachuthunnaa Yee
[00:41] 
[00:43] Butta Bomma Butta Bomma Nannu Suttukovve
[00:47] Zindagi Ke Aata Bommaai Pove
[00:51] Kopalu Kuda Alake Ayye Neetho Kurchunte
[00:56] Swapnalu Kuda Nijame Ayye Ninnu Choosthunte
[01:00] Chinni Chinni Aasalanni Gurram Yekki Swari Chese
[01:05] Manasulo Nee Dhyase Nindipoye Yee!`,
    3: `[00:00] Samajavaragamana - Ala Vaikunthapurramuloo
[00:05] Music: Thaman S
[00:10] Singer: Sid Sriram
[00:15] 
[00:18] Samajavaragamana... Ninu Choosi Aaga Galana
[00:23] Manasuna Milamilalu Kurise Merupula Vana
[00:28] Samajavaragamana... Ninu Choosi Aaga Galana
[00:33] Manasuna Milamilalu Kurise Merupula Vana
[00:38] 
[00:39] Nee Kaallani Pattuku Vadhalaanannadhi Choode Naa Kallu
[00:44] Aa Choopula Thodu Dhorikithe Chalu Challe Nee Paadhallu
[00:49] Malli Malli Choodaalani Pinche Nee Chirunavvullu
[00:54] Gunde Lopala Daachi Vanchuko Vaddhu Naa Kalalu
[00:59] 
[01:00] Samajavaragamana... Ninu Choosi Aaga Galana
[01:05] Manasuna Milamilalu Kurise Merupula Vana
[01:10] Aa Paruvaala Parimalaala Ghandhaluuu...`,
    4: `[00:00] Kurchi Madathapetti - Guntur Kaaram
[00:05] Music: Thaman S
[00:10] Singers: Sri Krishna, Sahithi Chaganti
[00:15] 
[00:18] Ey Kurchi Madathapetti... Kurchi Madathapetti
[00:23] Ey Kurchi Madathapetti Gundaala Lona Danchinaave
[00:28] Kurchi Madathapetti Dhummu Dhoolu Dhulipinaave
[00:32] Rajula Kotta Lona Rangula Melam Katthinaave
[00:36] 
[00:37] Kurchi Madathapetti... Ey Oora Maasu Mass
[00:41] Yee Jathara Lona Rangeli Rangula Melame Paata Paade
[00:46] Yee Aata Lona Kurrolla Gunde Pichipatti Rege
[00:51] Gole Gole Oogipo Yee Roju Neethoti Aata Paada
[00:56] Kurchi Madathapetti... Kurchi Madathapetti!
[01:01] Dhummu Lepi Dhummu Lepi Danchinaave...`
};

// Fetch and Parse Lyrics
function fetchLyrics(filePath) {
    lyricsText.innerHTML = `<p class="no-lyrics">Loading lyrics...</p>`;
    lyricsData = [];
    const songId = SONGS[currentSongIndex].id;

    fetch(filePath)
        .then(response => {
            if (!response.ok) throw new Error("Lyrics file not found");
            return response.text();
        })
        .then(text => {
            parseLyrics(text);
        })
        .catch(err => {
            console.warn("Falling back to local lyrics database:", err);
            const fallbackText = LYRICS_FALLBACK[songId];
            if (fallbackText) {
                parseLyrics(fallbackText);
            } else {
                lyricsText.innerHTML = `<p class="no-lyrics">Lyrics not available for this song.</p>`;
            }
        });
}

function parseLyrics(text) {
    lyricsText.innerHTML = "";
    lyricsData = [];
    
    const lines = text.split("\n");
    const timeRegExp = /\[(\d{2}):(\d{2})(?:\.(\d{2}))?\]/;

    lines.forEach(line => {
        const match = timeRegExp.exec(line);
        if (match) {
            const minutes = parseInt(match[1]);
            const seconds = parseInt(match[2]);
            const milliseconds = match[3] ? parseInt(match[3]) : 0;
            const timeInSeconds = minutes * 60 + seconds + milliseconds / 100;
            
            const content = line.replace(timeRegExp, "").trim();
            if (content !== "") {
                lyricsData.push({ time: timeInSeconds, text: content });
            }
        }
    });

    if (lyricsData.length === 0) {
        lyricsText.innerHTML = `<p class="no-lyrics">Lyrics not formatted correctly.</p>`;
        return;
    }

    lyricsData.forEach((item, index) => {
        const lineElement = document.createElement("p");
        lineElement.className = "lyrics-line";
        lineElement.innerText = item.text;
        lineElement.setAttribute("data-time", item.time);
        lineElement.setAttribute("data-index", index);

        // Clicking on a lyrics line seeks the song to that timestamp!
        lineElement.addEventListener("click", () => {
            audio.currentTime = item.time;
            if (!isPlaying) playAudio();
        });

        lyricsText.appendChild(lineElement);
    });
}

// Highlight and auto-scroll lyrics sync
function updateLyricsSync(currentTime) {
    if (lyricsData.length === 0) return;

    let activeIndex = -1;
    
    // Find the line that is current
    for (let i = 0; i < lyricsData.length; i++) {
        if (currentTime >= lyricsData[i].time) {
            activeIndex = i;
        } else {
            break;
        }
    }

    if (activeIndex !== -1) {
        const lines = lyricsText.querySelectorAll(".lyrics-line");
        lines.forEach(line => line.classList.remove("highlighted-line"));

        const activeLine = lyricsText.querySelector(`[data-index="${activeIndex}"]`);
        if (activeLine) {
            activeLine.classList.add("highlighted-line");
            
            // Auto scroll container so active line is centered
            const containerHeight = lyricsText.clientHeight;
            const lineTop = activeLine.offsetTop;
            const lineHeight = activeLine.clientHeight;
            
            lyricsText.scrollTo({
                top: lineTop - (containerHeight / 2) + (lineHeight / 2),
                behavior: "smooth"
            });
        }
    }
}

// Set up event handlers
function setupEventListeners() {
    // Audio Native Listeners
    audio.addEventListener("timeupdate", () => {
        if (audio.duration) {
            const progress = (audio.currentTime / audio.duration) * 100;
            seekSlider.value = progress;
            seekProgress.style.width = `${progress}%`;
            
            // Set slider thumb left offset position in CSS variable for custom slider track display
            const seekSliderContainer = document.getElementById("seek-container");
            seekSliderContainer.style.setProperty("--seek-pos", `${progress}%`);

            timeCurrent.innerText = formatDuration(audio.currentTime);
            updateLyricsSync(audio.currentTime);
        }
    });

    audio.addEventListener("loadedmetadata", () => {
        timeTotal.innerText = formatDuration(audio.duration);
    });

    // Native Loading States
    audio.addEventListener("waiting", () => {
        songLoader.classList.add("active");
    });

    audio.addEventListener("playing", () => {
        songLoader.classList.remove("active");
    });

    audio.addEventListener("canplay", () => {
        songLoader.classList.remove("active");
    });

    audio.addEventListener("ended", () => {
        if (repeatMode === 1) { // Repeat One
            audio.currentTime = 0;
            playAudio();
        } else {
            nextSong();
        }
    });

    // Control buttons clicks
    playPauseBtn.addEventListener("click", togglePlay);
    prevBtn.addEventListener("click", prevSong);
    nextBtn.addEventListener("click", nextSong);
    shuffleBtn.addEventListener("click", toggleShuffle);
    repeatBtn.addEventListener("click", cycleRepeatMode);
    favoriteToggle.addEventListener("click", toggleFavorite);
    bannerPlayBtn.addEventListener("click", () => {
        currentSongIndex = 0;
        playSong();
    });

    // Slider seeks
    seekSlider.addEventListener("input", seekAudio);
    seekSlider.addEventListener("change", seekAudio);
    volumeSlider.addEventListener("input", adjustVolume);

    volumeIcon.addEventListener("click", toggleMute);

    // Sidebar Category Clicks
    categoryChips.forEach(chip => {
        chip.addEventListener("click", (e) => {
            const category = chip.getAttribute("data-category");
            
            // Sync active visual state on categories
            categoryChips.forEach(el => {
                if (el.getAttribute("data-category") === category) {
                    el.classList.add("active");
                } else {
                    el.classList.remove("active");
                }
            });

            renderSongs(category, searchInput.value);
        });
    });

    // Header Search Inputs
    searchInput.addEventListener("input", (e) => {
        const query = e.target.value;
        if (query.trim() !== "") {
            searchClearBtn.style.display = "block";
        } else {
            searchClearBtn.style.display = "none";
        }

        // Get currently active chip category filter
        let activeCategory = "all";
        const activeChip = document.querySelector(".chip.active");
        if (activeChip) activeCategory = activeChip.getAttribute("data-category");

        renderSongs(activeCategory, query);
    });

    searchClearBtn.addEventListener("click", () => {
        searchInput.value = "";
        searchClearBtn.style.display = "none";
        
        let activeCategory = "all";
        const activeChip = document.querySelector(".chip.active");
        if (activeChip) activeCategory = activeChip.getAttribute("data-category");

        renderSongs(activeCategory, "");
    });

    // Sidebar links (Home/Favorites/Library shortcuts)
    document.getElementById("nav-home").addEventListener("click", (e) => {
        e.preventDefault();
        // Clear filters
        categoryChips.forEach(el => el.classList.remove("active"));
        document.querySelector(".chip[data-category='all']").classList.add("active");
        document.querySelector(".category-item[data-category='all']").classList.add("active");
        searchInput.value = "";
        searchClearBtn.style.display = "none";
        renderSongs("all", "");
        showToast("Home feed reset", "fa-house");
    });

    document.getElementById("nav-search-link").addEventListener("click", (e) => {
        e.preventDefault();
        searchInput.focus();
        showToast("Search is focused", "fa-magnifying-glass");
    });

    document.getElementById("nav-favorites-link").addEventListener("click", (e) => {
        e.preventDefault();
        // Filter by favorites list
        songsGrid.innerHTML = "";
        
        const favSongs = SONGS.filter(song => favorites.includes(song.id));
        if (favSongs.length === 0) {
            songsGrid.innerHTML = `<div class="empty-state">No favorite songs added yet. Click the ❤️ icon on the player!</div>`;
            showToast("No favorites yet!", "fa-heart-crack");
            return;
        }

        favSongs.forEach(song => {
            const isCurrent = isPlaying && SONGS[currentSongIndex].id === song.id;
            const songCard = document.createElement("div");
            songCard.className = `song-card ${isCurrent ? "playing-active" : ""}`;
            songCard.setAttribute("data-id", song.id);
            songCard.innerHTML = `
                <div class="song-img-wrapper">
                    <img src="${song.cover}" alt="${song.title}" class="song-img">
                    <div class="play-overlay">
                        <button class="play-circle-btn"><i class="fa-solid ${isCurrent ? "fa-pause" : "fa-play"}"></i></button>
                    </div>
                </div>
                <h3>${song.title}</h3>
                <p>${song.artist}</p>
            `;
            songCard.addEventListener("click", () => {
                const index = SONGS.findIndex(s => s.id === song.id);
                if (index !== -1) {
                    if (currentSongIndex === index) togglePlay();
                    else { currentSongIndex = index; playSong(); }
                }
            });
            songsGrid.appendChild(songCard);
        });
        showToast("Filtered by Favorites", "fa-heart");
    });

    document.getElementById("nav-library").addEventListener("click", (e) => {
        e.preventDefault();
        showToast("You have 4 premium songs preloaded in Your Library", "fa-book-open");
    });

    // Theme Switcher Switch Toggle
    themeToggle.addEventListener("change", (e) => {
        const themeLabel = document.querySelector(".theme-label");
        if (e.target.checked) {
            document.body.classList.remove("light-theme");
            document.body.classList.add("dark-theme");
            themeLabel.innerHTML = `<i class="fa-solid fa-moon"></i> Dark Mode`;
            localStorage.setItem("kg-theme", "dark");
            showToast("Switched to Dark Mode", "fa-moon");
        } else {
            document.body.classList.remove("dark-theme");
            document.body.classList.add("light-theme");
            themeLabel.innerHTML = `<i class="fa-solid fa-sun"></i> Light Mode`;
            localStorage.setItem("kg-theme", "light");
            showToast("Switched to Light Mode", "fa-sun");
        }
    });

    // Lyrics panel toggle actions
    lyricsToggleBtn.addEventListener("click", toggleLyricsPanel);
    closeLyricsBtn.addEventListener("click", toggleLyricsPanel);

    // Responsive Mobile sidebar drawer button
    sidebarToggleBtn.addEventListener("click", () => {
        sidebar.classList.toggle("mobile-open");
        showToast("Toggled Sidebar Menu", "fa-bars");
    });

    // Keyboard Shortcuts Setup
    window.addEventListener("keydown", (e) => {
        // Skip shortcuts if user is typing in the search box
        if (document.activeElement === searchInput) {
            return;
        }

        switch (e.code) {
            case "Space":
                e.preventDefault();
                togglePlay();
                showToast(isPlaying ? "Playing" : "Paused", isPlaying ? "fa-play" : "fa-pause");
                break;
            case "ArrowLeft":
                e.preventDefault();
                prevSong();
                break;
            case "ArrowRight":
                e.preventDefault();
                nextSong();
                break;
            case "KeyM":
                e.preventDefault();
                toggleMute();
                break;
        }
    });
}

// Toggle Lyrics Panel view
function toggleLyricsPanel() {
    lyricsPanel.classList.toggle("open");
    const isOpen = lyricsPanel.classList.contains("open");
    
    if (isOpen) {
        lyricsToggleBtn.classList.add("active");
        showToast("Lyrics panel opened", "fa-microphone-lines");
        
        // Trigger center-scroll once opened
        setTimeout(() => {
            updateLyricsSync(audio.currentTime);
        }, 100);
    } else {
        lyricsToggleBtn.classList.remove("active");
        showToast("Lyrics panel closed", "fa-microphone-lines");
    }
}

// Helpers: Format seconds into MM:SS format
function formatDuration(seconds) {
    if (isNaN(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs < 10 ? "0" : ""}${secs}`;
}
