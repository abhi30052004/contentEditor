'use client'

import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { useEffect } from 'react'
import EditorToolbar from './EditorToolbar'

type Props = {
  value: string
  onChange: (html: string) => void
}

export default function ContentEditor({ value, onChange }: Props) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
  })

  useEffect(() => {
    if (!editor) return
    const current = editor.getHTML()
    if (value !== current) {
      editor.commands.setContent(value, { emitUpdate: false })
    }
  }, [editor, value])

  return (
    <div className="card editor-panel">
      <div className="editor-topbar">
        <div>
          <h2 className="editor-title">Editable Output</h2>
          <p className="editor-subtitle">
            Generated content appears here and can be edited immediately.
          </p>
        </div>
      </div>

      <EditorToolbar editor={editor} />

      <div className="editor-wrap">
        <div className="editor-surface">
          <EditorContent editor={editor} />
        </div>
      </div>
    </div>
  )
}
