/**
 * Splits a 1D list into vertical columns for a multi-row horizontal FlatList
 * (React Native FlatList does not allow combining horizontal={true} with numColumns).
 *
 * Items fill row-major across columns so the top row reads left-to-right
 * (indices 0..columnCount-1) and the next row reads left-to-right below it.
 */
export function splitIntoColumns<T>(items: readonly T[], rows = 2): T[][] {
  if (items.length === 0 || rows <= 0) {
    return [];
  }

  const columnCount = Math.ceil(items.length / rows);
  const columns: T[][] = [];

  for (let col = 0; col < columnCount; col += 1) {
    const columnItems: T[] = [];
    for (let row = 0; row < rows; row += 1) {
      const item = items[col + row * columnCount];
      if (item !== undefined) {
        columnItems.push(item);
      }
    }
    columns.push(columnItems);
  }

  return columns;
}
