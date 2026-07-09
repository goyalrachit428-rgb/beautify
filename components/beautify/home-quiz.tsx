'use client'

import { useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import { useProfile, type SkinProfile } from './profile-context'
import {
  Check,
  Sparkles,
  Sun,
  Moon,
  RotateCcw,
  Flower2,
} from 'lucide-react'

const AGE_OPTIONS = ['Under 18', '18–24', '25–34', '35–44', '45+']
const SKIN_TYPES = ['Oily', 'Dry', 'Combination', 'Normal', 'Sensitive']
const CLIMATES = ['Humid', 'Dry', 'Cold', 'Temperate', 'Tropical']
const ALLERGY_OPTIONS = [
  'Fragrance',
  'Alcohol',
  'Sulfates',
  'Parabens',
  'Essential Oils',
  'None',
]
const BUDGETS = ['Budget', 'Mid-range', 'Luxury']

type RoutineStep = { title: string; detail: string }

function buildRoutine(profile: SkinProfile): {
  morning: RoutineStep[]
  night: RoutineStep[]
} {
  const t = profile.skinType
  const hydrating =
    t === 'Dry' || profile.climate === 'Dry' || profile.climate === 'Cold'
  const oilControl = t === 'Oily' || t === 'Combination'
  const gentle = t === 'Sensitive'

  const morning: RoutineStep[] = [
    {
      title: gentle ? 'Gentle cream cleanser' : 'Gel or foaming cleanser',
      detail: 'Cleanse with lukewarm water to start fresh.',
    },
    {
      title: 'Vitamin C serum',
      detail: 'Brightens and protects against daily pollution.',
    },
    {
      title: hydrating ? 'Rich hydrating moisturizer' : 'Lightweight moisturizer',
      detail: hydrating
        ? 'Lock in moisture for your drier climate.'
        : 'Keep skin balanced without heaviness.',
    },
    {
      title: 'Broad-spectrum SPF 50',
      detail: 'Never skip sunscreen — the #1 anti-aging step.',
    },
  ]

  const night: RoutineStep[] = [
    {
      title: oilControl ? 'Oil-based then gel cleanser' : 'Cream cleanser',
      detail: 'Double cleanse to remove SPF and grime.',
    },
    {
      title: gentle ? 'Soothing toner' : oilControl ? 'BHA exfoliant (2–3x/week)' : 'Hydrating toner',
      detail: gentle
        ? 'Calm and prep sensitive skin.'
        : oilControl
          ? 'Unclog pores and smooth texture.'
          : 'Add a first layer of hydration.',
    },
    {
      title: gentle ? 'Peptide serum' : 'Retinol (start 2x/week)',
      detail: gentle
        ? 'Support the barrier without irritation.'
        : 'Boost cell turnover — introduce slowly.',
    },
    {
      title: hydrating ? 'Night cream with ceramides' : 'Night gel-cream',
      detail: 'Repair and restore while you sleep.',
    },
  ]

  return { morning, night }
}

function OptionPills({
  options,
  value,
  onChange,
}: {
  options: string[]
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const selected = value === opt
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={cn(
              'rounded-full border px-4 py-2 text-sm font-semibold transition-all',
              selected
                ? 'border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/30'
                : 'border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground',
            )}
          >
            {opt}
          </button>
        )
      })}
    </div>
  )
}

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-3">
      <label className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  )
}

export function HomeQuiz() {
  const { profile, setProfile, clearProfile, hydrated } = useProfile()

  if (!hydrated) return <QuizSkeleton />

  return profile ? <Routine /> : <Quiz onDone={setProfile} />

  function Quiz({ onDone }: { onDone: (p: SkinProfile) => void }) {
    const [age, setAge] = useState('')
    const [skinType, setSkinType] = useState('')
    const [climate, setClimate] = useState('')
    const [allergies, setAllergies] = useState<string[]>([])
    const [budget, setBudget] = useState('')

    const complete = age && skinType && climate && budget

    const toggleAllergy = (a: string) => {
      setAllergies((prev) => {
        if (a === 'None') return prev.includes('None') ? [] : ['None']
        const withoutNone = prev.filter((x) => x !== 'None')
        return withoutNone.includes(a)
          ? withoutNone.filter((x) => x !== a)
          : [...withoutNone, a]
      })
    }

    return (
      <div className="space-y-8">
        <header className="space-y-2">
          <div className="flex items-center gap-2 text-primary">
            <Flower2 className="size-5" aria-hidden="true" />
            <span className="text-sm font-bold uppercase tracking-widest">
              Beautify
            </span>
          </div>
          <h1 className="font-serif text-3xl leading-tight text-balance">
            Let&apos;s design your glow
          </h1>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            Answer a few questions and we&apos;ll craft a skincare routine made
            just for you.
          </p>
        </header>

        <div className="space-y-7 rounded-3xl border border-border bg-card p-6 shadow-sm">
          <Field label="Age">
            <OptionPills options={AGE_OPTIONS} value={age} onChange={setAge} />
          </Field>
          <Field label="Skin Type">
            <OptionPills
              options={SKIN_TYPES}
              value={skinType}
              onChange={setSkinType}
            />
          </Field>
          <Field label="Climate">
            <OptionPills
              options={CLIMATES}
              value={climate}
              onChange={setClimate}
            />
          </Field>
          <Field label="Allergies / Sensitivities">
            <div className="flex flex-wrap gap-2">
              {ALLERGY_OPTIONS.map((a) => {
                const selected = allergies.includes(a)
                return (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleAllergy(a)}
                    className={cn(
                      'rounded-full border px-4 py-2 text-sm font-semibold transition-all',
                      selected
                        ? 'border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/30'
                        : 'border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground',
                    )}
                  >
                    {a}
                  </button>
                )
              })}
            </div>
          </Field>
          <Field label="Budget">
            <OptionPills options={BUDGETS} value={budget} onChange={setBudget} />
          </Field>
        </div>

        <button
          type="button"
          disabled={!complete}
          onClick={() =>
            complete &&
            onDone({
              age,
              skinType,
              climate,
              allergies: allergies.length ? allergies : ['None'],
              budget,
            })
          }
          className={cn(
            'flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-base font-bold transition-all',
            complete
              ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30 hover:brightness-105'
              : 'cursor-not-allowed bg-muted text-muted-foreground',
          )}
        >
          <Sparkles className="size-5" aria-hidden="true" />
          Reveal my routine
        </button>
      </div>
    )
  }

  function Routine() {
    const data = useMemo(() => buildRoutine(profile!), [])
    const allSteps = [...data.morning, ...data.night]
    const [checked, setChecked] = useState<Record<string, boolean>>({})
    const doneCount = Object.values(checked).filter(Boolean).length
    const progress = Math.round((doneCount / allSteps.length) * 100)

    const toggle = (key: string) =>
      setChecked((prev) => ({ ...prev, [key]: !prev[key] }))

    return (
      <div className="space-y-7">
        <header className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-primary">
              <Flower2 className="size-5" aria-hidden="true" />
              <span className="text-sm font-bold uppercase tracking-widest">
                Your Ritual
              </span>
            </div>
            <button
              type="button"
              onClick={clearProfile}
              className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Retake
            </button>
          </div>
          <h1 className="font-serif text-3xl leading-tight text-balance">
            Your personalized routine
          </h1>
          <div className="flex flex-wrap gap-2">
            {[profile!.skinType, profile!.climate, profile!.budget].map((t) => (
              <span
                key={t}
                className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground"
              >
                {t}
              </span>
            ))}
          </div>
        </header>

        <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-sm font-semibold">
            <span>Daily progress</span>
            <span className="text-primary">{progress}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <RoutineCard
          title="Morning"
          icon={<Sun className="size-5" aria-hidden="true" />}
          steps={data.morning}
          prefix="am"
          checked={checked}
          toggle={toggle}
        />
        <RoutineCard
          title="Night"
          icon={<Moon className="size-5" aria-hidden="true" />}
          steps={data.night}
          prefix="pm"
          checked={checked}
          toggle={toggle}
        />
      </div>
    )
  }
}

function RoutineCard({
  title,
  icon,
  steps,
  prefix,
  checked,
  toggle,
}: {
  title: string
  icon: React.ReactNode
  steps: RoutineStep[]
  prefix: string
  checked: Record<string, boolean>
  toggle: (key: string) => void
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="flex size-9 items-center justify-center rounded-full bg-accent text-accent-foreground">
          {icon}
        </span>
        <h2 className="font-serif text-xl">{title}</h2>
      </div>
      <ul className="space-y-2.5">
        {steps.map((step, i) => {
          const key = `${prefix}-${i}`
          const isChecked = !!checked[key]
          return (
            <li key={key}>
              <button
                type="button"
                onClick={() => toggle(key)}
                className={cn(
                  'flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-all',
                  isChecked
                    ? 'border-primary/40 bg-primary/5'
                    : 'border-border bg-card hover:border-primary/30',
                )}
              >
                <span
                  className={cn(
                    'mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-all',
                    isChecked
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background',
                  )}
                >
                  {isChecked && <Check className="size-4" strokeWidth={3} aria-hidden="true" />}
                </span>
                <span className="space-y-0.5">
                  <span
                    className={cn(
                      'block font-semibold transition-colors',
                      isChecked && 'text-muted-foreground line-through',
                    )}
                  >
                    {step.title}
                  </span>
                  <span className="block text-sm leading-relaxed text-muted-foreground">
                    {step.detail}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function QuizSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-2/3 animate-pulse rounded-full bg-muted" />
      <div className="h-64 animate-pulse rounded-3xl bg-muted" />
      <div className="h-14 animate-pulse rounded-2xl bg-muted" />
    </div>
  )
}
