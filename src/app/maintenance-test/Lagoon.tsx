"use client";

import { useEffect, useRef } from "react";

type Float = {
  x: number; y: number; homeX: number; homeY: number;
  vx: number; vy: number; angle: number; spin: number; delay: number;
  sprite: HTMLCanvasElement; submerged: HTMLCanvasElement;
};
type Ripple = { x: number; y: number; age: number; strength: number };

const TAU = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function roundedPolygon(ctx: CanvasRenderingContext2D, points: number[][], radius: number) {
  const last = points[points.length - 1];
  ctx.moveTo((last[0] + points[0][0]) / 2, (last[1] + points[0][1]) / 2);
  points.forEach((point, index) => {
    const next = points[(index + 1) % points.length];
    ctx.arcTo(point[0], point[1], next[0], next[1], radius);
  });
  ctx.closePath();
}

function makeDigit(zero: boolean, underwater = false) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 684;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(2, 2);
  ctx.translate(23, 16);
  ctx.transform(1, 0, -0.16, 1, 27, 0);
  const shape = () => {
    ctx.beginPath();
    if (zero) {
      ctx.ellipse(96, 148, 83, 146, 0, 0, TAU);
      ctx.moveTo(145, 148);
      ctx.ellipse(96, 148, 49, 112, 0, 0, TAU, true);
    } else {
      roundedPolygon(ctx, [[124, 2], [160, 2], [160, 178], [201, 178], [201, 211], [160, 211], [160, 294], [125, 294], [125, 211], [8, 211], [8, 179]], 3.5);
      roundedPolygon(ctx, [[125, 55], [125, 178], [45, 178]], 2.5);
    }
  };
  // Layered extrusion supplies real edges and an interior wall to the zero.
  for (let depth = 7; depth > 0; depth -= 1) {
    ctx.save();
    ctx.translate(depth * 0.76, depth * 0.57);
    shape();
    ctx.fillStyle = depth > 4 ? "#bccfc6" : "#e0e5d8";
    ctx.fill("evenodd");
    ctx.restore();
  }
  shape();
  const face = ctx.createLinearGradient(10, 0, 196, 290);
  face.addColorStop(0, "#ffffff");
  face.addColorStop(0.35, "#fffef0");
  face.addColorStop(0.7, "#f4f3e5");
  face.addColorStop(1, "#dfe9dc");
  ctx.fillStyle = face;
  ctx.fill("evenodd");
  ctx.lineWidth = 2.3;
  ctx.strokeStyle = "rgba(255,255,246,.86)";
  ctx.stroke();
  ctx.save();
  ctx.clip("evenodd");
  const sheen = ctx.createLinearGradient(0, 0, 100, 200);
  sheen.addColorStop(0, "rgba(255,255,255,.65)");
  sheen.addColorStop(0.48, "rgba(255,255,255,0)");
  sheen.addColorStop(1, "rgba(83,109,91,.09)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 230, 320);
  ctx.restore();
  if (underwater) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-atop";
    const tint = ctx.createLinearGradient(0, 0, 0, canvas.height);
    tint.addColorStop(0, "rgba(112,226,228,.36)");
    tint.addColorStop(1, "rgba(75,195,205,.52)");
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  return canvas;
}

export default function Lagoon() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvasRef.current;
    const context = element?.getContext("2d", { alpha: true });
    if (!element || !context) return;
    const canvas = element;
    const ctx = context;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = media.matches;
    let width = 1, height = 1, digitWidth = 1, digitHeight = 1, waterY = 1;
    let time = 0, last = 0, raf = 0, disposed = false;
    let drag: { index: number; id: number; offsetX: number; offsetY: number; lastX: number; lastY: number; stamp: number } | null = null;
    let stirId: number | null = null;
    let lastTrail = 0;
    const waves = new Float32Array(91);
    const speeds = new Float32Array(91);
    const ripples: Ripple[] = [];
    const seam = document.createElement("canvas");
    const seamCtx = seam.getContext("2d");
    const backdrop = canvas.parentElement?.querySelector("img");
    let seamReady = false;
    const cacheSeam = () => {
      if (!seamCtx || !backdrop?.complete || !backdrop.naturalWidth) return;
      seam.width = Math.ceil(width);
      seam.height = 96;
      const scale = Math.max(width / backdrop.naturalWidth, height / backdrop.naturalHeight);
      const offsetX = (width - backdrop.naturalWidth * scale) * 0.5;
      const offsetY = (height - backdrop.naturalHeight * scale) * 0.3672;
      seamCtx.drawImage(backdrop, offsetX, offsetY - waterY + 48,
        backdrop.naturalWidth * scale, backdrop.naturalHeight * scale);
      seamReady = true;
      draw();
    };
    const floats: Float[] = [false, true, false].map((zero, index) => ({
      x: 0, y: 0, homeX: 0, homeY: 0, vx: 0, vy: 0, angle: 0, spin: 0,
      delay: 0.08 + index * 0.17,
      sprite: makeDigit(zero), submerged: makeDigit(zero, true),
    }));

    const disturb = (x: number, amount: number) => {
      if (reduced) return;
      const index = clamp(Math.round(x / width * (waves.length - 1)), 2, waves.length - 3);
      for (let j = -2; j <= 2; j++) speeds[index + j] += amount * (1 - Math.abs(j) / 3);
    };
    const splash = (x: number, y: number, strength = 1) => {
      if (reduced) return;
      ripples.push({ x, y, age: 0, strength: clamp(strength, 0.3, 1.6) });
      if (ripples.length > 16) ripples.shift();
      disturb(x, -strength * 68);
    };
    const lineY = (x: number) => {
      const at = clamp(x / width * (waves.length - 1), 0, waves.length - 1);
      const i = Math.floor(at);
      return waterY + Math.sin(x * 0.009 + time * 0.72) * 4.8 + Math.sin(x * 0.024 - time * 0.8) * 1.6
        + waves[i] * (1 - at + i) + waves[Math.min(i + 1, waves.length - 1)] * (at - i);
    };
    const waterPath = (above = false) => {
      ctx.beginPath();
      ctx.moveTo(0, above ? 0 : height);
      ctx.lineTo(0, lineY(0));
      for (let x = 0; x <= width + 8; x += 8) ctx.lineTo(x, lineY(x));
      ctx.lineTo(width, above ? 0 : height);
      ctx.closePath();
    };
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const oldWidth = width, oldHeight = height;
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.65);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      waterY = height * 0.3672;
      digitHeight = Math.min(height * 0.32, width * 0.31);
      digitWidth = digitHeight * 512 / 684;
      const spacing = digitWidth * 1.02;
      floats.forEach((digit, index) => {
        digit.homeX = width / 2 + (index - 1) * spacing;
        digit.homeY = waterY - digitHeight * 0.015;
        digit.x = oldWidth > 1 ? digit.x * width / oldWidth : digit.homeX;
        digit.y = oldHeight > 1 ? digit.y * height / oldHeight : reduced ? digit.homeY : -digitHeight * (0.55 + index * 0.12);
        if (oldHeight <= 1 && !reduced) digit.angle = (index - 1) * 0.11;
        digit.vx = digit.vy = 0;
      });
      cacheSeam();
      draw();
    };

    function drawDigit(digit: Float, underwater: boolean) {
      ctx.save();
      ctx.translate(digit.x, digit.y);
      ctx.rotate(digit.angle);
      if (underwater) {
        // A few image strips refract independently; sprite pixels are cached.
        const strip = 14;
        for (let y = 0; y < 684; y += strip) {
          const rows = Math.min(strip, 684 - y);
          const offset = reduced ? 0 : Math.sin(y * 0.031 + time * 1.6 + digit.x * 0.01) * 1.5;
          ctx.drawImage(digit.submerged, 0, y, 512, rows,
            -digitWidth / 2 + offset, -digitHeight / 2 + y / 684 * digitHeight, digitWidth, rows / 684 * digitHeight + 0.3);
        }
      } else {
        ctx.drawImage(digit.sprite, -digitWidth / 2, -digitHeight / 2, digitWidth, digitHeight);
      }
      ctx.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      if (seamReady) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, waterY - 26, width, 54);
        ctx.clip();
        // Warp only a cached strip of our own backdrop, keeping the sky transparent.
        for (let x = 0; x < width; x += 8) {
          const columns = Math.min(8, width - x);
          ctx.drawImage(seam, x, 0, columns, 96, x, waterY - 48 + lineY(x) - waterY, columns + 0.3, 96);
        }
        ctx.restore();
      }
      ctx.save();
      waterPath();
      ctx.clip();
      const water = ctx.createLinearGradient(0, waterY, 0, height);
      water.addColorStop(0, "rgba(11,169,181,.22)");
      water.addColorStop(0.035, "rgba(24,182,187,.13)");
      water.addColorStop(0.27, "rgba(19,177,185,.045)");
      water.addColorStop(1, "rgba(42,190,173,.015)");
      ctx.fillStyle = water;
      ctx.fillRect(0, waterY - 70, width, height);
      const surface = ctx.createLinearGradient(0, waterY - 8, 0, waterY + 28);
      surface.addColorStop(0, "rgba(185,255,249,0)");
      surface.addColorStop(0.32, "rgba(122,245,238,.32)");
      surface.addColorStop(0.6, "rgba(37,211,216,.14)");
      surface.addColorStop(1, "rgba(59,215,217,0)");
      ctx.fillStyle = surface;
      ctx.fillRect(0, waterY - 9, width, 39);

      // The bottom stays optically clear so the scenic seabed remains visible.
      floats.forEach(digit => {
        ctx.save();
        ctx.translate(digit.x + 16, digit.y + digitHeight * 0.67);
        ctx.scale(1, 0.18);
        const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, digitWidth * 0.68);
        shadow.addColorStop(0, "rgba(6,78,87,.20)");
        shadow.addColorStop(1, "rgba(6,78,87,0)");
        ctx.fillStyle = shadow;
        ctx.beginPath();
        ctx.arc(0, 0, digitWidth * 0.68, 0, TAU);
        ctx.fill();
        ctx.restore();
      });

      ctx.lineCap = "round";
      for (let k = 0; k < 26; k++) {
        const z = k / 25;
        const y = waterY + 7 + Math.pow(z, 1.9) * height * 0.62;
        const spread = 19 + z * 92;
        ctx.beginPath();
        for (let x = -50; x <= width + 50; x += 12) {
          const bend = Math.sin(x / spread + time * 0.45 + k * 1.76) * (1 + z * 5);
          if (x === -50) ctx.moveTo(x, y + bend); else ctx.lineTo(x, y + bend);
        }
        ctx.strokeStyle = `rgba(234,255,241,${0.11 * (1 - z)})`;
        ctx.lineWidth = 0.7 + z * 0.6;
        ctx.stroke();
      }
      floats.forEach(digit => drawDigit(digit, true));

      // Soft, broken caustics give the submerged faces sunlight and depth.
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const x = width * ((i * 0.173 + 0.08) % 1);
        const y = waterY + height * (0.08 + ((i * 0.071) % 0.47));
        ctx.beginPath();
        ctx.ellipse(x + Math.sin(time * 0.3 + i) * 7, y, width * 0.043, height * 0.008, -0.15, 0.2, 2.8);
        ctx.strokeStyle = "rgba(208,255,233,.12)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
      for (let i = 0; i < 7; i++) {
        const speed = 0.009 + (i % 3) * 0.003;
        const phase = (i * 0.167 + time * speed) % 1.2;
        const x = (phase - 0.1) * width;
        const y = waterY + height * (0.10 + (i % 4) * 0.058) + Math.sin(time * 0.65 + i) * 5;
        const size = Math.max(3.7, Math.min(width, height) * (0.008 + (i % 2) * 0.0015));
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(time * 0.8 + i) * 0.08);
        ctx.fillStyle = ["#e6ac47", "#e88053", "#e7b94d", "#d6795a"][i % 4];
        ctx.beginPath();
        ctx.ellipse(0, 0, size, size * 0.47, -0.12, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-size * 0.65, 0);
        ctx.lineTo(-size * 1.55, -size * 0.6);
        ctx.lineTo(-size * 1.48, size * 0.55);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(87,81,48,.7)";
        ctx.beginPath(); ctx.arc(size * 0.54, -size * 0.08, size * 0.07, 0, TAU); ctx.fill();
        ctx.restore();
      }
      ripples.forEach(ripple => {
        const progress = ripple.age / 1.8;
        ctx.beginPath();
        ctx.ellipse(ripple.x, ripple.y, 9 + progress * 100 * ripple.strength, 2 + progress * 18 * ripple.strength, 0, 0, TAU);
        ctx.strokeStyle = `rgba(237,255,248,${(1 - progress) * 0.55})`;
        ctx.lineWidth = 1 - progress * 0.6;
        ctx.stroke();
        if (ripple.age < 0.42) {
          for (let j = 0; j < 5; j++) {
            const phase = (j + 0.5) / 5 * Math.PI;
            const dx = Math.cos(phase) * ripple.age * 72 * ripple.strength;
            const dy = -Math.sin(phase) * ripple.age * 83 * ripple.strength + ripple.age * ripple.age * 180;
            ctx.fillStyle = `rgba(248,255,247,${(1 - ripple.age / 0.42) * 0.75})`;
            ctx.beginPath();
            ctx.ellipse(ripple.x + dx, ripple.y + dy, 1.1, 2.1, phase, 0, TAU);
            ctx.fill();
          }
        }
      });
      ctx.restore();

      ctx.save();
      waterPath(true);
      ctx.clip();
      floats.forEach(digit => drawDigit(digit, false));
      ctx.restore();

      // This narrow continuous highlight is the air/water boundary.
      ctx.beginPath();
      for (let x = 0; x <= width + 4; x += 4) {
        if (x === 0) ctx.moveTo(x, lineY(x)); else ctx.lineTo(x, lineY(x));
      }
      ctx.strokeStyle = "rgba(234,255,246,.84)";
      ctx.lineWidth = 1.55;
      ctx.stroke();
      ctx.beginPath();
      for (let x = 0; x <= width + 8; x += 8) {
        if (x === 0) ctx.moveTo(x, lineY(x) + 3); else ctx.lineTo(x, lineY(x) + 3);
      }
      ctx.strokeStyle = "rgba(14,129,144,.25)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      floats.forEach((digit, index) => {
        if (Math.abs(digit.y - waterY) > digitHeight * 0.54) return;
        ctx.save();
        ctx.translate(digit.x, lineY(digit.x) + 2);
        ctx.beginPath();
        ctx.ellipse(0, 0, digitWidth * 0.44, 3.5 + Math.sin(time + index) * 0.6, 0, 0.12, Math.PI - 0.12);
        ctx.strokeStyle = "rgba(247,255,239,.77)";
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.restore();
      });
      canvas.dataset.ready = "true";
    }

    const tick = (stamp: number) => {
      raf = 0;
      if (disposed || document.hidden || reduced) return;
      const dt = Math.min(last ? (stamp - last) / 1000 : 1 / 60, 1 / 30);
      last = stamp;
      time += dt;
      for (let i = 1; i < waves.length - 1; i++) {
        speeds[i] += ((waves[i - 1] + waves[i + 1] - waves[i] * 2) * 110 - waves[i] * 18) * dt;
        speeds[i] *= Math.exp(-3.6 * dt);
      }
      for (let i = 1; i < waves.length - 1; i++) waves[i] = clamp(waves[i] + speeds[i] * dt, -18, 18);
      floats.forEach((digit, index) => {
        if (drag?.index === index || time < digit.delay) return;
        const bob = Math.sin(time * 1.15 + index * 1.7) * Math.min(4.2, height * 0.005);
        digit.vx += ((digit.homeX - digit.x) * 8 - digit.vx * 3.4) * dt;
        const swell = lineY(digit.x) - waterY;
        digit.vy += ((digit.homeY + swell + bob - digit.y) * 13 - digit.vy * 3.8) * dt;
        const wasAbove = digit.y < waterY;
        digit.x += digit.vx * dt;
        digit.y += digit.vy * dt;
        digit.x = clamp(digit.x, digitWidth * 0.4, width - digitWidth * 0.4);
        digit.y = clamp(digit.y, -digitHeight, height * 0.7);
        const slope = (lineY(digit.x + 16) - lineY(digit.x - 16)) / 32;
        const aim = (index === 1 ? 0.04 : 0.13) + clamp(slope, -0.22, 0.22) * 0.55;
        digit.spin += ((aim - digit.angle) * 9 - digit.spin * 3.9) * dt;
        digit.angle += digit.spin * dt;
        if (wasAbove && digit.y >= waterY && Math.abs(digit.vy) > 48) splash(digit.x, waterY + 3, Math.abs(digit.vy) / 190);
      });
      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].age += dt;
        if (ripples[i].age >= 1.8) ripples.splice(i, 1);
      }
      draw();
      raf = requestAnimationFrame(tick);
    };
    const resume = () => {
      if (!raf && !disposed && !document.hidden && !reduced) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    const position = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };
    const hit = (x: number, y: number) => {
      for (let i = floats.length - 1; i >= 0; i--) {
        const digit = floats[i];
        const dx = x - digit.x, dy = y - digit.y;
        const localX = dx * Math.cos(digit.angle) + dy * Math.sin(digit.angle);
        const localY = -dx * Math.sin(digit.angle) + dy * Math.cos(digit.angle);
        if (Math.abs(localX) < digitWidth * 0.43 && Math.abs(localY) < digitHeight * 0.45) return i;
      }
      return -1;
    };
    const down = (event: PointerEvent) => {
      if (reduced || !event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
      const p = position(event);
      const index = hit(p.x, p.y);
      if (index >= 0) {
        const digit = floats[index];
        drag = { index, id: event.pointerId, offsetX: digit.x - p.x, offsetY: digit.y - p.y, lastX: p.x, lastY: p.y, stamp: event.timeStamp };
        canvas.setPointerCapture(event.pointerId);
        canvas.style.cursor = "grabbing";
        splash(p.x, Math.max(waterY + 2, Math.min(p.y, waterY + 18)), 0.6);
      } else if (p.y >= waterY && p.y < height * 0.76) {
        stirId = event.pointerId;
        canvas.setPointerCapture(event.pointerId);
        splash(p.x, p.y, 0.75);
      }
    };
    const move = (event: PointerEvent) => {
      if (reduced || !event.isPrimary) return;
      const p = position(event);
      if (drag && drag.id === event.pointerId) {
        const digit = floats[drag.index];
        const dt = Math.max(0.012, (event.timeStamp - drag.stamp) / 1000);
        digit.vx = clamp((p.x - drag.lastX) / dt, -900, 900);
        digit.vy = clamp((p.y - drag.lastY) / dt, -850, 850);
        digit.x = clamp(p.x + drag.offsetX, digitWidth * 0.35, width - digitWidth * 0.35);
        digit.y = clamp(p.y + drag.offsetY, digitHeight * 0.27, height * 0.65);
        digit.angle = clamp(digit.vx / 2300, -0.3, 0.3);
        digit.spin = digit.vx / 1900;
        drag.lastX = p.x; drag.lastY = p.y; drag.stamp = event.timeStamp;
        disturb(p.x, clamp(digit.vy * 0.035, -14, 14));
      } else {
        canvas.style.cursor = hit(p.x, p.y) >= 0 ? "grab" : "default";
        if ((event.pointerType === "mouse" || stirId === event.pointerId) && p.y > waterY && p.y < height * 0.76 && event.timeStamp - lastTrail > 85) {
          lastTrail = event.timeStamp;
          ripples.push({ x: p.x, y: p.y, age: 0, strength: 0.32 });
          if (ripples.length > 16) ripples.shift();
          if (p.y < waterY + 64 || stirId === event.pointerId) {
            disturb(p.x, stirId === event.pointerId ? -53 : -15);
          }
        }
      }
    };
    const release = (event: PointerEvent) => {
      if (stirId === event.pointerId) {
        stirId = null;
        if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      }
      if (!drag || drag.id !== event.pointerId) return;
      const digit = floats[drag.index];
      if (event.type === "pointercancel" || event.timeStamp - drag.stamp > 100) digit.vx = digit.vy = digit.spin = 0;
      else splash(digit.x, Math.max(waterY + 2, digit.y + digitHeight * 0.1), 0.8);
      drag = null;
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      canvas.style.cursor = "grab";
    };
    const visibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf); raf = 0; last = 0;
        stirId = null;
        if (drag) { floats[drag.index].vx = floats[drag.index].vy = 0; drag = null; }
      } else resume();
    };
    const preference = () => {
      reduced = media.matches;
      if (reduced) {
        cancelAnimationFrame(raf); raf = 0; drag = null; stirId = null; time = 0;
        waves.fill(0); speeds.fill(0); ripples.length = 0;
        floats.forEach(digit => { digit.x = digit.homeX; digit.y = digit.homeY; digit.angle = digit.vx = digit.vy = digit.spin = 0; });
        canvas.style.cursor = "default";
        draw();
      } else resume();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);
    canvas.addEventListener("lostpointercapture", release);
    document.addEventListener("visibilitychange", visibility);
    media.addEventListener("change", preference);
    backdrop?.addEventListener("load", cacheSeam);
    resize();
    resume();
    return () => {
      disposed = true;
      delete canvas.dataset.ready;
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", release);
      canvas.removeEventListener("pointercancel", release);
      canvas.removeEventListener("lostpointercapture", release);
      document.removeEventListener("visibilitychange", visibility);
      media.removeEventListener("change", preference);
      backdrop?.removeEventListener("load", cacheSeam);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", touchAction: "pinch-zoom" }} />;
}
