import { getSettings } from '../../../platform/settings'

export type SfxName =
  | 'throw'
  | 'bounce'
  | 'rim'
  | 'board'
  | 'net'
  | 'netExit'
  | 'perfect'
  | 'crowd'
  | 'floor'
  | 'click'

let ctx: AudioContext | null = null
let noiseBuffer: AudioBuffer | null = null
let volCache: { master: number; sfx: number } | null = null
let volCacheAt = 0

export function ensureAudio(): void {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AC) return
      ctx = new AC()
      const len = ctx.sampleRate
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate)
      const data = noiseBuffer.getChannelData(0)
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
    }
    if (ctx.state === 'suspended') void ctx.resume()
  } catch {
    ctx = null
  }
}

export async function refreshVolumes(force = false): Promise<void> {
  const now = Date.now()
  if (!force && volCache && now - volCacheAt < 5000) return
  try {
    const s = await getSettings()
    volCache = { master: s.masterVolume, sfx: s.sfxVolume }
    volCacheAt = now
  } catch {
    volCache = { master: 1, sfx: 1 }
  }
}

function gainNow(): number {
  const v = volCache ?? { master: 1, sfx: 1 }
  return Math.max(0, Math.min(1, v.master * v.sfx))
}

function noiseSource(dur: number): AudioBufferSourceNode | null {
  if (!ctx || !noiseBuffer) return null
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer
  src.loop = true
  src.start(ctx.currentTime, Math.random() * 0.5, dur)
  return src
}

function env(g: GainNode, peak: number, attack: number, decay: number): void {
  if (!ctx) return
  const t = ctx.currentTime
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0001), t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
}

function tone(
  type: OscillatorType,
  f0: number,
  f1: number,
  dur: number,
  peak: number
): void {
  if (!ctx) return
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = type
  const t = ctx.currentTime
  osc.frequency.setValueAtTime(f0, t)
  osc.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + dur)
  env(g, peak * gainNow(), 0.008, dur)
  osc.connect(g).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + dur + 0.05)
}

function noise(
  filterType: BiquadFilterType,
  f0: number,
  f1: number,
  dur: number,
  peak: number
): void {
  if (!ctx) return
  const src = noiseSource(dur)
  if (!src) return
  const filter = ctx.createBiquadFilter()
  filter.type = filterType
  const t = ctx.currentTime
  filter.frequency.setValueAtTime(f0, t)
  filter.frequency.exponentialRampToValueAtTime(Math.max(f1, 10), t + dur)
  const g = ctx.createGain()
  env(g, peak * gainNow(), 0.01, dur)
  src.connect(filter).connect(g).connect(ctx.destination)
  src.stop(t + dur + 0.05)
}

export function playSfx(name: SfxName): void {
  if (!ctx || ctx.state !== 'running') return
  switch (name) {
    case 'throw':
      noise('bandpass', 500, 2400, 0.16, 0.35)
      break
    case 'bounce':
      tone('sine', 130, 55, 0.14, 0.5)
      noise('lowpass', 900, 300, 0.05, 0.25)
      break
    case 'rim':
      tone('triangle', 760, 690, 0.22, 0.3)
      tone('triangle', 1140, 1060, 0.16, 0.18)
      noise('highpass', 3000, 2000, 0.06, 0.12)
      break
    case 'board':
      tone('sine', 230, 170, 0.12, 0.4)
      noise('lowpass', 1100, 500, 0.07, 0.3)
      break
    case 'net':
      noise('highpass', 2400, 700, 0.3, 0.35)
      break
    case 'netExit':
      noise('bandpass', 900, 320, 0.18, 0.22)
      break
    case 'crowd':
      noise('bandpass', 500, 900, 0.7, 0.2)
      window.setTimeout(() => noise('bandpass', 700, 500, 0.4, 0.12), 160)
      break
    case 'perfect':
      tone('sine', 660, 660, 0.12, 0.3)
      window.setTimeout(() => tone('sine', 880, 880, 0.2, 0.3), 110)
      noise('highpass', 5000, 7000, 0.25, 0.1)
      break
    case 'floor':
      tone('sine', 95, 60, 0.18, 0.45)
      break
    case 'click':
      tone('square', 880, 660, 0.05, 0.12)
      break
  }
}
