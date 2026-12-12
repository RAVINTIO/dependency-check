/**
 * The characters that a report or a reason never shows as they are (ADR-0014).
 * It covers control, format, surrogate, and line or paragraph separator
 * characters, and the fillers and selectors that render as nothing.
 */
export const HIDDEN_CHARS =
  /[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}͏ᅟᅠ឴឵᠋-᠏⠀ㅤ︀-️ﾠ\u{e0100}-\u{e01ef}]/gu;
