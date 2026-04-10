export type ContentPlatform =
  | 'linkedin'
  | 'instagram'
  | 'youtube'
  | 'website'
  | 'facebook'
  | 'twitter'

export type ToneOption =
  | 'professional'
  | 'casual'
  | 'engaging'
  | 'persuasive'
  | 'friendly'

export type LengthOption = 'short' | 'medium' | 'long'

export type GeneratePayload = {
  platform: ContentPlatform
  tone: ToneOption
  length: LengthOption
  audience: string
  prompt: string
}

const PLATFORM_RULES: Record<ContentPlatform, string> = {
  linkedin:
    'Write in a professional, thoughtful, polished style. Make it suitable for a LinkedIn audience and keep the structure clean and readable.',
  instagram:
    'Write a catchy, scannable caption that feels natural on Instagram. Make it engaging and easy to edit further.',
  youtube:
    'Create content suitable for YouTube. Include a strong title and a useful description if the prompt suggests both.',
  website:
    'Write polished website-ready copy with a clean structure and clear messaging.',
  facebook:
    'Write social copy that is friendly, readable, and suitable for Facebook audiences.',
  twitter:
    'Write concise, high-signal copy suitable for X/Twitter. Keep it crisp and impactful.',
}

const LENGTH_RULES: Record<LengthOption, string> = {
  short: 'Keep the output concise and tight.',
  medium: 'Keep the output moderately detailed and balanced.',
  long: 'Make the output detailed, but still clear and editable.',
}

export function buildSystemPrompt() {
  return [
    'You are an expert content-writing assistant inside an editing application.',
    'Your job is to generate a clean first draft that a user can directly edit in a rich text editor.',
    'Return only the content to be edited.',
    'Do not add prefaces such as "Here is your answer".',
    'Do not wrap the content in quotation marks.',
    'Use headings or bullet points only when they genuinely help the requested format.',
    'Keep the result natural, practical, and ready for manual refinement.',
  ].join(' ')
}

export function buildUserPrompt(payload: GeneratePayload) {
  return [
    `Platform: ${payload.platform}`,
    `Tone: ${payload.tone}`,
    `Length: ${payload.length}`,
    `Audience: ${payload.audience || 'General audience'}`,
    `Platform rule: ${PLATFORM_RULES[payload.platform]}`,
    `Length rule: ${LENGTH_RULES[payload.length]}`,
    '',
    'User request:',
    payload.prompt,
    '',
    'Generate one strong editable draft.',
  ].join('\n')
}
