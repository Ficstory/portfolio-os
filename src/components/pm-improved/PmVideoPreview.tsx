"use client";

import Image from "next/image";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { pmMedia } from "./content";
import styles from "./pm.module.css";

type Props = {
  name: string;
  file: keyof typeof pmMedia.previews;
  description: string;
  width: number;
  height: number;
  wide?: boolean;
  loop?: boolean;
  autoPlayWhenVisible?: boolean;
};

export function PmVideoPreview({
  name,
  file,
  description,
  width,
  height,
  wide = false,
  loop = true,
  autoPlayWhenVisible = false,
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const userPaused = useRef(false);
  const manualPlayback = useRef(false);
  const descriptionId = useId();
  const media = pmMedia.previews[file];
  const src = media.video;
  const poster = media.poster;

  useEffect(() => {
    const video = videoRef.current;
    if (!autoPlayWhenVisible || !video || failed) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const syncPlayback = () => {
      if (!visible || document.hidden || userPaused.current || (motion.matches && !manualPlayback.current)) {
        video.pause();
      } else {
        void video.play().catch(() => undefined);
      }
    };
    const onMotionChange = () => {
      manualPlayback.current = false;
      syncPlayback();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.35;
      syncPlayback();
    }, { threshold: [0, 0.35] });
    observer.observe(video);
    document.addEventListener("visibilitychange", syncPlayback);
    motion.addEventListener("change", onMotionChange);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      motion.removeEventListener("change", onMotionChange);
      video.pause();
    };
  }, [autoPlayWhenVisible, failed]);

  const togglePlayback = async () => {
    const video = videoRef.current;
    if (!video || failed) return;

    if (!video.paused) {
      userPaused.current = true;
      video.pause();
      return;
    }

    try {
      userPaused.current = false;
      manualPlayback.current = true;
      if (video.ended) video.currentTime = 0;
      await video.play();
    } catch {
      setPlaying(false);
    }
  };

  return (
    <div
      className={`${styles.videoPreview} ${
        wide ? styles.widePreview : styles.phonePreview
      }`}
    >
      <div
        className={styles.previewScreen}
        style={{ aspectRatio: `${width} / ${height}` }}
      >
        {failed ? (
          <Image
            src={poster}
            alt={description}
            width={width}
            height={height}
            sizes={wide ? "(max-width: 767px) 90vw, 760px" : "240px"}
          />
        ) : (
          <video
            ref={videoRef}
            src={src}
            poster={poster}
            width={width}
            height={height}
            muted
            loop={loop}
            playsInline
            preload="none"
            aria-label={`${name} 화면 미리보기`}
            aria-describedby={descriptionId}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onError={() => {
              setFailed(true);
              setPlaying(false);
            }}
          />
        )}
      </div>
      <div className={styles.previewControls}>
        <button
          type="button"
          disabled={failed}
          onClick={() => void togglePlayback()}
          aria-label={`${name} 미리보기 ${playing ? "일시정지" : "재생"}`}
          aria-pressed={playing}
        >
          {playing ? (
            <Pause size={15} aria-hidden="true" />
          ) : (
            <Play size={15} aria-hidden="true" />
          )}
          {failed ? "영상 로드 실패" : playing ? "일시정지" : "재생"}
        </button>
        <a
          href={src}
          target="_blank"
          rel="noreferrer"
          aria-label={`${name} 미리보기 크게 보기 (새 창)`}
        >
          크게 보기
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
      <p id={descriptionId} className={styles.visuallyHidden}>
        {description} {autoPlayWhenVisible ? "화면에 보이면 소리 없이 재생되고, 벗어나면 멈춥니다. 움직임 줄이기 설정에서는 재생 버튼을 눌러 시작합니다." : loop ? "재생 버튼을 누르면 소리 없이 반복 재생됩니다." : "재생이 끝나면 마지막 화면에서 멈춥니다."}
      </p>
    </div>
  );
}
