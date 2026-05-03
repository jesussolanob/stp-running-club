// Decoder for Google's encoded polyline format (used by Strava).
// Returns array of [lat, lng] pairs.
export function decodePolyline(str: string, precision = 5): [number, number][] {
  if (!str) return [];
  let index = 0;
  let lat = 0;
  let lng = 0;
  const coordinates: [number, number][] = [];
  const factor = Math.pow(10, precision);

  while (index < str.length) {
    let result = 1;
    let shift = 0;
    let b: number;
    do {
      b = str.charCodeAt(index++) - 63 - 1;
      result += b << shift;
      shift += 5;
    } while (b >= 0x1f);
    lat += result & 1 ? ~(result >> 1) : result >> 1;

    result = 1;
    shift = 0;
    do {
      b = str.charCodeAt(index++) - 63 - 1;
      result += b << shift;
      shift += 5;
    } while (b >= 0x1f);
    lng += result & 1 ? ~(result >> 1) : result >> 1;

    coordinates.push([lat / factor, lng / factor]);
  }
  return coordinates;
}

// Project lat/lng coords into a normalized SVG viewBox preserving aspect ratio.
export function polylineToSvgPath(
  coords: [number, number][],
  width = 200,
  height = 100,
  padding = 4
): { d: string; viewBox: string } | null {
  if (coords.length < 2) return null;
  let minLat = Infinity, maxLat = -Infinity, minLng = Infinity, maxLng = -Infinity;
  for (const [la, ln] of coords) {
    if (la < minLat) minLat = la;
    if (la > maxLat) maxLat = la;
    if (ln < minLng) minLng = ln;
    if (ln > maxLng) maxLng = ln;
  }
  const dLat = maxLat - minLat || 1e-6;
  const dLng = maxLng - minLng || 1e-6;
  const innerW = width - padding * 2;
  const innerH = height - padding * 2;
  // Use Mercator-ish: x ∝ lng, y ∝ -lat (north up). Adjust scale to fit while preserving aspect.
  const scale = Math.min(innerW / dLng, innerH / dLat);
  const offsetX = padding + (innerW - dLng * scale) / 2;
  const offsetY = padding + (innerH - dLat * scale) / 2;
  const points = coords.map(([la, ln]) => {
    const x = offsetX + (ln - minLng) * scale;
    const y = offsetY + (maxLat - la) * scale;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });
  const d = "M" + points.join(" L");
  return { d, viewBox: `0 0 ${width} ${height}` };
}
