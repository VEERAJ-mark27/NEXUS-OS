import { storage } from "../storage.js";

export function createMusicPlayer() {
  return {
    id: "music",
    title: "Music",
    icon: "♪",
    width: 460,
    height: 430,
    mount(container) {
      let playing = false;
      let progress = storage.get("music-progress", 18);
      let audioContext = null;
      container.innerHTML = `
        <div class="music-player">
          <div class="album-art"><span>NX</span></div>
          <div class="track-meta"><strong>Orbital Waves</strong><small>Nexus Library · Demo track</small></div>
          <input class="track-progress" type="range" min="0" max="100" value="${progress}" aria-label="Track position" />
          <div class="music-controls">
            <button type="button" data-action="previous">‹</button>
            <button class="music-play" type="button" data-action="play">▶</button>
            <button type="button" data-action="next">›</button>
          </div>
        </div>
      `;
      const progressInput = container.querySelector(".track-progress");
      const playButton = container.querySelector('[data-action="play"]');
      let oscillator = null;
      let gain = null;
      let interval = null;
      const stopTone = () => {
        if (gain) gain.gain.setTargetAtTime(0, audioContext.currentTime, .03);
        if (oscillator) setTimeout(() => oscillator?.stop(), 80);
        oscillator = null;
        gain = null;
      };
      playButton.addEventListener("click", () => {
        playing = !playing;
        playButton.textContent = playing ? "Ⅱ" : "▶";
        if (playing) {
          audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
          oscillator = audioContext.createOscillator();
          gain = audioContext.createGain();
          oscillator.type = "sine";
          oscillator.frequency.value = 110;
          gain.gain.value = .025;
          oscillator.connect(gain).connect(audioContext.destination);
          oscillator.start();
          interval = setInterval(() => {
            progress = progress >= 100 ? 0 : progress + 1;
            progressInput.value = String(progress);
            storage.set("music-progress", progress);
          }, 1000);
        } else {
          clearInterval(interval);
          stopTone();
        }
      });
      progressInput.addEventListener("input", () => {
        progress = Number(progressInput.value);
        storage.set("music-progress", progress);
      });
      container.querySelector('[data-action="previous"]').addEventListener("click", () => { progress = Math.max(0, progress - 10); progressInput.value = String(progress); });
      container.querySelector('[data-action="next"]').addEventListener("click", () => { progress = Math.min(100, progress + 10); progressInput.value = String(progress); });
    }
  };
}
