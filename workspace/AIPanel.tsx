"use client"

import { AnimatePresence, motion } from "framer-motion"
import { BrainCircuit, Clipboard, Sparkles } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import type { GenerationState } from "@/types/documentation"
import { sampleInputs } from "@/workspace/sample-inputs"

type AIPanelProps = {
  open: boolean
  initialSource?: string
  generation: GenerationState
  onGenerate: (source: string) => void
}

export function AIPanel({ open, initialSource, generation, onGenerate }: AIPanelProps) {
  const [source, setSource] = useState(initialSource || sampleInputs[0].value)

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.aside
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 376, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.24, ease: "easeOut" }}
          className="hidden shrink-0 overflow-hidden border-l border-white/10 bg-[#080b12]/92 backdrop-blur-xl xl:block"
        >
          <div className="flex h-full w-[376px] flex-col">
            <div className="border-b border-white/10 p-4">
              <div className="flex items-center gap-3">
                <div className="grid size-9 place-items-center rounded-lg border border-cyan-300/20 bg-cyan-300/10">
                  <BrainCircuit className="size-4 text-cyan-200" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Documentation Agent</p>
                  <p className="text-xs text-white/38">Generates structured engineering docs</p>
                </div>
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-white/30">Source Input</p>
                <Textarea
                  value={source}
                  onChange={(event) => setSource(event.target.value)}
                  className="min-h-64"
                  placeholder="Paste code, schemas, API routes, folder trees, or workflow notes..."
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {sampleInputs.map((sample) => (
                  <Button
                    key={sample.label}
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setSource(sample.value)}
                  >
                    <Clipboard className="size-3" />
                    {sample.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="border-t border-white/10 p-4">
              <Button
                type="button"
                className="w-full"
                disabled={!source.trim() || generation.isStreaming}
                onClick={() => onGenerate(source)}
              >
                <Sparkles className="size-4" />
                Generate Documentation
              </Button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
