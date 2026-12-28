import { useEffect, useRef, useState, useCallback } from 'react';

const TUNE = [67, 71, 72, 74, 72, 71, 67, 69, 71, 72, 71, 69, 67, 65, 67, 67];
const EVENT_DATE = new Date('2027-01-22T18:00:00+05:00');

export default function App() {
  const canvasRef = useRef(null);
  const bodyRef = useRef(null);
  const titleRef = useRef(null);
  const drumRef = useRef(null);
  const muteRef = useRef(null);
  const countRef = useRef(null);
  const leftRef = useRef(null);
  const rightRef = useRef(null);
  const ringRef = useRef(null);

  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const audioCtxRef = useRef(null);
  const timerRef = useRef(null);
  const stepRef = useRef(0);
  const sparksRef = useRef([]);
  const animRef = useRef(null);

  const resize = useCallback(() => {
    if (!canvasRef.current) return;
    const cv = canvasRef.current;
    cv.width = window.innerWidth;
    cv.height = window.innerHeight;
  }, []);

  useEffect(() => {
    window.addEventListener('resize', resize);
    resize();
    return () => window.removeEventListener('resize', resize);
  }, [resize]);

  const burst = (x, y) => {
    const hue = [42, 345, 175, 20][Math.floor(Math.random() * 4)];
    for (let i = 0; i < 50; i++) {
      const a = Math.random() * 6.28, v = Math.random() * 3 + 1;
      sparksRef.current.push({ x, y, dx: Math.cos(a) * v, dy: Math.sin(a) * v, life: 1, hue });
    }
  };

  const draw = () => {
    if (!canvasRef.current) return;
    const c = canvasRef.current.getContext('2d');
    c.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    sparksRef.current = sparksRef.current.filter(p => p.life > 0);
    for (const p of sparksRef.current) {
      p.x += p.dx; p.y += p.dy; p.dy += 0.03; p.life -= 0.012;
      c.fillStyle = `hsla(${p.hue},90%,65%,${p.life})`;
      c.fillRect(p.x, p.y, 3, 3);
    }
    animRef.current = requestAnimationFrame(draw);
  };

  useEffect(() => {
    draw();
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, []);

  const sound = useCallback((f, len, vol, type, end) => {
    if (!audioCtxRef.current) return;
    const o = audioCtxRef.current.createOscillator();
    const g = audioCtxRef.current.createGain();
    const t = audioCtxRef.current.currentTime;
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (end) o.frequency.exponentialRampToValueAtTime(end, t + len);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(audioCtxRef.current.destination);
    o.start(t);
    o.stop(t + len);
  }, []);

  const music = useCallback((on) => {
    setPlaying(on);
    if (muteRef.current) muteRef.current.textContent = on ? 'Pause music' : 'Play music';
    if (timerRef.current) clearInterval(timerRef.current);
    if (!on) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    audioCtxRef.current.resume();
    timerRef.current = setInterval(() => {
      const s = stepRef.current++ % 16;
      if ([0, 3, 6, 8, 11, 14].includes(s % 16)) sound(140, 0.25, 0.35, 'sine', 45);
      if (s % 2) sound(330, 0.07, 0.1, 'triangle', 200);
      sound(440 * 2 ** ((TUNE[s] - 69) / 12), 0.22, 0.05, 'sawtooth');
    }, 230);
  }, [sound]);

  const handleDrum = () => {
    if (opened) return;
    setOpened(true);
    try { music(true); } catch (e) { console.warn(e); }
    window.scrollTo(0, 0);
    for (let i = 0; i < 9; i++) {
      setTimeout(() => burst(
        window.innerWidth * (0.15 + Math.random() * 0.7),
        window.innerHeight * (0.1 + Math.random() * 0.5)
      ), 900 + i * 250);
    }
    timerRef.current = setInterval(() => {
      if (!document.hidden) burst(Math.random() * canvasRef.current.width, Math.random() * canvasRef.current.height * 0.6);
    }, 900);
  };

  const handleMute = () => music(!playing);

  useEffect(() => {
    const update = () => {
      const s = Math.max(0, (EVENT_DATE - Date.now()) / 1000);
      setCountdown({
        days: Math.floor(s / 86400),
        hours: Math.floor(s / 3600 % 24),
        minutes: Math.floor(s / 60 % 60),
        seconds: Math.floor(s % 60),
      });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div ref={bodyRef} className={`text-center ${opened ? 'open' : ''}`}>
      <canvas id="sky" ref={canvasRef} aria-hidden="true" />
      <div id="left" ref={leftRef} className="door" />
      <div id="right" ref={rightRef} className="door" />
      <div id="title" ref={titleRef}>
        <p className="script">Shaadi Mubarak</p>
        <p className="text-xl">The Barat of Ahmed Asif Ali</p>
      </div>
      <div id="ring" ref={ringRef} aria-hidden="true" />
      <button id="drum" ref={drumRef} onClick={handleDrum} className="btn" aria-label="Tap the dhol to open">
        Tap the dhol<br />to open
      </button>

      <main className="relative max-w-xl mx-auto px-5 py-10">
        <div className="arch">
          <p className="text-lg">Mr. &amp; Mrs. Asif Mehmood<br />joyfully invite you to the Barat of their son</p>
          <h1 className="script mt-5">Ahmed Asif Ali</h1>
          <p className="text-xl">with</p>
          <h2 className="script">Bushra Afzaal</h2>
          <p className="mt-8 text-2xl">Friday, 22 January 2027<br />6:00 pm</p>
          <p className="mt-4 text-3xl">Montreal Marquee</p>
          <div id="count" ref={countRef} className="grid grid-cols-4 gap-2 mt-8" aria-label="Time left until the Barat">
            {['days', 'hours', 'minutes', 'seconds'].map(k => (
              <div key={k} className="border border-amber-300/60 py-2">
                <b className="block text-2xl">{countdown[k]}</b>
                <span className="text-sm">{k}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <a className="btn" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=Montreal+Marquee">
              View map
            </a>
            <a className="btn" target="_blank" rel="noopener noreferrer" href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=Barat+of+Ahmed+Asif+Ali&dates=20270122T130000Z/20270122T170000Z&location=Montreal+Marquee">
              Add to calendar
            </a>
            <button id="mute" ref={muteRef} className="btn" onClick={handleMute} aria-label={playing ? 'Pause music' : 'Play music'}>
              {playing ? 'Pause music' : 'Play music'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
