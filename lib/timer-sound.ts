/**
 * Son de fin de session (WebAudio, aucun fichier audio).
 *
 * Politique navigateur : un AudioContext créé/repris pendant un geste
 * utilisateur (clic Démarrer / activation du son) peut ensuite jouer.
 * Sans geste préalable, les navigateurs peuvent bloquer le son : les
 * fonctions retournent alors `false`/`null` et l'interface l'indique —
 * la notification visuelle, elle, est toujours affichée.
 */

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    AudioContext?: AudioContextCtor;
    webkitAudioContext?: AudioContextCtor;
  };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

/** Crée (ou reprend) le contexte — à appeler depuis un geste utilisateur. */
export function unlockTimerAudio(existing: AudioContext | null): AudioContext | null {
  try {
    const Ctor = getAudioContextCtor();
    if (!Ctor) return null;
    const ctx = existing ?? new Ctor();
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => undefined);
    }
    return ctx;
  } catch {
    return null;
  }
}

/** Joue le signal de fin (deux bips). Retourne false si le navigateur bloque. */
export function playCompletionSound(existing: AudioContext | null): boolean {
  try {
    const ctx = existing ?? unlockTimerAudio(null);
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => undefined);
      if (ctx.state === "suspended") return false;
    }
    const startAt = ctx.currentTime + 0.02;
    for (const offset of [0, 0.35]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, startAt + offset);
      gain.gain.exponentialRampToValueAtTime(0.25, startAt + offset + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + offset + 0.28);
      osc.connect(gain).connect(ctx.destination);
      osc.start(startAt + offset);
      osc.stop(startAt + offset + 0.3);
    }
    return true;
  } catch {
    return false;
  }
}
