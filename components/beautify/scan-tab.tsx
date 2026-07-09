'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import {
  ScanFace,
  Camera,
  Sparkles,
  Droplets,
  Moon,
  Zap,
  RotateCcw,
} from 'lucide-react'

type Phase = 'idle' | 'preview' | 'analyzing' | 'report'

type Metric = {
  key: string
  label: string
  score: number
  icon: typeof Zap
  goodHigh: boolean
  tip: string
}

const ANALYZING_STEPS = [
  'Detecting facial landmarks',
  'Mapping skin texture',
  'Analyzing tone & hydration',
  'Compiling your report',
]

function randomScore(min: number, max: number) {
  return Math.round(min + Math.random() * (max - min))
}

function buildReport(): Metric[] {
  return [
    {
      key: 'acne',
      label: 'Acne & Blemishes',
      score: randomScore(58, 88),
      icon: Zap,
      goodHigh: true,
      tip: 'Add a gentle BHA exfoliant 2–3x weekly to keep pores clear.',
    },
    {
      key: 'dark',
      label: 'Dark Circles',
      score: randomScore(52, 82),
      icon: Moon,
      goodHigh: true,
      tip: 'A caffeine eye serum and better sleep can brighten the under-eye area.',
    },
    {
      key: 'hydration',
      label: 'Hydration',
      score: randomScore(60, 90),
      icon: Droplets,
      goodHigh: true,
      tip: 'Layer a hyaluronic acid serum under moisturizer to boost water levels.',
    },
  ]
}

function scoreColor(score: number) {
  if (score >= 80) return 'text-emerald-600'
  if (score >= 65) return 'text-gold'
  return 'text-primary'
}

function scoreLabel(score: number) {
  if (score >= 80) return 'Great'
  if (score >= 65) return 'Good'
  return 'Needs care'
}

export function ScanTab() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [stepIndex, setStepIndex] = useState(0)
  const [report, setReport] = useState<Metric[]>([])
  const [cameraError, setCameraError] = useState(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }

  useEffect(() => {
    return () => {
      timers.current.forEach(clearTimeout)
      stopCamera()
    }
  }, [])

  const startScan = async () => {
    setCameraError(false)
    setPhase('preview')

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play().catch(() => {})
      }
    } catch {
      // Permission denied or no camera — fall back to the animated placeholder.
      setCameraError(true)
    }

    timers.current.push(
      setTimeout(() => {
        setPhase('analyzing')
        setStepIndex(0)
      }, 2600),
    )
  }

  useEffect(() => {
    if (phase !== 'analyzing') return
    if (stepIndex < ANALYZING_STEPS.length - 1) {
      const t = setTimeout(() => setStepIndex((i) => i + 1), 900)
      timers.current.push(t)
    } else {
      const t = setTimeout(() => {
        setReport(buildReport())
        setPhase('report')
      }, 1000)
      timers.current.push(t)
    }
  }, [phase, stepIndex])

  const reset = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    stopCamera()
    setCameraError(false)
    setPhase('idle')
    setStepIndex(0)
    setReport([])
  }

  // Stop the camera once the report is ready.
  useEffect(() => {
    if (phase === 'report') stopCamera()
  }, [phase])

  const overall = report.length
    ? Math.round(report.reduce((s, m) => s + m.score, 0) / report.length)
    : 0

  return (
    <div className="space-y-7">
      <header className="space-y-2">
        <div className="flex items-center gap-2 text-primary">
          <ScanFace className="size-5" aria-hidden="true" />
          <span className="text-sm font-bold uppercase tracking-widest">
            AI Face Scan
          </span>
        </div>
        <h1 className="font-serif text-3xl leading-tight text-balance">
          {phase === 'report' ? 'Your skin report' : 'Analyze your skin'}
        </h1>
        <p className="text-pretty leading-relaxed text-muted-foreground">
          {phase === 'report'
            ? 'Here is what our AI detected. Scores are out of 100.'
            : 'Position your face in the frame and let our AI assess your skin health.'}
        </p>
      </header>

      {phase !== 'report' && (
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[2rem] border border-border bg-gradient-to-b from-secondary to-muted shadow-inner">
          {/* live camera feed */}
          <video
            ref={videoRef}
            playsInline
            muted
            aria-label="Live camera preview"
            className={cn(
              'absolute inset-0 h-full w-full -scale-x-100 object-cover transition-opacity duration-500',
              streamRef.current && !cameraError ? 'opacity-100' : 'opacity-0',
            )}
          />

          {/* face guide */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className={cn(
                'h-64 w-52 rounded-[50%] border-2 border-dashed transition-colors duration-500',
                phase === 'idle'
                  ? 'border-primary/40'
                  : 'border-primary/70',
              )}
            />
          </div>

          {/* corner brackets */}
          <div className="absolute left-5 top-5 size-8 rounded-tl-xl border-l-2 border-t-2 border-primary/60" />
          <div className="absolute right-5 top-5 size-8 rounded-tr-xl border-r-2 border-t-2 border-primary/60" />
          <div className="absolute bottom-5 left-5 size-8 rounded-bl-xl border-b-2 border-l-2 border-primary/60" />
          <div className="absolute bottom-5 right-5 size-8 rounded-br-xl border-b-2 border-r-2 border-primary/60" />

          {/* scanning line */}
          {(phase === 'preview' || phase === 'analyzing') && (
            <div className="scan-line absolute inset-x-0 h-1 bg-primary/70 shadow-[0_0_18px_4px] shadow-primary/50" />
          )}

          {/* status overlay */}
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 bg-gradient-to-t from-foreground/25 to-transparent p-5">
            {phase === 'idle' && (
              <div className="flex items-center gap-2 rounded-full bg-card/90 px-4 py-2 text-sm font-semibold backdrop-blur">
                <Camera className="size-4 text-primary" aria-hidden="true" />
                Camera ready
              </div>
            )}
            {phase === 'preview' && (
              <div className="rounded-full bg-card/90 px-4 py-2 text-center text-sm font-semibold backdrop-blur">
                {cameraError ? 'Camera unavailable — running demo scan' : 'Hold still…'}
              </div>
            )}
            {phase === 'analyzing' && (
              <div className="w-full space-y-2">
                <div className="flex items-center justify-center gap-2 rounded-full bg-card/90 px-4 py-2 text-sm font-semibold backdrop-blur">
                  <Sparkles className="size-4 animate-pulse text-primary" aria-hidden="true" />
                  {ANALYZING_STEPS[stepIndex]}
                </div>
                <div className="mx-auto h-1.5 w-full max-w-[200px] overflow-hidden rounded-full bg-card/60">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-700"
                    style={{
                      width: `${((stepIndex + 1) / ANALYZING_STEPS.length) * 100}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {phase === 'idle' && (
        <button
          type="button"
          onClick={startScan}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-base font-bold text-primary-foreground shadow-lg shadow-primary/30 transition-all hover:brightness-105"
        >
          <ScanFace className="size-5" aria-hidden="true" />
          Start Scan
        </button>
      )}

      {phase === 'report' && (
        <div className="space-y-6">
          <div className="flex items-center gap-5 rounded-3xl border border-border bg-card p-6 shadow-sm">
            <ScoreRing score={overall} />
            <div className="space-y-1">
              <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Overall Skin Score
              </p>
              <p className="font-serif text-2xl">{scoreLabel(overall)}</p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Based on {report.length} key skin metrics.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {report.map((m) => (
              <MetricCard key={m.key} metric={m} />
            ))}
          </div>

          <button
            type="button"
            onClick={reset}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card px-6 py-4 text-base font-bold text-foreground transition-colors hover:border-primary/40"
          >
            <RotateCcw className="size-5" aria-hidden="true" />
            Scan again
          </button>
        </div>
      )}

      <style jsx>{`
        .scan-line {
          animation: scanmove 2s ease-in-out infinite;
        }
        @keyframes scanmove {
          0% {
            top: 8%;
          }
          50% {
            top: 88%;
          }
          100% {
            top: 8%;
          }
        }
      `}</style>
    </div>
  )
}

function MetricCard({ metric }: { metric: Metric }) {
  const [width, setWidth] = useState(0)
  const Icon = metric.icon
  useEffect(() => {
    const t = setTimeout(() => setWidth(metric.score), 150)
    return () => clearTimeout(t)
  }, [metric.score])

  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <span className="font-semibold">{metric.label}</span>
        </div>
        <span className={cn('font-serif text-xl font-semibold', scoreColor(metric.score))}>
          {metric.score}
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all duration-1000 ease-out"
          style={{ width: `${width}%` }}
        />
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {metric.tip}
      </p>
    </div>
  )
}

function ScoreRing({ score }: { score: number }) {
  const [offset, setOffset] = useState(283)
  const radius = 45
  const circumference = 2 * Math.PI * radius
  useEffect(() => {
    const t = setTimeout(
      () => setOffset(circumference - (score / 100) * circumference),
      150,
    )
    return () => clearTimeout(t)
  }, [score, circumference])

  return (
    <div className="relative size-24 shrink-0">
      <svg className="size-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="var(--muted)"
          strokeWidth="8"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-serif text-2xl font-semibold">
        {score}
      </span>
    </div>
  )
}
