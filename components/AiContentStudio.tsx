'use client'

import { useEffect, useMemo, useState } from 'react'
import ContentEditor from './ContentEditor'
import { textToHtml } from '@/lib/html'
import type { ContentPlatform, LengthOption, ToneOption } from '@/lib/prompt-builder'

// This file contains the main React component for the AI Content Studio, which includes the form for inputting generation parameters, the logic for calling the API, and the integration with the ContentEditor component. It also handles saving drafts to local storage, copying content to clipboard, and downloading content as a text file. The UI is designed to be simple and user-friendly, making it easy to generate and edit content in one place.
const STORAGE_KEY = 'ai-content-editor:last-draft'

// These options are defined in lib/prompt-builder.ts and repeated here for ease of use in the select dropdowns. In a larger app, you might want to centralize these options in a shared constants file or fetch them from an API.
const platformOptions: Array<{ value: ContentPlatform; label: string }> = [
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'website', label: 'Website' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'twitter', label: 'X / Twitter' }]
const toneOptions: ToneOption[] = ['professional', 'casual', 'engaging', 'persuasive', 'friendly']
const lengthOptions: LengthOption[] = ['short', 'medium', 'long']

// Define a TypeScript type for the draft snapshot, which includes all the relevant fields that describe the content generation request and the resulting editor HTML. This type is used for saving and loading drafts from local storage.
type DraftSnapshot = {
  platform: ContentPlatform
  tone: ToneOption
  length: LengthOption
  audience: string
  prompt: string
  editorHtml: string
}

// Utility function to convert HTML content from the editor into plain text, which is useful for copying to clipboard or downloading as a .txt file.
function htmlToPlainText(html: string) {
  if (typeof window === 'undefined') return html
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return (doc.body.textContent || '').trim()
}

// Utility function to trigger a download of a text file with the given filename and content. It creates a Blob from the content, generates a temporary URL, and programmatically clicks an anchor element to start the download.
function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

// The main component that ties everything together: it manages the state for the prompt inputs, handles API calls to generate content, and renders the ContentEditor with the generated HTML.
export default function AiContentStudio() {
  const [platform, setPlatform] = useState<ContentPlatform>('linkedin')
  const [tone, setTone] = useState<ToneOption>('professional')
  const [length, setLength] = useState<LengthOption>('medium')
  const [audience, setAudience] = useState('Working professionals and decision-makers')
  const [prompt, setPrompt] = useState(
    'Write a LinkedIn post announcing our AI-assisted content editor that helps users generate first drafts and edit them directly in one place.'
  )
  const [editorHtml, setEditorHtml] = useState('<p>Generated content will appear here.</p>')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Runs once on component mount to load any saved draft from local storage, allowing users to continue where they left off if they refresh or return later.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const saved = JSON.parse(raw) as DraftSnapshot
      setPlatform(saved.platform)
      setTone(saved.tone)
      setLength(saved.length)
      setAudience(saved.audience)
      setPrompt(saved.prompt)
      setEditorHtml(saved.editorHtml)
    } catch {
      // ignore invalid local storage data
    }
  }, [])

  // Keep a plain text version of the editor content for easy copying and downloading
  const plainText = useMemo(() => htmlToPlainText(editorHtml), [editorHtml])

  // This function handles the main content generation flow: validating input, calling the API, and updating the editor with the result.
  async function handleGenerate() {
    if (!prompt.trim()) {
      setError('Please enter what you want the model to write.')
      setSuccess('')
      return
    }

    try {
      setLoading(true)
      setError('')
      setSuccess('')

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          platform,
          tone,
          length,
          audience,
          prompt,
        }),
      })

      // The API is expected to return a JSON object with either a 'content' field containing the generated text or an 'error' field with an error message. We handle both cases accordingly.
      const data = (await response.json()) as { content?: string; error?: string }

      if (!response.ok) {
        throw new Error(data.error || 'Generation failed.')
      }

      setEditorHtml(textToHtml(data.content || ''))
      setSuccess('Draft generated. You can now edit it directly in the editor.')

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Content generation failed. Please try again. If the issue persists, check your OpenAI API key and usage limits.'
      setError(message)
      setSuccess('')
    } finally {
      setLoading(false)
    }
  }

  // This function saves the current state of the draft, including all input fields and the editor content, to local storage. This allows users to preserve their work and return to it later, even if they refresh the page.
  function handleSaveDraft() {
    const payload: DraftSnapshot = {
      platform,
      tone,
      length,
      audience,
      prompt,
      editorHtml,
    }

    // Save the payload as a JSON string in local storage under the defined STORAGE_KEY. This allows the draft to be retrieved later when the component mounts.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    setSuccess('Draft saved locally in your browser. You can refresh the page or come back later to find it here.')
    setError('')
  }

  // This function attempts to copy the plain text version of the editor content to the user's clipboard. It uses the modern Clipboard API, which may not be supported in all browsers, so we handle potential errors gracefully and provide user feedback.
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(plainText)
      setSuccess('Text copied!')
      setError('')

    } catch {
      setError('Unable to copy to clipboard in this browser. Please try copying manually. If the issue persists, check your browser permissions and settings.')
      setSuccess('')
    }
  }

  // This function triggers a download of the current editor content as a .txt file. It generates a filename based on the selected platform and the current date, and uses the downloadTextFile utility to create and download the file.
  function handleDownload() {
    const slug = `${platform}-content-${new Date().toISOString().slice(0, 10)}.txt`
    downloadTextFile(slug, plainText)
    setSuccess('Downloaded the current draft as a text file.')
    setError('')
  }

  // This function clears the editor content and resets it to a default state. It also provides user feedback that the editor has been cleared, allowing them to start fresh if they wish.
  function handleClear() {
    setEditorHtml('<p></p>')
    setSuccess('Editor cleared.')
    setError('')
  }

  return (
    <main className="page-shell">
      <div className="container">
        <section className="hero">
          <div className="chip-row">
            <span className="chip">OpenAI generation</span>
            <span className="chip">Editable Tiptap UI</span>
            <span className="chip">LinkedIn · Instagram · YouTube · Website</span>
          </div>
          <h1>AI Content Editor</h1>
          <p>
            Generate first-draft content with OpenAI and edit it immediately inside a Tiptap editor. This starter app is built for content workflows such as LinkedIn posts, Instagram captions,
            YouTube descriptions, website copy, and other client-ready drafts.
          </p>
        </section>

        <section className="grid">
          <div className="card panel">
            <h2 className="section-title">Prompt Controls</h2>
            <p className="section-help">
              Choose the target platform, describe the request, and generate an editable draft.
            </p>

            <div className="field-grid">
              <div className="meta-row">
                <div className="field">
                  <label htmlFor="platform">Platform</label>
                  <select id="platform" className="select" value={platform} onChange={(event) => setPlatform(event.target.value as ContentPlatform)}>
                    {platformOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="tone">Tone</label>
                  <select id="tone" className="select" value={tone} onChange={(event) => setTone(event.target.value as ToneOption)}>
                    {toneOptions.map((option) => (
                      <option key={option} value={option}>
                        {option[0].toUpperCase() + option.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="meta-row">
                <div className="field">
                  <label htmlFor="length">Length</label>
                  <select id="length" className="select" value={length} onChange={(event) => setLength(event.target.value as LengthOption)}>
                    {lengthOptions.map((option) => (
                      <option key={option} value={option}>
                        {option[0].toUpperCase() + option.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="audience">Audience</label>
                  <input id="audience" className="input" value={audience} onChange={(event) => setAudience(event.target.value)} placeholder="Who is this content for?" />
                </div>
              </div>

              <div className="field">
                <label htmlFor="prompt">Prompt</label>
                <textarea
                  id="prompt"
                  className="textarea"
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  placeholder="Example: Write an Instagram caption for a new product launch in a friendly but professional tone."
                />
              </div>
            </div>

            <div className="actions">
              <button type="button" className="button button-primary" onClick={handleGenerate} disabled={loading}>
                {loading ? 'Generating…' : 'Generate Draft'}
              </button>
              <button type="button" className="button button-secondary" onClick={handleSaveDraft}>
                Save Draft
              </button>
              <button type="button" className="button button-ghost" onClick={handleCopy}>
                Copy Text
              </button>
              <button type="button" className="button button-ghost" onClick={handleDownload}>
                Download .txt
              </button>
              <button type="button" className="button button-ghost" onClick={handleClear}>
                Clear Editor
              </button>
            </div>

            {error ? <div className="status status-error">{error}</div> : null}
            {success ? <div className="status status-success">{success}</div> : null}

            <div className="tip-row">
              <div>Suggested demo flow:</div>
              <div>1. Enter a request.</div>
              <div>2. Generate the draft with OpenAI.</div>
              <div>3. Edit the result directly inside the editor.</div>
              <div>4. Copy, save, or download the final version.</div>
            </div>

            <p className="footer-note">
              Draft saving is local-browser storage in this MVP. You can later replace it with a database or cloud document storage.
            </p>
          </div>

          <ContentEditor value={editorHtml} onChange={setEditorHtml} />
        </section>
      </div>
    </main>
  )
}
