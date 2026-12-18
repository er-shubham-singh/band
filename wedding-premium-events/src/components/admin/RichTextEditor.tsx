'use client'

import React, { useEffect, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import { Node, mergeAttributes } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Heading from '@tiptap/extension-heading'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Table from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import TableCell from '@tiptap/extension-table-cell'
import TableHeader from '@tiptap/extension-table-header'
import Placeholder from '@tiptap/extension-placeholder'
import CharacterCount from '@tiptap/extension-character-count'
import Underline from '@tiptap/extension-underline'
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Quote,
  Link2,
  Unlink,
  Image as ImageIcon,
  Table as TableIcon,
  Undo2,
  Redo2,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Pilcrow,
  Plus,
  Trash2,
} from 'lucide-react'
import MediaPickerModal from './MediaPickerModal'
import { resolveMediaUrl } from '@/lib/api'

const FigureImage = Node.create({
  name: 'figureImage',
  group: 'block',
  atom: true,
  draggable: true,
  priority: 1000,

  addAttributes() {
    return {
      src: { default: null },
      alt: { default: '' },
      caption: { default: '' },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'figure',
        getAttrs: (element) => {
          if (typeof element === 'string') return false
          const img = element.querySelector('img')
          if (!img) return false
          const figcaption = element.querySelector('figcaption')
          return {
            src: img.getAttribute('src'),
            alt: img.getAttribute('alt') || '',
            caption: figcaption?.textContent || '',
          }
        },
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    const { src, alt, caption, ...rest } = HTMLAttributes
    const imgNode: [string, Record<string, unknown>] = [
      'img',
      { src, alt: alt || '' },
    ]
    if (caption) {
      return [
        'figure',
        mergeAttributes(rest),
        imgNode,
        ['figcaption', {}, caption],
      ]
    }
    return ['figure', mergeAttributes(rest), imgNode]
  },
})

interface RichTextEditorProps {
  valueHtml: string
  onChange: (html: string, json: unknown) => void
}

export default function RichTextEditor({
  valueHtml,
  onChange,
}: RichTextEditorProps) {
  const [mediaModalOpen, setMediaModalOpen] = useState(false)
  const [linkDialogOpen, setLinkDialogOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: false,
      }),
      Heading.configure({
        levels: [1, 2, 3, 4],
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          rel: 'noopener noreferrer',
        },
      }),
      Image.configure({
        allowBase64: false,
      }),
      FigureImage,
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({
        placeholder:
          'Write your wedding Baraat guide, royal celebration tips, or Dhol insights...',
      }),
      CharacterCount,
    ],
    content: valueHtml || '',
    editorProps: {
      attributes: {
        class:
          'prose-royal min-h-[420px] p-5 sm:p-7 focus:outline-none max-w-none bg-white',
      },
    },
    onUpdate: ({ editor: instance }) => {
      onChange(instance.getHTML(), instance.getJSON())
    },
  })

  useEffect(() => {
    if (!editor) return
    const currentHtml = editor.getHTML()
    if (valueHtml && valueHtml !== currentHtml && editor.isEmpty) {
      editor.commands.setContent(valueHtml, false)
    }
  }, [editor, valueHtml])

  if (!editor) {
    return (
      <div className="rounded-2xl border border-[#b8933f]/25 bg-white p-8 text-sm text-slate-500">
        Loading rich text editor...
      </div>
    )
  }

  const openLinkPrompt = () => {
    const previousUrl = editor.getAttributes('link').href || ''
    setLinkUrl(previousUrl)
    setLinkDialogOpen(true)
  }

  const applyLink = (e: React.FormEvent) => {
    e.preventDefault()
    if (!linkUrl.trim()) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
    } else {
      editor
        .chain()
        .focus()
        .extendMarkRange('link')
        .setLink({ href: linkUrl.trim() })
        .run()
    }
    setLinkDialogOpen(false)
    setLinkUrl('')
  }

  const ToolbarBtn = ({
    active,
    disabled,
    onClick,
    title,
    children,
  }: {
    active?: boolean
    disabled?: boolean
    onClick: () => void
    title: string
    children: React.ReactNode
  }) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`p-2 rounded-lg text-xs font-medium transition ${
        active
          ? 'bg-[#9b1c1c] text-white'
          : 'text-slate-700 hover:bg-[#f5e8c8]/60 disabled:opacity-35'
      }`}
    >
      {children}
    </button>
  )

  return (
    <div className="rounded-2xl border border-[#b8933f]/30 bg-white overflow-hidden shadow-sm">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2.5 bg-[#fdf8f1] border-b border-[#b8933f]/20 sticky top-16 z-10">
        <ToolbarBtn
          title="Paragraph"
          active={editor.isActive('paragraph')}
          onClick={() => editor.chain().focus().setParagraph().run()}
        >
          <Pilcrow className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Heading 1"
          active={editor.isActive('heading', { level: 1 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        >
          <Heading1 className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Heading 2"
          active={editor.isActive('heading', { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Heading2 className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Heading 3"
          active={editor.isActive('heading', { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          <Heading3 className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Heading 4"
          active={editor.isActive('heading', { level: 4 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}
        >
          <Heading4 className="h-4 w-4" />
        </ToolbarBtn>

        <span className="h-5 w-px bg-[#b8933f]/25 mx-1" />

        <ToolbarBtn
          title="Bold"
          active={editor.isActive('bold')}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Italic"
          active={editor.isActive('italic')}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Underline"
          active={editor.isActive('underline')}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon className="h-4 w-4" />
        </ToolbarBtn>

        <span className="h-5 w-px bg-[#b8933f]/25 mx-1" />

        <ToolbarBtn
          title="Bullet List"
          active={editor.isActive('bulletList')}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Ordered List"
          active={editor.isActive('orderedList')}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Blockquote"
          active={editor.isActive('blockquote')}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote className="h-4 w-4" />
        </ToolbarBtn>

        <span className="h-5 w-px bg-[#b8933f]/25 mx-1" />

        <ToolbarBtn
          title="Add or Edit Link"
          active={editor.isActive('link')}
          onClick={openLinkPrompt}
        >
          <Link2 className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Remove Link"
          disabled={!editor.isActive('link')}
          onClick={() => editor.chain().focus().unsetLink().run()}
        >
          <Unlink className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Insert Image with Caption"
          onClick={() => setMediaModalOpen(true)}
        >
          <ImageIcon className="h-4 w-4" />
        </ToolbarBtn>

        <span className="h-5 w-px bg-[#b8933f]/25 mx-1" />

        <ToolbarBtn
          title="Insert 3x3 Table"
          onClick={() =>
            editor
              .chain()
              .focus()
              .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
              .run()
          }
        >
          <TableIcon className="h-4 w-4" />
        </ToolbarBtn>
        {editor.isActive('table') && (
          <>
            <ToolbarBtn
              title="Add Row Below"
              onClick={() => editor.chain().focus().addRowAfter().run()}
            >
              <span className="inline-flex items-center gap-0.5 text-[11px]">
                <Plus className="h-3 w-3" /> Row
              </span>
            </ToolbarBtn>
            <ToolbarBtn
              title="Add Column Right"
              onClick={() => editor.chain().focus().addColumnAfter().run()}
            >
              <span className="inline-flex items-center gap-0.5 text-[11px]">
                <Plus className="h-3 w-3" /> Col
              </span>
            </ToolbarBtn>
            <ToolbarBtn
              title="Delete Table"
              onClick={() => editor.chain().focus().deleteTable().run()}
            >
              <Trash2 className="h-4 w-4 text-red-600" />
            </ToolbarBtn>
          </>
        )}

        <span className="h-5 w-px bg-[#b8933f]/25 mx-1" />

        <ToolbarBtn
          title="Undo"
          disabled={!editor.can().undo()}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          title="Redo"
          disabled={!editor.can().redo()}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2 className="h-4 w-4" />
        </ToolbarBtn>
      </div>

      {/* Inline Link Bar */}
      {linkDialogOpen && (
        <form
          onSubmit={applyLink}
          className="px-4 py-2.5 bg-amber-50 border-b border-amber-200 flex flex-wrap items-center gap-2"
        >
          <input
            type="text"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://... or /packages or /contact"
            className="flex-1 min-w-[220px] rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs outline-none"
            autoFocus
          />
          <button
            type="submit"
            className="px-3 py-1.5 rounded-lg bg-[#9b1c1c] text-white text-xs font-semibold"
          >
            Apply Link
          </button>
          <button
            type="button"
            onClick={() => setLinkDialogOpen(false)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
          >
            Cancel
          </button>
        </form>
      )}

      {/* Editor Area */}
      <EditorContent editor={editor} />

      {/* Footer stats */}
      <div className="px-4 py-2 bg-[#fdf8f1] border-t border-[#b8933f]/20 flex items-center justify-between text-xs text-[#5c3a2a]">
        <span>TipTap Rich Text Editor (H1–H4, Tables, Captions, Links)</span>
        <span>
          {editor.storage.characterCount.words()} words ·{' '}
          {editor.storage.characterCount.characters()} characters
        </span>
      </div>

      <MediaPickerModal
        open={mediaModalOpen}
        onClose={() => setMediaModalOpen(false)}
        onSelect={({ url, alt, caption }) => {
          editor
            .chain()
            .focus()
            .insertContent({
              type: 'figureImage',
              attrs: {
                src: resolveMediaUrl(url),
                alt: alt || 'Great Popular Band wedding photo',
                caption: caption || '',
              },
            })
            .run()
        }}
      />
    </div>
  )
}
