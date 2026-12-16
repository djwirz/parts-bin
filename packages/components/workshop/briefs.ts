/** Reads the front matter of a component brief (packages/components/briefs/<name>.md). */
export const STATUSES = ['proposed', 'prototype', 'stable', 'adopted'] as const;
export type Status = (typeof STATUSES)[number];

export interface Brief {
  component: string;
  tag: string;
  status: Status;
}

export function parseBrief(text: string): Brief | undefined {
  const match = /^---\n([\s\S]*?)\n---/.exec(text);
  if (!match) return undefined;
  const fields = new Map<string, string>();
  for (const line of (match[1] ?? '').split('\n')) {
    const [key, ...rest] = line.split(':');
    if (key) fields.set(key.trim(), rest.join(':').trim());
  }
  const component = fields.get('component');
  const tag = fields.get('tag');
  const status = fields.get('status');
  if (!component || !tag || !status) return undefined;
  if (!(STATUSES as readonly string[]).includes(status)) return undefined;
  return { component, tag, status: status as Status };
}
