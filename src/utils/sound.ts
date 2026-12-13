let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioContext || sharedAudioContext.state === "closed") {
    sharedAudioContext = new AudioCtx();
  }
  if (sharedAudioContext.state === "suspended") {
    void sharedAudioContext.resume().catch(() => {});
  }
  return sharedAudioContext;
}

/**
 * 播放可愛清脆的領碼成功小音效（純 Web Audio API 合成，零外部音檔依賴、點擊當下即時發聲）
 */
export function playCuteClaimSound(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // 可愛俏皮的上升三連音（C6 -> E6 -> G6），音量柔和不刺耳
    const notes = [
      { freq: 1046.5, start: 0, duration: 0.14, peak: 0.11 },
      { freq: 1318.5, start: 0.06, duration: 0.16, peak: 0.12 },
      { freq: 1567.98, start: 0.125, duration: 0.24, peak: 0.13 },
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      const t0 = now + note.start;
      // 起始微幅滑音帶來 Q 彈泡泡質感
      osc.frequency.setValueAtTime(note.freq * 0.94, t0);
      osc.frequency.exponentialRampToValueAtTime(note.freq, t0 + 0.025);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(note.peak, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + note.duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t0);
      osc.stop(t0 + note.duration + 0.02);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
    }
  } catch {
    // 瀏覽器不支援或靜音政策阻擋時略過，不影響正常領碼流程
  }
}
