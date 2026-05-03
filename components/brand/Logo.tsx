type LogoProps = {
  color?: string;
  className?: string;
};

export function LogoWordmark({ color = "currentColor", className }: LogoProps) {
  return (
    <svg
      viewBox="0 0 600 360"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      style={{ overflow: "visible", display: "block" }}
    >
      <g fill={color}>
        <text
          x="300"
          y="195"
          textAnchor="middle"
          fontFamily="Archivo, sans-serif"
          fontWeight="900"
          fontSize="240"
          letterSpacing="-12"
        >
          STP
        </text>
        <text
          x="300"
          y="252"
          textAnchor="middle"
          fontFamily="Archivo, sans-serif"
          fontWeight="700"
          fontSize="38"
          letterSpacing="6"
        >
          RUNNING CLUB
        </text>
        <line x1="60" y1="285" x2="540" y2="285" stroke={color} strokeWidth="2" />
        <text
          x="300"
          y="312"
          textAnchor="middle"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="500"
          fontSize="18"
          letterSpacing="3"
        >
          ESTD 2026 · CCS, VZLA
        </text>
      </g>
    </svg>
  );
}

export function LogoCrest({ color = "currentColor", className }: LogoProps) {
  return (
    <svg
      viewBox="0 0 400 400"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      style={{ display: "block" }}
    >
      <circle cx="200" cy="200" r="190" fill="none" stroke={color} strokeWidth="4" />
      <circle cx="200" cy="200" r="178" fill="none" stroke={color} strokeWidth="1" />
      <defs>
        <path id="topArc" d="M 50 200 A 150 150 0 0 1 350 200" fill="none" />
        <path id="botArc" d="M 60 200 A 140 140 0 0 0 340 200" fill="none" />
      </defs>
      <text fill={color} fontFamily="Archivo, sans-serif" fontWeight="700" fontSize="22" letterSpacing="6">
        <textPath href="#topArc" startOffset="50%" textAnchor="middle">
          RUNNING CLUB · CARACAS
        </textPath>
      </text>
      <text fill={color} fontFamily="JetBrains Mono, monospace" fontWeight="500" fontSize="16" letterSpacing="4">
        <textPath href="#botArc" startOffset="50%" textAnchor="middle">
          SUCCESS THROUGH PASSION
        </textPath>
      </text>
      <text
        x="200"
        y="195"
        textAnchor="middle"
        fill={color}
        fontFamily="Archivo, sans-serif"
        fontWeight="900"
        fontSize="120"
        letterSpacing="-8"
      >
        STP
      </text>
      <text
        x="200"
        y="235"
        textAnchor="middle"
        fill={color}
        fontFamily="Archivo, sans-serif"
        fontWeight="600"
        fontSize="20"
        letterSpacing="8"
      >
        ESTD · 2026
      </text>
      {[0, 90, 180, 270].map(deg => (
        <line
          key={deg}
          x1="200"
          y1="14"
          x2="200"
          y2="26"
          stroke={color}
          strokeWidth="3"
          transform={`rotate(${deg} 200 200)`}
        />
      ))}
    </svg>
  );
}

export function LogoLockup({ color = "currentColor", className }: LogoProps) {
  return (
    <svg
      viewBox="0 0 800 240"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      style={{ display: "block" }}
    >
      <g fill={color}>
        <text x="0" y="180" fontFamily="Archivo, sans-serif" fontWeight="900" fontSize="220" letterSpacing="-14">
          STP
        </text>
        <line x1="370" y1="40" x2="370" y2="200" stroke={color} strokeWidth="2" />
        <text x="395" y="78" fontFamily="Archivo, sans-serif" fontWeight="800" fontSize="46" letterSpacing="-1">
          RUNNING
        </text>
        <text x="395" y="124" fontFamily="Archivo, sans-serif" fontWeight="800" fontSize="46" letterSpacing="-1">
          CLUB
        </text>
        <line x1="395" y1="148" x2="730" y2="148" stroke={color} strokeWidth="1" opacity="0.5" />
        <text x="395" y="172" fontFamily="JetBrains Mono, monospace" fontWeight="500" fontSize="16" letterSpacing="3">
          CCS · VZLA · ESTD 2026
        </text>
        <text
          x="395"
          y="200"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="500"
          fontSize="14"
          letterSpacing="3"
          opacity="0.7"
        >
          10.4806° N · 66.9036° W
        </text>
      </g>
    </svg>
  );
}

export function LogoMotto({ color = "currentColor", accent, className }: LogoProps & { accent?: string }) {
  const a = accent ?? color;
  return (
    <svg
      viewBox="0 0 700 380"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      style={{ display: "block" }}
    >
      <g fill={color}>
        <text
          x="350"
          y="40"
          textAnchor="middle"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="500"
          fontSize="16"
          letterSpacing="6"
        >
          ACHIEVING
        </text>
        <text
          x="350"
          y="135"
          textAnchor="middle"
          fontFamily="Archivo, sans-serif"
          fontWeight="900"
          fontSize="120"
          letterSpacing="-4"
        >
          SUCCESS
        </text>
        <text
          x="350"
          y="190"
          textAnchor="middle"
          fontFamily="Archivo, sans-serif"
          fontWeight="600"
          fontSize="40"
          letterSpacing="14"
          fontStyle="italic"
        >
          THROUGH
        </text>
        <text
          x="350"
          y="290"
          textAnchor="middle"
          fontFamily="Archivo, sans-serif"
          fontWeight="900"
          fontSize="120"
          letterSpacing="-4"
          fill={a}
        >
          PASSION
        </text>
        <line x1="100" y1="320" x2="600" y2="320" stroke={color} strokeWidth="1" />
        <text
          x="350"
          y="350"
          textAnchor="middle"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="500"
          fontSize="16"
          letterSpacing="6"
        >
          STP RUNNING CLUB · CCS · ESTD 2026
        </text>
      </g>
    </svg>
  );
}

export function LogoMonogram({ color = "currentColor", className }: LogoProps) {
  return (
    <svg
      viewBox="0 0 240 200"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      style={{ display: "block", overflow: "visible" }}
    >
      <text
        x="120"
        y="138"
        textAnchor="middle"
        fill={color}
        fontFamily="Archivo, sans-serif"
        fontWeight="900"
        fontSize="120"
        letterSpacing="-6"
      >
        STP
      </text>
    </svg>
  );
}

export function AvilaSilhouette({ color = "currentColor", className }: LogoProps) {
  return (
    <svg
      viewBox="0 0 800 120"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      className={className}
      width="100%"
      height="100%"
      style={{ display: "block" }}
    >
      <path
        d={`M 0 120 L 0 80
            L 40 75 L 90 60 L 130 65 L 180 45 L 230 50
            L 280 30 L 340 20 L 380 10 L 430 25 L 480 15
            L 530 35 L 580 50 L 630 40 L 680 55
            L 730 65 L 800 70 L 800 120 Z`}
        fill={color}
      />
    </svg>
  );
}
