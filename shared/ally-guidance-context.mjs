const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const hash = /^[a-f0-9]{64}$/;

export function proformaPublicationLink(href) {
  if (typeof href !== 'string' || href.length > 1000 || /[\\\s]/.test(href) || href.startsWith('//')) return null;
  try {
    const url=new URL(href,'https://www.alamoplatform.com'), keys=[...url.searchParams.keys()];
    if(url.origin!=='https://www.alamoplatform.com' || url.username || url.password || url.port || url.hash || url.pathname!=='/workflow'
      || keys.length!==3 || new Set(keys).size!==3 || keys.some(key=>!['view','publication','fingerprint'].includes(key))
      || url.searchParams.get('view')!=='training' || !uuid.test(url.searchParams.get('publication') ?? '')
      || !hash.test(url.searchParams.get('fingerprint') ?? '')) return null;
    return url.href;
  } catch { return null; }
}

// This is a navigation hint, never a source grant or a copy of guidance text.
export function allyGuidanceContext(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)
    || Object.keys(value).some(key => !['title','processId','publicationId','fingerprint'].includes(key))
    || typeof value.title !== 'string' || !value.title.trim() || value.title.length > 300
    || typeof value.processId !== 'string' || !/^[a-zA-Z0-9:_./-]{1,250}$/.test(value.processId)
    || (value.publicationId !== undefined || value.fingerprint !== undefined)
      && (!uuid.test(value.publicationId ?? '') || !hash.test(value.fingerprint ?? ''))) return null;
  return {title:value.title.trim().replace(/\s+/g,' '),processId:value.processId,
    ...(value.publicationId ? {publicationId:value.publicationId,fingerprint:value.fingerprint} : {})};
}

export function guidanceQuestion(question, source) {
  const context = allyGuidanceContext(source);
  if (!context) throw Error('The ProForma source is unavailable. Open it again.');
  return `${question.trim()}\n\nProForma context: ${context.title}\nProcess: ${context.processId}`
    + (context.publicationId ? `\nPublication: ${context.publicationId}\nPublication fingerprint: ${context.fingerprint}` : '')
    + '\nUse current published ProForma guidance. Verify the source version before applying it; if current reviewed guidance is unavailable, explain the gap. Keep any handoff as a draft for human review.';
}

// Present the user's words and a source attachment. Only our exact generated
// suffix is folded away; ordinary or edited messages remain visible verbatim.
export function guidanceQuestionParts(value) {
  const marker='\n\nProForma context: ', at=value.lastIndexOf(marker);
  if(at<1) return {question:value,source:null};
  const lines=value.slice(at+marker.length).split('\n');
  const source=allyGuidanceContext({title:lines[0],processId:lines[1]?.replace(/^Process: /,''),
    ...(lines[2]?.startsWith('Publication: ') ? {publicationId:lines[2].slice(13),fingerprint:lines[3]?.replace(/^Publication fingerprint: /,'')} : {})});
  const question=value.slice(0,at);
  return source && guidanceQuestion(question,source)===value ? {question,source} : {question:value,source:null};
}
