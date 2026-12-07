/** Default business name. The live name is editable in /admin. */
export const DEFAULT_NAME = 'JTHAULING2LLC';

/** Replaces the {{name}} placeholder used throughout site copy. */
export function withName(text: string, name: string): string {
  return text.replace(/\{\{name\}\}/g, name);
}
