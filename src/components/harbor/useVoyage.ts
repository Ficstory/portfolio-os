import { useLayoutEffect, useRef } from "react";
import { between, course, distance, docks, mix, type Point, type View } from "./navigation";

const elevation = Math.sin(Math.PI / 5);
const ease = (t: number) => t * t * (3 - 2 * t);
const bearing = (a: Point, b: Point) => Math.atan2((b.y - a.y) / elevation, b.x - a.x);
const translate = (p: Point) => "translate3d(" + p.x + "em," + p.y + "em,0)";

function plan(from: Point, target: Point, started: number, instant: boolean) {
  const route = course(from, target);
  const lengths = route.map((p, i) => i ? distance(route[i-1], p) : 0);
  const length = lengths.reduce((a, b) => a + b, 0);
  const duration = instant || !length ? 0 : Math.min(2950, 560 + 85 * length);
  return { target, route, lengths, length, started, duration };
}

// The map and the ship share a clock. Keep the live pose between voyages so
// another click can redirect both without a jump or a queued animation.
export function useVoyage(view: View, target: Point, ready: boolean, paused: boolean, dragging: boolean, sheet: boolean) {
  const world = useRef<HTMLDivElement>(null);
  const vessel = useRef<HTMLDivElement>(null);
  const ripple = useRef<HTMLDivElement>(null);
  const camera = useRef<View | null>(null);
  const boat = useRef({ point: docks.school, angle: Math.PI / 9 });
  const trip = useRef<ReturnType<typeof plan> | null>(null);
  const { x, y, scale } = view;

  useLayoutEffect(() => {
    const scene = world.current, ship = vessel.current, mark = ripple.current;
    if (!ready || !scene || !ship || !mark) return;
    const end = { x, y, scale };
    const start = camera.current ?? end;
    const started = performance.now();
    const sail = trip.current?.target !== target;
    const instant = !camera.current || paused;
    if (!trip.current || sail) trip.current = plan(boat.current.point, target, started, instant);
    const voyage = trip.current;
    if (paused) voyage.duration = 0;
    const { route, lengths, length } = voyage;
    const from = boat.current.point;
    const destination = route[route.length - 1];
    const remainingTime = Math.max(0, voyage.started + voyage.duration - started);
    const followSheet = sheet && !dragging && remainingTime > 0;
    const flightTime = (sail || followSheet) && remainingTime > 0 ? remainingTime : 620;
    const duration = instant || dragging ? 0 : flightTime;
    mark.style.transform = translate(destination);
    ship.dataset.sailing = mark.dataset.active = String(started < voyage.started + voyage.duration && length > .12);
    let last = started, raf = 0, frame = -1;

    const draw = (now: number) => {
      const t = duration ? Math.max(0, Math.min(1, (now - started) / duration)) : 1;
      const progress = voyage.duration ? ease(Math.min(1, (now - voyage.started) / voyage.duration)) : 1;
      let point = route[0];
      if (length) {
        let remaining = progress * length;
        let leg = 1;
        while (leg < lengths.length - 1 && remaining > lengths[leg]) remaining -= lengths[leg++];
        point = between(route[leg-1], route[leg], remaining / (lengths[leg] || 1));
        const turn = bearing(route[leg-1], route[leg]) - boat.current.angle;
        const limit = (now - last) * .013;
        const delta = Math.atan2(Math.sin(turn), Math.cos(turn));
        boat.current.angle += instant ? delta : Math.min(limit, Math.max(-limit, delta));
      }
      last = now;
      boat.current.point = point;
      ship.style.transform = translate(point);
      const heading = (Math.round(boat.current.angle * 18 / Math.PI) % 36 + 36) % 36;
      if (heading !== frame) {
        frame = heading;
        ship.style.setProperty("--column", heading % 6 * 20 + "%");
        ship.style.setProperty("--row", Math.floor(heading / 6) * 20 + "%");
        ship.style.setProperty("--bearing", heading * 10 + "deg");
      }
      // Follow bends in the channel, pulling out slightly on long crossings.
      const straight = sail ? between(from, destination, progress) : point;
      const focus = between(start, end, ease(t));
      const zoom = mix(start.scale, scale, ease(t)) / (1 + (sail ? Math.min(1.15, length / 38) : 0) * Math.sin(Math.PI * progress));
      const v = { x: focus.x + point.x - straight.x, y: focus.y + point.y - straight.y, scale: zoom };
      if (followSheet) {
        // On resize the ship keeps its original clock. Reframe only the
        // remaining crossing, interpolating screen offsets above the sheet.
        const offsetX = mix((from.x - start.x) * start.scale, (destination.x - x) * scale, ease(t));
        const offsetY = mix((from.y - start.y) * start.scale, (destination.y - y) * scale, ease(Math.min(1, t * 5)));
        v.x = point.x - offsetX / zoom;
        v.y = point.y - offsetY / zoom;
      }
      camera.current = v;
      scene.style.fontSize = (t === 1 ? scale : start.scale) + "px";
      scene.style.transform = "translate3d(" + (-v.x * zoom) + "px," + (-v.y * zoom) + "px,0) scale(" + (t === 1 ? 1 : zoom / start.scale) + ")";
      if (progress === 1) ship.dataset.sailing = mark.dataset.active = "false";
      if (t < 1 || progress < 1) raf = requestAnimationFrame(draw);
    };
    draw(started);
    return () => cancelAnimationFrame(raf);
  }, [x, y, scale, paused, dragging, ready, target, sheet]);

  return { world, vessel, ripple, camera };
}
