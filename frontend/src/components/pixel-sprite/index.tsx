import { palette, sprites, type SpriteName } from "@/lib/sprites";

type Props = {
  name: SpriteName;
  className?: string;
  /** Paints the shape in one colour; screens (T) and lights (Y) stay empty. */
  flat?: boolean;
};

export default function PixelSprite({ name, className, flat }: Props) {
  const rows: string[] = sprites[name];
  const paths = new Map<string, string>();
  rows.forEach((row, y) => {
    // Runs of the same colour become one rectangle.
    for (const run of row.matchAll(/([^.])\1*/g)) {
      if (flat && "TY".includes(run[1])) continue;
      const color = flat ? "currentColor" : palette[run[1]];
      const rect = `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`;
      paths.set(color, (paths.get(color) ?? "") + rect);
    }
  });
  return (
    <svg
      className={className}
      viewBox={`0 0 ${rows[0].length} ${rows.length}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {[...paths].map(([color, d]) => (
        <path key={color} d={d} fill={color} />
      ))}
    </svg>
  );
}
