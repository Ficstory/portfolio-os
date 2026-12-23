import rows from "./shore.json" with { type: "json" };

export type Point = { x: number; y: number };
export type View = Point & { scale: number };

export const docks: Record<string, Point> = {
  school: { x: -1.5, y: 5.25 }, civic: { x: 19.5, y: 1.5 },
  ssafy: { x: 1.5, y: 21 }, fnda: { x: 22.5, y: 19.5 },
  fish: { x: 24.75, y: 2 }, pizza: { x: 17.75, y: 6 },
  hsk: { x: 14.25, y: 15.25 }, survey: { x: -9, y: 12.75 },
  ball: { x: 9.5, y: 21.5 }, seven: { x: 25.25, y: 19.5 }, gs25: { x: 33, y: 16.25 },
};

const units = 4;
const width = 56 * units + 1;
const grid = new Uint8Array(rows.length * width);
rows.forEach((spans, row) => {
  for (let i = 0; i < spans.length; i += 2) {
    grid.fill(1, row * width + spans[i], row * width + spans[i + 1]);
  }
});

const at = (cell: number): Point => ({ x: cell % width / units - 16, y: Math.floor(cell / width) / units - 16 });
const index = (v: number) => Math.round((v + 16) * units);
const cellAt = ({ x, y }: Point) => index(y) * width + index(x);
export const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const between = (a: Point, b: Point, t: number) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });

export function clear(a: Point, b: Point) {
  const steps = Math.ceil(distance(a, b) * units * 3);
  for (let i = 1; i < steps; i++) {
    if (grid[cellAt(between(a, b, i / steps))]) return false;
  }
  return !grid[cellAt(b)];
}

// Flood the connected water only. A click on land snaps to the nearest reachable
// berth, including when changing course partway through a previous voyage.
export function course(from: Point, to: Point) {
  const target = { x: Math.max(-15, Math.min(39, to.x)), y: Math.max(-15, Math.min(27, to.y)) };
  if (clear(from, target)) return [from, target];
  const start = cellAt(from);
  const queue = new Int32Array(grid.length);
  const parent = new Int32Array(grid.length).fill(-1);
  queue[0] = parent[start] = start;
  let best = start, nearest = Infinity, tail = 1;
  const x = index(target.x), y = index(target.y);
  const directions = [-1, 1, width, -width, width+1, width-1, 1-width, -1-width];
  for (let head = 0; head < tail; head++) {
    const cell = queue[head];
    const col = cell % width, row = Math.floor(cell / width);
    const d = (col - x) ** 2 + (row - y) ** 2;
    if (d < nearest) {
      best = cell;
      nearest = d;
      if (!d) break;
    }
    if (!col || col === width - 1 || !row || row === rows.length - 1) continue;
    for (const step of directions) {
      const next = cell + step;
      if (grid[next] || parent[next] !== -1) continue;
      parent[next] = cell;
      queue[tail++] = next;
    }
  }
  const chain = [];
  for (let cell = best; cell !== start; cell = parent[cell]) chain.push(at(cell));
  const path = [from];
  for (let i = chain.length - 1; i >= 0;) {
    let next = 0;
    while (next < i && !clear(path[path.length - 1], chain[next])) next++;
    path.push(chain[next]);
    i = next - 1;
  }
  return path;
}
