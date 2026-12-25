/* Aura Sound Studio — local Web Audio textures and optional binaural tone layer.
   Procedural textures are a first-pass listening experience, not licensed field recordings. */
(function () {
  "use strict";
  var A = window.Aura;
  var ctx = null, master = null, active = {}, noiseBuffer = null, timer = null;
  var LAYERS = [
    { id: "rain", name: "Soft rain", note: "A steady, filtered rain texture", icon: "cloud-rain" },
    { id: "ocean", name: "Ocean swell", note: "Slow, rolling waves of filtered noise", icon: "waves" },
    { id: "wind", name: "Open air", note: "A soft, airy wind texture", icon: "wind" },
    { id: "drone", name: "Celestial tone", note: "A gentle, layered ambient tone", icon: "sparkles" },
    { id: "binaural", name: "Binaural beat", note: "A subtle difference between left and right channels", icon: "headphones" }
  ];
  function settings() {
    if (!A.state.audio) A.state.audio = A.defaults().audio;
    return A.state.audio;
  }
  function ensureAudio() {
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) throw new Error("Web Audio is not supported in this browser.");
    if (!ctx) {
      ctx = new C();
      master = ctx.createGain();
      master.gain.value = 0.7;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") return ctx.resume();
    return Promise.resolve();
  }
  function noise() {
    if (noiseBuffer) return noiseBuffer;
    var length = Math.max(1, Math.floor(ctx.sampleRate * 4));
    noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
    var data = noiseBuffer.getChannelData(0);
    var last = 0;
    for (var i = 0; i < length; i++) {
      var white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    }
    return noiseBuffer;
  }
  function connectLayer(id, nodes) {
    nodes.forEach(function (n) { try { n.start(); } catch (e) { /* already started */ } });
    active[id] = nodes;
  }
  function stop(id) {
    var nodes = active[id] || [];
    nodes.forEach(function (n) {
      try { if (n.stop) n.stop(); } catch (e) { /* already stopped */ }
      try { n.disconnect(); } catch (e) { /* ignore */ }
    });
    delete active[id];
    updateButtons();
  }
  function gainFor(id) {
    var g = ctx.createGain();
    g.gain.value = Math.max(0, Math.min(1, Number(settings().layers[id]) || 0)) * 0.55;
    g.connect(master);
    return g;
  }
  function startNoise(id) {
    var src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = gainFor(id), nodes = [src];
    src.buffer = noise(); src.loop = true;
    if (id === "rain") {
      filter.type = "highpass"; filter.frequency.value = 850; filter.Q.value = 0.45;
      src.connect(filter); filter.connect(gain);
    } else if (id === "ocean") {
      filter.type = "lowpass"; filter.frequency.value = 420; filter.Q.value = 0.7;
      var swell = ctx.createOscillator(), mod = ctx.createGain();
      swell.frequency.value = 0.075; mod.gain.value = 0.16;
      swell.connect(mod); mod.connect(gain.gain);
      src.connect(filter); filter.connect(gain); nodes.push(swell);
    } else {
      filter.type = "lowpass"; filter.frequency.value = 520; filter.Q.value = 0.25;
      var gust = ctx.createOscillator(), depth = ctx.createGain();
      gust.frequency.value = 0.035; depth.gain.value = 0.12;
      gust.connect(depth); depth.connect(gain.gain);
      src.connect(filter); filter.connect(gain); nodes.push(gust);
    }
    nodes.push(src, filter, gain);
    connectLayer(id, nodes);
  }
  function startDrone() {
    var gain = gainFor("drone"), a = ctx.createOscillator(), b = ctx.createOscillator(), mix = ctx.createGain();
    a.type = "sine"; b.type = "sine"; a.frequency.value = 110; b.frequency.value = 164.81;
    mix.gain.value = 0.34; a.connect(mix); b.connect(mix); mix.connect(gain);
    connectLayer("drone", [a, b, mix, gain]);
  }
  function startBinaural() {
    var gain = gainFor("binaural"), left = ctx.createOscillator(), right = ctx.createOscillator();
    var lp = ctx.createStereoPanner(), rp = ctx.createStereoPanner(), mix = ctx.createGain();
    var base = Math.max(80, Math.min(400, Number(settings().baseHz) || 200));
    var beat = Math.max(1, Math.min(20, Number(settings().beatHz) || 6));
    left.type = right.type = "sine"; left.frequency.value = base; right.frequency.value = base + beat;
    lp.pan.value = -1; rp.pan.value = 1; mix.gain.value = 0.18;
    left.connect(lp); right.connect(rp); lp.connect(mix); rp.connect(mix); mix.connect(gain);
    connectLayer("binaural", [left, right, lp, rp, mix, gain]);
  }
  function start(id) {
    if (active[id]) { stop(id); return Promise.resolve(); }
    return ensureAudio().then(function () {
      if (id === "drone") startDrone();
      else if (id === "binaural") startBinaural();
      else startNoise(id);
      updateButtons();
    });
  }
  function updateButtons() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-audio-toggle]"), function (b) {
      var on = !!active[b.getAttribute("data-audio-toggle")];
      b.textContent = on ? "Stop" : "Play";
      b.setAttribute("aria-pressed", String(on));
      b.classList.toggle("on", on);
    });
    var status = document.getElementById("sound-status");
    if (status) status.textContent = Object.keys(active).length ? "Playing · " + Object.keys(active).length + " layer" + (Object.keys(active).length === 1 ? "" : "s") : "Ready when you are";
  }
  function stopAll() {
    Object.keys(active).forEach(stop);
    if (timer) { clearTimeout(timer); timer = null; }
    var t = document.getElementById("sound-timer");
    if (t) t.textContent = "";
  }
  function setVolume(id, value) {
    settings().layers[id] = Math.max(0, Math.min(1, Number(value) / 100));
    if (active[id]) {
      var nodes = active[id], g = nodes[nodes.length - 1];
      if (g && g.gain) g.gain.setTargetAtTime(settings().layers[id] * 0.55, ctx.currentTime, 0.04);
    }
    A.save();
  }
  A.views.sound = function () {
    A.cleanup = stopAll;
    var st = settings();
    var cards = LAYERS.map(function (layer) {
      var val = Math.round((Number(st.layers[layer.id]) || 0) * 100);
      return '<article class="snd-layer"><div class="snd-layer-top"><span class="snd-icon">' + A.ic(layer.icon) + '</span><div class="snd-copy"><b>' + layer.name + '</b><span>' + layer.note + '</span></div><button class="btn sm ghost snd-toggle" data-audio-toggle="' + layer.id + '" aria-pressed="false">Play</button></div>' +
        '<label class="snd-volume">Volume <input type="range" min="0" max="100" step="1" value="' + val + '" data-audio-volume="' + layer.id + '" aria-label="' + layer.name + ' volume" /><output>' + val + '%</output></label></article>';
    }).join("");
    return A.head("Sound Studio", "A little atmosphere for your practice", "Layer gentle textures and tones. Your sound settings stay on this device.") +
      '<div class="snd-shell"><section class="card snd-player"><div class="snd-player-head"><div><p class="eyebrow">YOUR SOUND SPACE</p><h2>Set the atmosphere</h2><p class="small muted">Choose one layer or blend several together.</p></div><span class="snd-orb" aria-hidden="true">' + A.ic("audio-waveform") + '</span></div>' +
      '<div class="snd-status" id="sound-status" role="status">Ready when you are</div><div class="snd-layers">' + cards + '</div>' +
      '<div class="snd-controls"><button class="btn" data-act="sound-play-all">' + A.ic("play") + ' Play selected layers</button><button class="btn ghost" data-act="sound-stop-all">' + A.ic("square") + ' Stop all</button></div></section>' +
      '<section class="card snd-frequency"><p class="eyebrow">OPTIONAL LISTENING EXPERIENCE</p><h2>Binaural beat settings</h2><p class="small muted">The binaural layer sends a slightly different tone to each ear. Stereo headphones are needed to hear the beat effect. These settings are for experimentation, not a treatment or a guaranteed focus or sleep aid.</p>' +
      '<div class="snd-frequency-grid"><label>Base tone <b><span id="snd-base-label">' + st.baseHz + '</span> Hz</b><input type="range" min="100" max="300" value="' + st.baseHz + '" data-audio-setting="baseHz" /></label>' +
      '<label>Beat difference <b><span id="snd-beat-label">' + st.beatHz + '</span> Hz</b><input type="range" min="1" max="12" value="' + st.beatHz + '" data-audio-setting="beatHz" /></label></div>' +
      '<p class="small muted">Keep the volume comfortable and low. Stop listening if you feel discomfort. Never use audio while driving or doing anything that requires full attention.</p></section></div>';
  };
  A.acts["sound-play-all"] = function () {
    var ids = LAYERS.map(function (x) { return x.id; }).filter(function (id) { return !active[id] && Number(settings().layers[id]) > 0; });
    ensureAudio().then(function () { ids.forEach(function (id) { if (id === "drone") startDrone(); else if (id === "binaural") startBinaural(); else startNoise(id); }); updateButtons(); }).catch(function (e) { A.toast(e.message || "Audio could not start."); });
  };
  A.acts["sound-stop-all"] = stopAll;
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-audio-toggle]");
    if (!b) return;
    e.preventDefault();
    start(b.getAttribute("data-audio-toggle")).catch(function (err) { A.toast(err.message || "Audio could not start."); });
  });
  document.addEventListener("input", function (e) {
    var el = e.target;
    if (el.hasAttribute("data-audio-volume")) {
      setVolume(el.getAttribute("data-audio-volume"), el.value);
      var out = el.parentNode.querySelector("output"); if (out) out.textContent = el.value + "%";
    }
    if (el.hasAttribute("data-audio-setting")) {
      var key = el.getAttribute("data-audio-setting"), value = Number(el.value);
      settings()[key] = value; A.save();
      var label = document.getElementById(key === "baseHz" ? "snd-base-label" : "snd-beat-label");
      if (label) label.textContent = value;
      if (active.binaural) { stop("binaural"); start("binaural").catch(function () {}); }
    }
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stopAll();
  });
  window.addEventListener("pagehide", stopAll);
  A.stopSoundStudio = stopAll;
})();
