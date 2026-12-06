## December 5 — director questions and reports (verified candidate)

The owner requested real questions and report generation for Executive Directors,
restricted to their own community. The director helper now embeds the existing
independent Ally report transport and renderer: questions, follow-ups, saved
conversations, source-bound tables/charts, full report reading and authorized PDF
export. The account's director community is fixed in every new request; page
parameters cannot choose another community. Portfolio switching, organization-wide
sharing and unrelated guidance chats are absent from this audience. An owner can
preview San Pablo, using the owner's existing service access.

`server/director-ally-policy.mjs` produces separate API/worker source grants from
exactly one verified community role. They permit operating aggregates and deny
raw resident, Carelog, Pipeline and ProForma records. The existing source owner
checks community and capability scope before reads and revalidates before data
leaves; the engine repeats these checks for follow-ups, sharing, history, PDF
retrieval and publication. Neither the UI nor the grant builder enrolls a person.

**Account enrollment was explicitly deferred by the owner.** Directory inspection
found no Platform director app roles or assignments. Production membership remains
the existing three executives, with their current grants. Enrolling a director
later requires their confirmed account/community, the corresponding Platform
role, principal-only Ally consent/assignment, API and worker membership, and the
two narrow source grants. Removing access requires revoking those source grants
and membership as well as the Platform role. Do not claim that an unassigned
director can sign in, or that removing a UI role alone revokes independent Ally.

All-five-community scope tests pass for create, follow-up, saved versions,
cross-community sharing denial, raw-record denial and grant revocation. Browser
checks use fictional data and the real report persistence/commands with a canned
model; they prove request → report → follow-up → history, lost-response retry,
revocation clearing and tablet/desktop fit. The immutable candidate repeats those
checks against the serving native module. It changes only 15 browser files.
The shared chart renderer also corrects the time axis discovered in a live
question/follow-up: dates, rather than a repeated community name, label a trend.
Missing or ambiguous dates fall back to the underlying table. The portfolio
composer, server, dependency bytes and configuration remain intact.
An existing authorized executive completed a real aggregate-census question and
chart follow-up on production. This verifies the live engine path, not director
enrollment or an independent numerical reconciliation against the warehouse.
Evidence: `generated/director-agent-20261205/` and
`generated/director-ally-release-20261205/`. See the [release receipt](deployment-operations.md#december-5-director-questions-and-reports).

## December 5 — director dashboard and Ally quick views (deployed)

The owner requested Platform styling for the Executive Director dashboard and the
start of Ally in that workspace. This is a separate community-scoped audience;
the existing organization-wide executive participant policy is not extended.

Implemented source: an Ally bookmark in the director header opens a modeless
quick-view panel (modal on narrow layouts). Brief, census, incident totals and
impending admissions read the existing authorized director dashboard endpoint.
Every row retains its actual reporting period/source time; missing values stay
unknown. The panel opens the existing census, incident, MAR, client, Licensing
and Fleet workspaces. Requests follow the account's director community, not a
query-string community. Closing/account change aborts reads; failed authorization
or refresh clears retained report content. No clinical writes, grants, model
requests, background agents or notifications are introduced.

This is a working navigation/data first slice, not free-form AI conversation or
an agent-generated report. The UI offers no inactive or simulated chat composer.
Next: add an authenticated director audience to the independent agent service,
with source-owned community grants, scoped saved conversations and revocation
checks, then connect natural-language questions and report generation. Preserve
the current three executive accounts' broader access as a separate policy.

Local validation passed: typecheck, production build, documentation checks,
director API/access/workflow checks, the existing dashboard browser suite, and
the new `check:browser-director-ally` suite. The browser checks use invented
community records and cover source-scoped reads, detail handoffs, responsive
layout/touch targets, focus return, missing values and denied-refresh clearing.
The compact-layout drill-down check also found and fixed a scroll/focus race.
Evidence and screenshots: `generated/director-dashboard-20261205/` and
`generated/browser-executive-director-dashboard/`. The owner subsequently requested
deployment and explicitly approved the inherited dependency-audit exception for
this isolated UI release. Revision `alamo-platform-prod-web--director-ally-1205-e35cc29`
is healthy at 100% traffic. Exact live assets, compressed variants, health and
anonymous authorization guards passed; runtime configuration is unchanged.
The receipt and rollback are in [operations](deployment-operations.md#december-5-director-dashboard-and-community-ally-candidate).
No membership change is included. A real director sign-in was not used for the
postdeployment check; this does not establish end-to-end agent-service access.

## Dataset-backed measure tables — November 29 deployed

The measures adapter now presents only requested metrics and meaningful dimensions
to Ally's existing table renderer. Original evidence retains identifiers, duration
and period for inspection and numeric bindings. No counting rules, queries, grants,
UI or source records change. The real evidence validator checks every displayed row
against its declared columns. Measures and prepared-source checks pass; the scoped
gate passed in 119s. Ready revision `ally-inline-2695a92`. The single live answer
uses the native table and matches all six warehouse rows. Send-to-visible was
15.001s; a publication retry means ten seconds remains unmet. No second paid
question ran. See the [deployment receipt](deployment-operations.md#november-29-inline-ally-queries-and-dataset-tables).

## Compact governed report execution — November 29 deployed

The canonical measures owner now computes opening census and reconciliation
alongside existing metrics. Optional totals recompute averages/medians from the
scoped records; sorting keeps each period's total last. The query remains scoped,
read-only and bound to a complete publication or the existing warehouse fallback.
No UI, source records, grants or counting definitions change. Boundary, same-day,
repeat-episode, filtered-total and nonadditive-total regressions pass. Revision
`ally-metrics-f6bc179` is live; its immutable image is
`sha256:40f80b32a4626f9684074e8e58face9c7c9d3650b0ad6775ac7b76b742ab3d3d`.
The single same-question model answer matched all five communities and the total
against the independent warehouse query (541 + 17 − 11 = 547). Source reading
took 42ms in that run; server time was 20.228s and the browser observed it by
23.586s. Exact paint time was not captured; the ten-second target remains unmet.
History reopened correctly. The focused release gate passed in 118.442s after
repairing the missing ignored local environment file and its permissions.
Private Suite receipt: `.state/ally-compact-reports-20261129/verification.json`.

## Governed measure execution — November 29 candidate

Routine measures now reuse complete, fresh source-owned history shards through
`readPlatformSnapshot`, including on cold replicas. All ten measures use the
existing `computeDayMeasures` calculation. The publication date and revision are
retained; stale, incomplete, missing or uncovered inputs use the existing warehouse
reader. Independent episode/incident warehouse reads run together. Current grants
are still checked by the source handler before and after reads. No UI, source
records or admission definitions change. An offline replay isolated 15.044 seconds
in the old measures read. Focused parity checks cover every measure/grain, scoped
communities, zero populations and fallback. The deployed source read fell from
15.044 seconds to 594 ms on the first source-only check and 41 ms inside the
single live model answer. That answer was correct but took 15.778 seconds
server-side; the under-ten-second objective remains unverified.

The follow-on candidate reuses the existing preparation operation to supply six
governed flow measures (census, admissions, discharges, net change, resident-days,
average census), plus permitted age statistics, before the model's first exchange.
Prepared measures require complete fresh publications and never query the warehouse.
Missing optional facts leave the full investigation path available. Current grants
and exact date/community scope still apply. No question-specific routing, UI change,
new data store or extra paid evaluation is introduced.

## November 25 exact medication dates — local candidate

The real medication follow-up could count refusals through November 24 but could
not retrieve a matching scheduled-dose denominator for that partial month. The
canonical tool-context publisher now defines an additive community/day/medication
view over the same governed administration records. The manifest makes its exact
date coverage discoverable; full population aggregates run in the warehouse, with
no truncated event snapshot. Scheduled refusals and PRN refusals are separate;
pending doses are not refusals. No clinical records or existing monthly measures
change. Medication-level queries retain their existing detail requirement and
need an explicit source-slice grant.

The actual projection passes executable event-grain tests, including medication
strength, community/date isolation, weighted denominators, pending and PRN cases.
An independent read-only query reconciles all eleven January–November monthly
rollups against the existing monthly view, including the current partial month.
The authenticated source test verifies manifest discovery, exact date/community
SQL constraints, grant denial and warehouse-outage failure. Publishing the view,
manifest and existing executives' slice grants, then a real-model follow-up, remain
pending. This is source access evidence, not a corrected benchmark answer.

Known ceiling: the current day can contain pending scheduled doses. The catalog
states that limitation explicitly. A completed-day KPI must exclude that day;
this view does not redefine an unfinished day as fully observed.

## November 25 canonical record selection — local candidate

Explicitly selecting `/data/records` now retains the same native cursor,
revisions and requested workspace IDs as the implicit canonical list. Field
projection remains unchanged. Scalar, search and other-path selections do not
inherit collection metadata. The real October referral review exposed the lost
metadata: all requested outcomes were returned but could not establish their
selected-response completeness. The focused test fails on the prior adapter and
passes on this candidate; current represented identity, revocation and byte-limit
tests also pass. Source deployment and real-query retest remain pending.

## November 24 native investigation and calendar — source release, evaluation pending

Selected native fields share one byte budget, retaining whole values instead of
artificial equal-sized excerpts. Continuation carries the exact response revision;
changed content, missing fields and shortened oversized values remain explicit.
Pipeline's workspace-review batches expose full workflow/notes projections and
requested identities; response-page completeness cannot become population
completeness. The existing source grants, represented identity and read-only
transport remain unchanged.

A registered calendar now renders validated source date/name columns. Phone
layouts show a readable agenda; all dates, long names and undated records remain
available. Original data tables, known workspace links, keyboard focus and print
export reuse existing owners. Model-authored HTML remains inert. The calendar
contract is owned by the independent Ally engine; this host renders that contract.
Desktop, 390 px and 320 px browser controls and TypeScript checks pass. These are
rendering controls, not model-quality evidence. Candidate `282a141` is deployed as
`alamo-platform-prod-web--ally-invest-v12`; the scoped predeployment gate passed
10/10 in 140 seconds. Source reads and all three current executive grants pass.
Main-Chrome sign-in and the home screen were observed, but the full live Network
capture remains pending after browser inspection disconnected. Do not call that
postdeployment gate complete. The engine remains unchanged pending real-answer
evaluation. See [deployment operations](deployment-operations.md#november-24-investigation-source-release).

## November 24 investigation usability corrections — local candidate

## Complete note paging — November 24 local candidate

Revision-bound row queries now page by encoded size as well as row count,
returning whole records and full text. Continuation offsets use the actual
returned rows, so a long note cannot silently become a shortened population
review. The existing query/revision, source authorization and 80 KB result ceiling
remain. An individually oversized note requires its existing document/field read;
this change does not claim every possible source record fits a report response.
Focused checks traverse seventeen varied long notes with exact text, no duplicates
or gaps, and preserve unchanged revision and incomplete-excerpt rules. Source
checks and server typechecking pass; this source change is included in the release
recorded above.


Saved-report links now accept an explicit validated version through the existing
report loader, so historical links do not silently open the latest answer.

Real-answer replay exposed literal Markdown headings and table-cell formatting.
The existing prose renderer now presents headings and the same safe bold, link
and line-break formatting in desktop tables and phone records. Other HTML remains
escaped; raw datasets retain literal cell values. No saved wording is changed.

Licensing discovery now links each archived report and permits detail-authorized
reads through the existing licensing text owner. The report must first match the
current community/date scope; revision-bound text paging and the source's archive
coverage remain explicit. Metadata-only grants cannot retrieve text. This closes
the metadata-only tool gap without another document index or ingestion pipeline.

Invalid native read parameters, missing selections and stale continuation revisions
now return bounded correction evidence to the analyst, allowing investigation to
continue through the source catalog. They do not return records or prove an empty
population. Authentication and authorization denials remain hard failures; grants
are rechecked before returning even correction feedback. Upstream response bodies
remain private. Signed HTTP tests distinguish these outcomes from a source outage.

The canonical Pipeline projection now returns list rows together with the native
cursor and revisions. Response-size paging remains explicit; the model no longer
needs a paid discovery turn just to enter every page wrapper. Exact pointer,
search and multi-path reads retain their existing behavior. The catalog describes
current owner attribution separately from completed-assessment authorship.

The pinned engine contract accepts valid historical periods before 2000 and keeps
historical date labels out of numeric operands. Source integration tests verify a
historical read through HTTP and preserve community-denial behavior. These local
changes do not alter the frozen live 50-conversation benchmark; they require a
separate real-query retest before deployment.

Incident evidence now includes the existing register/history navigation route.
Report prose renders those registered links directly, using the shared resolver;
unknown URLs and HTML remain text. This preserves the current answer layout and
does not add an extra Sources panel or a new detail page. Browser checks cover
the real destination and hostile links on desktop and narrow layouts.

## November 24 investigation tools — candidate

The real rebuilt-agent benchmark exposed a query-contract error presented as a
source outage: removing the date field from dated records returned HTTP 503.
That selection remains rejected, but now produces bounded correction feedback
with the required date dimension. Summing census across dates uses the same
feedback convention. Neither returns rows, relaxes scope, nor fabricates a zero.
Focused source tests cover rejection and the subsequent valid scoped query.
This follow-up is local; the running benchmark retains the prior source revision.

The shared native reader now exposes content previews, exact paths, multi-field
reads and literal passage search instead of only names of large object fields.
Pipeline defaults to the substantive record and supports its source-owned cohort
assessment reader. Source identity, grants and response-revision checks remain.
The existing safe query compiler adds row-level date intervals and arithmetic
before full-population aggregation, plus explicit text excerpts for long notes.
Unknown operands stay unknown; source scope is applied before aggregation.
These are local candidates until immutable source deployment and real evaluation.

## November 24 full-data analyst — source connections deployed, engine evaluation pending

The owner now authorizes full organizational read access for signed-in Ally
participants across all connected apps. Page community/date filters are query
context, not additional permission gates. Workload authentication, tenant
isolation, source receipts and source-owned writes remain separate.

The canonical client connector reuses the existing clinical reader for current
and historical clients, profiles, episodes, extracted facts, document discovery,
page search and fact provenance. Document text reads continue with an exact
source revision and offset. Missing extraction is explicit; it does not imply
an empty document. Whole-client detail requires the organization-wide read
grant because histories can span communities. That grant is authorized for the
executive participants. Its live grant and current/historical directory reads are verified.

Large published tool tables now have immutable gzip assets with checked SHA-256,
compressed/uncompressed byte counts and row counts. Validation runs on the full
publication before assets are written and before the latest pointer advances.
Existing application readers hydrate the complete publication; Ally loads only
the requested table, keeping census/roster context small. Original monolithic
publications remain readable. Deploy the reader **before** publishing references;
rollback restores the prior publication pointer before an old reader image.
Tables over 64 MiB require smaller source-owned partitions; do not drop rows or
raise limits silently. References also have a combined 64 MiB decoded budget for
legacy consumers that hydrate every table. If a real publication exceeds it,
move those consumers to selective reads before increasing capacity; a failed
publication keeps the previous complete pointer and never drops records.
The shared read cache retains at most 96 MiB serialized
table data; application projections retain their current publication separately.

Protocol, clinical projection, shard-integrity/transport and server checks pass.
The source image and corrected publication are live: 5.18 MB manifest and 62.79 MB
of checked immutable table assets. Independent warehouse queries provide the
answer oracle. The rebuilt engine is not deployed; its full real benchmark,
semantic review and final runtime release remain unfinished. See the canonical
Ally build spec and private Suite repair receipts for the execution evidence.

Native Carelog/Fleet discovery and read projection now use the source's exact
registered GET routes, parameter types, managed workload identity and represented
executive. Response paging is revision-bound; native list limits are never a
population denominator. Its companion Carelog change passes 972 unit and 82
architecture tests and is deployed. The dedicated application role is assigned
to the exact Platform workload; real catalog and unfinished-document reads pass.
That last collection returned no rows, so it is not populated clinical-content proof.

The ProForma reader is integrated through the current source-owned service,
including drafts, publications, retained originals and exact citations. A minimal
overlay adds only the read projection and prevents its catalog refresh from writing
source state. The exact deployed runtime passed isolated discovery, paging, citation,
full-text, search and revocation checks with zero writes; the persisted workspace
was fictional. This is runtime integration evidence, not a live company-answer test.
The ordinary browser authoring gate and permissions stay unchanged; the separate
organizational read grant controls this analyst capability.

`prepare-ally-source-release.mjs` prepares this backend boundary on an exact current
image, preserving UI, installed source owners and runtime settings. It does not
activate grants or publish snapshots itself. These source connections and the
new publication have now been activated with conditional rollout receipts;
real signed-in answers from the rebuilt engine are still required.

Pipeline now has a companion read-only source on its actual production source
base (`a8f14b35`). Its canonical readers expose all workspace states except trash,
full assessment contexts, notes, imported ALLO text, contacts, file metadata,
retained extraction and bounded activity. A separate source credential and exact
tenant/represented executive protect the route; the current organizational grant
is required in Platform. No source credential is supplied to the model. Native
Carelog and Pipeline responses share one bounded, revision-aware reader, including
complete-text continuation and sanitized transport errors. The input filters and
source dates define these reads, not the report page context. Pipeline original
PDF/image page reads now reuse the existing extraction, malware and OCR owners.
Current handoff communications use the canonical packet store. Legacy external
email history and activity beyond the retained event window remain explicit gaps. The adapter, source route, context regressions and route
policy checks pass. Native Linux OCR and packaged authentication checks passed
on the immutable deployed image. All three executives passed live source catalog
authorization and a real directory returned records. Answer quality remains under evaluation.

Workforce's current deployed pilot is configured with placeholder data. Do not
present that feed as measured staffing or use it as real-data benchmark evidence.
Locate an authoritative personnel feed before activating executive HR analysis.

Candidate source-error correction (not deployed): the shared native reader keeps
the owning API's safe HTTP class for invalid queries (400/422), changed revisions
(409) and lost access (401/403/404), without exposing upstream bodies. Invalid
selectors and unbound continuations use those same classes. Other failures remain
unavailable. This lets the engine correct a read instead of treating every rejected
query as an outage; it does not broaden grants or weaken response validation.
Pipeline/Carelog boundary tests cover these classes, revision binding and privacy.
The frozen real benchmark continues against the unchanged deployed source reader.

## November 24 companion repair — candidate

The engine 0.18.19 companion retains conversational context, validates derived
claims with a bounded repair loop, and executes source-bound chart sorting and
calculations in the screen and export. Platform pins that package. The new query
contract accepts redundant, authorized aggregate projections without changing
the input population; only an unambiguous measure sort maps to its returned
`result`. Unknown fields, private projections and ambiguous statistics still fail.

Source publication corrects the missing notes Comment mapping, derives note gaps
from the full current roster, publishes monthly census and preserves nulls.
Monthly service history now uses the service archive and explicitly separates
visits and minutes. Its available data ends in April 2026; a November request
must disclose missing coverage, not report zero activity. Read-only candidate
queries reconcile with independent source aggregates. The scoped Ally data
release gate applies because publication changes are in scope.

Four new real-model rounds are retained alongside the frozen 50-conversation
baseline. They currently use the candidate engine and **old production source**.
Latest source and cohort-label changes are not yet live-quality evidence. No
record writes or source-grant changes are made. Release evidence and outstanding
coverage are tracked in the engine living spec and private Suite repair receipts.

# AlamoAgent build spec — source ownership

- purpose: point to the independent agent engine's single living build spec
- status: current ownership map; see release receipts for deployed capabilities
- owners: product and engineering
- updated: 2026-10-18
- tags: alamoagent, engine, skills, connectors
- labels: platform-handbook, current-state

The canonical [AlamoAgent build spec](/Users/eric/CareEngineMain/alamoagent/docs/build-spec.md)
now lives with the independent engine at `/Users/eric/CareEngineMain/alamoagent`.
Read its [editing guide](/Users/eric/CareEngineMain/alamoagent/README.md) and
[application connector guide](/Users/eric/CareEngineMain/alamoagent/docs/connectors.md).
Update that spec in every relevant change; do not start a competing Platform plan.

Current rollout evidence is recorded in [Ally History and incident recovery](deployment-operations.md#ally-history-and-incident-recovery--november-23-deployed). Older dated entries below retain their historical scope; they do not override the current release.

### November 24 source and reasoning repair — candidate only

The companion engine 0.18.19 candidate is pinned for source/view integration.
The data connector now describes field availability from complete published
rows, exposes recoverable query-validation feedback, and honors an explicitly
filtered full-month interval within a wider page scope. These changes preserve
community/detail grants and exact source revisions. Metadata is not business
measurement evidence.

The governed note projection uses ElderMark's actual `Comment` column. Current
resident note gaps join the full dated note history by facility/resident, not an
exception-only extract. Monthly census and the already-built enriched roster
are published under their existing canonical manifests. Candidate SQL yields
224,180 dated note records with 223,986 populated comments and 545 current
residents. These are read-only comparisons; production publication is pending.

The client-service projection now reads resident/service/month archives, with
separate minutes and visits. Employee schedules cannot masquerade as delivered
client care. Independent raw-source checks match counts, known recipients,
month ranges, minutes and visits in all eleven source facilities. The five
operating communities' archives end in April 2026; later periods are explicitly
unavailable, never zero. Raw cancellation codes do not prove completion. Daily
QA checks preserve source population, units and missingness; ALTER VIEW retains
grants. The existing slice stays within current source authorization.

Pipeline's existing monthly portfolio history and whitelisted active workspace
metadata are available through its canonical protected summary. Historical
community breakdown is unavailable in that producer and stays unavailable.
Named workspaces require detail access; clinical content is excluded. Occupancy
includes its source-calculated percentage. Saved charts can sort by one measure
while displaying another, with bounded calculated columns shared by browser and
export, without mutating saved source rows.

Fresh real-model suites and the original failures are both retained. The current
live model tests still read the deployed source, so they do not certify these
unpublished feed repairs. Publication needs the scoped data release gate, conditional
notebook/snapshot recovery and post-publish population checks; the application
needs the candidate bundle, signed-in question/history checks and real answer
review. No production changes or broader grants are claimed here.

### November 24 real-data baseline — no deployment change

The owner prioritized all 50 real multi-step conversations before release-gate
changes. The canonical engine build spec records the full baseline: 156 requests,
8/50 conversations and 64/156 requests fully delivered, with uncached local-engine
median/p95 of 15.932/36.973 seconds. Forty independent warehouse query sets and a
direct protected Pipeline summary support review; the source-owned read-only
answer-sheet script is [ally-real-expected-facts.py](../../scripts/ally-real-expected-facts.py).
This script exports aggregates only to a private operator directory. It does not
change clinical data, feed definitions, grants or application code.

Actual main-Chrome checks reproduced a chart whose text sorted but bars did not.
The table, composer and History fit 320/390px widths; exact History search and
reopen work, while the tested semantic search does not. Export repeats source
records. Final PDF pagination and distinct executive-reader sessions remain
unverified. The large backend campaign uses isolated local report storage and
does not prove production queue latency or concurrent executive load. The live
UI spot check separately saved a real test conversation.

Important source findings: the notes feed has no note text; enrichment lacks
last-note values although a separate join to note dates evaluates all current
residents; assessment statuses and service recipient/unit/status fields are
missing; monthly census and Pipeline detail/history are not fully exposed to
Ally. These are coverage/connection findings, not proof that the operational
source systems lack the information. Existing passing checks did not detect
the observed wrong-period answers or incomplete results. See the engine's
November 24 entry and private Suite `.state/ally-real-50-report-20261124` report
for grades, limitations and the ordered fixes. The application and release
gates were deliberately left unchanged during this baseline.

### November 23 incident response — deployed and verified

The production History menu escaped its clipping side panel despite viewport-only
checks. Its anchor is now the header, with panel-relative width and keyboard/scroll
regressions. Daily-priority incident questions now have an aggregate-only adapter
using the same incident register, dates and priority rules as the Incidents page.
Monthly queries that cannot represent the requested dates yield explicit unavailable
evidence instead of a generic outage. New `incident-summary` grants are required;
no private incident fields are returned. The owner directed a bounded Ally release
gate; unrelated generated-answer and whole-app repetitions remain in the full suite.
Source `fbdc99b` is deployed; desktop/phone History, saved-answer reopen, live
source grants and the signed-in postdeployment gate pass. A real incident question
completed after actual worker adoption was verified. Published-snapshot fallback
remains explicitly partial; see the operations record for evidence and rollback.

### November 23 readability and responsive data — deployed and verified

Canonical display labels now normalize database field names in new source datasets
and existing saved reports without rewriting evidence or changing field bindings.
Numbers and exact dates use the existing display conventions. At narrow container
widths, tables become labeled records; line-chart axes and date labels stay in
normal layout instead of shrinking SVG text. PDF exports retain complete tables.
Composer scope controls scroll within short viewports. Bounded browser fixtures
cover 320/390/1440px, long names, legacy keys, null/negative chart values and PDFs.
Source references are folded into one quiet Sources disclosure. Readable links
open the matching saved report section and restore keyboard focus on close.
Repeated citations, source-grain metadata, duplicate table captions and raw JSON
are removed from presentation; saved evidence and access checks stay intact.
Paragraphs, lists and bold emphasis render as text-safe native markup. Data limits
remain visible. Source `bf2335e` is deployed. All 28 predeployment stages and four
postdeployment stages passed. Main Chrome verified 15 routes, 12 interactions,
619 requests, one explicit cancellation and no console or HTTP errors. An actual
saved report passed readable labels/dates, collapsed sources, exact-section links,
keyboard focus restoration and zero horizontal overflow at desktop and 390/320px.
The normal viewport was restored. API/worker 0.18.13 is also live; the fresh
14.309-second answer is a measured sample, not a general speedup claim.

### November 23 executive expansion — live and verified

The owner explicitly authorized Eric Wilson, Andrew Dominici and Betty Dominici,
with the available prepaid credits replacing the owner-only 50¢ daily cap.
Betty's enabled tenant object was verified directly in Entra; the release switch
names only those three accounts. UI visibility, independent API membership and
source grants remain separate checks. The matching OpenAI project shows $199.09
available, auto-reload off and expiration December 17. API/worker 0.18.12 and the
three-account interface are deployed. All 24 source reads and denied-account,
private-slice and direct-storage boundaries pass; the 12 old reports and previous
spending ledgers are unchanged. The live planned-admissions answer and follow-up
settled four model calls at $0.020320 in the cumulative allowance. No purchase,
new top-up or outbound notification is authorized by this change.

### November 23 conversation UX — deployed and verified

The owner approved the continuous conversation pass after reviewing the live
report-first interface. The candidate keeps questions and earlier answers visible,
with a compact searchable History menu, one data-question composer, readable
findings, real execution states, Stop, and an optional native report reader.
General guidance chats remain accessible from History only for accounts with the
existing guidance capability; report-only executives do not see a denied shortcut.
New chat returns to data
questions without mounting a second composer. Report versions, source controls,
chart selections, sharing and freshly authorized PDF export retain their owners.

Earlier answers use the existing per-version authorized reads, rechecked on
visibility and every 30 seconds. Denied versions disappear independently; failed
current authorization still removes the conversation. The service's existing
12-version ceiling bounds these reads. At that limit the composer directs the
user to New chat instead of allowing a doomed submission. A higher ceiling
requires paginated history before expansion. Answers appear after validation, not token streaming.
Scope changes remain explicit, and these UI changes grant no additional access.
The initial 28-stage predeployment gate passed and this interface is live.
The actual two-answer thread exposed absolutely positioned accessibility labels
escaping the answer scroller and extending the enclosing dialog. The answer
scroller now establishes its own containing block. A short-height, multi-answer
browser regression fails before this correction and passes after. The replacement
is live: all 28 predeployment stages and four postdeployment stages pass. Main
Chrome verified 15 routes and 12 interactions with 635 requests and no console or
HTTP errors. Desktop, 390/320px phone, saved history and native PDF checks pass.
No labels, report behavior or source boundaries change. Immutable images, receipts
and rollback are in the [current operations record](deployment-operations.md#executive-ally-conversations--november-23).

### November 23 priority: Ally in Platform

The owner deferred ProForma acceptance to prioritize useful Platform data questions,
follow-ups, saved reports and exports. The deployed UI opens the existing report
composer directly, retaining optional general chat and the answer canvas. Pending
chat sends are visible immediately and automatic refresh waits for completion;
explicit authorization rechecks and cancellation remain available. Desktop and
phone report/chat checks pass. A bounded live census answer and follow-up passed. That test exposed a chart
measure mismatch; the live UI now honors the independently validated measure
binding in saved views and PDFs, with user choices taking precedence. The owner
authorized a 50¢ UTC-day pilot cap. API/worker 0.18.11 and the matching UI are
live; the actual enabled worker branch passed without model calls, and the
report scheduler is enabled. Ten fresh real answers now pass the checked figures,
scope and source-limit assertions, including community filtering, counties,
bed-days and current Pipeline stages. Twenty model calls settled at $0.112816
(1.13¢ per answer). Correct default chart selection and saved reopening pass. The native date control and saved two-page PDF now pass. Main Chrome's
source/build-bound final check passes all 15 routes and 12 interactions with
664 requests, one explicit cancellation, and no console or HTTP failures.
A real owner question about planned admissions exposed a source gap: only stage
totals were available. A local source correction now reuses the Admissions
weekly schedule for aggregate planned move-ins by community. Its focused checks
pass; release verification and a fresh live question remain required.
Broader executive grants remain off.
See the [current candidate and evidence](deployment-operations.md#platform-data-questions--november-23-local-candidate).

### November 23 combined ProForma release

The combined Platform design, native report/PDF/read-recovery changes and
ProForma integration are live for Eric's pilot from `8634641`, after the complete
predeployment gate. API 0.18.10 preserves report configuration and passes all five existing executive
source-access checks. Its live published-guidance answer completed and was saved;
a subsequent UI source recheck timed out. ProForma acceptance is deferred. The postdeployment gate stopped
after 19 passing stages when a resident-search test sampled the roster while it
was loading. The bounded readiness wait now passes all 8 scenarios / 19 turns without
changing its assertions or application behavior; stages 21–28 also pass. Stage 29 remains blocked on a complete native Network
receipt. All 15 live page checks and 12 navigation
interactions pass; complete native Network evidence remains outstanding.
Report execution and expanded executive access remain off. The
[combined release receipt](deployment-operations.md#combined-ally-and-proforma-release--november-23-preparing)
owns current deployment evidence and the usable rollback.

### November 23 Azure read deadline

The release run exposed an indefinitely stalled snapshot response. The local
reader is now reconciled with the exact deployed compression/identity/cache owner,
with a bounded 60-second read deadline and equivalent credential-constructor
consolidation. All three authentication modes have focused assertions.
The real-SDK stalled-response regression fails before and passes after; data,
authorization and recovery checks pass. The existing candidate is superseded,
not deployed. The [operations receipt](deployment-operations.md#azure-read-deadline--november-23-awaiting-release)
owns evidence and the replacement release status. Execution and broader grants
remain disabled. The repaired live-data context run passed 635/635 turns.
Carelog's concurrent 0.1.26 release is reconciled: all 153 changed files are in
its app/Fleet assets. Use the new `76f01e1d` production base and rollback image.

### November 23 PDF chart selection

The print renderer now receives the open report version's selected chart measures
after fresh authorization. A failing-before/passing-after browser check proves
that choosing Discharges exports Discharges; version isolation and historical
selection also pass. Typecheck, focused ESLint and rendered PDF review pass.
The previous full gate was deliberately stopped at 15 completed stages; its
`68437690` candidate lacks this correction. Replacement `0db1b47d`, from
`34f0df2`, passes exact-file/configuration/access/HTTP verification and is pinned
in Suite's `ally-native-1123-pdf` plan. Its complete release gate is running;
production and model execution are unchanged.
See the [PDF correction receipt](deployment-operations.md#ally-pdf-chart-selection--november-23-awaiting-release).

### November 22 Platform control cleanup

The Platform Ally UI candidate now starts with one centered composer in full
screen, then reveals the reading canvas with the first answer. Its empty chat and
answer canvas no longer present duplicate suggestion cards, disabled actions, or
a second question-library entry. New chat and history controls appear when there
is work to restart or revisit. An empty chat offers one Report action; the New
menu handles multiple kinds of saved work. Phone Chat/Answer tabs, source links
and reversible panel controls remain.
This is a Platform interface change only; the independent model execution and
schedules remain disabled and no additional user access is granted. Local
desktop and 320/390px fixtures verify the compact and expanded interaction.

### November 22 current navigation and requested design integration

The design is live on `555272da` after its full predeployment gate. The rebuilt
native Ally owner candidate preserves all 19,639 base files outside its reviewed
allowlist and passes container/access checks. Its full gate was stopped when the
design owner began a final live control cleanup. That cleanup, `d7a97a1`, is now
merged in `04f82fe`; the combined native image `68437690` passes preservation,
configuration and access checks against the unchanged live image. Its complete
predeployment gate remains incomplete after storage-token and cache-read failures.
Fresh credential and idle controls pass. Yielding to the event loop between
simulated turns now passes 635/635 twice; the longer run also verifies a successful
second token request after the five-minute cache expiry. Runtime authentication
is unchanged. The following full run passed that stage but stalled during cache
generation; its terminated failure is retained. An instrumented generation passed
all 200 entries. The cache batch now also yields between calls; its 200-entry
generation and existing 150-prompt/48-cache/15-live-turn/three-parity assertions
pass. A complete release gate is still required. The current
live design has passed all 15 routes, 12 navigation interactions and a complete
native Network/console observation in main Chrome. That evidence does not cover
the pending image. At 23:09 UTC the new explicit driver also passed 15 routes,
12 interactions, 604 requests and zero console/HTTP failures on the live design;
the canonical signed-in release command accepted its source/build-bound receipt.
No second UI-only cutover is needed. See the
[current preparation receipt](deployment-operations.md#native-ally-on-the-live-design--november-22-prepared-only).

Source audit correction: the executive ProForma adapter now supplies the
canonical knowledge request's required `version: 1`. Its signed-route regression
failed with 503 before the fix and passes with the real knowledge reader after
it. Draft status, scoped capability denial and versioned citations are preserved.
This belongs to the later native Ally release, not the design chat's running UI
cutover. See the [source correction receipt](deployment-operations.md#ally-proforma-source-contract-correction--november-22-not-deployed).

The approved Platform design and navigation checks through `f553f30` are merged into the executive
integration branch. It includes the shared header, Carelog-style Ally transition,
expanded answer/report canvas and phone Chat/Answer or Report controls. The merge preserves
the 0.18.7 engine pin and canonical active-intake classification/completeness
guards. Previously live Clients, Admissions and community report URLs retain
their scope through explicit redirects. Desktop/320/390px Ally and Admissions
fixtures pass; combined source checks and fresh live verification are recorded
separately. The Platform design chat owns the current UI deployment, avoiding
competing production cutovers. This merge does not activate model execution or
broaden executive grants.

The owner authorized sending the integration to the Platform design chat, which
has accepted it for its release. The compact report controls pass the desktop/phone
service-browser fixture, including hidden-menu permission checks. All analyst
checks now pass across the retained run and its continuations, after correcting
obsolete Questions/header source assertions without changing authentication or
assessor-only boundaries. The synchronized design builds and typechecks. The
release chat is completing the remaining browser gates; no production cutover or
fresh live-model acceptance is claimed by this integration branch.

The latest merge retains one visible follow-up input in the expanded report.
Workspace and saved-report browser checks pass again at 1440/390/320px, including
sharing restrictions, revoked content, retries, versioning, PDF and saved reopening.
These are local fictional service fixtures; the existing native image receipts
precede this final CSS change and must be regenerated before a pilot cutover.

Shared release assertions now run in main Chrome without exporting its session.
The restored live image passed twelve route checks and twelve interactions, plus
fourteen local assertion fault tests. Request-failure coverage remains unproved
for this run; the native filter did not apply. The owner has requested integration
of the Platform chat's separate design branch with this newer Ally implementation.
Preserve that design and its active phone work, the 0.18.7 pin, current Carelog
files and disabled production execution while reconciling the candidate. See the
[operations record](deployment-operations.md#current-navigation-checks-and-design-integration--november-22).

### November 22 native release preparation — local validation

Native release preparation now uses the existing Platform UI build and overlay
owner instead of appending a second panel to an old minified bundle. It requires
an explicit current immutable base and matching public Microsoft configuration,
fingerprints the native sources/assets, and preserves the live Carelog/runtime
files. Local disabled and owner-only containers pass exact-file, configuration,
display/access, CSP, route and anonymous-denial checks. This is preparation only;
after the design chat's cutover, rebuild against that reviewed live image and
complete main-Chrome acceptance before reopening the model pilot. See the
[native release receipt](deployment-operations.md#native-ally-release-preparation--november-22).

### November 22 worker diagnosis — rollout still closed

The canonical worker's actual activity confirmed delayed adoption of enabled and
disabled configuration. No package change is needed for that finding; activation
must prove the activity branch before scheduling reports. Stale-attempt probes
left all report and model-budget state unchanged, both workers are restored, and
all 39 executive-report tests pass. Platform stays on `82069c2d`; no source
settings or executive access changed. See the [operations receipt](deployment-operations.md#ally-worker-configuration-diagnosis--november-22)
and [canonical evidence](/Users/eric/CareEngineMain/ally/docs/build-spec.md#november-22-worker-configuration-propagation--confirmed-without-report-execution).
Current-navigation release coverage and fresh answer acceptance remain open.

### November 22 bounded retest — rollout closed

The 0.18.7 candidate passed all 28 predeployment checks and the aggregate source
proof, but the first real question and two resumes paused before any model call.
Stop/start did not prove working worker execution. No fresh answer-quality pass or
Andrew/Sandeep access is claimed. Canonical worker execution is disabled, the
cloud evaluation window is expired, zero active runs/leases remain, and the same
235-reservation campaign is reconciled without new spend or a reset.

A concurrent Carelog release inherited the temporary pilot image. Guarded recovery
preserved all 461 Carelog files while removing only the Ally changes and temporary
source settings. Production is healthy on `82069c2d`; signed-in main Chrome Home
works. Native Network inspection resolves the console-only observation limitation,
but the complete current-navigation release gate is still outstanding. See the
[retest and recovery receipt](deployment-operations.md#ally-0187-retest-and-concurrent-release-recovery--november-22)
and canonical engine spec for the next work and retained failures.

### November 22 embedded-date correction — local 0.18.7 package

This checkout now pins engine 0.18.7/core 0.2.13 from `831a93d`, archive SHA-256
`9ca0192b721d66cfbdac7d2e026d82a44741d64ff679880a047f50fd05afa50e`.
The installed core bytes match the tested engine build. Fresh model replays over
the recorded authorized source responses reproduced both withheld capacity-date
findings and a separately written timestamp. The canonical validator now recognizes
those exact source labels and removes their components from numeric operands.
Source date ranges, unspecified timezones, legitimate negative counts and altered
or uncited date denial have focused regressions; the cache policy changed to v2.
Four captured proposals (fourteen findings) validate, and the recorded 30-case
suite plus ten-turn conversation remain passing. The full engine suite/builds
and isolated package check pass. Platform source/flow/agent integration and its
218-dependency audit pass. New release preparation and full Platform gate follow.

The change does not edit application layouts, source data or grants. Production
Platform remains on the restored Carelog coverage image. Independent API/worker
0.18.7 is now installed with execution and schedules disabled; exact configuration,
128 worker files and ten functions are verified. No wider executive access or
fresh cloud acceptance is claimed. Main Chrome again signed in as Eric without
an isolated window or credential export. The automated signed-in gate remains
unpassed and needs its older layout expectations reconciled with current workflows.
See the [canonical correction and limits](/Users/eric/CareEngineMain/ally/docs/build-spec.md#november-22-embedded-source-date-correction--local-0187)
and the [installation receipt](deployment-operations.md#ally-0187-installed-with-execution-disabled--november-22).

Eric's November 22 review of seven captured real-data answers in the native
report view was “Useful for an initial pilot.” Overall usefulness is accepted;
fresh corrected-answer acceptance and the technical release checks remain open.
The canonical spec links the timestamped human receipt; captured answers and
per-question grades were not rewritten. This does not enable wider access.

### November 22 corrected acceptance — current status

The corrected candidate passed 28/28 predeployment checks and ran six real
questions plus a cache repeat in Eric's main Chrome. Saved-report reopening and
PDF export passed. Growth, Pipeline stages and counties matched the sources;
occupancy/freshness still withheld findings, and delay causes lack source detail.
The prior Platform image and disabled canonical worker are restored. No isolated
sign-in window, credential export or Andrew/Sandeep access was added. Manual
acceptance does not pass the separate automated signed-in gate. See the
[recovery and evidence receipt](deployment-operations.md#corrected-ally-main-chrome-acceptance-and-recovery--november-22)
and the [canonical next work](/Users/eric/CareEngineMain/ally/docs/build-spec.md#november-22-corrected-main-chrome-acceptance--rollout-remains-closed).
The preparation and earlier pilot observations below remain historical evidence.

### November 22 local corrections after real acceptance

The current unpromoted source normalizes the publisher's `Facility`,
`Facility_Name` and `Incident_Category` aliases before snapshot filters and
aggregation. Conflicting dimensions and missing required query fields fail closed.
The Admissions page and report source share one four-stage classifier and a
complete active-board check; the report no longer combines overlapping old board
columns with the producer's broader awaiting-admission metric. Truncated lists or
unmapped/conflicting community identities cannot claim a complete count.

The resident-flow report capability has explicit community, admission-county and
current-occupancy views, using the existing reconciled stay reader and operating
limits. County views follow the selected admission episode cohort and community
permissions. Occupancy states its current source date and refuses to reuse today's
limits as historical capacity. Missing coverage remains partial.

Focused source, stage, scheduling, dashboard and syntax checks pass with fictional
regressions, including privacy and scope failures. An aggregate-only real-source
inspection confirmed 28 assessed / 2 under review / 11 accepted among 41 active
records. These edits do not change the rendered Admissions page, user-facing copy,
records, grants or production deployment. This checkout now pins engine **0.18.4**
(core **0.2.12**) from engine commit `6b3a356`, with archive SHA-256
`465b9120c995ea79abf89e44132ba0fda6bf0c5eea7e2a1f52b95cc537ab767a`.
The installed validator and lockfile integrity match that archive. The engine
suite, API/worker builds, isolated package and Platform production-dependency audit
pass. The full `check:analyst`, `check:docs` and production build now also pass.
The owner overlay on the current Carelog base passes its exact-file/configuration,
access/display and served-header checks. Full release-gate and fresh real browser
acceptance remain pending. See the
[canonical correction record](/Users/eric/CareEngineMain/ally/docs/build-spec.md#november-22-real-source-corrections--local-0184-candidate).

The next package must preserve the independently deployed Carelog coverage image
`b958cb49939c895b56a7c2f032c0208863efb0a5b726a29c00862f47117c59dd`.
The preparer's original-base guard stopped as intended; its new base is supported
by an image comparison showing only Carelog asset changes and identical host
configuration. See the [reconciliation receipt](deployment-operations.md#carelog-release-preserved-for-the-next-ally-candidate--november-22).
Separately, the independent engine 0.18.5 API and canonical worker are now
installed with model execution disabled, preserving their exact owner-only
configuration. This Platform pin remains 0.18.4. The current full predeployment
run stopped in the unchanged conversation duplicate-send assertion. Twenty
focused reruns passed; the first failure cause is not confirmed. Response
diagnostics were added without relaxing the assertion or retry limits, and
the complete release gate must be rerun. Main Chrome signs in normally, but
the separate required automated production test lacks a saved test session.
Neither manual access nor focused passes substitute for those gates. See the
[disabled runtime receipt](deployment-operations.md#ally-model-controls-installed-with-execution-disabled--november-22).

The user prioritized building the agent and connecting many applications. The
standalone UI is parked. Engine source, skill definitions, workflows and connector
routing are edited in AlamoAgent. Platform consumes a pinned archive; the original
extraction used `vendor/alamo-agent-runtime-0.1.0.tgz`, and the local executive
candidate below uses `vendor/alamo-agent-runtime-0.18.3.tgz`. Old engine modules re-export that package.
There are no sibling runtime imports or symlinks. Rebuild/bump the package and run
Platform integration checks before adopting another engine version.

Platform retains its [source API](../../server/platform-agent-source-api.mjs),
[source grant store](../../server/platform-agent-source-grants.mjs), domain adapters,
existing UI, and deployment records. Source permissions remain authoritative.
Both production skill definitions still read Platform projections; the Admissions
aggregate is not a direct Pipeline assessment integration. Multi-app routing is
verified with two synthetic authenticated HTTP applications.

Eric-only access and disabled emails remain unchanged. Andrew's Wilson branding
is saved, with no access enabled. Extraction and tests do not establish production
availability. See [deployment operations](deployment-operations.md) for receipts.

## Executive Ally candidate — November 22, 2026

**Local Platform UI follow-up:** Ally now enters from the Platform header and opens chat first in a compact Carelog-style panel. The old floating launcher and updates/skills landing are removed from the shared entry. Entitled report users can enter the retained report tool from chat. This is a source-only presentation change; the production owner pilot described below remains restored to the prior image. The engine, source grants, access policy, model configuration, and notification settings are unchanged. The ordinary local preview has no Ally API and displays a disabled chat layout; a separate synthetic configured browser run verified the create/send/read interaction. This is not signed-in production acceptance.

The subsequent local correction uses Carelog's actual three-path bookmark mark and its launch behavior. It leaves a slot in the Platform header, flies into the Ally panel heading, and returns on close. Both the executive report/chat panel and the EveryAgent chat panel use the same transition; it preserves focus return, supports desktop and phone dialogs, and honors reduced motion. The browser regression checks outbound and return flights at 1440px and 390px. This changes presentation only; the restored production image and access boundary remain as recorded above.

The local Ally panel now has a full-screen toggle. It expands the mounted chat into a viewport-sized workspace without changing the selected conversation, and the entitled executive report view uses the same control for wider charts, tables, and narrative reports. Restore returns to the compact panel; Escape restores first and closes on a second press. This is a Platform UI capability, not a new agent rendering protocol or an enabled production service. The local browser regression verifies expand, restore, and the existing bookmark flight at desktop and phone widths.

The expanded layout now keeps a compact conversation trail beside a reading canvas. An answer appears directly with its formatted text and tables; source links stay in one collapsed disclosure. Entitled report users can build a report in the canvas without losing the chat, and the existing report view renders its chart or values there. On phones, Chat and Answer are separate tabs; the second tab says Report while a report is open. A new answer opens the Answer tab. A synthetic HTTP fixture exercises a conversation answer, table, cited source, chart report, and follow-up composer at desktop and phone widths. These are presentation and existing report-rendering behaviors; model-authored arbitrary UI components and broader data coverage are not implemented by this change.

The phone workspace opens full screen without a resize step. Its header has a single New menu for chat/report work and a Close action; desktop retains its resize control. Report export, refresh and sharing live in one actions menu. A report with no history or alternate version does not display redundant pickers. Charts put the plotted answer first and retain the full table in a disclosure. A 320px regression caught and corrected sideways dialog scrolling caused by crowded controls. The synthetic browser check now covers 320px, 390px and desktop layouts, including report controls, answer/table rendering, and zero sideways panel scroll. This is a local UI candidate; it does not reactivate the closed owner pilot or widen access.

**Current status:** the owner-only image was deployed after all 28 predeployment
checks passed, then exercised with ten real aggregate questions through Eric's
signed-in main Chrome. The review found four passes, three partial results and
three failures, including operating-summary field mapping, misleading referral
stage counts and withheld findings. The prior production image was restored and
verified healthy; the temporary worker is stopped and canonical again. The full
automated postdeployment gate was not completed. Andrew/Sandeep are not enabled.
See [the real acceptance receipt](deployment-operations.md#real-ally-owner-acceptance-and-restoration--november-22)
and [engine findings](/Users/eric/CareEngineMain/ally/docs/build-spec.md#november-22-real-owner-acceptance--failures-found-pilot-restored).

The preparation observations below are historical and superseded by that receipt.

Current preparation: the separate API is configured and verified for Eric's
exact Platform client/origins, and the source workload identity/private aggregate
grant registry are installed. The canonical worker has the shared Carelog
connection configured with both timers and dispatch disabled. Existing Platform
production is still unchanged. These prepared permissions are not signed-in
source or model-execution acceptance. The
[engine status](/Users/eric/CareEngineMain/ally/docs/build-spec.md#november-22-owner-pilot-preparation--not-yet-exposed-in-platform)
and [suite recovery receipt](/Users/eric/suite-deploy/README.md#ally-owner-pilot-preparation--november-22)
own those boundaries.

The independent production API/worker is now installed in a separate closed
foundation; the [engine spec](/Users/eric/CareEngineMain/ally/docs/build-spec.md#november-22-closed-production-installation--0183)
owns its status. Existing Platform production remains unchanged. The release
preparer now has an explicit `--owner-pilot` mode bound to that exact service and
Eric's verified Entra object ID. It preserves the default disabled artifact and
the separate fictional preview. This changes release configuration, not layout,
source permissions or model execution. No broader participant list is accepted.
The checker exercises the configured subject and denied user/tenant/role branches
in the appended module. Deployment still needs the named candidate's release
checks, server/source configuration and signed-in owner acceptance.
All three packaged modes now pass their exact-file, configuration, HTTP and
display-access checks from source `b08e420`. The new real pilot artifact is local
only; [the operations receipt](deployment-operations.md#owner-only-ally-release-configuration--november-22)
records its image and preserved production boundary.
Subsequent inspection found the live host's static CSP would block the new service.
The enabled packager now adds only the exact configured service origin, with an
exact-host-file and actual-header regression. The prior image checks did not cover
that connection permission; updated enabled builds use a 20-file boundary and
must pass the expanded check before deployment.

The corrected `6ef50ea` artifacts now pass all expanded package checks, including
the real HTTP CSP on five routes. The owner image is pushed at
`704a3d5b918c41e158ddad6de7a4f893f0c995454d48affca76fe128fd938f00`.
Its exact deployment/rollback plan preserves the prior production app and adds
only the three source-connection settings. The full predeployment gate is still
running; source reads, signed-in owner acceptance and final worker recovery/load
remain open. Do not treat the pushed image as a completed deployment.

This production-source checkout now consumes the same **0.18.3** archive verified
in the bounded staging browser run, SHA-256
`cf320ffd5b2ab43a563b5d93c3b33239c1cd6cf78bd14e0fdfa765b91eae7266`.
Only the runtime pin and the actual source/chart regression from staging commit
`12f1461` were ported; no staging infrastructure or synthetic content was copied.
Source-owned classification now offers comparisons for unambiguous same-period
categories and trends for unique dated observations with constant context.
Mixed dates, duplicates and missing labels retain exact-value tables. Multi-series
charts remain outside this contract; revisit only with an explicit grouped-series
contract rather than guessing an axis.

The production-base packaging check now exercises the enabled display branch as
well as the disabled candidate. `--enabled-preview` creates a separate local image
with a fictional participant and unroutable service, never real access. It checks
wrong user/tenant, signed-out and restricted accounts, preserved route children and
account-bound remounting in the actual appended module. This does not replace
signed-in production or browser rendering acceptance. The normal artifact remains
disabled. Both images preserve unrelated production files, routes, readers,
authentication and image configuration. Exact results belong in
[deployment operations](deployment-operations.md#local-ally-0183-production-base-candidate--november-22).

### Earlier 0.18.2 integration evidence

This checkout previously pinned engine **0.18.2** from `7c657a2`. The owner's $10 live-test
authorization supersedes the earlier deferral. The shared Carelog GPT connection
passed 30 fictional report cases and a ten-question follow-up conversation after
corrections to date-label validation, source-scope planning and stage distinctions.
Human usefulness grades remain blank. The
[engine evaluation record](/Users/eric/CareEngineMain/ally/docs/evaluations/executive-quality-2026-11-22.md)
records results, costs and limitations. Platform's full analyst gate, source/flow,
dependency/docs, desktop/mobile browser, build and disabled-overlay checks pass
against this pinned candidate; earlier evidence applies to its recorded version.
No production setting, source grant or executive access has changed.
Staging remains disabled at **0.18.1**. The operations document distinguishes
the new local candidate from the existing staging receipt.

### Earlier 0.18.1 integration and staging evidence

The paired 0.18.1 engine/source correction is now installed in disabled staging.
Actual managed-identity/Blob tests passed saved detail sharing and downgrade
checks with fictional records. Final revocation and cleanup also passed after
honoring an Azure exec retry interval; active test state is cleared and the normal
staging snapshot is restored. Real executive access and live GPT testing remain off. Exact images, rollback and evidence are in
[deployment operations](deployment-operations.md#current-disabled-staging-paired-0181-permission-correction).

The owner authorized the executive experience and then deferred **live GPT testing**.
The independent engine now has a local 0.18.1 candidate, consumed by this checkout
through its pinned archive. Existing production images, access and source data
have not changed. The engine's living spec remains the implementation authority;
this section records Platform's ownership and integration evidence.

The November 21 permission correction adds source grant receipts exposing
their existing boolean `detail` permission, and evidence carries `requiresDetail`.
A signed-source regression first reproduced disclosure of saved detail to an
aggregate-only recipient. The corrected engine rejects that share and hides
saved reports after a detail downgrade; a fresh aggregate report remains usable
and shareable. Grant replacement during synthesis also prevents publication.
The new fields must ship with engine 0.18.1. The disabled local overlay has been
rebuilt and rechecked against the production base; the operations document holds
its current receipt. The current paired staging rollout is recorded above;
earlier 0.18.0 receipts remain historical. Live GPT testing stays deferred.

Platform owns `/api/platform/ally-source/v1`, its workload-token verifier, the
separate private `agent-source/report-grants-v1.json` registry, and domain readers.
Community and date constraints are added by the source, outside model arguments.
Aggregate grants cannot use private fields for grouping, date filters or named-person probes.
The November 21 continuation reproduced an aggregate-only field disclosure in a
synthetic fixture. The source now narrows its field manifest before SQL compilation
and projects every warehouse/fallback result to the same allowlist; newly added
private columns cannot enter evidence, datasets or the source catalog. Exact
publisher aliases retain community/category/county names and numerical measures;
native datasets preserve null versus zero and reject invalid/blank measures.
Partial snapshots, stale flow and bounded licensing results retain coverage limits.
The existing resident-flow reader accepts an explicit within-year period while
preserving its default full-year behavior and census/movement reconciliation.

The optional embedded Ally panel uses the shared report API, the approved orange
bookmark, current Platform typography, native controls, source-bound tables,
comparisons and trends. It supports saved/versioned investigations, follow-ups,
refresh/retry/cancel, recipient-checked sharing, report links and print/PDF. It
reauthorizes on export and periodically while displaying saved results. Exported
copies are snapshots and cannot be revoked after download. It does not replace
existing monitoring, assessment workflows or source applications.

Final integration checks retained the existing monitoring and conversation
behavior. The newer engine catalog includes a paused assessment-review skill;
updated compatibility assertions require it to remain paused, execute no runs
and publish no work. This package adoption does not activate that capability.
The browser pass also covers shared-link reopening, recipient-only controls and
removal of cached report titles after source revocation. It caught and fixed an
aborted-request lifecycle bug on direct report links; stale reads cannot replace
a newly opened report. Polls are serialized while a previous check is pending.

`VITE_ALLY_REPORTS_ENABLED` is false by omission. `VITE_ALLY_REPORT_PARTICIPANTS`
is display configuration, never API or source authority. The signed-in API subject,
engine membership and current independent source grant all remain mandatory.
The browser fixture enables this only in its isolated loopback test process.

Checks: `check:executive-reports`, `check:browser-executive-ally`, frontend/server
TypeScript, API boundaries, lint, dependency audit, code health, unused/duplicate
checks and browser build. The browser fixture exercises 320/390/1440px, keyboard
focus, reduced motion, lost-acknowledgement retry, saved reopening, version
selection, follow-ups, cancellation, sharing and PDF creation. Fixture responses
are explicitly synthetic; none of these checks establish GPT answer quality.
The initial separate staging API and worker used the tested 0.18.0 package, with dispatch off,
empty source connectors and no model configuration. This does not activate reports
or alter the production host. See the exact status and candidate rollout boundary
in [deployment operations](deployment-operations.md).

The subsequent staging workload test found a real Azure grant-reader defect:
`downloadToBuffer(0, 65537)` requires that exact byte count and rejects a valid
smaller registry. The shared source owner now reads a bounded stream, preserving
the 64 KiB limit and closing the stream on every result. A real Azure SDK test
with a local HTTP blob fixture reproduces the failure and covers small/exact-limit
documents, oversized/missing-size responses and invalid JSON. Both monitoring
and executive report grants use the correction. This is source/persistence
verification; GPT testing remains deferred.

The earlier corrected source was verified in isolated cloud staging using the real
Ally managed identity and Azure Blob persistence. Scoped values/private-field
exclusion, unknown-subject denial, concurrent-create idempotency, fresh-process
reopening, sharing and revocation passed with fictional records and a canned model.
Test state/grants were cleared and the normal staging snapshot restored. Executive
access and the public report runtime remain off. The operations receipt records
the exact image and recovery configuration; Functions execution and live GPT
acceptance are still outstanding.

Production-base reconciliation now has a reproducible **disabled** overlay and
image check. It preserves all unrelated live files, shared authentication, source
readers and the older monitoring engine instead of replacing the root build.
The 19-file allowlist was checked against 19,123 base files; HTTP health/routes,
anonymous denial and disabled/source-auth boundaries passed in an offline
container. Reconciliation also restores the live recorded-outcome counting fix
and outcome-review phase to this checkout, with a failing-before/passing-after
regression. No image was pushed or deployed. The operations document records the
image and commands. Enabling this package still requires the deferred live
acceptance, exact service/CSP configuration and signed-in release checks.

## Workflow content in Platform — 2026-10-18

Workflow is now embedded at `/workflow` in Platform, behind its existing owner
access gate. Workflow owns roles, human workflows, SOPs and learning content;
AlamoAgent owns skills, agent execution and evaluations. The source-linked
Documents and knowledge workspace contain 16 draft role guides, 32 workflow
summaries, 17 assessor procedures with 81 steps, and 40 read-only skill references.
These 105 records retain review status, source version and handoff links. They
are deployed content snapshots, not approved policies or a new agent activation.
See [deployment operations](deployment-operations.md) for the release receipt.

Refresh the deployed content with `npm run workflow:refresh-library` after an
intentional source JSON update. `npm run check:workflow-library` checks hashes,
review states, unique IDs, resolved knowledge links and exact generated output.
The data is a deployed snapshot; knowledge workspace notes are not a database
editor and do not save back to the canonical content.

The exact imported AlamoAgent JSON snapshot is excluded from code-clone detection:
its shared application catalog is intentional source data. Snapshot integrity and
content freshness are checked by `check:workflow-library`; runtime code retains
the existing zero-duplicate gate.

## Workflow knowledge connection — 2026-10-18

The existing helper now has a bounded Workflow source lookup. The source endpoint
`POST /api/platform/workflow-knowledge` checks Entra authentication, Platform owner
access and the Eric-only AlamoAgent gate before reading the 105-record snapshot.
Search returns original excerpts, draft/review labels and exact-version links into
Workflow Documents. Full-document reads require the expected SHA-256 revision;
stale references return 409 and the UI requires choosing the current version.

The engine owns the dependency-free `@alamo/agent-workflow-knowledge@0.17.0`
contract, read skill and delegated HTTP client. Platform owns the source adapter,
permissions, document rendering and helper integration. Its older
`@alamo/agent-runtime@0.1.0` and existing state stay pinned. The new lookup is
on demand: it does not register a scheduled responsibility, generate model answers,
change source documents or activate the independent service's Workflow connection.
The Workflow route keeps its existing helper-hidden setting; use the helper on
Platform Home and follow citations into Workflow.

Verification: `check:workflow-knowledge`, `check:browser-workflow-knowledge`,
`check:workflow-library`, frontend/server TypeScript, lint, code health, unused-code,
duplicate-code and dependency checks, plus the production browser build. The engine
suite and API/worker packaging checks also pass. Release preparation uses
`WORKFLOW_AGENT_BASE_IMAGE=<current digest> npm run workflow:prepare-agent-release`
to overlay only the endpoint, contract package, source snapshot and browser assets
on the actual current Azure image. See deployment operations for live evidence.

## Workflow reviewed publication adapter — deployed owner-only, 2026-10-19

Workflow now has a separate authenticated authoring/publication adapter in this
integration checkout. It adds durable Azure revisions, explicit document and
relationship decisions, frozen publications and cited owner-only retrieval under
`/api/platform/workflow/v1`. It does not replace the existing deployed snapshot
connector, change agent grants, activate a skill or enable emails. A future
consumer must use a separately reviewed versioned export/change contract; the
new endpoints currently require delegated owner credentials and reject app-only
identities. Workflow remains the content/review authority. See the canonical
[Workflow plan](/Users/eric/alamo-workflow/docs/contributor-workflow-plan.md) and
[deployment operations](deployment-operations.md).


The shared Workflow pilot was deployed owner-only on 2026-10-19. Exact Entra
tenant/object-ID grants, the existing owner gate and private Azure storage are
enabled. Live health, anonymous denial and runtime managed-identity read/write
checks pass; real-owner browser acceptance awaits sign-in. See the latest
[deployment receipt](deployment-operations.md). No additional user or agent access
was enabled.

## Workflow capture and guided SOP integration — source implemented, 2026-10-19

The integration checkout now reuses Workflow's existing text-capture importer,
guided SOP editor and versioned validators/renderers within the authenticated
owner publication flow. A reviewed capture becomes an editable procedure, then a
structured SOP with retained source evidence and exact-quote knowledge proposals.
Document and relationship approvals remain separate. Publication freezes the
approved structure, source evidence and renderer version; later draft edits leave
that publication intact. Legacy documents and all 17 procedures/81 steps remain.

Portable contracts are pinned by `src/features/workflow/authoring-contracts.v1.json`;
`workflow:refresh-authoring-contracts` refreshes them explicitly from canonical
Workflow and `check:workflow-contracts` verifies their hashes. There are no sibling
runtime imports. The owner grant, delegated identity requirement and Azure storage
adapter remain unchanged. Sixteen service tests and the desktop/mobile capture
and publication flow pass. This addition is not deployed; see the prepared-source
entry in [deployment operations](deployment-operations.md).

Visual capture, AI drafting, automatic entity/assertion extraction and authorized
agent consumption remain subsequent work. The current graph uses reviewed quoted
connections; free-text role/system labels are not automatically resolved entities.
No agent activation, notifications, staff grants or new consumer were added.


## ProForma guidance integration, November 23

The owner requested completion and live deployment through Ally. The native Platform route restores the reviewed November 17 ProForma application, preserving its owner gate and detailed assessor procedures. The header opens the existing single Ally component. New conversations use server-advertised capabilities and show ProForma source citations. The independent Ally 0.18.8 API owns source discovery, bounded model tool calls, transcript persistence and current-source reauthorization. ProForma retains publication authority. The four-file source overlay adds published-guidance discovery without importing Ally runtime or changing source permissions. Engine deployment is healthy; Platform deployment and signed-in acceptance are still pending.

Imported source context JSON and the pinned upstream ontology schema intentionally repeat evidence and schema shapes; duplicate-code checking excludes these immutable data files while retaining the zero-duplication rule for application code.

## November 23 analyst retrieval and conversation rebuild

The owner authorized read-only analysis of all available Platform data for the
existing Eric, Andrew and Betty participants. This does not enable source writes,
outbound communication, other applications' private records or additional users.

The candidate reuses the existing source catalog, reviewed warehouse views and
report service. Discovery includes actual columns, grain, date basis, population
and published completeness. Queries project relevant columns and calculate
statistics at the source, including known/missing counts, median and distinct
values. Complete, faithful published rows are the fast path; partial samples
cannot establish aggregate totals. Legacy snapshots that converted missing ages
or other nullable measures to zero require the full view. Current cohorts,
admission episodes, ongoing stays and completed stays remain distinct.

The engine can inspect evidence, request additional authorized reads, preserve
recent conversation and rewrite frozen findings without querying again. It
retains six reads and four paid calls per answer. Explicitly selected visuals
appear inline; prose-only answers retain accessible source tables in the reader.
Consecutive durable phases run in one activity while preserving per-phase
checkpoints, leases, cancellation and spending checks.

Production diagnosis: a Santa Clarita age answer took 34.808 seconds, including
7.971 seconds in model phases. The actual operating average was 44.88970588235294;
the aggregate allowlist omitted it. Daily CREATE OR REPLACE view refreshes also
removed the Platform reader's SELECT grants. Read access to 28 reviewed views is
restored and a native query confirms 136 recorded ages, mean 44.88970588235294,
minimum 23 and maximum 74. No resident records changed. The publisher candidate
uses ALTER VIEW to retain grants; an isolated native warehouse probe verified
retained identity/grants, updated results and schema evolution, then was removed.

Candidate checks cover null/zero distinctions, partial-total rejection, date and
community scope, field projection, source discovery, warehouse connection
isolation, adaptive investigation, contextual rewrites and validated rounding.
The source and engine candidates are not yet deployed. Production timing,
real model answer/rewrite acceptance and the applicable release gates remain.
A lossless publisher contract would permit more snapshot queries; revisit the
conservative fallback when measured detailed queries justify that publication
change. Do not create an agent-owned copy of the warehouse.


### Live acceptance follow-up — November 23

Engine 0.18.16 and the complete-data adapter are live for Eric, Andrew and Betty.
The source independently returns Santa Clarita's 136 known ages, zero missing,
mean 44.88970588235294 for each participant; unlisted subjects and communities
are denied. All 20 pre-existing conversations and the spending ledger were
preserved. The live average-age answer and contextual five-community comparison
match the independent warehouse calculation. A contextual rewrite reuses the same
version's evidence, and a separate daily incident question matches the warehouse
zero count with complete coverage. These four turns took 16.582, 32.829, 16.235
and 25.176 seconds and settled $0.157062 in model charges. The comparison is still
slow; these examples do not establish a latency SLO or complete question coverage.
Current runtime receipts and compatibility rollback are recorded in
[deployment operations](deployment-operations.md#ally-complete-data-analyst--november-23).

The comparison exposed literal Markdown table syntax in report prose. The focused
UI correction reuses the existing table syntax helpers and the report's native
table/mobile-record renderer. It preserves stored wording and numeric values;
malformed rows stay literal rather than silently losing cells. Browser regressions
cover 1440/390/320px, long labels and inert HTML. This correction is now deployed;
the real saved comparison and History were checked at desktop, 390px and 320px.
See the [UI release receipt](deployment-operations.md#ally-prose-table-release--november-23). The existing bounded parser is sufficient for flat report tables;
use a maintained Markdown parser if nested or escaped table syntax becomes required.


### November 23 latency correction — deployed

Production measurements isolated 15.366 seconds in a warehouse age query,
0.706–0.890 seconds repeatedly normalizing the full published summary, and
0.384 seconds scanning the answer cache. Warm grant checks took 41–71ms.
Ally now reads the same canonical publication and normalizes only its bounded
answer and chart rows, leaving the standard dashboard loader unchanged. The
source storage connection is reused; the grant document is freshly downloaded
on every authorization and rechecked after collection. Scope, null/missing
semantics, warehouse fallback and publication freshness are unchanged.

Engine changes batch at most three independent reads, parallelize independent
context checks, reduce idle dispatch from five to two seconds and prefer one
statistics read to redundant average/count queries. The scoped predeploy gate
passed 9/9, with the final projection change's server typecheck/source tests
rerun separately. Postdeploy passed 2/2: the unchanged browser and ordinary page
code reuse their recent passing navigation/Network evidence, while fresh real
Ally turns validate the changed source path. Exact image comparison limits this
release to the three reviewed Ally server files.

Four successful live turns took 14.680, 22.914, 15.679 and 20.252 seconds versus
16.582, 32.829, 16.235 and 25.176 seconds previously. The comparison improved
30.2%; these examples do not establish a general latency guarantee. All numbers
matched independent source calculations, contextual rewriting reused its evidence,
History reopened, and 390px checks showed no horizontal overflow. Model cost was
$0.156994. Source and model time remain material; consistently sub-ten-second
answers are not achieved. See the
[release and recovery record](deployment-operations.md#ally-latency-and-build-cost-release--november-23).

## November 24 lossless snapshot release

The owner requested ordinary answers under ten seconds without loss of accuracy.
The publisher preserves null Age, LOS_Days and days_since_last_note values in the
canonical resident-profile projection. Its manifest declares the existing Age and
LOS_Days fields nullable; it does not advertise an undeclared note-gap field. Older publications still require the warehouse when zero is ambiguous;
a partial sample cannot establish a total. Dashboard roster projections and
source records remain unchanged.

The versioned report-source API adds bounded preparation of current census and
age statistics using the existing readers. Preparation never starts a warehouse
query; stale, unavailable, incomplete or unauthorized starter facts are omitted,
leaving normal investigation available. Per-query and final grant checks remain.
Engine 0.18.18 can answer a supported initial question with one model call and
reuse an exact validated answer only after collecting matching current evidence.
Scope, missing-value behavior, corrected observations and revocation have focused
regressions. The publisher, source adapter and engine 0.18.18 are deployed.
Production accuracy and measured limitations are recorded below.

Bounded total/high-priority incident counts may also use the canonical incident
reader's snapshot when every intersecting month reconciles before filtering,
the snapshot is fresh, and its data date covers the requested period. Missing
months, mismatches, future dates and lossy low/unknown priority flags retain the
live-query path. Ordinary incident browsing remains live-first. The real November
22 Santa Clarita high-priority count matches the independent warehouse zero and
reads in 25 ms from the published snapshot; this is source time, not answer latency.


The production publication reconciles 545 current residents, 544 known ages and
one missing age. All census identities and counts are unchanged. Twenty-two other
tool tables match the prior publication; the three normally refreshed medication
tables independently match all 691 current warehouse rows. Data as of November 23
is distinct from the November 24 UTC publication timestamp.

Deployment acceptance caught a stale bundled source handler: the production API
imports `server/ally-report-source-release.mjs`, so replacing its raw source alone
did not activate it. The final image rebuilds and tests that actual bundle. This
also qualifies the preceding latency-release narrative: its engine changes were
active, but raw source-file replacement did not prove the bundled adapter active.
The final bundle directly accepts preparation and rejects unauthorized scope and
revocation during collection. See the
[release receipts](deployment-operations.md#ally-lossless-snapshot-release--november-24).

A repeated live age question completed in 3.226s in Chrome, with zero model calls
and matching freshly collected evidence. Fresh census and capacity questions took
11.581s and 13.565s in Chrome; the initial age answer took 16.341s server-side.
A November 22 daily incident question answered the independently verified zero
in 11.440s in Chrome. The model remains a significant delay: snapshot preparation
measured 0.083–0.700s, while synthesis took 5–12s in the first normal examples.
These observations do not meet a consistent sub-ten-second user-visible target.
A bounded `reasoning=none` experiment was rejected by this model with HTTP 400;
live model settings remain unchanged. Do not trade verified coverage or grant
checks for a latency claim.

A same-evidence bed-availability rewrite succeeded in 14.238s. A separate request
for every community's percentage of total returned a partial answer with one
finding withheld by numeric validation; its full rejected proposal was not
retained, so the precise model-calculation error is unconfirmed. Keep this real
case in the next analytical-quality evaluation. Do not weaken validation or claim
complete follow-up acceptance. History reopened the real saved bed report and
its desktop dropdown stayed within the panel. Phone behavior was not freshly
checked after the owner closed the tab; the browser entry is unchanged from the
previous verified release.

The seven live turns above used nine model calls and settled $0.193514 in total.
The exact repeat made no paid model request. No active model lease remained at
the final read; the three separate HTTP-400 experiments have no usage receipt and
retain their conservative local reservations.

A final `minimal` probe also returned HTTP 400; the provider explicitly lists
`low` as this model’s minimum supported effort. Live synthesis already uses it.
All three rejected experiment reservations remain retained; do not report them
as settled charges without provider usage receipts.


## November 24 analytical repair and release-check budget

Candidate source (not deployed): engine 0.18.19 retains reauthorized conversation
context, repairs rejected numeric proofs within the existing call budget, supports
explicit scenario assumptions and derived/sorted report columns. Platform source
repairs cover complete-population queries, null/coverage distinctions, note text,
full-roster last-note dates, and monthly service archive mappings. These repairs
still need real answer-level acceptance; a `ready` status is not a correctness grade.

The full real-data 50-conversation rerun is in progress against the candidate engine
and currently deployed source endpoints. Its saved results distinguish those
versions; the newer publisher/adapter changes are not yet live. Initial turns show
successful answers but still include slow follow-ups and a partial answer. No claim
of perfect answers or consistent sub-ten-second performance is warranted.

The owner requires routine release checks to finish in about five minutes. The
[scoped release policy](ship-checklist.md#november-24-owner-directed-five-minute-ally-releases)
now has enforced 180-second predeploy and 120-second postdeploy budgets. The existing
focused gate previously completed in 127–151 seconds. Four runner regression checks
prove normal failure propagation, deadline failure, child-process cleanup and
rejection of skipped stages. The current candidate `ally-data` gate passed all 12 stages in 66.967 seconds.
An initial 48-second run caught asynchronous focus restoration racing a new
composer interaction; the callback now preserves a focus the user has already
chosen, and the test waits for scheduled restoration before asserting it. The
320/390/1440 browser pass covers the original return-focus assertion and multiline
input. No postdeployment check or deployment is implied by this local receipt.

The real rerun also exposed warehouse timestamps being converted to empty objects
by the shared community-name formatter. The candidate preserves native Date values
so HTTP serializes them normally; the focused source integration now exercises a
native warehouse Date through formatting, HTTP and the engine evidence validator.
Search inputs publish their existing length bounds and oversized queries return
bounded correction feedback rather than a generic source outage. These source
fixes are local and are not included in the frozen rerun's deployed adapter.
The discovery catalog and execution boundary now use the same date-dimension
classification, excluding numeric measures such as weekly census row counts and
latest monthly census. Invalid date selectors return query correction feedback.

A zero-match search now checks the population of its predicate fields at the
canonical data reader, for both warehouse and complete-snapshot queries. It keeps
enforced community/date scope and the user's other filters. Fully empty fields
return unavailable evidence, partial missingness is explicit, and a genuinely empty
period remains a valid zero. Matching queries incur no extra coverage query. Failed
or malformed population checks cannot become verified zero results.

The real transportation-note search demonstrates why this belongs at that owner:
the old warehouse projection reports zero populated note text across 31,755 scoped
notes. The candidate reader correctly refuses to label that as no matches. A
read-only candidate Comment projection returns 290 matches, identical to an
independent raw-note query. No view or source record was changed for this proof.
Focused data/report integration checks and server typechecking pass; this is
separate from publishing the actual note bodies and is not a live fix claim.

The engine's [November 24 architecture review](/Users/eric/CareEngineMain/ally/docs/build-spec.md#november-24-architecture-review--decisions-not-a-completed-rebuild)
records the researched system direction, existing canonical owners and missing
capabilities. No framework dependency or unrestricted SQL endpoint is introduced.

The live release runner now includes main-Chrome capture time in its two-minute
budget. Validating a receipt quickly cannot conceal a long browser check. Regression
coverage verifies both the remaining time calculation and a real CLI invocation
that records timeout without launching any check after a 121-second capture.


### Scoped census totals — candidate

The canonical occupancy reader now supplies census/capacity totals for exactly
the selected authorized communities. Unknown operating capacity remains null,
including the total, and availability remains the sum of each community's
nonnegative available beds. This removes a repeated model-side addition for
ordinary portfolio questions without caching permission or changing the census.
Focused source tests verify single/multiple communities and historical unknown
capacity. This small source update is prepared for the integrated release.


### Complete record review — November 24 candidate

The canonical analytical reader now exposes revision-bound continuation for complete
published row sets. The revision binds the publication, authorized scope, query
and ordered result. Changed content or scope requires restarting; it cannot silently
skip or duplicate rows. The model receives total result rows and a next offset,
while each response retains the existing row and context limits. No source records
change. The first implementation was deployed in `66d35cc`; real verification then
found that notes publish only 15,000 of 224,180 rows, so published paging alone is
insufficient. The next candidate queries the canonical warehouse view with a
deterministic order, whole-result count and sorted content fingerprint in one
statement. Continuation recomputes and verifies that fingerprint and the exact
authorized query; changed results require restarting, and an unavailable page
cannot fall back to a different population. Incomplete fallback results still
cannot claim a stable cursor. Per-page evidence stays partial; source-issued
population coverage lets the engine recognize a complete set of matching pages,
without treating shortened notes or missing fields as complete evidence.
A 119-row traversal and source-boundary checks cover every record, changed queries,
revocation scope, refreshed content and page resizing. Real answer quality remains
a separate pending corrective evaluation. Warehouse continuation is still a
candidate. It recomputes the filtered fingerprint for each page; if measured
large-cohort latency becomes unacceptable, use source-owned immutable query
results instead of relaxing revision checks or silently mixing snapshots.

The warehouse continuation candidate `0d64c785` is now deployed in revision
`alamo-platform-prod-web--ally-cohorts-1124`. The scoped predeployment gate
passed 10/10 in 125 seconds; postdeployment passed 2/2 in 46 seconds including
the main-Chrome capture. That capture checked 15 routes and 12 interactions,
with no HTTP failures or console errors. This establishes the source/runtime
release, not the quality of every generated answer. The unchanged 50-conversation,
156-turn real-data suite is running separately against engine `90b8076`
(0.18.22, workspace-v10). The production Ally engine has not been cut over.
See [deployment evidence](deployment-operations.md#complete-cohort-source-release--november-24).

The real-answer phone replay found a separate composer defect: a saved scope
containing all five explicit community IDs displayed only its first community.
The candidate now labels the complete set as All communities, preserves a
multi-community subset as the selected option, and keeps the exact ID set when
dates change or the user follows up. No source scope or permissions change.
The 320/390/1440 browser suite passes, including saved empty/all/subset/single
scope cases and date/follow-up preservation; typechecking passes. This UI fix is
not yet deployed and does not change the frozen real-model evaluation.

The same frozen real run exposed a second renderer defect in conversation 42:
its census and incident plots shared one calculated dataset, so the section-based
renderer selected only the first view. A retained real-answer replay fails with
one plot instead of two. The candidate now renders every saved view, keeps each
view's measure selection independent, and preserves those choices in export.
Source anchors and single-view behavior remain unchanged. Conversation 43 also
showed workspace destinations as raw strings; data cells now resolve registered
links through the existing application-link validator and use their column labels.
Unregistered or executable destinations remain plain text.

The focused 320/390/1440 browser check passes, including independent chart changes,
PDF output, registered/unregistered links, history and scope regressions; typechecking
passes. The first real-answer replay passes 93 checks (31 saved answers across
three widths), including actual chart sort, both trend measures, names and workspace
links. These are local presentation repairs, not a rerun of the frozen model answers
and not a production UI deployment. Full evaluation and remaining replay evidence
will be recorded after the final conversation completes.

The complete unchanged real-model retest has now finished: 50 conversations,
156 turns, 139 fully delivered turns with the starting renderer. The candidate
renderer repair resolves the three missing-chart turns, for 142/156 and 40/50
whole conversations. Fourteen remaining turns are partial; none lacks a substantive
answer. This score does not turn truthful source gaps into full answers. The native
Azure median/p95 was 18.176/55.909 seconds, excluding queue/browser time, so the
engine is still short of the under-ten-second target and remains unpromoted.

Actual saved-answer replays passed 120 unique turn/viewport combinations across
12 conversations at 320/390/1440 px, with chart scrolling visually inspected.
The final briefing was exported through the real application and all four PDF
pages inspected: no essential clipping, but its prompt-like title and separate
source page still need editorial refinement. Scoped browser regressions and
source-release proofs remain separate from model quality and live sharing proof.
Private report and evidence are under
`/Users/eric/suite-deploy/.state/ally-system-repair-20261124/retest-full-v10/`.
The UI repairs remain local; no additional deployment is claimed.


### November 25 — local conversation integration correction

The native Codex comparison is running against pinned development sources; no
production release is authorized. The latest full baseline is retained separately
in the canonical engine audit. This browser still contained a twelve-answer
ceiling after the engine removed it. That duplicate restriction and its forced
new-chat message are removed. Stop now names the displayed question version;
progress-only revision updates may not invalidate it, and it cannot cancel a
later question. The local package pin must include engine 0.18.39's matching
command validation before exercising this protocol. No production flag, source
write, visual redesign or live package update is implied.


November 25 local integration proof: pinned Ally **0.18.40**. The existing report
UI now keeps a thirteenth answer open for a fourteenth follow-up, preserves its
first immutable answer, and sends the displayed question version with Stop.
A progress update injected before Stop no longer invalidates the command.
The canonical browser check passes at 320/390/1440 pixels, including existing
history, revoked access, charts, PDF and scope behavior; TypeScript passes.
These are controlled interface checks, not new model-quality evidence. The
native executor remains disabled in production, and no Platform release occurred.

## Pipeline cohort source contract

The read-only Pipeline directory accepts `decisionOutcome` (accepted/declined)
with workspace status. The native source applies it before counts and paging.
Directory rows expose the recorded current decision timestamp, explicit nulls,
and existing workspace paths. Planned dates remain separate from confirmed
arrivals; the filter does not imply that an active record is waiting. Current
source grants and the existing connector identity are unchanged.


The cohort source is deployed in revision `ally-cohort-bf85451`. Independent
source revision 2155 verifies the two authorized real answers' numbers: twenty
waiting and eleven waiting at least fourteen days (33 conditional bed-days,
$10,560). Follow-up names remain omitted; this is not a complete-answer pass.

The report-cell correction renders single Markdown workspace links through the
canonical registry, including relative chart paths. Platform pins
`vendor/alamo-agent-runtime-0.18.40-workspace-links.tgz`: a bounded backport of
Ally commit `3759aa6`'s `shared/everyagent-links.mjs` onto the existing 0.18.40
archive. Every other archive member is byte-identical, so this does not adopt
unrelated newer runtime changes. The dependency integrity hash pins the result.
Unknown origins, duplicate/extra query parameters, executable destinations,
credentials and unregistered routes remain rejected. Desktop and phone fixtures
cover the saved real answer's cell format, legacy links and unsafe Markdown.
See the [deployment receipt](deployment-operations.md#november-30-pipeline-cohorts-and-saved-workspace-links).

The link UI is deployed as `ally-links-6ce4b24`; CSS and unrelated browser modules retain the live baseline. Exact build/configuration verification and focused browser fixtures pass. Final live saved reopening was interrupted by Chrome disconnection; see the deployment receipt for that explicit limit.
