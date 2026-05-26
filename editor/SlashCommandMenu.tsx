"use client"

import type { Editor } from "@tiptap/react"
import { Code2, Heading1, Heading2, List, ListChecks, Table2 } from "lucide-react"

import { Button } from "@/components/ui/button"

type SlashCommandMenuProps = {
  editor: Editor | null
  open: boolean
  onClose: () => void
}

export function SlashCommandMenu({ editor, open, onClose }: SlashCommandMenuProps) {
  if (!open || !editor) return null

  const run = (command: () => void) => {
    command()
    onClose()
  }

  const commands = [
    {
      label: "Heading 1",
      icon: Heading1,
      action: () =>
        editor
          .chain()
          .focus()
          .deleteRange({ from: editor.state.selection.from - 1, to: editor.state.selection.to })
          .toggleHeading({ level: 1 })
          .run(),
    },
    {
      label: "Heading 2",
      icon: Heading2,
      action: () =>
        editor
          .chain()
          .focus()
          .deleteRange({ from: editor.state.selection.from - 1, to: editor.state.selection.to })
          .toggleHeading({ level: 2 })
          .run(),
    },
    {
      label: "Bullet List",
      icon: List,
      action: () =>
        editor
          .chain()
          .focus()
          .deleteRange({ from: editor.state.selection.from - 1, to: editor.state.selection.to })
          .toggleBulletList()
          .run(),
    },
    {
      label: "Task List",
      icon: ListChecks,
      action: () =>
        editor
          .chain()
          .focus()
          .deleteRange({ from: editor.state.selection.from - 1, to: editor.state.selection.to })
          .toggleTaskList()
          .run(),
    },
    {
      label: "Code Block",
      icon: Code2,
      action: () =>
        editor
          .chain()
          .focus()
          .deleteRange({ from: editor.state.selection.from - 1, to: editor.state.selection.to })
          .toggleCodeBlock()
          .run(),
    },
    {
      label: "Table",
      icon: Table2,
      action: () =>
        editor
          .chain()
          .focus()
          .deleteRange({ from: editor.state.selection.from - 1, to: editor.state.selection.to })
          .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
          .run(),
    },
  ]

  return (
    <div className="absolute left-8 top-24 z-30 w-64 rounded-lg border border-white/10 bg-[#0d121c]/95 p-1 shadow-2xl shadow-black/40 backdrop-blur-xl">
      {commands.map((command) => (
        <Button
          key={command.label}
          type="button"
          variant="ghost"
          className="h-10 w-full justify-start gap-3 text-white/78"
          onClick={() => run(command.action)}
        >
          <command.icon className="size-4 text-cyan-200" />
          {command.label}
        </Button>
      ))}
    </div>
  )
}
