(() => {
  const panel = document.getElementById("power-path");
  const buttons = Array.from(panel.querySelectorAll("[data-state]"));
  const slider = document.getElementById("recovery-time");
  const play = document.getElementById("play-recovery");
  const descriptions = {
    normal: "The grid supplies 80 MW through the UPS and 20 MW to cooling. The battery is idle.",
    dip: "The grid meter drops to 60 MW. Of that, 40 MW reaches the UPS and 20 MW supplies cooling. The battery supplies the other 40 MW to the servers.",
    recovery: "Voltage has returned. Each second, grid supply to the UPS rises by 10 MW and battery output falls by the same amount. IT demand holds at 80 MW."
  };
  let state = "normal";
  let frame = null;

  function quantities() {
    const seconds = Number(slider.value);
    const battery = state === "normal" ? 0 : state === "dip" ? 40 : 40 - 10 * seconds;
    const input = 80 - battery;
    const grid = input + 20;
    document.getElementById("grid-meter").textContent = grid + " MW";
    document.getElementById("ups-input").textContent = input + " MW";
    document.getElementById("battery-output").textContent = battery + " MW";
    document.getElementById("supply-voltage").textContent = state === "dip" ? "0.50 pu" : "1.00 pu";
    document.getElementById("time-readout").textContent = seconds.toFixed(1) + " s";
    slider.setAttribute("aria-valuetext", seconds.toFixed(1) + " seconds. Grid " + grid + " megawatts, battery " + battery + " megawatts.");
    document.getElementById("path-desc").textContent = "The grid supplies " + input + " MW to the UPS and 20 MW to cooling. The battery supplies " + battery + " MW to the UPS. The servers receive 80 MW.";
    document.getElementById("grid-path").setAttribute("stroke-width", input / 10);
    const branch = document.getElementById("battery-path");
    branch.setAttribute("stroke-width", battery > 0 ? Math.max(1.4, battery / 10) : 1.4);
    branch.setAttribute("stroke", battery > 0 ? "#a44a10" : "#667870");
    branch.setAttribute("stroke-dasharray", battery > 0 ? "none" : "4 4");
    branch.setAttribute("marker-end", battery > 0 ? "url(#battery-arrow)" : "none");
  }

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    play.textContent = Number(slider.value) === 4 ? "Replay recovery" : Number(slider.value) > 0 ? "Continue recovery" : "Play four-second recovery";
  }
  function select(next) {
    state = next;
    slider.value = "0";
    stop();
    buttons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.state === state)));
    document.getElementById("recovery-controls").hidden = state !== "recovery";
    document.getElementById("dip-description").textContent = descriptions[state];
    quantities();
  }
  buttons.forEach(button => button.addEventListener("click", () => select(button.dataset.state)));
  slider.addEventListener("input", () => { stop(); quantities(); });
  play.addEventListener("click", () => {
    if (frame !== null) { stop(); return; }
    if (Number(slider.value) >= 4) slider.value = "0";
    const start = performance.now() - Number(slider.value) * 1000;
    play.textContent = "Pause recovery";
    function advance(now) {
      const seconds = Math.min(4, Math.max(0, (now - start) / 1000));
      slider.value = seconds.toFixed(1);
      quantities();
      if (seconds < 4) frame = requestAnimationFrame(advance);
      else stop();
    }
    frame = requestAnimationFrame(advance);
  });
  select("normal");
  panel.hidden = false;
})();
