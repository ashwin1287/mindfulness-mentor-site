// The sample meditations on the home page. Without this script the browser's
// own audio controls show instead.
document.querySelectorAll("[data-sample]").forEach((player) => {
  const audio = player.querySelector("audio");
  const button = player.querySelector("button");
  const time = player.querySelector(".time");
  const arc = player.querySelector(".arc");
  const problem = player.querySelector(".sample-problem");
  const url = audio.getAttribute("src");
  const length = Number(player.dataset.seconds);
  // A moment of silence, played inside the tap. Safari then lets the same
  // element play the meditation once it has downloaded.
  const SILENCE = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQQAAAAAAAAA";

  let loaded = false;
  let loading = false;
  let wanted = false; // whether the visitor wants it playing

  function show() {
    const position = loaded ? audio.currentTime : 0;
    const left = Math.max(0, Math.floor((loaded && audio.duration || length) - position));
    time.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
    const played = loaded && audio.duration ? position / audio.duration : 0;
    if (arc) {
      arc.style.strokeDasharray = `${played * 100} 100`;
      arc.style.visibility = played > 0 ? "visible" : "hidden";
    }
    player.style.setProperty("--played", played);
    player.dataset.state = !wanted ? "paused" : loading ? "loading" : "playing";
    button.querySelector("span").textContent = !wanted ? "Play" : loading ? "Loading" : "Pause";
  }

  function fail() {
    wanted = false;
    problem.hidden = false;
    show();
  }

  // The site's host doesn't serve parts of a file, which Safari needs to play
  // audio from a URL. So the whole file is fetched and played from memory.
  async function load() {
    loading = true;
    try {
      audio.src = SILENCE;
      audio.play().catch(() => {});
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const file = await response.blob();
      audio.src = URL.createObjectURL(new Blob([file], { type: "audio/mp4" }));
      loaded = true;
    } finally {
      loading = false;
    }
  }

  button.addEventListener("click", async () => {
    problem.hidden = true;
    wanted = !wanted;
    // Only one plays at a time.
    if (wanted) player.dispatchEvent(new Event("sample-start", { bubbles: true }));
    if (!wanted) {
      if (loaded) audio.pause();
      return show();
    }
    if (loading) return show();
    try {
      if (!loaded) {
        const download = load();
        show();
        await download;
      }
      if (wanted) await audio.play();
      show();
    } catch (error) {
      // Pausing before it starts also lands here; that isn't a problem.
      if (error.name !== "AbortError") fail();
    }
  });

  document.addEventListener("sample-start", (event) => {
    if (event.target === player || !wanted) return;
    wanted = false;
    if (loaded) audio.pause();
    show();
  });

  // The lock screen or headphones can pause and play it too. The checks on the
  // audio itself ignore late events from the silence.
  audio.addEventListener("play", () => { if (loaded) { wanted = true; show(); } });
  audio.addEventListener("pause", () => { if (loaded && audio.paused) { wanted = false; show(); } });
  audio.addEventListener("timeupdate", () => { if (loaded) show(); });
  audio.addEventListener("ended", () => {
    if (!loaded || !audio.ended) return;
    wanted = false;
    audio.currentTime = 0;
    show();
  });

  audio.controls = false;
  audio.removeAttribute("src");
  player.querySelector(".sample-controls").hidden = false;
  show();
});
