'use client'

import { createContext, useContext } from 'react'
import { ArrowUpRight } from 'lucide-react'

/** Navigation context only. The host and source independently authorize every read. */
export type AllyGuidance = {
  title: string
  processId: string
  publicationId?: string
  fingerprint?: string
}
export const AllyGuidanceContext = createContext<((source: AllyGuidance) => void) | null>(null)

export default function AskAlly({ source }: { source: AllyGuidance }) {
  const open = useContext(AllyGuidanceContext)
  if (!open) return null
  return <button type="button" className="pf-ask-ally" onClick={() => open(source)}>Discuss with Ally <ArrowUpRight size={16} aria-hidden="true" /></button>
}
