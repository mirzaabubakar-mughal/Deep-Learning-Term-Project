import { useCallback, useEffect, useRef } from "react";

// Repeating beep built with the Web Audio API (no audio file needed).
// Call prime() from a click handler so the browser allows sound later.
export default function useAlarm() {
  const ctxRef = useRef(null);
  const intervalRef = useRef(null);

  const prime = useCallback(() => {
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctxRef.current = new AudioCtx();
    }
    ctxRef.current?.resume?.();
  }, []);

  const beep = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.value = 880;
    gain.gain.value = 0.15;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  }, []);

  const start = useCallback(() => {
    if (intervalRef.current) return;
    beep();
    intervalRef.current = setInterval(beep, 600);
  }, [beep]);

  const stop = useCallback(() => {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  }, []);

  useEffect(
    () => () => {
      stop();
      ctxRef.current?.close?.();
    },
    [stop],
  );

  return { prime, start, stop };
}
