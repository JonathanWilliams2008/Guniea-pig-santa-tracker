import type { NewsContext } from '../../types';

/** Substitutes `{variable}` placeholders in a template string from a context object. An unmatched placeholder is removed rather than left literal. */
export function fillTemplate(template: string, context: NewsContext): string {
  return template.replace(/\{(\w+)\}/g, (_match, key: string) => {
    const value = context[key];
    return value === undefined ? '' : String(value);
  });
}
