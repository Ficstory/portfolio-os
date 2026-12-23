"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { josRecording } from "./josMedia";
import styles from "./showcase.module.css";

type Deck = { title: string; slides: string[] };
const decks: Record<string, Deck | undefined> = {
  ibosho: {
    title: "최종 발표",
    slides: ["이마트 AI 쇼핑 에이전트", "상품 구매를 망설인 고객 57명", "매장과 고객 정보 활용", "구매 이력으로 상품 추천", "함께 살 상품 제안", "바코드로 상품 찾기"],
  },
  cart: {
    title: "최종 발표 · 제안 시안",
    slides: ["카트에 거는 유아용 시트", "동반 고객의 불편 조사", "고객이 원하는 매장 경험", "위생 커버 사용법", "카트 보관소 옆 비치안", "소량 시제품 테스트 계획"],
  },
  busan: {
    title: "최종 발표",
    slides: ["보행약자가 마주한 길", "저시력 사용자용 길안내", "저시력 환경의 서체 비교", "경사 등급 측정", "보행길과 경사도 연결", "경로 검수", "배리어프리 시설 정보 관리"],
  },
  aekkim: {
    title: "최종 발표",
    slides: ["결제와 사용 데이터로 구독 관리하기", "내가 구독하는 서비스는 몇 개일까?", "자주 쓰는 구독과 쓰지 않는 구독", "기기 안에서 정보 처리", "결제 내역의 텍스트 분석", "결제 주기 분석", "혜택과 체크인 알림"],
  },
};

type Screen = { image: string; video?: string; label: string };
const screens: Record<string, Screen[] | undefined> = {
  ibosho: [
    { image: "/pm-fnda/ibosho-barcode-preview.webp", video: "/pm-fnda/ibosho-barcode-demo.mp4", label: "바코드 인식" },
    { image: "/pm-fnda/ibosho-sauce-search.webp", video: "/pm-fnda/ibosho-sauce-search.mp4", label: "상품 추천" },
    { image: "/pm-fnda/ibosho-sauce-detail.webp", video: "/pm-fnda/ibosho-sauce-detail.mp4", label: "상세 정보" },
  ],
  busan: [
    { image: "/pm-improved/busan/route-search.jpg", video: "/pm-improved/busan/route-search-v2.mp4", label: "경로 탐색" },
    { image: "/pm-improved/busan/low-vision.jpg", video: "/pm-improved/busan/low-vision-v2.mp4", label: "저시력 모드" },
    { image: "/pm-improved/busan/font-size.jpg", video: "/pm-improved/busan/font-size-v2.mp4", label: "글자 크기" },
  ],
  aekkim: [
    { image: "/pm-improved/aekkim/dashboard.jpg", label: "구독 목록" },
    { image: "/pm-improved/aekkim/analysis.jpg", label: "결제 분석" },
    { image: "/pm-improved/aekkim/insights.jpg", label: "사용 인사이트" },
  ],
};

const slideMs = 4000;

function usePlayback(suspended = false) {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  const [manual, setManual] = useState<boolean>();

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => setAutoplay(!reduce.matches);
    const media = root.current;
    if (!media) return;
    let onScreen = false;
    const sync = () => {
      const dialog = document.querySelector("dialog[open]");
      setVisible(onScreen && !document.hidden && (!dialog || dialog.contains(media)));
    };
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    observer.observe(media);
    motion();
    document.addEventListener("visibilitychange", sync);
    document.addEventListener("toggle", sync, true);
    reduce.addEventListener("change", motion);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      document.removeEventListener("toggle", sync, true);
      reduce.removeEventListener("change", motion);
    };
  }, []);

  const play = manual ?? autoplay;
  return { root, play, setManual, running: visible && play && !suspended };
}

function PlaybackButton({ play, toggle }: { play: boolean; toggle: () => void }) {
  return <button type="button" aria-label={play ? "일시 정지" : "재생"} onClick={toggle}>
    {play ? <Pause /> : <Play />}
  </button>;
}

function Clip({ src, poster, label, running }: { src: string; poster: string; label: string; running: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const node = video.current;
    if (!node) return;
    if (running) void node.play().catch(() => { /* Keep the poster on autoplay-restricted browsers. */ });
    else node.pause();
  }, [running]);
  return <video ref={video} muted playsInline loop preload="none" aria-label={label} poster={poster} src={src} />;
}

function Phone({ screen, running, detail }: { screen: Screen; running: boolean; detail: boolean }) {
  const media = screen.video
    ? <Clip src={screen.video} poster={screen.image} label={screen.label} running={running} />
    : <Image src={screen.image} alt={screen.label} width={648} height={1370} unoptimized />;
  return <div className={styles.device}>
    {detail ? <a href={screen.video ?? screen.image} target="_blank" rel="noreferrer"
      aria-label={screen.label + " 원본 열기 (새 탭)"}>{media}</a> : media}
    <span>{screen.label}</span>
  </div>;
}

type Props = { id: string; name: string; open?: () => void; suspended?: boolean };

export function Showcase({ id, name, open, suspended }: Props) {
  const { root, play, running, setManual } = usePlayback(suspended);
  const phones = screens[id];
  const labels: Record<string, [string, string]> = {
    aekkim: ["앱 화면", "애낌 앱 화면"],
    cart: ["제품 모형", "탈부착형 유아용 시트 · 제안 시안"],
    jos: ["J-OS 비서실 시연", "이보쇼 답변과 옵시디언 노트 연결"],
    career: ["KBS 부산 · 2024.06.27", "부산시의회 전반기 2년 평가"],
  };
  const [title, caption] = labels[id] ?? ["앱 시연", "Android 시제품"];
  return <div className={styles.showcase} role="group" aria-label={name + " 자료"}>
    <div className={styles.controls}>
      <span>{title}</span>
      {id !== "aekkim" && <div className={styles.playback}>
        <PlaybackButton play={play} toggle={() => setManual(!play)} />
      </div>}
    </div>
    <div className={styles.content}>
      <div ref={root} className={styles.media} data-id={id}>
        {phones && <div className={styles.phones} data-id={id}>{phones.map(screen =>
          <Phone key={screen.image} screen={screen} running={running} detail={!open} />)}</div>}
        {id === "cart" && <Clip src="/pf/motion/cart-model.mp4" poster="/pf/motion/cart-model.webp"
          label="카트에 부착하는 유아용 시트를 앞뒤로 돌려 본 제안 모형" running={running} />}
        {id === "jos" && <Clip src={josRecording.video} poster={josRecording.poster}
          label={josRecording.label} running={running} />}
        {id === "career" && <Image unoptimized width={640} height={360} src={`/harbor/council-review.${running ? "gif" : "webp"}`}
          alt="부산참여연대 이재호 의정감시팀장이 시의회의 집행부 견제와 감시를 평가하는 KBS 부산 인터뷰" />}
      </div>
      <div className={styles.foot}>
        <span>{!open && phones ? "화면을 누르면 원본이 열립니다." : caption}</span>
        {open && <button type="button" className={styles.launch} onClick={open}
          aria-label={name + " 상세 보기"} aria-haspopup="dialog">상세 보기 <ArrowRight /></button>}
        {!open && id === "career" && <Link href="/#civic" prefetch={false}>인터뷰 더 보기 <ArrowRight /></Link>}
      </div>
    </div>
  </div>;
}

export function Presentation({ id, name }: Pick<Props, "id" | "name">) {
  const deck = decks[id];
  const { root, play, running, setManual } = usePlayback();
  const [frame, setFrame] = useState<number | null>(null);
  const started = useRef(0);
  const count = deck?.slides.length ?? 0;
  const still = `/pf/motion/${id}-${(frame ?? 0) + 1}.webp`;
  const gif = `/pf/motion/${id}.gif`;

  // Play the GIF until the reader steps through its full-resolution stills.
  useEffect(() => {
    if (!count || !running || frame === null) return;
    const timer = window.setTimeout(() => setFrame((frame + 1) % count), slideMs);
    return () => window.clearTimeout(timer);
  }, [count, frame, running]);

  if (!deck) return null;
  function select(offset: number) {
    const current = frame ?? (running && started.current ? Math.floor((performance.now() - started.current) / slideMs) : 0);
    setFrame((current + offset + count) % count);
    setManual(false);
  }
  const alt = name + " " + deck.title + " · " + deck.slides.join(", ");
  return <div className={styles.showcase} role="group" aria-label={name + " 발표 자료"}>
    <div className={styles.controls}>
      <span>{deck.title}</span>
      <div className={styles.playback}>
        <button type="button" aria-label="이전 장표" onClick={() => select(-1)}><ChevronLeft /></button>
        {frame !== null && <span>{frame + 1}/{count}</span>}
        <button type="button" aria-label="다음 장표" onClick={() => select(1)}><ChevronRight /></button>
        <PlaybackButton play={play} toggle={() => play ? select(0) : setManual(true)} />
      </div>
    </div>
    <div ref={root} className={styles.slide}>
      {running && frame === null
        ? <Image unoptimized width={1280} height={720} src={gif} alt={alt} onLoad={() => { started.current = performance.now(); }} />
        : <Image unoptimized width={1280} height={720} src={still} alt={deck.slides[frame ?? 0]} />}
    </div>
    <div className={styles.foot}>
      <span>{frame === null ? `${name} · ${count}장` : deck.slides[frame]}</span>
      <span className="sr-only" role="status" aria-atomic="true">
        {!play && frame !== null ? `${count}장 중 ${frame + 1}장, ${deck.slides[frame]}` : ""}
      </span>
      <a href={frame === null && play ? gif : still} target="_blank" rel="noreferrer">크게 보기 <ArrowUpRight /></a>
    </div>
  </div>;
}
