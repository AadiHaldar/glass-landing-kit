/**
 * Add once to <head> in the root layout so the hidden start state of `Reveal` only applies when script runs:
 *   <script dangerouslySetInnerHTML={{ __html: JS_FLAG }} />
 * Without it, content is simply visible (no animation), never stuck hidden.
 * This file is deliberately NOT a client module, so a server layout can import the string.
 */
export const JS_FLAG = "document.documentElement.classList.add('gl-js')";
