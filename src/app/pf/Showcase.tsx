"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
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
    title: "기획 발표",
    slides: ["부산의 가파른 경사", "좁고 복잡한 골목", "보행약자와 시각장애인", "길안내 중 도로 상태 제보", "큰 글자로 목적지 확인", "음성 길안내 시작", "부산이음길"],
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

function Phone({ screen, running, detail }: { screen: Screen; running: boolean; detail: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const node = video.current;
    if (!node) return;
    if (running) void node.play().catch(() => { /* Keep the poster on autoplay-restricted browsers. */ });
    else node.pause();
  }, [running]);

  const media = screen.video
    ? <video ref={video} muted playsInline loop preload="none" aria-label={screen.label}
        poster={screen.image} src={screen.video} />
    : <Image src={screen.image} alt={screen.label} width={648} height={1370} unoptimized />;
  return <div className={styles.device}>
    {detail ? <a href={screen.video ?? screen.image} target="_blank" rel="noreferrer"
      aria-label={screen.label + " 원본 열기 (새 탭)"}>{media}</a> : media}
    <span>{screen.label}</span>
  </div>;
}

type Props = { id: string; name: string; open?: () => void; suspended?: boolean };
const slideMs = 4000;

export function Showcase({ id, name, open, suspended = false }: Props) {
  const deck = decks[id];
  const phones = screens[id];
  const [showDeck, setShowDeck] = useState(!open || !phones);
  const [visible, setVisible] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  const [manual, setManual] = useState<boolean>();
  const [frame, setFrame] = useState<number | null>(null);
  const started = useRef(0);
  const root = useRef<HTMLDivElement>(null);
  const slides = showDeck && deck;
  const isPhoto = id === "aekkim";
  const play = !isPhoto && (manual ?? autoplay);
  const running = visible && play && !suspended;
  const count = deck?.slides.length ?? 0;
  const still = "/pf/motion/" + id + "-" + ((frame ?? 0) + 1) + ".webp";

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => setAutoplay(!reduce.matches);
    const media = root.current!;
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

  // The first pass uses the original looping GIF. After seeking, retain the
  // exact slide and continue with its full-resolution stills at the same pace.
  useEffect(() => {
    if (!slides || !running || frame === null) return;
    const timer = window.setTimeout(() => setFrame((frame + 1) % count), slideMs);
    return () => window.clearTimeout(timer);
  }, [count, frame, running, slides]);

  function select(offset: number) {
    const current = frame ?? (running && started.current ? Math.floor((performance.now() - started.current) / slideMs) : 0);
    setFrame((current + offset + count) % count);
    setManual(false);
  }

  const caption = slides ? (frame === null ? `${slides.title} · ${count}장` : slides.slides[frame])
    : isPhoto ? "애낌 앱 화면" : phones ? "Android 시제품" : id === "jos" ? "보고서 응답 · 원문 근거 확대" : "부산시의회 전반기 2년 평가";
  return <div className={styles.showcase} role="group" aria-label={name + " 자료"}>
    <div className={styles.controls}>
      {deck && phones ? <>
        <button type="button" aria-pressed={!showDeck} onClick={() => setShowDeck(false)}>앱 시연</button>
        <button type="button" aria-pressed={showDeck} onClick={() => setShowDeck(true)}>발표 장표</button>
      </> : <span>{deck ? "발표 장표" : isPhoto ? "앱 화면" : id === "jos" ? "작업 화면" : "KBS 부산 · 2024.06.27"}</span>}
      <div className={styles.playback}>
        {slides && <>
          <button type="button" aria-label="이전 장표" onClick={() => select(-1)}><ChevronLeft /></button>
          {frame !== null && <span>{frame + 1}/{count}</span>}
          <button type="button" aria-label="다음 장표" onClick={() => select(1)}><ChevronRight /></button>
        </>}
        {!isPhoto && <button type="button" aria-label={play ? "일시 정지" : "재생"}
          onClick={() => slides && play ? select(0) : setManual(!play)}>{play ? <Pause /> : <Play />}</button>}
      </div>
    </div>
    <div className={styles.content}>
      <div ref={root} className={styles.media}>
        {slides ? <div className={styles.slide}>
          {running && frame === null
            ? <Image unoptimized width={1280} height={720} src={`/pf/motion/${id}.gif`}
                alt={name + " " + slides.title + " · " + slides.slides.join(", ")} onLoad={() => { started.current = performance.now(); }} />
            : <Image unoptimized width={1280} height={720} src={still} alt={slides.slides[frame ?? 0]} />}
        </div> : phones
          ? <div className={styles.phones} data-id={id}>{phones.map(screen =>
              <Phone key={screen.image} screen={screen} running={running} detail={!open} />)}</div>
          : id === "jos"
          ? <div className={styles.report} data-playing={running}>
              <Image src="/pm-improved/evidence/jos-report-fixture.png" width={1280} height={720} alt="J-OS의 보고서 응답과 원문 링크, 인용 위치" unoptimized />
            </div>
          : <Image unoptimized width={640} height={360} src={`/harbor/council-review.${running ? "gif" : "webp"}`}
              alt="부산참여연대 이재호 의정감시팀장이 시의회의 집행부 견제와 감시를 평가하는 KBS 부산 인터뷰" />}
      </div>
      <div className={styles.foot}>
        {open && slides && !play ? <a href={still} target="_blank" rel="noreferrer"
          aria-label={caption + " 크게 보기 (새 탭)"}>{caption} <ArrowUpRight /></a>
          : <span>{!open && phones && !slides ? "화면을 누르면 원본이 열립니다." : caption}</span>}
        {open && <button type="button" className={styles.launch} onClick={open}
          aria-label={name + " 상세 보기"} aria-haspopup="dialog">상세 보기 <ArrowRight /></button>}
        {!open && slides && <a href={frame === null && play ? `/pf/motion/${id}.gif` : still}
          target="_blank" rel="noreferrer">크게 보기 <ArrowUpRight /></a>}
        {!open && id === "career" && <Link href="/#civic" prefetch={false}>인터뷰 더 보기 <ArrowRight /></Link>}
      </div>
    </div>
  </div>;
}
