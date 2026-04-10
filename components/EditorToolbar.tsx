'use client'

import type { Editor } from '@tiptap/react'

type Props = {
  editor: Editor | null
}

function ToolbarButton({
  active = false,
  onClick,
  label,
}: {
  active?: boolean
  onClick: () => void
  label: string
}) {
  return (
    <button
      type="button"
      className={active ? 'is-active' : ''}
      onClick={onClick}
      aria-pressed={active}
    >
      {label}
    </button>
  )
}

export default function EditorToolbar({ editor }: Props) {
  if (!editor) return null

  return (
    <div className="toolbar">
      <ToolbarButton
        label="Bold"
        active={editor.isActive('bold')}
        onClick={() => editor.chain().focus().toggleBold().run()}
      />
      <ToolbarButton
        label="Italic"
        active={editor.isActive('italic')}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      />
      <ToolbarButton
        label="H1"
        active={editor.isActive('heading', { level: 1 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
      />
      <ToolbarButton
        label="H2"
        active={editor.isActive('heading', { level: 2 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      />
      <ToolbarButton
        label="Bullet List"
        active={editor.isActive('bulletList')}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      />
      <ToolbarButton
        label="Numbered List"
        active={editor.isActive('orderedList')}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      />
      <ToolbarButton
        label="Quote"
        active={editor.isActive('blockquote')}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
      />
      <ToolbarButton label="Undo" onClick={() => editor.chain().focus().undo().run()} />
      <ToolbarButton label="Redo" onClick={() => editor.chain().focus().redo().run()} />
    </div>
  )
}
