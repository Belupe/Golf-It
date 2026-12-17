  // ================================================================ sonido y música
  const Snd = {
    ctx: null, roll: null, rollGain: null, master: null, music: null, musicTimer: null, step: 0, nextNoteTime: 0, duckToken: 0,
    init() {
      if (!this.ctx) {
        try {
          this.ctx = new (window.AudioContext || window.webkitAudioContext)();
          this.master = this.ctx.createGain(); this.master.gain.value = save.set.sound ? save.set.vol : 0; this.master.connect(this.ctx.destination);
          this.music = this.ctx.createGain(); this.music.gain.value = save.set.music ? save.set.mvol * 0.25 : 0; this.music.connect(this.ctx.destination);
          const n = this.ctx.sampleRate * 2, buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = buf.getChannelData(0);
          let last = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
          const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
          const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600;
          const g = this.ctx.createGain(); g.gain.value = 0;
          src.connect(f); f.connect(g); g.connect(this.master); src.start();
          this.rollGain = g; this.roll = f;
          this.startMusic();
        } catch (e) { }
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },
    applyVol() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this.master.gain.setTargetAtTime(save.set.sound ? save.set.vol : 0, t, 0.025);
      this.music.gain.setTargetAtTime(save.set.music ? save.set.mvol * 0.25 : 0, t, 0.04);
    },
    startMusic() {
      if (this.musicTimer) return;
      const chords = [[60, 64, 67, 71], [57, 60, 64, 67], [65, 69, 72, 76], [62, 65, 69, 72]];
      this.nextNoteTime = this.ctx.currentTime + 0.05;
      this.musicTimer = setInterval(() => {
        if (!this.ctx) return;
        if (!save.set.music || document.hidden) { this.nextNoteTime = this.ctx.currentTime + 0.05; return; }
        const horizon = this.ctx.currentTime + 0.12;
        while (this.nextNoteTime < horizon) {
          const ch = chords[Math.floor(this.step / 8) % chords.length], t = this.nextNoteTime;
          const note = ch[this.step % 4] + (this.step % 8 >= 4 ? 12 : 0);
          this.pluck(440 * Math.pow(2, (note - 69) / 12), t, 0.5, 0.5);
          if (this.step % 8 === 0) this.pluck(440 * Math.pow(2, (ch[0] - 81) / 12), t, 1.8, 0.6);
          this.step++; this.nextNoteTime += 0.3;
        }
      }, 25);
    },
    duckMusic() {
      if (!this.ctx || !this.music || !save.set.music) return;
      const token = ++this.duckToken, t = this.ctx.currentTime, base = save.set.mvol * 0.25;
      this.music.gain.cancelScheduledValues(t);
      this.music.gain.setTargetAtTime(base * 0.28, t, 0.012);
      setTimeout(() => {
        if (token !== this.duckToken || !this.ctx) return;
        const now = this.ctx.currentTime;
        this.music.gain.setTargetAtTime(save.set.music ? save.set.mvol * 0.25 : 0, now, 0.08);
      }, 180);
    },
    pluck(freq, t, dur, vol) {
      try {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = 'triangle'; o.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(this.music); o.start(t); o.stop(t + dur + 0.05);
      } catch (e) { }
    },
    setRoll(speed, surface) {
      if (!this.rollGain) return;
      const target = (!save.set.sound || speed < 0.05) ? 0 : clamp(speed * 0.045, 0, 0.3);
      this.rollGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.05);
      if (this.roll) this.roll.frequency.setTargetAtTime(surface === 'sand' || surface === 'mud' ? 300 : (surface === 'ice' ? 1400 : (surface === 'belt' ? 900 : 650)), this.ctx.currentTime, 0.1);
    },
    tone(freq, dur, type, vol, slide) {
      if (!save.set.sound || !this.ctx) return;
      try {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain(), t = this.ctx.currentTime;
        o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
        if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
        g.gain.setValueAtTime(vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
      } catch (e) { }
    },
    noise(dur, vol, freq) {
      if (!save.set.sound || !this.ctx) return;
      try {
        const n = Math.floor(this.ctx.sampleRate * dur), buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
        const s = this.ctx.createBufferSource(), g = this.ctx.createGain(), f = this.ctx.createBiquadFilter();
        f.type = 'lowpass'; f.frequency.value = freq || 2500;
        s.buffer = buf; g.gain.value = vol || 0.2; s.connect(f); f.connect(g); g.connect(this.master); s.start();
      } catch (e) { }
    },
    hit(p) { this.duckMusic(); this.noise(0.06, 0.15 + 0.3 * p, 3000 + 3000 * p); this.tone(140 + 260 * p, 0.05, 'triangle', 0.1); },
    wall(v) { this.noise(0.05, clamp(0.04 + v * 0.04, 0.04, 0.25), 900); this.tone(95, 0.05, 'sine', clamp(0.03 + v * 0.03, 0.03, 0.15)); },
    bumper() { this.tone(880, 0.12, 'square', 0.1, 440); this.noise(0.04, 0.1, 2000); },
    water() { this.noise(0.45, 0.3, 1200); this.tone(260, 0.3, 'sine', 0.1, 70); },
    hole() { this.noise(0.08, 0.2, 700); setTimeout(() => { this.tone(523, 0.12, 'sine', 0.2); setTimeout(() => this.tone(659, 0.12, 'sine', 0.2), 110); setTimeout(() => this.tone(784, 0.3, 'sine', 0.22), 220); }, 120); },
    rim() { this.tone(1200, 0.05, 'sine', 0.08, 800); },
    jump() { this.tone(300, 0.2, 'sine', 0.14, 900); },
    tele() { this.tone(500, 0.25, 'sine', 0.14, 1600); },
    star() { this.tone(1047, 0.1, 'sine', 0.14); },
    coin() { this.tone(988, 0.07, 'square', 0.06); setTimeout(() => this.tone(1319, 0.12, 'square', 0.06), 70); },
    click() { this.tone(640, 0.04, 'square', 0.04); },
    tick() { this.tone(1500, 0.02, 'square', 0.03); }
  };

