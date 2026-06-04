"use client"

import type { Editor } from "@tiptap/react"
import {
  Bold,
  Code2,
  Heading1,
  Heading2,
  Italic,
  List,
  ListOrdered,
  Pilcrow,
  Quote,
  Redo2,
  Table2,
  Undo2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type EditorToolbarProps = {
  editor: Editor | null
  theme?: "dark" | "light"
}

export function EditorToolbar({ editor, theme = "dark" }: EditorToolbarProps) {
  const disabled = !editor
  const isLight = theme === "light"

  const actions = [
    {
      label: "Paragraph",
      icon: Pilcrow,
      active: editor?.isActive("paragraph"),
      onClick: () => editor?.chain().focus().setParagraph().run(),
    },
    {
      label: "Heading 1",
      icon: Heading1,
      active: editor?.isActive("heading", { level: 1 }),
      onClick: () => editor?.chain().focus().toggleHeading({ level: 1 }).run(),
    },
    {
      label: "Heading 2",
      icon: Heading2,
      active: editor?.isActive("heading", { level: 2 }),
      onClick: () => editor?.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      label: "Bold",
      icon: Bold,
      active: editor?.isActive("bold"),
      onClick: () => editor?.chain().focus().toggleBold().run(),
    },
    {
      label: "Italic",
      icon: Italic,
      active: editor?.isActive("italic"),
      onClick: () => editor?.chain().focus().toggleItalic().run(),
    },
    {
      label: "Bullet list",
      icon: List,
      active: editor?.isActive("bulletList"),
      onClick: () => editor?.chain().focus().toggleBulletList().run(),
    },
    {
      label: "Ordered list",
      icon: ListOrdered,
      active: editor?.isActive("orderedList"),
      onClick: () => editor?.chain().focus().toggleOrderedList().run(),
    },
    {
      label: "Quote",
      icon: Quote,
      active: editor?.isActive("blockquote"),
      onClick: () => editor?.chain().focus().toggleBlockquote().run(),
    },
    {
      label: "Code block",
      icon: Code2,
      active: editor?.isActive("codeBlock"),
      onClick: () => editor?.chain().focus().toggleCodeBlock().run(),
    },
    {
      label: "Table",
      icon: Table2,
      active: editor?.isActive("table"),
      onClick: () => editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
    },
  ]

  return (
    <div className={`flex items-center gap-1 overflow-x-auto border-b px-3 py-2 backdrop-blur-xl ${
      isLight ? "border-slate-200 bg-white/80" : "border-white/10 bg-[#0b0f17]/88"
    }`}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={disabled}
        title="Undo"
        onClick={() => editor?.chain().focus().undo().run()}
        className={isLight ? "text-slate-600 hover:bg-slate-100 hover:text-slate-950" : undefined}
      >
        <Undo2 className="size-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={disabled}
        title="Redo"
        onClick={() => editor?.chain().focus().redo().run()}
        className={isLight ? "text-slate-600 hover:bg-slate-100 hover:text-slate-950" : undefined}
      >
        <Redo2 className="size-4" />
      </Button>
      <div className={`mx-2 h-5 w-px ${isLight ? "bg-slate-200" : "bg-white/10"}`} />
      {actions.map((action) => (
        <Button
          key={action.label}
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled}
          title={action.label}
          onClick={action.onClick}
          className={cn(
            isLight && "text-slate-600 hover:bg-slate-100 hover:text-slate-950",
            action.active && (isLight ? "bg-cyan-50 text-cyan-900" : "bg-white/12 text-white")
          )}
        >
          <action.icon className="size-4" />
        </Button>
      ))}
    </div>
  )
}
