"use client"

import { AnimatePresence, motion } from "framer-motion"
import { Blocks, ChevronLeft, ChevronRight, FileText, Sparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useState } from "react"
import { useRouter } from "next/navigation"

type WorkspaceSidebarProps = {
  collapsed: boolean
  onToggle: () => void
}

export function WorkspaceSidebar({ collapsed, onToggle }: WorkspaceSidebarProps) {
  const [activeTab, setActiveTab] = useState("Workspace");
  const router = useRouter()
  return (
    <motion.aside
      animate={{ width: collapsed ? 76 : 286 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="hidden shrink-0 border-r border-white/10 bg-[#080b12]/92 backdrop-blur-xl md:block"
    >
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-9 shrink-0 place-items-center rounded-lg border border-cyan-300/20 bg-cyan-300/10">
              <Sparkles className="size-4 text-cyan-200" />
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">Rainfall Docs</p>
                  <p className="truncate text-xs text-white/38">AI documentation OS</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <Button type="button" variant="ghost" size="icon" title="Toggle sidebar" onClick={onToggle}>
            {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
          </Button>
        </div>

        <nav className="space-y-1 px-3 py-4">
          {[
            { icon: FileText, label: "Workspace", active: true },
            // { icon: FolderTree, label: "Sources" },
            { icon: Blocks, label: "Templates" },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              
               onClick={() => {
                setActiveTab(item.label);
                router.push(`/${item.label.toLowerCase()}`);
              }}
              className={cn(
                "flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm text-white/55 transition hover:bg-white/7 hover:text-white",
                activeTab === item.label && "bg-white/9 text-white",
                collapsed && "justify-center px-0",
              )}
              title={item.label}
            >
              <item.icon className="size-4" />
              {!collapsed && <span>{item.label}</span>}
            </button>
          ))}
        </nav>
      </div>
    </motion.aside>
  )
}
