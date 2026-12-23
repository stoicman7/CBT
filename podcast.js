const AUDIO_SOURCES = Object.freeze([
  "https://raw.githubusercontent.com/stoicman7/Audio-/main/CBT_Part_1.mp3",
  "https://raw.githubusercontent.com/stoicman7/Audio-/main/CBT_Part_2.mp3"
]);

const WAVE_HEIGHTS = [14, 22, 30, 18, 38, 25, 44, 29, 17, 34, 48, 27, 39, 20, 32, 46, 24, 16, 36, 50, 28, 40, 19, 33, 45, 23, 15, 37, 47, 26, 35, 18, 42, 29, 14, 32];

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

function waveformMarkup() {
  return WAVE_HEIGHTS.map((height, index) =>
    '<span style="--bar-height:' + height + 'px;--bar-index:' + index + '"></span>'
  ).join("");
}

export function renderPodcastPage() {
  return `<section class="podcast-page" aria-labelledby="podcast-page-title">
    <header class="podcast-hero">
      <div class="podcast-hero-copy">
        <div class="podcast-kicker"><span class="podcast-kicker-dot"></span><span>PODCAST</span><span class="podcast-kicker-divider">/</span><span>A QUIETER MOMENT TO LEARN</span></div>
        <h1 id="podcast-page-title">Understanding CBT<span class="podcast-title-period">.</span></h1>
        <p class="podcast-hero-description">A calm introduction to the principles of cognitive behavioral therapy.</p>
        <p class="podcast-hero-detail">Explore how thoughts, feelings, physical sensations and actions influence one another — and how small, practical changes can help you respond differently.</p>
        <div class="podcast-hero-meta">
          <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 16 0v5a2 2 0 0 1-2 2h-1v-7h3M4 12v5a2 2 0 0 0 2 2h1v-7H4"></path></svg>Listen at your own pace</span>
          <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5M12 7v5l3.5 2"></path><path d="M16.5 3.5h4v4"></path></svg>One continuous episode</span>
        </div>
      </div>
      <div class="podcast-artwork" aria-hidden="true">
        <div class="podcast-art-orbit podcast-art-orbit-one"></div>
        <div class="podcast-art-orbit podcast-art-orbit-two"></div>
        <div class="podcast-art-glow"></div>
        <div class="podcast-art-core"><strong>CBT</strong><span>NOTICE · UNDERSTAND · RESPOND</span></div>
        <div class="podcast-art-wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      </div>
    </header>

    <section class="podcast-player-card" aria-label="Podcast player">
      <div class="podcast-player-heading">
        <div>
          <div class="podcast-player-eyebrow">YOUR LISTENING SPACE</div>
          <h2>Understanding Cognitive Behavioral Therapy</h2>
          <p>A guided introduction · two audio files, one listening experience</p>
        </div>
        <span class="podcast-continuous-badge"><span></span>ONE CONTINUOUS EPISODE</span>
      </div>

      <div class="podcast-player-visual" id="podcast-visual" aria-hidden="true">
        <div class="podcast-waveform">${waveformMarkup()}</div>
      </div>

      <div class="podcast-timeline-wrap">
        <label class="sr-only" for="podcast-seek">Podcast timeline</label>
        <input id="podcast-seek" class="podcast-seek" type="range" min="0" max="1" value="0" step="0.1" disabled>
        <div class="podcast-time-labels" aria-hidden="true">
          <span id="podcast-current-time">0:00</span>
          <span id="podcast-total-time">--:--</span>
        </div>
      </div>

      <div class="podcast-player-controls">
        <button class="podcast-skip-button" type="button" data-podcast-skip="-15" aria-label="Skip back 15 seconds" title="Skip back 15 seconds" disabled>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7v5h5M4.8 12a7.4 7.4 0 1 1 .2 3"></path><path d="M12 9v6M10.8 10.2 12 9"></path></svg>
          <span>15</span>
        </button>
        <button class="podcast-play-button" id="podcast-play" type="button" aria-label="Play podcast" disabled>
          <svg class="podcast-play-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7z"></path></svg>
        </button>
        <button class="podcast-skip-button" type="button" data-podcast-skip="15" aria-label="Skip forward 15 seconds" title="Skip forward 15 seconds" disabled>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7v5h-5M19.2 12a7.4 7.4 0 1 0-.2 3"></path><path d="M12 9v6M10.8 10.2 12 9"></path></svg>
          <span>15</span>
        </button>
        <button class="podcast-speed-button" id="podcast-speed" type="button" aria-label="Change playback speed" title="Change playback speed" disabled>1×</button>
      </div>

      <div class="podcast-player-bottom">
        <p id="podcast-status" class="podcast-status" role="status" aria-live="polite">Preparing your listening session…</p>
        <button id="podcast-retry" class="podcast-retry-button" type="button" hidden>Retry loading audio</button>
      </div>

      <audio class="podcast-audio-source" preload="metadata" playsinline aria-hidden="true" tabindex="-1"></audio>
      <audio class="podcast-audio-source" preload="metadata" playsinline aria-hidden="true" tabindex="-1"></audio>
    </section>

    <section class="podcast-listening-notes" aria-label="About this introduction">
      <div class="podcast-notes-heading">
        <div class="podcast-notes-kicker">A GENTLE PLACE TO BEGIN</div>
        <h2>Listen, make sense of things, take what helps.</h2>
        <p>You do not need to memorise every idea. Let the episode introduce the model, then return to the parts that feel useful.</p>
      </div>
      <div class="podcast-notes-grid">
        <article class="podcast-note-card">
          <span class="podcast-note-number">01</span>
          <h3>The CBT model</h3>
          <p>See how situations, interpretations, emotions and actions connect.</p>
        </article>
        <article class="podcast-note-card">
          <span class="podcast-note-number">02</span>
          <h3>Thoughts, feelings and actions</h3>
          <p>Notice how thoughts, body sensations, feelings and behaviour can influence one another.</p>
        </article>
        <article class="podcast-note-card">
          <span class="podcast-note-number">03</span>
          <h3>Small, practical experiments</h3>
          <p>Explore how trying a different response can help you learn from experience.</p>
        </article>
      </div>
      <p class="podcast-gentle-reminder">Pause whenever you need. This introduction is for learning and reflection, not a substitute for personal care.</p>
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
  if (audio.length !== AUDIO_SOURCES.length) return;

  const playButton = card.querySelector("#podcast-play");
  const seekSlider = card.querySelector("#podcast-seek");
  const currentTimeLabel = card.querySelector("#podcast-current-time");
  const totalTimeLabel = card.querySelector("#podcast-total-time");
  const speedButton = card.querySelector("#podcast-speed");
  const status = card.querySelector("#podcast-status");
  const retryButton = card.querySelector("#podcast-retry");
  const visual = card.querySelector("#podcast-visual");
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
    destroyed: false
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
  const setStatus = (message, kind = "") => {
    status.textContent = message;
    status.dataset.status = kind;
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
    playButton.disabled = false;
    speedButton.disabled = false;
    card.querySelectorAll("[data-podcast-skip]").forEach(button => { button.disabled = !ready; });

    const percentage = ready ? Math.max(0, Math.min(100, (current / total) * 100)) : 0;
    seekSlider.style.setProperty("--podcast-progress", percentage + "%");
    visual.classList.toggle("is-playing", state.isPlaying);
    playButton.setAttribute("aria-label", state.isPlaying ? "Pause podcast" : "Play podcast");
    playButton.setAttribute("aria-pressed", String(state.isPlaying));
    playButton.innerHTML = state.isPlaying
      ? '<svg class="podcast-pause-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zM15 5h3v14h-3z"></path></svg>'
      : '<svg class="podcast-play-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7z"></path></svg>';
    speedButton.textContent = state.playbackRate + "×";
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
      setStatus("Now playing", "playing");
      refresh();
      if (request && typeof request.catch === "function") {
        request.catch(() => {
          if (state.destroyed || state.activeIndex !== index) return;
          state.isPlaying = false;
          setStatus("Playback could not start. Press play to try again.", "error");
          refresh();
        });
      }
    } catch {
      state.isPlaying = false;
      setStatus("Playback could not start. Press play to try again.", "error");
      refresh();
    }
  }

  function pausePlayback() {
    audio[state.activeIndex].pause();
    state.isPlaying = false;
    setStatus("Playback paused", "paused");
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
      setStatus("This position is not available yet. Please try again.", "error");
      return;
    }
    if (resume) beginPlayback(nextIndex);
    else {
      audio.forEach(element => element.pause());
      state.isPlaying = false;
      setStatus("Playback paused", "paused");
      refresh();
    }
  }

  audio.forEach((element, index) => {
    element.preload = "metadata";
    element.src = AUDIO_SOURCES[index];
    listen(element, "loadedmetadata", () => {
      if (Number.isFinite(element.duration) && element.duration > 0) {
        state.durations[index] = element.duration;
        if (state.failedIndex === index) state.failedIndex = -1;
        if (isReady()) setStatus("Ready when you are", "ready");
      }
      refresh();
    });
    listen(element, "durationchange", () => {
      if (Number.isFinite(element.duration) && element.duration > 0) {
        state.durations[index] = element.duration;
        if (isReady()) setStatus("Ready when you are", "ready");
      }
      refresh();
    });
    listen(element, "timeupdate", refresh);
    listen(element, "playing", () => {
      if (state.activeIndex !== index) return;
      state.isPlaying = true;
      setStatus("Now playing", "playing");
      refresh();
    });
    listen(element, "waiting", () => {
      if (state.activeIndex === index && state.isPlaying) setStatus("Loading audio…", "loading");
    });
    listen(element, "pause", () => {
      if (state.activeIndex !== index || element.ended || state.destroyed) return;
      state.isPlaying = false;
      if (status.dataset.status !== "error") setStatus("Playback paused", "paused");
      refresh();
    });
    listen(element, "ended", () => {
      if (state.destroyed || state.activeIndex !== index) return;
      if (index === 0) {
        state.activeIndex = 1;
        state.isPlaying = true;
        state.isCompleted = false;
        setStatus("Now playing", "playing");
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
      setStatus("Audio could not be loaded. Check your connection and try again.", "error");
      refresh();
    });
    element.load();
  });

  listen(playButton, "click", () => {
    if (state.isPlaying) pausePlayback();
    else {
      if (state.isCompleted) {
        state.activeIndex = 0;
        try { audio[0].currentTime = 0; } catch { /* The first track will start at its current position. */ }
      }
      beginPlayback(state.activeIndex);
    }
  });

  listen(card, "click", event => {
    const skip = event.target.closest("[data-podcast-skip]");
    if (skip) {
      event.preventDefault();
      seekTo(globalTime() + Number(skip.dataset.podcastSkip));
    }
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
    setStatus("Preparing your listening session…", "loading");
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
  audio.forEach(element => { if (element.readyState >= 1 && Number.isFinite(element.duration)) {
    const index = audio.indexOf(element);
    state.durations[index] = element.duration;
  }});
  if (isReady()) setStatus("Ready when you are", "ready");
  refresh();
}
