
// Mandala: three rings of 12 lotus petals, drawn with currentColor
export function Mandala({ className }) {
  return (
    <svg
      className={className}
      viewBox="-50 -50 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth=".6"
      aria-hidden="true"
    >
      {[0, 1, 2].map((r) => (
        <g key={r} transform={`rotate(${r * 7})`}>
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              transform={`rotate(${i * 30})`}
              d={`M0 -${14 + r * 10} Q${6 + r * 2} -${20 + r * 10} 0 -${32 + r * 5} Q-${6 + r * 2} -${20 + r * 10} 0 -${14 + r * 10}Z`}
            />
          ))}
        </g>
      ))}

      <circle r="4" />
      <circle r="46" />
      <circle r="49" strokeDasharray="1 3" />
    </svg>
  );
}
