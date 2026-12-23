const RING_SIZE_CHART = [
  { size: 7, diameter: 17.9, perimeter: 55 },
  { size: 8, diameter: 18.3, perimeter: 57.5 },
  { size: 9, diameter: 19.2, perimeter: 60 },
  { size: 10, diameter: 20.0, perimeter: 62.8 },
  { size: 11, diameter: 20.9, perimeter: 65.4 },
  { size: 12, diameter: 21.6, perimeter: 67.8 },
  { size: 13, diameter: 22.4, perimeter: 70.4 },
  { size: 14, diameter: 23.0, perimeter: 73 },
];

const getRingMeasurement = (size: string | number, key: 'diameter' | 'perimeter'): string | null => {
  const numericSize = Number(String(size).trim().replace(/^US\s*/i, ''));
  if (!Number.isFinite(numericSize) || numericSize < 7 || numericSize > 14 || (numericSize * 2) % 1 !== 0) return null;
  const exact = RING_SIZE_CHART.find((row) => row.size === numericSize);
  if (exact) return Number(exact[key]).toFixed(1);
  const lower = Math.floor(numericSize);
  const lowerRow = RING_SIZE_CHART.find((row) => row.size === lower);
  const upperRow = RING_SIZE_CHART.find((row) => row.size === lower + 1);
  if (!lowerRow || !upperRow) return null;
  return ((lowerRow[key] + upperRow[key]) / 2).toFixed(1);
};

export const getRingInnerDiameterMm = (size: string | number): string | null =>
  getRingMeasurement(size, 'diameter');

export const getRingPerimeterMm = (size: string | number): string | null =>
  getRingMeasurement(size, 'perimeter');

export const formatRingSizeLabel = (size: string | number): string => {
  const label = String(size).trim();
  const diameter = getRingInnerDiameterMm(label);
  return diameter ? `${label} (${diameter} mm)` : label;
};

/** Adds chart inner diameters to numeric size lists while keeping their source values intact. */
export const formatRingSizeList = (text: string): string =>
  String(text || '').replace(/(^|[,;\s])(\d+(?:\.5)?)(?=\s*(?:\(Out of stock\))?(?:[,;|]|$))/g, (match, prefix: string, size: string) => {
    const diameter = getRingInnerDiameterMm(size);
    return diameter ? `${prefix}${size} (${diameter} mm)` : match;
  });
