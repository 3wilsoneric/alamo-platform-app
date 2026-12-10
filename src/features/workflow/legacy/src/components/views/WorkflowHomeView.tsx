'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, FileText, MoreHorizontal, PenLine, Search } from 'lucide-react'
import { authoringClient } from '@/lib/authoring-client'
import type { DraftDetail, DraftSummary } from '@/lib/authoring-types'
import { workflowHref } from '@/lib/workflow-navigation'
import ProcessWorkspace from '@/components/processes/ProcessWorkspace'
import ProcessDirectory, { processStatus } from '@/components/processes/ProcessDirectory'
import type { ProcessWorkspace as Workspace } from '@/lib/process-types'
import './workflow-home.css'

export default function WorkflowHomeView() {
  const [drafts, setDrafts] = useState<DraftSummary[] | null>(null)
  const [error, setError] = useState(false)
  const [tab, setTab] = useState<'workflows' | 'documents' | 'review'>('workflows')
  const [query, setQuery] = useState('')
  const [mobilePanel, setMobilePanel] = useState<'library' | 'discussion'>('library')
  const [workspace, setWorkspace] = useState<Workspace | null>(null)
  const canContribute = workspace?.permissions.includes('contribute') ?? false
  const pending = useRef({ busy: false, dirty: false, leaving: false })
  const busyChanged = useCallback((busy: boolean) => { pending.current.busy = busy }, [])
  const dirtyChanged = useCallback((dirty: boolean) => { pending.current.dirty = dirty }, [])
  useEffect(() => {
    let active = true
    authoringClient.list().then(result => { if (active) setDrafts(result.documents) }).catch(() => { if (active) setError(true) })
    const warn = (event: BeforeUnloadEvent) => {
      if (!pending.current.leaving && (pending.current.busy || pending.current.dirty)) { event.preventDefault(); event.returnValue = '' }
    }
    window.addEventListener('beforeunload', warn)
    return () => { active = false; window.removeEventListener('beforeunload', warn) }
  }, [])
  function created(detail: DraftDetail) {
    // The accepted revision is durable before leaving; suppress only this successful transition.
    pending.current.leaving = true
    window.location.assign(workflowHref('drafts', { draft: detail.document.id }))
  }
  return <div className="workflow-home" data-mobile-panel={mobilePanel} data-loading={!workspace}>
    <div className="pf-home-mobile-switch" role="group" aria-label="Library and authoring"><button type="button" aria-pressed={mobilePanel === 'library'} onClick={() => setMobilePanel('library')}>Library</button><button type="button" aria-pressed={mobilePanel === 'discussion'} onClick={() => setMobilePanel('discussion')}>Write & discuss</button></div>
    <div className="pf-home-discussion">
    <div className="pf-home-bar"><span><PenLine size={18} aria-hidden="true" /> Write & discuss</span>{canContribute && <a href={workflowHref('drafts', { action: 'sop' })}>Start an SOP <ArrowRight size={15} aria-hidden="true" /></a>}</div>
    <div className="workflow-home-compose">
      <ProcessWorkspace home onSavedGuide={created} onBusyChange={busyChanged} onUnsavedChange={dirtyChanged} onWorkspaceChange={setWorkspace} />
      {workspace && !canContribute && <p className="workflow-home-empty">Read-only access</p>}
    </div>
    <nav className="workflow-home-tools" aria-label="Create or open">
      {canContribute && <details className="workflow-create-menu"><summary aria-label="More starting points"><MoreHorizontal size={18} aria-hidden="true" /><span>More</span></summary><div>
        <a href={workflowHref('drafts', { action: 'teach', input: 'source' })}>Paste text or use Pipeline</a>
        <a href={workflowHref('drafts', { action: 'sop' })}>New SOP</a>
        <a href={workflowHref('drafts', { action: 'capture' })}>Import capture</a>
      </div></details>}
    </nav>
    </div>
    <div className="pf-home-work">
      <nav className="pf-work-tabs" aria-label="Workspace lists">
        {(['workflows', 'documents', 'review'] as const).map(value => <button type="button" key={value} aria-pressed={tab === value} onClick={() => setTab(value)}>{value === 'workflows' ? 'Workflows' : value === 'documents' ? 'Documents' : 'Needs review'}{value === 'review' && drafts && <span>{drafts.filter(draft => draft.state === 'in_review').length}</span>}</button>)}
      </nav>
      {tab === 'workflows' ? workspace ? <ProcessDirectory processes={workspace.processes} compact /> : <p role="status">Loading workflows…</p> : <section className="workflow-home-ledger" aria-label={tab === 'review' ? 'Documents awaiting review' : 'Recent drafts'}>
        <label className="pf-search"><Search size={17} aria-hidden="true" /><span className="sr-only">Find a document</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Find a document" /></label>
        {error ? <p role="alert">Could not load drafts. <a href={workflowHref('drafts')}>Open documents to retry</a></p> : drafts === null ? <p role="status">Loading documents…</p> : <>
          <ul className="workflow-home-drafts">{[...drafts].filter(draft => (tab !== 'review' || draft.state === 'in_review') && draft.title.toLowerCase().includes(query.toLowerCase())).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map(draft => <li key={draft.id}><a href={workflowHref('drafts', { draft: draft.id })}>
            <FileText size={20} aria-hidden="true" /><strong>{draft.title}<small>Revision {draft.revision} · {new Date(draft.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</small></strong><span className="pf-status" data-state={draft.state}>{processStatus(draft.state)}</span><ArrowRight size={17} aria-hidden="true" />
          </a></li>)}</ul>
          {!drafts.some(draft => (tab !== 'review' || draft.state === 'in_review') && draft.title.toLowerCase().includes(query.toLowerCase())) && <p className="workflow-home-empty">{query ? 'No documents match your search.' : tab === 'review' ? 'No documents are waiting for review.' : canContribute ? 'Describe a process alongside this list, or start an SOP.' : 'No documents are available.'}</p>}
          <a className="pf-directory-more" href={workflowHref('drafts', tab === 'review' ? { status: 'in_review' } : {})}>Open {tab === 'review' ? 'review queue' : 'documents'} <ArrowRight size={16} aria-hidden="true" /></a>
        </>}
      </section>}
      <nav className="workflow-home-reference" aria-label="Review"><a href={workflowHref('knowledge', { tab: 'changes' })}>Review source changes <ArrowRight size={15} aria-hidden="true" /></a><a href={workflowHref('training')}>Published guides <ArrowRight size={15} aria-hidden="true" /></a></nav>
    </div>
  </div>
}
