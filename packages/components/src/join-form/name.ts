/** The longest name either server accepts. */
export const NAME_MAX = 12;

/**
 * The name rule both game servers enforce: 1 to 12 characters after trimming, and no control
 * characters (C0, DEL and C1). Characters are counted as code points, so an emoji is one.
 * The table protocol package can replace this one function.
 */
/** How many characters a person sees: code points, so an emoji is one. */
export function nameLength(name: string): number {
  return Array.from(name).length;
}

export function isValidName(name: string): boolean {
  const trimmed = name.trim();
  const length = nameLength(trimmed);
  if (length < 1 || length > NAME_MAX) return false;
  // eslint-disable-next-line no-control-regex
  return !/[\u0000-\u001f\u007f-\u009f]/.test(trimmed);
}
