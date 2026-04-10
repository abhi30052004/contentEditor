# AI Content Editor

A full working starter project built with **Next.js + TypeScript + Tiptap + OpenAI**.

This app lets a user:
- choose a platform like LinkedIn, Instagram, YouTube, Website, Facebook, or X/Twitter
- enter a prompt
- generate content with OpenAI
- edit the generated response directly inside a Tiptap editor
- save the draft in browser storage
- copy or download the final content

## Features

- OpenAI-powered first-draft generation
- Tiptap rich text editor
- Editor toolbar with formatting controls
- Platform-aware prompt building
- Tone and length controls
- Local save to browser storage
- Copy to clipboard
- Download as `.txt`

## Tech Stack

- Next.js
- TypeScript
- Tiptap
- OpenAI Node SDK

## 1) Create the project dependencies

After unzipping, open the project folder and run:

```bash
npm install
```

## 2) Add your OpenAI API key

Create a file named `.env.local` in the project root:

```bash
OPENAI_API_KEY=your_openai_api_key_here
```

You can copy the included `.env.example` file and rename it.

## 3) Start the app

```bash
npm run dev
```

Then open:

```bash
http://localhost:3000
```

## Demo Flow

1. Select the target platform.
2. Choose tone and length.
3. Enter the content request.
4. Click **Generate Draft**.
5. The response appears directly inside the Tiptap editor.
6. Edit the content in the same UI.
7. Save, copy, or download the final draft.

## Project Structure

```text
app/
  api/
    generate/
      route.ts
  globals.css
  layout.tsx
  page.tsx
components/
  AiContentStudio.tsx
  ContentEditor.tsx
  EditorToolbar.tsx
lib/
  html.ts
  prompt-builder.ts
.env.example
README.md
package.json
tsconfig.json
```

## Change the model

The OpenAI model is currently set in:

```text
app/api/generate/route.ts
```

Current value:

```ts
model: 'gpt-4.1-mini'
```

You can replace it with another model available in your OpenAI account.

## Notes

- This MVP saves drafts in **localStorage** only.
- For production, add authentication and a database.
- You can extend this with regenerate, rewrite selection, tone switch, or export features.

## Suggested Future Improvements

- Stream model output into the editor
- Rewrite selected text only
- Save multiple drafts per user
- Add authentication
- Save HTML and plain text versions
- Add brand voice presets

