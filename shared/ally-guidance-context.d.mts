export type GuidanceContext = { title: string; processId: string; publicationId?: string; fingerprint?: string };
export function allyGuidanceContext(value: unknown): GuidanceContext | null;
export function guidanceQuestion(question: string, source: GuidanceContext): string;
export function guidanceQuestionParts(value: string): {question: string; source: GuidanceContext | null};
export function proformaPublicationLink(href: unknown): string | null;
