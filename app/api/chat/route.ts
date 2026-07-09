import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from 'ai'

export const maxDuration = 30

type Profile = {
  age?: string
  skinType?: string
  climate?: string
  allergies?: string[]
  budget?: string
} | null

function buildSystem(profile: Profile) {
  const base = `You are "Bea", the in-app skincare assistant for the Beautify app.
You give warm, encouraging, and practical skincare advice.

Guidelines:
- Be concise. Prefer short paragraphs and tidy bullet points.
- Give specific, actionable steps (ingredients, how often, AM vs PM).
- Recommend patch testing and introducing actives slowly.
- When relevant, remind users that you are not a substitute for a dermatologist, especially for medical concerns, pregnancy, or prescription treatments.
- Never invent medical claims. Keep a friendly, luxurious beauty-brand tone.
- Do not use emojis.`

  if (!profile || !profile.skinType) {
    return `${base}

The user has not completed their skin quiz yet. You can still help, but gently suggest they take the quiz on the Home tab for more personalized advice when appropriate.`
  }

  return `${base}

The user's skin profile from their quiz:
- Age range: ${profile.age ?? 'unknown'}
- Skin type: ${profile.skinType ?? 'unknown'}
- Climate: ${profile.climate ?? 'unknown'}
- Allergies/sensitivities: ${profile.allergies?.length ? profile.allergies.join(', ') : 'none reported'}
- Budget: ${profile.budget ?? 'unknown'}

Tailor every recommendation to this profile. Respect their allergies and budget. Reference their skin type and climate when it helps.`
}

export async function POST(req: Request) {
  const { messages, profile }: { messages: UIMessage[]; profile: Profile } =
    await req.json()

  const result = streamText({
    model: 'openai/gpt-4o-mini',
    system: buildSystem(profile),
    messages: await convertToModelMessages(messages),
  })

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      onError: (error) => {
        const message =
          error instanceof Error ? error.message : String(error ?? '')
        if (message.toLowerCase().includes('gateway') || message.toLowerCase().includes('authenticat')) {
          return 'Bea is not connected yet. Add a valid AI_GATEWAY_API_KEY in Project Settings, then try again.'
        }
        return 'Sorry, something went wrong while generating a reply. Please try again.'
      },
    }),
  })
}
