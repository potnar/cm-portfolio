import { longestRide, marathon } from "@/content/off-the-clock";

const WIDTH = 560;
const HEIGHT = 150;

const label = "fill-subtle text-[13px]";

/** Speed for each stretch of the marathon as bars: taller is faster. */
export function MarathonChart() {
  const { speeds, distanceKm } = marathon;
  const max = Math.max(...speeds);
  const step = WIDTH / speeds.length;
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT + 20}`}
      role="img"
      aria-label={`Speed along the ${distanceKm} km course: steady for the first half, then repeated dips where I walked`}
      className="h-auto w-full"
    >
      {speeds.map((speed, index) => {
        const height = (speed / max) * (HEIGHT - 10);
        return (
          <rect
            key={index}
            x={index * step + 1}
            y={HEIGHT - height}
            width={step - 2}
            height={height}
            rx={2}
            className="fill-line"
          />
        );
      })}
      <line
        x1={WIDTH / 2}
        x2={WIDTH / 2}
        y1={0}
        y2={HEIGHT}
        strokeDasharray="4 4"
        className="stroke-border-strong"
      />
      <text x={0} y={HEIGHT + 18} className={label}>
        Start
      </text>
      <text x={WIDTH / 2} y={HEIGHT + 18} textAnchor="middle" className={label}>
        Halfway
      </text>
      <text x={WIDTH} y={HEIGHT + 18} textAnchor="end" className={label}>
        {distanceKm} km
      </text>
    </svg>
  );
}

/** Elevation along the longest ride, as a filled profile. */
export function RideChart() {
  const { altitude, distanceKm } = longestRide;
  const low = 60;
  const high = 150;
  const points = altitude.map((metres, index) => {
    const x = (index / (altitude.length - 1)) * WIDTH;
    const y = HEIGHT - ((metres - low) / (high - low)) * (HEIGHT - 10);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  const line = `M${points.join("L")}`;
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT + 20}`}
      role="img"
      aria-label={`Elevation along the ${distanceKm} km ride, between about ${Math.round(Math.min(...altitude))} and ${Math.round(Math.max(...altitude))} metres above sea level`}
      className="h-auto w-full"
    >
      <path
        d={`${line}L${WIDTH} ${HEIGHT}L0 ${HEIGHT}Z`}
        className="fill-primary"
      />
      <path
        d={line}
        fill="none"
        strokeWidth={2}
        strokeLinejoin="round"
        className="stroke-primary-bright"
      />
      <text x={0} y={HEIGHT + 18} className={label}>
        0 km
      </text>
      <text x={WIDTH} y={HEIGHT + 18} textAnchor="end" className={label}>
        {distanceKm} km
      </text>
    </svg>
  );
}
