import { ReflectionTemplate } from './reflection-templates';

/**
 * Turns a chosen template (and the facts behind it) into the text shown to
 * the user. The default returns the reviewed template text unchanged.
 *
 * A future narrator (e.g. the owner's own LLM) can be plugged in here. Its
 * output is always passed through checkLanguage(); if it fails, the reviewed
 * template text is used instead. Facts never include message text.
 */
export interface InsightNarrator {
  readonly name: string;
  narrate(
    template: ReflectionTemplate,
    facts: { fact: string; value: string | number }[],
  ): Promise<string>;
}

export const INSIGHT_NARRATOR = Symbol('INSIGHT_NARRATOR');

export class TemplateNarrator implements InsightNarrator {
  readonly name = 'template';
  narrate(template: ReflectionTemplate): Promise<string> {
    return Promise.resolve(template.text);
  }
}
