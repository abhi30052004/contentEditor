import OpenAI from 'openai'
import { buildSystemPrompt, buildUserPrompt, type GeneratePayload } from '@/lib/prompt-builder'

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

function validatePayload(payload: Partial<GeneratePayload>) {
  if (!payload.prompt || !payload.prompt.trim()) {
    return 'Prompt is required.'
  }

  if (!payload.platform) {
    return 'Platform is required.'
  }

  if (!payload.tone) {
    return 'Tone is required.'
  }

  if (!payload.length) {
    return 'Length is required.'
  }

  return null
}

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return Response.json(
      { error: 'Missing OPENAI_API_KEY. Add it to your .env.local file.' },
      { status: 500 }
    )
  }

  try {
    const payload = (await request.json()) as Partial<GeneratePayload>
    const validationError = validatePayload(payload)

    if (validationError) {
      return Response.json({ error: validationError }, { status: 400 })
    }

    const systemPrompt = buildSystemPrompt()
    const userPrompt = buildUserPrompt(payload as GeneratePayload)

    const completion = await client.chat.completions.create({
      model: 'gpt-4.1-mini',
      temperature: 0.7,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    })

    const rawContent = completion.choices[0]?.message?.content
    const content =
      typeof rawContent === 'string'
        ? rawContent.trim()
        : Array.isArray(rawContent)
          ? rawContent
              .map((part) => {
                if (part && typeof part === 'object' && 'type' in part && part.type === 'text' && 'text' in part) {
                  return typeof part.text === 'string' ? part.text : ''
                }
                return ''
              })
              .join('')
              .trim()
          : ''

    if (!content) {
      return Response.json({ error: 'The model returned an empty response.' }, { status: 502 })
    }

    return Response.json({ content })
  } catch (error) {
    console.error('Generate route error:', error)
    return Response.json(
      { error: 'Unable to generate content right now. Check your API key and try again.' },
      { status: 500 }
    )
  }
}
