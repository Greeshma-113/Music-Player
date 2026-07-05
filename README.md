# KG Music Player 🎵

A premium, Spotify-inspired web-based Music Player named **KG**, designed with high-fidelity visuals (dark glassmorphism, responsive column grids, bouncing equalizers) and featuring popular Telugu soundtracks.

---

## 🚀 Key Features

*   **Premium Web Audio Controls**: Responsive play/pause, next/previous tracks, repeat controls (Repeat One, Repeat All, No Repeat), and random shuffle play.
*   **Draggable Seeker & Progress**: Real-time progress updates with current/total track times and a fully draggable seek bar.
*   **Dynamic Theme Switcher**: Toggle between light and dark modes, with user preferences stored locally.
*   **Synced Scrolling Lyrics**: Right-hand drawer showing synchronized lyrics fetched from `lyrics/` files. Lyrics highlight active lines and auto-scroll to center. Clicking on a lyric line seeks directly to that time.
*   **Instant Search & Text Highlight**: Headbar search box filters song names, artists, or albums instantly, wrapping matching query characters with a highlights helper.
*   **Favorites & Recents**: Toggle songs into your Favorites list (complete with dynamic beat animations) and view your Recently Played horizontal feed. Both states persist in Local Storage.
*   **Responsive layouts**: Adaptability for desktop, tablet, and mobile views, featuring mobile sidebar navigation drawers.
*   **Keyboard Shortcuts**:
    *   `Spacebar` - Play / Pause
    *   `Left Arrow` - Previous track (or restart current track if >3s)
    *   `Right Arrow` - Next track
    *   `M` - Mute / Unmute audio

---

## 📂 Project Directory Structure

```
Music player/
├── index.html        # App layout and structure
├── style.css         # Custom styling (design system variables, equalizer, media queries)
├── script.js        # Music playback controls, synced lyrics engine, shortcuts, toast notifications
│
├── music/            # Audio files
│   ├── song1.mp3     # Naatu Naatu (RRR)
│   ├── song2.mp3     # Butta Bomma (Ala Vaikunthapurramuloo)
│   ├── song3.mp3     # Samajavaragamana (Ala Vaikunthapurramuloo)
│   └── song4.mp3     # Kurchi Madathapetti (Guntur Kaaram)
│
├── images/           # Cover arts
│   ├── cover1.png
│   ├── cover2.png
│   ├── cover3.png
│   └── cover4.png
│
└── lyrics/           # Lyrics files
    ├── song1.txt
    ├── song2.txt
    ├── song3.txt
    └── song4.txt
```

---

## 💻 Running the App

1.  Clone or navigate to the workspace directory.
2.  Open `index.html` directly in a browser (or run a local development server like Live Server in VS Code).
3.  Enjoy listening to Telugu blockbusters!
