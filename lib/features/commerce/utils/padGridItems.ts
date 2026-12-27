export function padGridItems<T>(
  items: readonly T[],
  columns: number,
): Array<T | null> {
  if (items.length === 0 || columns <= 1) {
    return [...items];
  }

  const remainder = items.length % columns;
  if (remainder === 0) {
    return [...items];
  }

  const paddingCount = columns - remainder;
  return [...items, ...Array<null>(paddingCount).fill(null)];
}
