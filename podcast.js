const ENGLISH_AUDIO_SOURCES = Object.freeze([
  "https://raw.githubusercontent.com/stoicman7/Audio-/main/CBT_Part_1.mp3",
  "https://raw.githubusercontent.com/stoicman7/Audio-/main/CBT_Part_2.mp3"
]);

const ARABIC_AUDIO_SOURCES = Object.freeze([
  "https://raw.githubusercontent.com/stoicman7/Audio-/main/CBT_Arabic_Part_1.mp3",
  "https://raw.githubusercontent.com/stoicman7/Audio-/main/CBT_Arabic_Part_2.mp3"
]);

const WAVEFORM_HEIGHTS = [
  24, 38, 52, 34, 66, 44, 78, 52, 34, 60, 86, 48,
  30, 70, 46, 92, 58, 36, 74, 50, 96, 62, 40, 80,
  54, 34, 68, 90, 48, 28, 60, 84, 52, 32, 72, 94,
  56, 36, 76, 48, 88, 60, 40, 70, 50, 82, 44, 64,
  34, 74, 54, 90, 42, 68, 32, 56
];

function waveformMarkup() {
  return WAVEFORM_HEIGHTS.map(height =>
    '<span style="--bar-height:' + height + '%"></span>'
  ).join("");
}

function playbackIconMarkup(isPlaying) {
  return isPlaying
    ? '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.5h3v13H8zM15 5.5h3v13h-3z" fill="currentColor"></path></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.5v13l10-6.5z" fill="currentColor"></path></svg>';
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remainder = total % 60;
  return hours
    ? hours + ":" + String(minutes).padStart(2, "0") + ":" + String(remainder).padStart(2, "0")
    : minutes + ":" + String(remainder).padStart(2, "0");
}

export function renderPodcastPage() {
  return `<section class="podcast-page" aria-labelledby="podcast-page-title">
    <header class="podcast-header">
      <p class="podcast-eyebrow">Podcast</p>
      <h1 id="podcast-page-title">Understanding CBT</h1>
      <p class="podcast-description">A clear introduction to how thoughts, feelings, physical sensations and actions influence one another.</p>
    </header>

    <section class="podcast-player-card" aria-labelledby="podcast-episode-title">
      <div class="podcast-player-heading">
        <h2 id="podcast-episode-title">Understanding Cognitive Behavioral Therapy</h2>
      </div>

      <div class="podcast-timeline-wrap">
        <div class="podcast-waveform-control">
          <div class="podcast-waveform" id="podcast-waveform" aria-hidden="true">${waveformMarkup()}</div>
          <input id="podcast-seek" class="podcast-seek" type="range" aria-label="Seek through episode" min="0" max="1" value="0" step="0.1" disabled>
        </div>
        <div class="podcast-time-labels">
          <span id="podcast-current-time">0:00</span>
          <span id="podcast-total-time">--:--</span>
        </div>
      </div>

      <div class="podcast-player-controls" aria-label="Playback controls">
        <button class="podcast-skip-button" type="button" data-podcast-skip="-15" aria-label="Back 15 seconds" title="Back 15 seconds" disabled>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 10.5a8 8 0 1 1 2.2 7.2M4 5.5v5h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path><text x="12" y="14.5" text-anchor="middle" font-size="6.5" font-weight="700" fill="currentColor">15</text></svg>
        </button>
        <button class="podcast-play-button" id="podcast-play" type="button" aria-label="Play podcast" aria-pressed="false">${playbackIconMarkup(false)}</button>
        <button class="podcast-skip-button" type="button" data-podcast-skip="15" aria-label="Forward 15 seconds" title="Forward 15 seconds" disabled>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 10.5a8 8 0 1 0-2.2 7.2M20 5.5v5h-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path><text x="12" y="14.5" text-anchor="middle" font-size="6.5" font-weight="700" fill="currentColor">15</text></svg>
        </button>
        <button class="podcast-speed-button" id="podcast-speed" type="button" aria-label="Playback speed: 1 times" title="Change playback speed">1×</button>
      </div>

      <button id="podcast-retry" class="podcast-retry-button" type="button" hidden>Try again</button>

      <audio class="podcast-audio-source" preload="metadata" playsinline aria-hidden="true" tabindex="-1"></audio>
      <audio class="podcast-audio-source" preload="metadata" playsinline aria-hidden="true" tabindex="-1"></audio>
    </section>
  </section>`;
}

let mountedPlayer = null;

export function unmountPodcastPlayer() {
  if (!mountedPlayer) return;
  mountedPlayer.destroy();
  mountedPlayer = null;
}

export function mountPodcastPlayer(root = document) {
  unmountPodcastPlayer();
  const card = root.querySelector(".podcast-player-card");
  if (!card) return;

  const audio = [...card.querySelectorAll(".podcast-audio-source")];
  const language = root.ownerDocument?.body?.dataset.language || document.body?.dataset.language || "en";
  const audioSources = language === "ar" ? ARABIC_AUDIO_SOURCES : ENGLISH_AUDIO_SOURCES;
  if (audio.length !== audioSources.length) return;

  const playButton = card.querySelector("#podcast-play");
  const seekSlider = card.querySelector("#podcast-seek");
  const currentTimeLabel = card.querySelector("#podcast-current-time");
  const totalTimeLabel = card.querySelector("#podcast-total-time");
  const speedButton = card.querySelector("#podcast-speed");
  const retryButton = card.querySelector("#podcast-retry");
  const skipButtons = [...card.querySelectorAll("[data-podcast-skip]")];
  const waveformBars = [...card.querySelectorAll("#podcast-waveform span")];
  const listeners = [];
  const state = {
    durations: [NaN, NaN],
    activeIndex: 0,
    isPlaying: false,
    isCompleted: false,
    isScrubbing: false,
    scrubValue: 0,
    resumeAfterScrub: false,
    playbackRate: 1,
    failedIndex: -1,
    destroyed: false,
    statusKind: ""
  };

  const listen = (target, eventName, handler) => {
    target.addEventListener(eventName, handler);
    listeners.push([target, eventName, handler]);
  };
  const totalDuration = () => state.durations.every(Number.isFinite)
    ? state.durations[0] + state.durations[1]
    : NaN;
  const isReady = () => Number.isFinite(totalDuration()) && totalDuration() > 0;
  const globalTime = () => {
    const current = audio[state.activeIndex].currentTime || 0;
    return state.activeIndex === 0 ? current : state.durations[0] + current;
  };
  const setStatus = (_message, kind = "") => {
    state.statusKind = kind;
  };

  function refresh() {
    if (state.destroyed) return;
    const total = totalDuration();
    const ready = isReady();
    const current = state.isCompleted && ready
      ? total
      : state.isScrubbing ? state.scrubValue : Math.min(ready ? total : 0, globalTime());

    currentTimeLabel.textContent = formatTime(current);
    totalTimeLabel.textContent = ready ? formatTime(total) : "--:--";
    seekSlider.max = ready ? String(total) : "1";
    if (!state.isScrubbing) seekSlider.value = ready ? String(current) : "0";
    seekSlider.disabled = !ready;
    skipButtons.forEach(button => { button.disabled = !ready; });

    const percentage = ready ? Math.max(0, Math.min(100, (current / total) * 100)) : 0;
    seekSlider.style.setProperty("--podcast-progress", percentage + "%");
    const playedBars = Math.round((percentage / 100) * waveformBars.length);
    waveformBars.forEach((bar, index) => {
      bar.classList.toggle("is-played", index < playedBars);
    });
    playButton.innerHTML = playbackIconMarkup(state.isPlaying);
    playButton.setAttribute("aria-label", state.isPlaying ? "Pause podcast" : "Play podcast");
    playButton.setAttribute("aria-pressed", String(state.isPlaying));
    speedButton.textContent = state.playbackRate + "×";
    speedButton.setAttribute("aria-label", "Playback speed: " + state.playbackRate + " times");
    speedButton.title = "Playback speed: " + state.playbackRate + "×";
    retryButton.hidden = state.failedIndex < 0;
  }

  function beginPlayback(index = state.activeIndex) {
    if (state.destroyed) return;
    state.activeIndex = index;
    state.isCompleted = false;
    audio.forEach((element, elementIndex) => {
      if (elementIndex !== index) {
        element.pause();
        element.preload = "auto";
        if (element.readyState < 1) element.load();
      } else {
        element.preload = "auto";
      }
      element.playbackRate = state.playbackRate;
    });
    try {
      const request = audio[index].play();
      state.isPlaying = true;
      setStatus("Playing", "playing");
      refresh();
      if (request && typeof request.catch === "function") {
        request.catch(() => {
          if (state.destroyed || state.activeIndex !== index) return;
          state.isPlaying = false;
          setStatus("Playback could not start. Press Play to try again.", "error");
          refresh();
        });
      }
    } catch {
      state.isPlaying = false;
      setStatus("Playback could not start. Press Play to try again.", "error");
      refresh();
    }
  }

  function pausePlayback() {
    audio[state.activeIndex].pause();
    state.isPlaying = false;
    setStatus("Paused", "paused");
    refresh();
  }

  function seekTo(seconds, resume = state.isPlaying) {
    if (!isReady()) return;
    const total = totalDuration();
    const target = Math.max(0, Math.min(total, Number(seconds) || 0));
    if (target >= total) {
      audio.forEach(element => element.pause());
      state.activeIndex = 1;
      state.isPlaying = false;
      state.isCompleted = true;
      try { audio[1].currentTime = Math.max(0, state.durations[1] - 0.06); } catch { /* Keep the completed position in the UI. */ }
      setStatus("Episode completed", "complete");
      refresh();
      return;
    }

    const nextIndex = target < state.durations[0] ? 0 : 1;
    const localTime = nextIndex === 0 ? target : target - state.durations[0];
    if (nextIndex !== state.activeIndex) audio[state.activeIndex].pause();
    state.activeIndex = nextIndex;
    state.isCompleted = false;
    try {
      audio[nextIndex].currentTime = localTime;
    } catch {
      setStatus("This position is not available yet. Try again.", "error");
      return;
    }
    if (resume) beginPlayback(nextIndex);
    else {
      audio.forEach(element => element.pause());
      state.isPlaying = false;
      setStatus("Paused", "paused");
      refresh();
    }
  }

  audio.forEach((element, index) => {
    element.preload = "metadata";
    element.src = audioSources[index];
    listen(element, "loadedmetadata", () => {
      if (Number.isFinite(element.duration) && element.duration > 0) {
        state.durations[index] = element.duration;
        if (state.failedIndex === index) state.failedIndex = -1;
        if (isReady()) setStatus("Ready to play", "ready");
      }
      refresh();
    });
    listen(element, "durationchange", () => {
      if (Number.isFinite(element.duration) && element.duration > 0) {
        state.durations[index] = element.duration;
        if (isReady()) setStatus("Ready to play", "ready");
      }
      refresh();
    });
    listen(element, "timeupdate", refresh);
    listen(element, "playing", () => {
      if (state.activeIndex !== index) return;
      state.isPlaying = true;
      setStatus("Playing", "playing");
      refresh();
    });
    listen(element, "waiting", () => {
      if (state.activeIndex === index && state.isPlaying) setStatus("Loading audio…", "loading");
    });
    listen(element, "pause", () => {
      if (state.activeIndex !== index || element.ended || state.destroyed) return;
      state.isPlaying = false;
      if (state.statusKind !== "error") setStatus("", "paused");
      refresh();
    });
    listen(element, "ended", () => {
      if (state.destroyed || state.activeIndex !== index) return;
      if (index === 0) {
        beginPlayback(1);
      } else {
        state.isPlaying = false;
        state.isCompleted = true;
        setStatus("Episode completed", "complete");
        refresh();
      }
    });
    listen(element, "error", () => {
      if (state.destroyed || !element.error || element.error.code === 1) return;
      state.failedIndex = index;
      state.isPlaying = false;
      setStatus("Audio could not be loaded. Check your connection, then try again.", "error");
      refresh();
    });
    element.load();
  });

  listen(playButton, "click", () => {
    if (state.isPlaying) {
      pausePlayback();
      return;
    }
    if (state.isCompleted) {
      state.activeIndex = 0;
      try { audio[0].currentTime = 0; } catch { /* The first track will start at its current position. */ }
    }
    beginPlayback(state.activeIndex);
  });

  skipButtons.forEach(button => {
    listen(button, "click", () => {
      if (button.disabled) return;
      seekTo(globalTime() + Number(button.dataset.podcastSkip));
    });
  });

  listen(seekSlider, "pointerdown", () => {
    state.isScrubbing = true;
    state.resumeAfterScrub = state.isPlaying;
    state.scrubValue = Number(seekSlider.value);
  });
  listen(seekSlider, "input", () => {
    if (!state.isScrubbing) {
      state.isScrubbing = true;
      state.resumeAfterScrub = state.isPlaying;
    }
    state.scrubValue = Number(seekSlider.value);
    refresh();
  });
  listen(seekSlider, "change", () => {
    const target = Number(seekSlider.value);
    const resume = state.resumeAfterScrub;
    state.isScrubbing = false;
    seekTo(target, resume);
  });

  const rates = [1, 1.25, 1.5, 1.75, 2, 0.75];
  listen(speedButton, "click", () => {
    const currentIndex = rates.indexOf(state.playbackRate);
    state.playbackRate = rates[(currentIndex + 1) % rates.length];
    audio.forEach(element => { element.playbackRate = state.playbackRate; });
    refresh();
  });

  listen(retryButton, "click", () => {
    const index = state.failedIndex;
    if (index < 0) return;
    state.durations[index] = NaN;
    state.failedIndex = -1;
    setStatus("Preparing audio…", "loading");
    audio[index].load();
    refresh();
  });

  mountedPlayer = {
    destroy() {
      state.destroyed = true;
      listeners.forEach(([target, eventName, handler]) => target.removeEventListener(eventName, handler));
      audio.forEach(element => {
        element.pause();
        element.removeAttribute("src");
        element.load();
      });
    }
  };

  refresh();
  audio.forEach(element => {
    if (element.readyState >= 1 && Number.isFinite(element.duration)) {
      state.durations[audio.indexOf(element)] = element.duration;
    }
  });
  if (isReady()) setStatus("Ready to play", "ready");
  refresh();
}
