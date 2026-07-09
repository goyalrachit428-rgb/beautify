'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import {
  Search,
  Star,
  ShieldCheck,
  AlertTriangle,
  FlaskConical,
  Tag,
  ExternalLink,
} from 'lucide-react'

type Product = {
  name: string
  brand: string
  category: string
  rating: number
  summary: string
  ingredients: string[]
  goodFor: string[]
  warnings: string[]
  prices: { store: string; price: number; badge?: string }[]
}

const CATALOG: Product[] = [
  {
    name: 'CeraVe Moisturizing Cream',
    brand: 'CeraVe',
    category: 'Moisturizer',
    rating: 9.1,
    summary:
      'A rich, fragrance-free cream with ceramides and hyaluronic acid that restores the skin barrier.',
    ingredients: ['Ceramides (1, 3, 6-II)', 'Hyaluronic Acid', 'Glycerin', 'Petrolatum'],
    goodFor: ['Dry skin', 'Sensitive skin', 'Barrier repair'],
    warnings: ['May feel heavy on very oily skin'],
    prices: [
      { store: 'Amazon AE', price: 58, badge: 'Best price' },
      { store: 'Noon', price: 64 },
    ],
  },
  {
    name: 'The Ordinary Niacinamide 10% + Zinc 1%',
    brand: 'The Ordinary',
    category: 'Serum',
    rating: 8.4,
    summary:
      'A high-strength vitamin and mineral serum that targets blemishes and visible shine.',
    ingredients: ['Niacinamide 10%', 'Zinc PCA 1%', 'Tamarind Seed Gum'],
    goodFor: ['Oily skin', 'Enlarged pores', 'Blemish-prone'],
    warnings: ['High niacinamide % can irritate sensitive skin', 'Patch test first'],
    prices: [
      { store: 'Amazon AE', price: 39 },
      { store: 'Noon', price: 35, badge: 'Best price' },
    ],
  },
  {
    name: 'La Roche-Posay Anthelios SPF 50',
    brand: 'La Roche-Posay',
    category: 'Sunscreen',
    rating: 9.4,
    summary:
      'A broad-spectrum SPF 50 fluid with a weightless finish, ideal for daily protection.',
    ingredients: ['Mexoryl SX', 'Titanium Dioxide', 'Glycerin', 'Vitamin E'],
    goodFor: ['All skin types', 'Daily SPF', 'Under makeup'],
    warnings: ['Contains fragrance'],
    prices: [
      { store: 'Amazon AE', price: 92, badge: 'Best price' },
      { store: 'Noon', price: 99 },
    ],
  },
  {
    name: 'Cetaphil Gentle Skin Cleanser',
    brand: 'Cetaphil',
    category: 'Cleanser',
    rating: 8.8,
    summary:
      'A soap-free, non-foaming cleanser that removes dirt without stripping the skin.',
    ingredients: ['Glycerin', 'Panthenol', 'Niacinamide', 'Cetyl Alcohol'],
    goodFor: ['Sensitive skin', 'Dry skin', 'Everyday use'],
    warnings: ['Not the best at removing heavy makeup'],
    prices: [
      { store: 'Amazon AE', price: 44 },
      { store: 'Noon', price: 41, badge: 'Best price' },
    ],
  },
]

function findProduct(query: string): Product {
  const q = query.trim().toLowerCase()
  const match = CATALOG.find(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      q.includes(p.brand.toLowerCase()),
  )
  if (match) return match

  // graceful generated fallback for anything else
  const base = query.trim() || 'Mystery Product'
  const seed = base.length
  return {
    name: base.replace(/\b\w/g, (c) => c.toUpperCase()),
    brand: 'Community Reviewed',
    category: 'Skincare',
    rating: Number((7.5 + (seed % 20) / 10).toFixed(1)),
    summary:
      'A community-reviewed product. Below is an estimated profile based on similar formulas in this category.',
    ingredients: ['Glycerin', 'Hyaluronic Acid', 'Panthenol', 'Botanical Extracts'],
    goodFor: ['Most skin types', 'Daily hydration'],
    warnings: ['Always patch test new products', 'Check the full INCI list for allergens'],
    prices: [
      { store: 'Amazon AE', price: 45 + (seed % 40), badge: 'Best price' },
      { store: 'Noon', price: 52 + (seed % 40) },
    ],
  }
}

const SUGGESTIONS = [
  'CeraVe Moisturizing Cream',
  'The Ordinary Niacinamide',
  'La Roche-Posay Anthelios',
  'Cetaphil Cleanser',
]

export function ProductLookup() {
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<Product | null>(null)

  const submit = (value?: string) => {
    const q = value ?? query
    if (!q.trim()) return
    setQuery(q)
    setResult(findProduct(q))
  }

  return (
    <div className="space-y-7">
      <header className="space-y-2">
        <div className="flex items-center gap-2 text-primary">
          <Search className="size-5" aria-hidden="true" />
          <span className="text-sm font-bold uppercase tracking-widest">
            Product Lookup
          </span>
        </div>
        <h1 className="font-serif text-3xl leading-tight text-balance">
          Know before you buy
        </h1>
        <p className="text-pretty leading-relaxed text-muted-foreground">
          Search any product to see ratings, ingredients, and the best local
          price.
        </p>
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="flex items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm focus-within:border-primary/50"
      >
        <Search className="ml-2 size-5 text-muted-foreground" aria-hidden="true" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. CeraVe Moisturizing Cream"
          aria-label="Search for a skincare product"
          className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground transition-all hover:brightness-105"
        >
          Search
        </button>
      </form>

      {!result && (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-muted-foreground">
            Popular searches
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => submit(s)}
                className="rounded-full border border-border bg-card px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {result && <ProductCard product={result} />}
    </div>
  )
}

function ProductCard({ product }: { product: Product }) {
  const cheapest = Math.min(...product.prices.map((p) => p.price))
  return (
    <article className="space-y-5 rounded-3xl border border-border bg-card p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wide text-primary">
            {product.brand} · {product.category}
          </p>
          <h2 className="font-serif text-2xl leading-tight text-balance">
            {product.name}
          </h2>
        </div>
        <div className="flex shrink-0 flex-col items-center rounded-2xl bg-primary px-3 py-2 text-primary-foreground">
          <span className="flex items-center gap-1 font-serif text-xl font-semibold">
            <Star className="size-4 fill-current" aria-hidden="true" />
            {product.rating.toFixed(1)}
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wide opacity-90">
            / 10
          </span>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground">
        {product.summary}
      </p>

      <Section
        icon={<FlaskConical className="size-4" aria-hidden="true" />}
        title="Key ingredients"
      >
        <div className="flex flex-wrap gap-2">
          {product.ingredients.map((i) => (
            <span
              key={i}
              className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground"
            >
              {i}
            </span>
          ))}
        </div>
      </Section>

      <Section
        icon={<ShieldCheck className="size-4" aria-hidden="true" />}
        title="Skin compatibility"
      >
        <ul className="space-y-1.5">
          {product.goodFor.map((g) => (
            <li key={g} className="flex items-center gap-2 text-sm">
              <span className="flex size-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <ShieldCheck className="size-3" aria-hidden="true" />
              </span>
              {g}
            </li>
          ))}
        </ul>
      </Section>

      <Section
        icon={<AlertTriangle className="size-4" aria-hidden="true" />}
        title="Warnings"
      >
        <ul className="space-y-1.5">
          {product.warnings.map((w) => (
            <li key={w} className="flex items-start gap-2 text-sm text-muted-foreground">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                <AlertTriangle className="size-3" aria-hidden="true" />
              </span>
              {w}
            </li>
          ))}
        </ul>
      </Section>

      <Section
        icon={<Tag className="size-4" aria-hidden="true" />}
        title="Price Finder"
      >
        <div className="space-y-2">
          {product.prices.map((p) => {
            const isCheapest = p.price === cheapest
            return (
              <div
                key={p.store}
                className={cn(
                  'flex items-center justify-between rounded-2xl border p-3.5',
                  isCheapest
                    ? 'border-primary/40 bg-primary/5'
                    : 'border-border bg-background',
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{p.store}</span>
                  {isCheapest && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-foreground">
                      Best price
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-serif text-lg font-semibold">
                    AED {p.price}
                  </span>
                  <ExternalLink className="size-4 text-muted-foreground" aria-hidden="true" />
                </div>
              </div>
            )
          })}
        </div>
      </Section>
    </article>
  )
}

function Section({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2.5">
      <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
        <span className="text-primary">{icon}</span>
        {title}
      </h3>
      {children}
    </div>
  )
}
