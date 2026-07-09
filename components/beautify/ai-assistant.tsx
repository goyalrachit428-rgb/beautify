'use client'

import { useEffect, useRef, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { cn } from '@/lib/utils'
import { useProfile } from './profile-context'
import { Sparkles, Send, Flower2 } from 'lucide-react'

const STARTERS = [
  'Should I use retinol?',
  'Build me a morning routine',
  'How do I fade dark spots?',
  'Is niacinamide right for me?',
]

export function AiAssistant() {
  const { profile } = useProfile()
  const profileRef = useRef(profile)
  profileRef.current = profile

  const [errorText, setErrorText] = useState<string | null>(null)

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
      body: () => ({ profile: profileRef.current }),
    }),
    onError: (error) => {
      setErrorText(
        error.message ||
          'Something went wrong. Please try again in a moment.',
      )
    },
  })

  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const isBusy = status === 'submitted' || status === 'streaming'

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    })
  }, [messages, status])

  const send = (text: string) => {
    if (!text.trim() || isBusy) return
    setErrorText(null)
    sendMessage({ text })
    setInput('')
  }

  return (
    <div className="flex h-[calc(100vh-9rem)] flex-col">
      <header className="space-y-2 pb-4">
        <div className="flex items-center gap-2 text-primary">
          <Sparkles className="size-5" aria-hidden="true" />
          <span className="text-sm font-bold uppercase tracking-widest">
            AI Assistant
          </span>
        </div>
        <h1 className="font-serif text-3xl leading-tight text-balance">
          Ask Bea anything
        </h1>
        {profile?.skinType ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            Personalized for your{' '}
            <span className="font-semibold text-foreground">
              {profile.skinType.toLowerCase()}
            </span>{' '}
            skin in a{' '}
            <span className="font-semibold text-foreground">
              {profile.climate.toLowerCase()}
            </span>{' '}
            climate.
          </p>
        ) : (
          <p className="text-sm leading-relaxed text-muted-foreground">
            Tip: take the skin quiz on the Home tab for tailored advice.
          </p>
        )}
      </header>

      <div
        ref={scrollRef}
        className="flex-1 space-y-4 overflow-y-auto rounded-3xl border border-border bg-card/60 p-4"
      >
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-4 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary/15 text-primary">
              <Flower2 className="size-7" aria-hidden="true" />
            </span>
            <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
              Hi, I&apos;m Bea. Ask me about ingredients, routines, or concerns —
              I&apos;ll answer based on your skin profile.
            </p>
          </div>
        )}

        {messages.map((message) => {
          const text = message.parts
            .map((p) => (p.type === 'text' ? p.text : ''))
            .join('')
          const isUser = message.role === 'user'
          return (
            <div
              key={message.id}
              className={cn('flex', isUser ? 'justify-end' : 'justify-start')}
            >
              <div
                className={cn(
                  'max-w-[85%] whitespace-pre-wrap rounded-3xl px-4 py-3 text-sm leading-relaxed',
                  isUser
                    ? 'rounded-br-lg bg-primary text-primary-foreground'
                    : 'rounded-bl-lg bg-secondary text-secondary-foreground',
                )}
              >
                {text}
              </div>
            </div>
          )
        })}

        {status === 'submitted' && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1.5 rounded-3xl rounded-bl-lg bg-secondary px-4 py-3.5">
              <Dot /> <Dot delay="0.15s" /> <Dot delay="0.3s" />
            </div>
          </div>
        )}

        {errorText && (
          <div
            role="alert"
            className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm leading-relaxed text-destructive"
          >
            {errorText}
          </div>
        )}
      </div>

      {messages.length === 0 && (
        <div className="flex flex-wrap gap-2 pt-3">
          {STARTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => send(s)}
              className="rounded-full border border-border bg-card px-3.5 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          send(input)
        }}
        className="mt-3 flex items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm focus-within:border-primary/50"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === 'Enter' &&
              !e.nativeEvent.isComposing &&
              e.keyCode !== 229
            ) {
              e.preventDefault()
              send(input)
            }
          }}
          placeholder="Ask about your skin…"
          aria-label="Message the skincare assistant"
          className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          disabled={!input.trim() || isBusy}
          aria-label="Send message"
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-xl transition-all',
            !input.trim() || isBusy
              ? 'cursor-not-allowed bg-muted text-muted-foreground'
              : 'bg-primary text-primary-foreground hover:brightness-105',
          )}
        >
          <Send className="size-4" aria-hidden="true" />
        </button>
      </form>
    </div>
  )
}

function Dot({ delay = '0s' }: { delay?: string }) {
  return (
    <span
      className="inline-block size-2 animate-bounce rounded-full bg-muted-foreground"
      style={{ animationDelay: delay }}
    />
  )
}
