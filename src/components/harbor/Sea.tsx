"use client";

import { useEffect, useRef } from "react";
import styles from "./Harbor.module.css";

// A low-resolution, periodic noise field under the map. A few hundred sun
// glints are baked into each tile. No repaint loop is needed when paused.
function water(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width: w, height: h } = canvas;
  let seed = 1976;
  const random = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const field = new Float32Array(w * h);
  for (const [cols, rows, amp] of [[5, 6, 39], [19, 29, 18], [36, 82, 14], [89, 199, 12], [185, 300, 9]]) {
    const values = Float32Array.from({ length: cols * rows }, () => random() - .5);
    for (let j = 0; j < h; j++) {
      const y = j * rows / h, iy = Math.floor(y), dy = y - iy;
      const a = iy * cols, b = ((iy + 1) % rows) * cols;
      for (let i = 0; i < w; i++) {
        const x = (i * cols / w + .62 * Math.sin(j * Math.PI * 12 / h)) + cols;
        const ix = Math.floor(x), dx = x - ix, l = ix % cols, r = (ix + 1) % cols;
        field[j * w + i] += amp * ((1 - dy) * (values[a + l] * (1 - dx) + values[a + r] * dx)
          + dy * (values[b + l] * (1 - dx) + values[b + r] * dx));
      }
    }
  }
  const pixels = ctx.createImageData(w, h);
  for (let k = 0; k < field.length; k++) {
    const light = field[k] + random() * 5 - 2;
    pixels.data[k * 4] = pixels.data[k * 4 + 1] = pixels.data[k * 4 + 2] = light > 0 ? 255 : 0;
    pixels.data[k * 4 + 3] = Math.abs(light) * .94;
  }
  ctx.putImageData(pixels, 0, 0);
  for (let k = 0; k < 320; k++) {
    const x = random() * w, y = random() * h;
    ctx.fillStyle = "rgba(244,255,239," + (.08 + random() * .43) + ")";
    for (let j = 0; j < 2 + random() * 5; j++) {
      ctx.beginPath();
      ctx.ellipse(x + random() * 22, y + random() * 11, 1 + random() * 5, .4 + random() * .55, -.14, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export default function Sea() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (ref.current) water(ref.current); }, []);
  return <div className={styles.sea} aria-hidden="true">
    <canvas ref={ref} width={1000} height={720} />
  </div>;
}

export function SailingBoat() {
  return <svg aria-hidden="true" viewBox="0 0 120 120" className={styles.yacht}>
    <ellipse cx="59" cy="93" rx="48" ry="8" fill="#195768" opacity=".42" transform="rotate(-12 59 93)" />
    <path d="M9 90Q48 91 110 68Q100 85 67 96Q25 108 9 90" fill="#e3b77f" />
    <path d="M10 90Q60 64 110 68Q81 91 10 90" fill="#fff8e0" />
    <path d="M55 82V6" stroke="#614942" strokeWidth="2"/>
    <path d="M52 15L52 73L16 84Q33 64 52 15" fill="#fffdf3"/>
    <path d="M58 10Q63 49 97 62L58 72Z" fill="#fff3ce"/>
    <path d="M58 12L76 15L58 22Z" fill="#ef5529"/>
  </svg>;
}
