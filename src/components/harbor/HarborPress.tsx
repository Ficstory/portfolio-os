"use client";

import { ArrowUpRight, ChevronDown, Pause, Play } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { press, type PressItem } from "./press";
import styles from "./HarborPress.module.css";

const filters = ["전체", "영상", "기사"] as const;
type Filter = (typeof filters)[number];

const pressCounts = {
  전체: press.length,
  영상: press.filter((item) => item.kind === "영상").length,
  기사: press.filter((item) => item.kind === "기사").length,
};

// KBS 부산 원본에서 자막과 발표자가 함께 보이는 구간. 원문과 날짜는 보도 목록에서 공유한다.
const clips = [
  {
    file: "council-review", label: "의정 2년 평가",
    title: "제9대 부산시의회 전반기 2년을 평가했습니다",
    description: "본회의 출결, 조례 발의, 5분 자유발언과 시정질문을 살폈습니다. 상임위에서 문제를 제기한 안건이 실제로 어떻게 처리됐는지 따져 보고, 시의회가 부산시를 충분히 견제했는지 인터뷰에서 설명했습니다.",
  },
  {
    file: "ordinance", label: "조례 심사",
    title: "조례를 만든 뒤, 누가 사업을 실행할까요?",
    description: "조례가 통과돼도 시장의 책무와 사업을 실행할 의무가 빠지면 실제 집행으로 이어지기 어렵습니다. 조례안 심사 단계에서 어떤 조항을 확인해야 하는지 짚었습니다.",
  },
  {
    file: "travel-review", label: "국외출장 심사",
    title: "출장을 심사할 위원은 어떻게 뽑아야 할까요?",
    description: "구·군의회 공무국외출장 토론회에서 전직 구의원이나 구의 보조금을 받는 단체장 등 이해관계자가 심사에 참여하지 않도록 위원 구성 기준을 바꾸자고 제안했습니다.",
  },
].map((clip) => {
  const source = press.find((item) => item.kind === "영상" && item.gif === clip.file);
  if (source?.kind !== "영상") throw new Error(`Missing source for ${clip.file}`);
  return { ...clip, source };
});

function InterviewGif({ item, label }: { item: Extract<PressItem, { kind: "영상" }>; label: string }) {
  const [animated, setAnimated] = useState(false);
  const [visible, setVisible] = useState(false);
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAnimated(!motion.matches);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (frame.current) observer.observe(frame.current);
    sync();
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div ref={frame} className={styles.frame} data-clip={item.gif}>
      <Image unoptimized src={`/harbor/${item.gif}.${animated && visible ? "gif" : "webp"}`}
        width={640} height={360} alt={item.alt} />
      <button type="button" className={styles.motion} onClick={() => setAnimated(!animated)}
        aria-label={`${label} 움짤 ${animated ? "정지" : "재생"}`}>
        {animated ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
      </button>
    </div>
  );
}

function BroadcastClips() {
  const [active, setActive] = useState(0);
  const clip = clips[active];
  const { source } = clip;
  return (
    <figure className={styles.clips}>
      <div className={styles.reel}>
        <InterviewGif item={source} label={clip.label} />
        <div className={styles.strip} role="group" aria-label="방송 장면 선택">
          {clips.map((item, index) => (
            <button key={item.file} type="button" onClick={() => setActive(index)}
              aria-pressed={active === index}>
              <Image alt="" unoptimized width={160} height={90} src={`/harbor/${item.file}.webp`} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>
      <figcaption aria-live="polite">
        <div className={styles.source}>
          <span>{source.outlet} · <time dateTime={source.date}>{source.date}</time></span>
          <PressLink label="방송 원문" title={source.title} href={source.url} />
        </div>
        <h4 className={styles.entryTitle}>{clip.title}</h4>
        <p className={styles.note}>{clip.description}</p>
      </figcaption>
    </figure>
  );
}

function PressLink({ href, label, title }: { href: string; label: string; title: string }) {
  return (
    <a
      className={styles.link}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label}, ${title} (새 탭)`}
    >
      {label} <ArrowUpRight size={14} aria-hidden="true" />
    </a>
  );
}

function PressEntry({ item }: { item: PressItem }) {
  const { alternate, date, kind, note, outlet, title, url, youtubeId } = item;

  return (
    <article className={styles.entry}>
      <p className={styles.meta}>
        {outlet} <span aria-hidden="true">·</span> <time dateTime={date}>{date}</time>
        <span aria-hidden="true">·</span> {kind}
      </p>
      <h4 className={styles.entryTitle}>{title}</h4>
      {item.kind === "영상" && <InterviewGif item={item} label={title} />}
      <p className={styles.note}>{note}</p>
      <div className={styles.entryActions}>
        {!url.startsWith("https://www.youtube.com/") && (
          <PressLink href={url} label="원문 보기" title={title} />
        )}
        {youtubeId && <PressLink href={`https://www.youtube.com/watch?v=${youtubeId}`} label="YouTube 원본" title={title} />}
        {alternate && <PressLink href={alternate.url} label={alternate.label} title={title} />}
      </div>
    </article>
  );
}

export default function HarborPress() {
  const [expanded, setExpanded] = useState(false);
  const [filter, setFilter] = useState<Filter>("전체");
  const labelId = useId();
  const archiveId = useId();
  const archiveToggle = useRef<HTMLButtonElement>(null);
  const visiblePress = filter === "전체" ? press : press.filter((item) => item.kind === filter);

  function closeArchive() {
    setExpanded(false);
    setFilter("전체");
  }

  return (
    <section className={styles.press} aria-labelledby={labelId}>
      <h3 id={labelId} className={styles.title}>언론 보도와 인터뷰</h3>
      <BroadcastClips />
      <button
        ref={archiveToggle}
        className={styles.archiveToggle}
        type="button"
        aria-expanded={expanded}
        aria-controls={archiveId}
        onClick={() => expanded ? closeArchive() : setExpanded(true)}
      >
        {expanded ? "보도 목록 접기" : `방송 움짤 ${pressCounts.영상}건 · 기사 ${pressCounts.기사}건 전체 보기`}
        <ChevronDown size={17} aria-hidden="true" />
      </button>
      <div id={archiveId} hidden={!expanded}>
        {expanded && (
          <>
            <div className={styles.filters} role="group" aria-label="보도 유형 선택">
              {filters.map((option) => (
                <button
                  key={option}
                  className={styles.filter}
                  type="button"
                  aria-pressed={option === filter}
                  onClick={() => setFilter(option)}
                >
                  {option} {pressCounts[option]}
                </button>
              ))}
            </div>
            <ul className={styles.list} role="list">
              {visiblePress.map((item) => (
                <li key={item.url}>
                  <PressEntry item={item} />
                </li>
              ))}
            </ul>
            <button
              className={styles.archiveToggle}
              type="button"
              onClick={() => {
                archiveToggle.current?.focus();
                closeArchive();
              }}
            >
              보도 목록 접기 <ChevronDown size={17} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </section>
  );
}
