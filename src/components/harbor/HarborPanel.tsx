"use client";

import {
  ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight, Maximize2, Minimize2,
  Pause, Play, X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { career, education, profile, type Story } from "@/app/pf/content";
import HarborPress from "./HarborPress";
import { academy, automation, council, fieldMemories, stations, type AcademyCase } from "./harborStories";
import styles from "./HarborPanel.module.css";

type HarborPanelProps = {
  id: string;
  focusProject?: string;
  onChoose: (id: string) => void;
  onClose: () => void;
};

type Demo = AcademyCase["demos"][number];
type Picture = AcademyCase["preview"]["picture"];

function DemoPlayer({ demo }: { demo: Demo }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const visibleRatio = useRef(0);
  const preference = useRef<"auto" | "play" | "pause">("auto");
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function syncPlayback() {
      if (!video) return;
      const canPlay = preference.current === "play" && visibleRatio.current > 0;
      const canAutoplay = preference.current === "auto" && visibleRatio.current >= 0.2 && !reduceMotion.matches;
      if (!failed && !document.hidden && (canPlay || canAutoplay)) {
        void video.play().catch(() => {});
      } else {
        video.pause();
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visibleRatio.current = entry.intersectionRatio;
      syncPlayback();
    }, { threshold: [0, 0.01, 0.2] });

    observer.observe(video);
    document.addEventListener("visibilitychange", syncPlayback);
    reduceMotion.addEventListener("change", syncPlayback);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      reduceMotion.removeEventListener("change", syncPlayback);
      video.pause();
    };
  }, [failed]);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      preference.current = "play";
      if (visibleRatio.current > 0) {
        void video.play().catch(() => {});
      } else {
        video.scrollIntoView({ block: "nearest", behavior: "instant" });
      }
    } else {
      preference.current = "pause";
      video.pause();
    }
  }

  return <figure className={styles.phone}>
    <div className={styles.phoneScreen}>
      <video
        ref={videoRef}
        src={demo.video}
        poster={demo.poster}
        aria-label={`${demo.title} 무음 시연`}
        preload="none"
        muted
        loop
        playsInline
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
      />
    </div>
    <figcaption className={styles.phoneControls}>
      {failed
        ? <a href={demo.video} target="_blank" rel="noreferrer" aria-label={`${demo.title} 영상 파일 열기 (새 탭)`}>영상 파일 열기 <ArrowUpRight aria-hidden="true" size={14} /></a>
        : <button type="button" onClick={togglePlayback} aria-label={`${demo.title} 영상 ${playing ? "일시정지" : "재생"}`}>
          {playing ? <Pause aria-hidden="true" size={15} /> : <Play aria-hidden="true" size={15} />}
          {playing ? "일시정지" : "재생"}
        </button>}
    </figcaption>
  </figure>;
}

function Preview({ picture, fit, title, area, onClick }: {
  picture: Picture;
  fit: AcademyCase["preview"]["fit"];
  title: string;
  area: string;
  onClick: () => void;
}) {
  return <button className={styles.preview} type="button" onClick={onClick}>
    <span className={styles.previewArt} data-fit={fit}>
      <Image src={picture.src} alt="" fill sizes="(max-width: 799px) 44vw, 28vw" />
    </span>
    <span className={styles.previewCaption}>
      <span>
        <strong>{title}</strong>
        <small>{area}</small>
      </span>
      <ArrowDownRight size={17} aria-hidden="true" />
    </span>
  </button>;
}

function StoryText({ story, heading: Heading = "h4" }: { story: Story; heading?: "h4" | "h5" }) {
  return <div className={styles.storyText}>
    <Heading>{story.title}</Heading>
    {story.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    <p className={styles.result}>{story.result}</p>
  </div>;
}

function DemoFeature({ demo }: { demo: Demo }) {
  return <section className={styles.feature}>
    <DemoPlayer demo={demo} />
    <div className={styles.featureCopy}>
      <div className={styles.featureSummary}>
        <h4>{demo.title}</h4>
        <p>{demo.description}</p>
      </div>
      <StoryText story={demo.story} heading="h5" />
    </div>
  </section>;
}

function ProofImage({ picture }: { picture: Picture }) {
  return <a className={styles.proofImage} href={picture.src} target="_blank" rel="noreferrer" aria-label={`${picture.alt} 원본 보기 (새 탭)`}>
    <Image src={picture.src} alt="" fill sizes="(max-width: 799px) 44vw, 28vw" />
    <ArrowUpRight aria-hidden="true" size={16} />
  </a>;
}

function ProjectCase({ item }: { item: AcademyCase }) {
  const { project, demos, preview, furtherProof } = item;

  return <article className={styles.case} id={`harbor-${project.id}`} tabIndex={-1}>
    <header className={styles.caseHeading}>
      <div>
        <h3>{project.name}</h3>
        <p className={styles.meta}>{item.status} <span>·</span> {project.period}</p>
        <p className={styles.meta}>{project.role}</p>
      </div>
      {project.award && <span className={styles.award}>{project.award}</span>}
    </header>
    <p className={styles.caseSummary}>{project.summary}</p>
    {demos.map((demo) => <DemoFeature key={demo.video} demo={demo} />)}
    {demos.length === 0 && <div className={styles.proofRow}>
      <ProofImage picture={preview.picture} />
      <StoryText story={project.stories[0]} />
    </div>}
    {furtherProof && <div className={styles.proofRow}>
      <ProofImage picture={furtherProof.picture} />
      <StoryText story={furtherProof.story} />
    </div>}
    <Link className={styles.caseLink} href={`/pf/#${project.id}`}>포트폴리오에서 자세히 보기 <ArrowUpRight aria-hidden="true" size={15} /></Link>
  </article>;
}

function AcademyContent({ id, jumpTo }: { id: "fnda" | "ssafy"; jumpTo: (id: string) => void }) {
  const entry = academy[id];
  const [period, , credential] = entry.education;
  const name = id === "fnda" ? "신세계 퓨처앤드림아카데미" : "삼성청년SW·AI아카데미";

  return <>
    <header className={styles.intro}>
      <p className={styles.eyebrow}>{id === "fnda" ? "FNDA 2기" : "SSAFY · 싸피"}</p>
      <h2 id="harbor-panel-title">{name}</h2>
      <p className={styles.meta}>{period} <span>·</span> {credential}</p>
      {"activity" in entry && <button className={styles.activityLink} type="button" onClick={() => jumpTo("harbor-ai-study")}>
        AI 스터디 운영 <ArrowDownRight aria-hidden="true" size={15} />
      </button>}
    </header>
    <div className={styles.previews} role="group" aria-label="프로젝트 바로가기">
      {entry.cases.map(({ project, preview }) => <Preview key={project.id}
        {...preview} title={project.name} area={project.area} onClick={() => jumpTo(`harbor-${project.id}`)} />)}
    </div>
    {entry.cases.map((item) => <ProjectCase key={item.project.id} item={item} />)}
    {"activity" in entry && <section id="harbor-ai-study" className={styles.activity} tabIndex={-1}>
      <h3>{entry.activity[1]}</h3>
      <p className={styles.meta}>{entry.activity[0]}</p>
      <p>{entry.activity[2]}</p>
    </section>}
  </>;
}

function CivicContent({ jumpTo }: { jumpTo: (id: string) => void }) {
  const [report, activity] = career.stories;
  return <>
    <header className={styles.intro}>
      <p className={styles.eyebrow}>{career.area}</p>
      <h2 id="harbor-panel-title">{career.name}</h2>
      <p className={styles.meta}>{career.role}</p>
      <p className={styles.lead}>{career.summary}</p>
    </header>
    <HarborPress />
    <div className={styles.previews} role="group" aria-label="보고서 바로가기">
      <Preview picture={council.report} fit="contain" title="의회 국외출장 실태 분석" area="본인 작성 보고서 · 첫 페이지" onClick={() => jumpTo("harbor-civic-report")} />
      <Preview picture={council.proposal} fit="contain" title="심사 절차 개선안" area="본인 작성 보고서 · 결론" onClick={() => jumpTo("harbor-civic-proposal")} />
    </div>
    <section className={styles.case} id="harbor-civic-report" tabIndex={-1}>
      <h3>{report.title}</h3>
      <div className={styles.proofRow}>
        <ProofImage picture={council.report} />
        <div className={styles.storyText}>
          {report.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </div>
      <div className={styles.proofRow} id="harbor-civic-proposal" tabIndex={-1}>
        <ProofImage picture={council.proposal} />
        <div className={styles.storyText}>
          <h4>출장 전 심사와 출장 후 평가를 제안했습니다</h4>
          <p>{report.result}</p>
        </div>
      </div>
    </section>
    <section className={styles.case}>
      <h3>{activity.title}</h3>
      <div className={styles.storyText}>
        {activity.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <p className={styles.result}>{activity.result}</p>
      </div>
      <Link className={styles.caseLink} href="/pf/#career">포트폴리오에서 자세히 보기 <ArrowUpRight aria-hidden="true" size={15} /></Link>
    </section>
  </>;
}

function AutomationContent() {
  const { project, picture, records } = automation;
  const [sources, restart] = project.stories;
  return <>
    <header className={styles.intro}>
      <p className={styles.eyebrow}>{project.area}</p>
      <h2 id="harbor-panel-title">{project.name}</h2>
      <p className={styles.meta}>{project.period} <span>·</span> {project.role}</p>
      <p className={styles.lead}>{project.summary}</p>
    </header>
    <section className={styles.case}>
      <h3>{sources.title}</h3>
      <figure className={styles.automationProof}>
        <ProofImage picture={picture} />
        <figcaption>J-OS 실제 서비스 화면 · 시연용 원문과 응답</figcaption>
      </figure>
      <div className={styles.storyText}>
        {sources.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <p className={styles.result}>{sources.result}</p>
      </div>
    </section>
    <section className={styles.case}>
      <h3>{restart.title}</h3>
      <div className={styles.storyText}>
        {restart.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <p className={styles.result}>{restart.result}</p>
      </div>
      <dl className={styles.checks}>
        {records.map(([, title, result]) => <div key={title}>
          <dt>{title}</dt>
          <dd>{result}</dd>
        </div>)}
      </dl>
      <Link className={styles.caseLink} href="/pf/#jos">포트폴리오에서 자세히 보기 <ArrowUpRight aria-hidden="true" size={15} /></Link>
    </section>
  </>;
}

function HarborContent({ id, jumpTo, onChoose }: Pick<HarborPanelProps, "id" | "onChoose"> & { jumpTo: (id: string) => void }) {
  if (id === "civic") return <CivicContent jumpTo={jumpTo} />;
  if (id === "ssafy" || id === "fnda") return <AcademyContent id={id} jumpTo={jumpTo} />;
  if (id === "jos") return <AutomationContent />;

  if (id === "school") {
    const [period, , credential] = education[2];
    return <>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>동아시아학과</p>
        <h2 id="harbor-panel-title">국립한국해양대학교</h2>
        <p className={styles.meta}>{period} <span>·</span> {credential}</p>
      </header>
      <section className={styles.activity}>
        <h3>동아시아학과에서 다룬 질문</h3>
        <p>학사논문 원고에서 일본 애니메이션 「너의 이름은」을 읽고, 재해 이후 일본 청년세대의 불안과 관계가 작품 속에서 어떻게 표현되는지 살폈습니다. 관련 문헌과 관객 리뷰를 함께 읽으며 한국과 일본 청년의 경험을 비교했습니다.</p>
      </section>
    </>;
  }

  if (Object.hasOwn(fieldMemories, id)) {
    const { name, role, periods } = fieldMemories[id as keyof typeof fieldMemories];
    return <header className={styles.intro}>
      <p className={styles.eyebrow}>아르바이트</p>
      <h2 id="harbor-panel-title">{name}</h2>
      <p className={styles.lead}>{role}</p>
      {periods.length > 0 && <p className={styles.meta}>{periods.join(" · ")}</p>}
    </header>;
  }

  if (id === "ship") return <header className={styles.intro}>
    <p className={styles.eyebrow}>항구 길잡이</p>
    <h2 id="harbor-panel-title">한바다호</h2>
    <p className={styles.lead}>국립한국해양대학교의 실습선 한바다호에서 착안했습니다. 지도에서 건물이나 장소를 고르면 그곳과 연결된 경험을 볼 수 있습니다.</p>
    <button className={styles.caseLink} type="button" onClick={() => onChoose("school")}>한국해양대학교 살펴보기 <ArrowUpRight aria-hidden="true" size={15} /></button>
  </header>;

  return <header className={`${styles.intro} ${styles.about}`}>
    <div className={styles.portrait}><Image src={profile.photo} alt="이재호" fill sizes="122px" /></div>
    <div>
      <h2 id="harbor-panel-title">이재호</h2>
      <p className={styles.lead}>{profile.intro.replace(/^이재호입니다\.\s*/, "")}</p>
      <address className={styles.contact}>
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <a href={profile.github}>GitHub <ArrowUpRight aria-hidden="true" size={14} /></a>
      </address>
    </div>
  </header>;
}

export default function HarborPanel({ id, focusProject, onChoose, onClose }: HarborPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const index = stations.findIndex((station) => station === id);
  const isStation = index >= 0;
  const compact = id === "school" || (!isStation && id !== "jos");
  const canExpand = isStation || id === "jos";

  const setScrollPosition = useCallback((sectionId: string, behavior: ScrollBehavior, focusSection: boolean) => {
    const scroll = scrollRef.current;
    const section = document.getElementById(sectionId);
    if (!scroll || !section || !scroll.contains(section)) return false;

    if (focusSection) section.focus({ preventScroll: true });
    const top = section.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop - 14;
    scroll.scrollTo({ top, behavior });
    return true;
  }, []);

  useLayoutEffect(() => {
    const jumpRequested = (id === "ssafy" || id === "fnda") && focusProject;
    if (jumpRequested && setScrollPosition(`harbor-${focusProject}`, "instant", true)) return;
    if (!toolbarRef.current?.contains(document.activeElement)) closeRef.current?.focus({ preventScroll: true });
    scrollRef.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [id, focusProject, setScrollPosition]);

  function jumpTo(sectionId: string) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setScrollPosition(sectionId, reducedMotion ? "instant" : "smooth", true);
  }

  return <aside
    id="harbor-detail"
    className={styles.panel}
    data-expanded={canExpand && expanded}
    data-compact={compact}
    data-station={isStation}
    role="dialog"
    aria-labelledby="harbor-panel-title"
    aria-modal="false"
  >
    <div ref={toolbarRef} className={styles.toolbar}>
      <div className={styles.pager}>
        {isStation && <>
          <button type="button" aria-label="이전 거점" onClick={() => onChoose(stations[(index + stations.length - 1) % stations.length])}>
            <ChevronLeft aria-hidden="true" size={20} />
          </button>
          <span className={styles.counter} aria-live="polite">{index + 1} <span>/</span> {stations.length}</span>
          <button type="button" aria-label="다음 거점" onClick={() => onChoose(stations[(index + 1) % stations.length])}>
            <ChevronRight aria-hidden="true" size={20} />
          </button>
        </>}
      </div>
      <div className={styles.toolbarActions}>
        {canExpand && <button type="button" aria-label={expanded ? "패널 줄이기" : "패널 늘리기"} onClick={() => setExpanded(!expanded)}>
          {expanded ? <Minimize2 aria-hidden="true" size={17} /> : <Maximize2 aria-hidden="true" size={17} />}
        </button>}
        <button ref={closeRef} type="button" aria-label="상세 패널 닫기" onClick={onClose}>
          <X aria-hidden="true" size={20} />
        </button>
      </div>
    </div>
    <div ref={scrollRef} className={styles.scroll}>
      <HarborContent key={id} id={id} onChoose={onChoose} jumpTo={jumpTo} />
    </div>
  </aside>;
}
