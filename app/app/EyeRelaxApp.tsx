'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

// ─── Intervals ───────────────────────────────────────────────────────────────
const INTERVALS = [
  { label: '5 min',  value: 5  * 60 * 1000, pro: false },
  { label: '10 min', value: 10 * 60 * 1000, pro: true  },
  { label: '15 min', value: 15 * 60 * 1000, pro: true  },
]

// ─── Exercise steps [x%, y%, durationMs, direction | null] ──────────────────
const STEPS: [number, number, number, string | null][] = [
  [50,  7, 2400, 'N'],
  [50, 93, 2400, 'S'],
  [50, 50,  900, null],
  [ 5, 50, 2400, 'W'],
  [95, 50, 2400, 'E'],
  [50, 50,  900, null],
  [50,  7, 2200, 'N'],
  [95, 50, 2200, 'E'],
  [50, 93, 2200, 'S'],
  [ 5, 50, 2200, 'W'],
  [50, 50, 1000, null],
]

function fmt(ms: number) {
  const s = Math.ceil(ms / 1000)
  const m = Math.floor(s / 60)
  return `${m}:${String(s % 60).padStart(2, '0')}`
}

function sleep(ms: number) {
  return new Promise<void>(r => setTimeout(r, ms))
}

// ─── Drone synth ─────────────────────────────────────────────────────────────
function makeDrone(ctx: AudioContext, dest: AudioNode, freq: number, vol: number, lfoHz: number, tremHz: number) {
  const osc = ctx.createOscillator()
  osc.type = 'sine'; osc.frequency.value = freq
  const gain = ctx.createGain(); gain.gain.value = vol

  const vibL = ctx.createOscillator(); vibL.frequency.value = lfoHz
  const vibG = ctx.createGain(); vibG.gain.value = freq * 0.003
  vibL.connect(vibG); vibG.connect(osc.frequency)

  const tremL = ctx.createOscillator(); tremL.frequency.value = tremHz
  const tremG = ctx.createGain(); tremG.gain.value = 0.04
  const tremO = ctx.createGain(); tremO.gain.value = 1
  tremL.connect(tremG); tremG.connect(tremO.gain)

  osc.connect(gain); gain.connect(tremO); tremO.connect(dest)
  ;[osc, vibL, tremL].forEach(n => n.start())
}

function makeImpulse(ctx: AudioContext) {
  const len = ctx.sampleRate * 1.8
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8)
  }
  const conv = ctx.createConvolver(); conv.buffer = buf; return conv
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function EyeRelaxApp({ isPro, userEmail }: { isPro: boolean; userEmail: string }) {
  const router = useRouter()

  const [intervalIdx, setIntervalIdx] = useState(0)
  const [musicOn, setMusicOn] = useState(true)
  const [running, setRunning] = useState(false)
  const [paused, setPaused] = useState(false)
  const [countdown, setCountdown] = useState(INTERVALS[0].value)
  const [dogPos, setDogPos] = useState({ x: 50, y: 50 })
  const [dogVisible, setDogVisible] = useState(false)
  const [photo, setPhoto] = useState<string | null>(null)
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [upgrading, setUpgrading] = useState(false)

  const audioCtxRef   = useRef<AudioContext | null>(null)
  const masterGainRef = useRef<GainNode | null>(null)
  const barkGainRef   = useRef<GainNode | null>(null)
  const musicReadyRef = useRef(false)
  const nextAtRef     = useRef(0)
  const pausedRemRef  = useRef(0)
  const runningRef    = useRef(false)
  const pausedRef     = useRef(false)
  const fileInputRef  = useRef<HTMLInputElement>(null)

  // Load saved photo
  useEffect(() => {
    const saved = localStorage.getItem('eyerelax_photo')
    if (saved) setPhoto(saved)
  }, [])

  function startAudio() {
    if (musicReadyRef.current) return
    musicReadyRef.current = true
    const ctx = new AudioContext()
    audioCtxRef.current = ctx

    const master = ctx.createGain()
    master.gain.setValueAtTime(musicOn ? 0.28 : 0, ctx.currentTime)
    master.connect(ctx.destination)
    masterGainRef.current = master

    const barkGain = ctx.createGain()
    barkGain.gain.setValueAtTime(musicOn ? 1.0 : 0, ctx.currentTime)
    barkGain.connect(ctx.destination)
    barkGainRef.current = barkGain

    const lpf = ctx.createBiquadFilter()
    lpf.type = 'lowpass'; lpf.frequency.value = 820; lpf.Q.value = 0.6

    const dry = ctx.createGain(); dry.gain.value = 0.14
    const rev = makeImpulse(ctx)
    const revG = ctx.createGain(); revG.gain.value = 0.6
    lpf.connect(dry); dry.connect(master)
    lpf.connect(rev); rev.connect(revG); revG.connect(master)

    ;[
      [65.41, 0.28, 0.05, 0.03], [98.00, 0.18, 0.07, 0.05],
      [130.81, 0.22, 0.09, 0.04], [196.00, 0.14, 0.11, 0.06],
      [261.63, 0.13, 0.13, 0.07], [329.63, 0.09, 0.10, 0.09],
    ].forEach(([f, v, l, t]) => makeDrone(ctx, lpf, f, v, l + Math.random() * 0.03, t + Math.random() * 0.02))
  }

  function setMusicVol(on: boolean) {
    const ctx = audioCtxRef.current
    if (!ctx || !masterGainRef.current) return
    const t = ctx.currentTime
    masterGainRef.current.gain.cancelScheduledValues(t)
    masterGainRef.current.gain.setTargetAtTime(on ? 0.28 : 0, t, 1.4)
    if (barkGainRef.current) {
      barkGainRef.current.gain.cancelScheduledValues(t)
      barkGainRef.current.gain.setTargetAtTime(on ? 1.0 : 0, t, 0.05)
    }
  }

  function playBarkTone() {
    const ctx = audioCtxRef.current
    if (!ctx || !barkGainRef.current) return
    // Short synthesized bark (free tier): two quick oscillator pops
    const bark = (delay: number) => {
      const osc = ctx.createOscillator()
      const g   = ctx.createGain()
      osc.frequency.setValueAtTime(380, ctx.currentTime + delay)
      osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + delay + 0.18)
      g.gain.setValueAtTime(0.9, ctx.currentTime + delay)
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.22)
      osc.connect(g); g.connect(barkGainRef.current!)
      osc.start(ctx.currentTime + delay)
      osc.stop(ctx.currentTime + delay + 0.23)
    }
    bark(0); bark(0.28)
  }

  const runExercise = useCallback(async () => {
    setDogVisible(true)
    for (const [x, y, dur, dir] of STEPS) {
      setDogPos({ x, y })
      if (dir) playBarkTone()
      await sleep(dur)
    }
    setDogVisible(false)
    setRunning(false)
    runningRef.current = false
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Countdown tick
  useEffect(() => {
    let raf: number
    function tick() {
      if (runningRef.current || pausedRef.current) { raf = requestAnimationFrame(tick); return }
      const rem = Math.max(0, nextAtRef.current - Date.now())
      setCountdown(rem)
      if (rem === 0 && nextAtRef.current > 0) {
        runningRef.current = true
        setRunning(true)
        runExercise()
        nextAtRef.current = Date.now() + INTERVALS[intervalIdx].value
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [intervalIdx, runExercise])

  function handleStart() {
    startAudio()
    if (audioCtxRef.current?.state === 'suspended') audioCtxRef.current.resume()
    nextAtRef.current = Date.now() + INTERVALS[intervalIdx].value
    setCountdown(INTERVALS[intervalIdx].value)
    setPaused(false)
    pausedRef.current = false
  }

  function handlePause() {
    startAudio()
    if (runningRef.current) return
    const nowPaused = !pausedRef.current
    pausedRef.current = nowPaused
    setPaused(nowPaused)
    if (nowPaused) {
      pausedRemRef.current = Math.max(0, nextAtRef.current - Date.now())
    } else {
      nextAtRef.current = Date.now() + pausedRemRef.current
    }
  }

  function handleMute() {
    startAudio()
    const next = !musicOn
    setMusicOn(next)
    setMusicVol(next)
  }

  function handleBreak() {
    if (runningRef.current) return
    nextAtRef.current = Date.now()
  }

  function handleIntervalChange(idx: number) {
    const interval = INTERVALS[idx]
    if (interval.pro && !isPro) { setShowUpgrade(true); return }
    setIntervalIdx(idx)
    if (nextAtRef.current > 0) {
      nextAtRef.current = Date.now() + interval.value
      setCountdown(interval.value)
    }
  }

  function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!isPro) { setShowUpgrade(true); return }
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      const url = ev.target?.result as string
      setPhoto(url)
      localStorage.setItem('eyerelax_photo', url)
    }
    reader.readAsDataURL(file)
  }

  async function handleUpgrade() {
    setUpgrading(true)
    const res = await fetch('/api/checkout', { method: 'POST' })
    const { url } = await res.json()
    window.location.href = url
  }

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
  }

  const isActive = nextAtRef.current > 0

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-6 py-3 bg-gray-900 border-b border-gray-800 flex-wrap">
        <span className="text-blue-400 font-bold mr-2">🐶 EyeRelax Pro</span>

        {/* Interval selector */}
        <div className="flex gap-1">
          {INTERVALS.map((iv, i) => (
            <button
              key={iv.label}
              onClick={() => handleIntervalChange(i)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                intervalIdx === i
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              } ${iv.pro && !isPro ? 'opacity-60' : ''}`}
            >
              {iv.label} {iv.pro && !isPro ? '🔒' : ''}
            </button>
          ))}
        </div>

        {/* Timer pill */}
        <div className={`px-3 py-1 rounded-full text-xs font-mono ${paused ? 'bg-yellow-500/20 text-yellow-400' : 'bg-gray-700 text-gray-200'}`}>
          {isActive ? `${paused ? '⏸ ' : ''}${fmt(countdown)}` : '—'}
        </div>

        <div className="flex-1" />

        {/* Controls */}
        <button onClick={handleStart} disabled={isActive} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs px-4 py-1.5 rounded-full font-medium transition">
          {isActive ? 'Running' : 'Start'}
        </button>
        <button onClick={handleBreak} disabled={!isActive || running} className="bg-gray-700 hover:bg-gray-600 disabled:opacity-40 text-xs px-3 py-1.5 rounded-full transition">
          Break now
        </button>
        <button onClick={handlePause} disabled={!isActive || running} className="bg-gray-700 hover:bg-gray-600 disabled:opacity-40 text-xs px-3 py-1.5 rounded-full transition">
          {paused ? '▶ Resume' : '⏸ Pause'}
        </button>
        <button onClick={handleMute} className="bg-gray-700 hover:bg-gray-600 text-xs px-3 py-1.5 rounded-full transition">
          {musicOn ? '🔊' : '🔇'}
        </button>

        {/* Photo upload */}
        <button
          onClick={() => isPro ? fileInputRef.current?.click() : setShowUpgrade(true)}
          className="bg-gray-700 hover:bg-gray-600 text-xs px-3 py-1.5 rounded-full transition"
          title={isPro ? 'Upload photo' : 'Pro feature'}
        >
          📷 {!isPro && '🔒'}
        </button>
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />

        {/* Account */}
        <div className="flex items-center gap-2 ml-2">
          {!isPro && (
            <button onClick={() => setShowUpgrade(true)} className="bg-yellow-500 hover:bg-yellow-400 text-black text-xs px-3 py-1.5 rounded-full font-semibold transition">
              Upgrade
            </button>
          )}
          {isPro && <span className="text-xs text-green-400 font-medium">✨ Pro</span>}
          <button onClick={handleSignOut} className="text-gray-400 hover:text-white text-xs">Sign out</button>
        </div>
      </div>

      {/* Main area */}
      <div className="flex-1 relative overflow-hidden bg-gray-950">
        {/* Idle state */}
        {!isActive && !running && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center gap-4">
            <div className="text-6xl">{photo ? '📷' : '🐶'}</div>
            <h2 className="text-2xl font-bold">Relax Your Eyes Now</h2>
            <p className="text-gray-400 text-sm max-w-xs">
              Press <strong>Start</strong> to begin your eye exercise routine.
              {!isPro && <> You&apos;re on the <strong>Free</strong> plan — 5 min interval.</>}
            </p>
            <button onClick={handleStart} className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full font-semibold text-lg transition">
              Start
            </button>
          </div>
        )}

        {/* Waiting */}
        {isActive && !running && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center gap-3">
            <p className="text-gray-500 text-sm">Next exercise in</p>
            <div className={`text-5xl font-mono font-bold ${paused ? 'text-yellow-400' : 'text-white'}`}>
              {fmt(countdown)}
            </div>
            <p className="text-gray-600 text-xs">Keep working — we&apos;ll take over when it&apos;s time</p>
          </div>
        )}

        {/* Dog / focal point */}
        {dogVisible && (
          <div
            className="absolute transition-all duration-700 ease-in-out"
            style={{
              left: `${dogPos.x}%`,
              top: `${dogPos.y}%`,
              transform: 'translate(-50%, -50%)',
              zIndex: 9999,
            }}
          >
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photo}
                alt="focal point"
                className="w-20 h-20 rounded-full object-cover shadow-2xl border-4 border-white"
              />
            ) : (
              <div className="text-7xl drop-shadow-2xl animate-bounce">🐶</div>
            )}
          </div>
        )}

        {/* Instruction overlay during exercise */}
        {running && (
          <div className="absolute bottom-8 left-0 right-0 flex justify-center pointer-events-none">
            <div className="bg-black/50 backdrop-blur text-white text-sm px-6 py-2 rounded-full">
              Relax Your Eyes Now — follow the movement
            </div>
          </div>
        )}
      </div>

      {/* Upgrade modal */}
      {showUpgrade && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setShowUpgrade(false)}>
          <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-gray-900" onClick={e => e.stopPropagation()}>
            <div className="text-4xl mb-4 text-center">✨</div>
            <h2 className="text-xl font-bold text-center mb-2">Upgrade to Pro</h2>
            <p className="text-gray-500 text-sm text-center mb-6">
              Unlock all intervals (10 & 15 min), photo upload, and real dog bark sounds.
            </p>
            <div className="text-center text-3xl font-bold mb-1">$7<span className="text-lg font-normal text-gray-400">/mo</span></div>
            <p className="text-center text-gray-400 text-xs mb-6">Cancel anytime</p>
            <button
              onClick={handleUpgrade}
              disabled={upgrading}
              className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-60 transition mb-3"
            >
              {upgrading ? 'Redirecting…' : 'Upgrade now — $7/mo'}
            </button>
            <button onClick={() => setShowUpgrade(false)} className="w-full text-gray-400 text-sm py-2 hover:text-gray-600">
              Maybe later
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
