export const OPEN_ALLY_EVENT = "platform:open-ally";

export function openAlly() {
  window.dispatchEvent(new Event(OPEN_ALLY_EVENT));
}

export function openAllyGuidance(source: { title: string; processId: string; publicationId?: string; fingerprint?: string }) {
  window.dispatchEvent(new CustomEvent(OPEN_ALLY_EVENT, { detail: { guidance: source } }));
}
