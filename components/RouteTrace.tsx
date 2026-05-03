import { decodePolyline, polylineToSvgPath } from "@/lib/polyline";

export default function RouteTrace({
  polyline,
  size = 80,
  className = "",
  strokeColor = "currentColor"
}: {
  polyline: string | null | undefined;
  size?: number;
  className?: string;
  strokeColor?: string;
}) {
  if (!polyline) {
    return (
      <div
        className={`bg-bone-warm border border-ink/10 ${className}`}
        style={{ width: size, height: size * 0.5 }}
        aria-hidden
      />
    );
  }
  const coords = decodePolyline(polyline);
  const path = polylineToSvgPath(coords, size * 2, size);
  if (!path) {
    return <div className={`bg-bone-warm border border-ink/10 ${className}`} style={{ width: size, height: size * 0.5 }} />;
  }
  return (
    <svg
      viewBox={path.viewBox}
      width={size * 2}
      height={size}
      className={className}
      style={{ display: "block" }}
    >
      <path
        d={path.d}
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
