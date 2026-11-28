// Spoken "payment received" notice. Best effort like the beep: a browser may have no speech or block it. Nothing leaves the device.
export const VOICE_KEY = "negosocios.cobrar.voice";

export function receivedPhrase(cents: number): string {
  const pesos = Math.floor(cents / 100);
  const centavos = cents % 100;
  const main = `${pesos} ${pesos === 1 ? "peso" : "pesos"}`;
  return centavos ? `Recibiste ${main} con ${centavos} ${centavos === 1 ? "centavo" : "centavos"}` : `Recibiste ${main}`;
}

export function readVoiceEnabled(): boolean {
  try {
    return localStorage.getItem(VOICE_KEY) !== "off";
  } catch {
    return true;
  }
}

export function writeVoiceEnabled(on: boolean): void {
  try {
    localStorage.setItem(VOICE_KEY, on ? "on" : "off");
  } catch {
    /* ignore */
  }
}

export function speakReceived(cents: number): void {
  try {
    const synth = window.speechSynthesis;
    if (!synth || typeof SpeechSynthesisUtterance === "undefined") return;
    const utterance = new SpeechSynthesisUtterance(receivedPhrase(cents));
    const voices = synth.getVoices?.() ?? [];
    const voice = voices.find((v) => v.lang.replace("_", "-").toLowerCase() === "es-mx") ?? voices.find((v) => v.lang.toLowerCase().startsWith("es"));
    utterance.lang = voice?.lang ?? "es-MX";
    if (voice) utterance.voice = voice;
    synth.speak(utterance);
  } catch {
    /* ignore */
  }
}
