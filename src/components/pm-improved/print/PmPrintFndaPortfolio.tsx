import Image from "next/image";
import { Fragment, type ReactNode } from "react";

import { links } from "@/data/links";
import { profile } from "@/data/profile";

import { pmMedia, selectedProjects, type PmProject } from "../content";
import { career, education, skills } from "../resume-content";
import styles from "./PmPrintPortfolio.module.css";
import { getAgentDetailSlides, josIntroSlide } from "./PmPrintAgentSlides";
import { fndaSlides } from "./PmPrintFndaSlides";
import fndaStyles from "./PmPrintFndaSlides.module.css";

const aekkimAward = "SSAFY 빅데이터 특화프로젝트 우수상";

const projects = [
  { prefix: "pm-print-ibosho-", number: "01", name: "이보쇼", description: "이마트 앱 내 AI 쇼핑 에이전트" },
  { prefix: "pm-print-jos-", number: "02", name: "J-OS", description: "개인 업무용 AI 에이전트 플랫폼" },
  { prefix: "pm-print-busan-", number: "03", name: "부산이음길", description: "보행약자를 위한 길안내 앱" },
  { prefix: "pm-print-aekkim-", number: "04", name: "애낌", description: "구독 비용·결제일 통합 관리 앱" },
];

const completedCourses: Record<string, { period: string; hours: number; curriculum: string }> = {
  "삼성청년SW·AI아카데미 SSAFY": {
    period: "2025.07.08–2026.06.30",
    hours: 1628,
    curriculum: "코딩·알고리즘 학습 및 SW·AI 프로젝트 수행",
  },
  "신세계 퓨처앤드림아카데미 FNDA": {
    period: "2026.09.09–2026.12.02",
    hours: 400,
    curriculum: "고객 설문 설계·분석, 시장조사 결과를 반영한 서비스 기획안 작성 실습",
  },
};

const printEducation = education.map(({ organization, period, detail }) => {
  const course = completedCourses[organization];
  const lines = course
    ? [`${course.period} · 총 ${course.hours.toLocaleString("ko-KR")}시간 · 수료`, course.curriculum]
    : [[period, detail].filter(Boolean).join(" · ")];
  return { organization, lines };
});

export type PrintSlide = {
  id: string;
  eyebrow: string;
  title: ReactNode;
  className?: string;
  content: ReactNode;
};

// Verified from the author's unique, non-merge Docs/ commits; audit record:
// docs/pm-print-revision-2026-09-15.md
const busanDocumentCommitMetric = {
  count: 29,
  label: "본인 문서 변경 커밋",
  scope: "2026.04~05 · 기획·명세 등 Docs/ 기준 · 병합 제외",
} as const;

function getProject(slug: PmProject["slug"]) {
  const project = selectedProjects.find((item) => item.slug === slug);
  if (!project) throw new Error(`PM print project not found: ${slug}`);
  return project;
}

function ProjectMeta({ project }: { project: PmProject }) {
  return (
    <dl className={styles.projectMeta}>
      <div><dt>기간</dt><dd>{project.period}</dd></div>
      {project.team && <div><dt>구성</dt><dd>{project.team}</dd></div>}
      <div><dt>내 역할</dt><dd>{project.role}</dd></div>
    </dl>
  );
}

function EvidenceImage({
  src,
  alt,
  caption,
  width,
  height,
  phone = false,
}: {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  phone?: boolean;
}) {
  return (
    <figure className={`${styles.evidenceImage} ${phone ? styles.phoneImage : ""}`}>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="eager"
        sizes={phone ? "300px" : "720px"}
      />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function PhonePair({ children }: { children: ReactNode }) {
  return <div className={styles.phonePair}>{children}</div>;
}

function RoleSplit({ mine, team }: { mine: string; team: string }) {
  return (
    <dl className={styles.roleSplit}>
      <div><dt>MY ROLE</dt><dd>{mine}</dd></div>
      <div><dt>TEAM</dt><dd>{team}</dd></div>
    </dl>
  );
}

export function PmPrintFndaPortfolio({ preview = false }: { preview?: boolean }) {
  const aekkim = getProject("aekkim");
  const busan = getProject("busan-eumgil");

  const slides: PrintSlide[] = [
    josIntroSlide("AI 도구마다 강점이 달라 역할을 나눴습니다. 각 AI가 공동 기억 저장소에서 앞선 결과를 받아 작업을 이어가도록 오케스트레이션을 설계했습니다."),
    ...getAgentDetailSlides({ includeObsidian: true }),
    ...fndaSlides,
    {
      id: "pm-print-cover",
      eyebrow: "Product manager portfolio · 2026",
      title: <><span>고객의 문제를 발견하고,</span>{" "}<span className={styles.coverTitleAccent}>작동하는 서비스로 구체화합니다.</span></>,
      className: styles.cover,
      content: (
        <div className={styles.coverGrid}>
          <div className={styles.coverStatement}>
            <p>{profile.name}</p>
            <p className={styles.coverRole}>Product Manager<br />고객경험 · AI 서비스 기획</p>
          </div>
          <div className={styles.coverSummary}>
            <p>현장과 데이터에서 고객의 불편을 찾고, 서비스의 핵심 경험을 설계합니다. 개발 경험과 AI 도구를 활용해 직접 구현하고, 실제 동작을 확인하며 개선합니다.</p>
            <ul className={styles.capabilityList}>
              <li><span>01 · 문제 발견</span>고객 조사와 데이터로 문제의 근거를 확인</li>
              <li><span>02 · 경험 설계</span>고객의 이용 흐름과 실행 가능한 범위를 설계</li>
              <li><span>03 · 구현·개선</span>AI와 개발로 구체화하고 실제 동작을 점검</li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: "pm-print-aekkim-intro",
      eyebrow: "Project 03 · Android 구독 관리 앱",
      title: aekkim.name,
      className: styles.projectIntro,
      content: (
        <div className={`${styles.introGrid} ${styles.phoneIntro}`}>
          <div className={styles.introCopy}>
            <p className={styles.lead}>{aekkim.headline}</p>
            <p>{aekkim.subtitle}</p>
            <section className={styles.problemBox} aria-label="주요 사용자 흐름">
              <span>CORE FLOW</span>
              <p>결제 내역에서 찾은 구독 후보를 사용자가 확인·제외한 뒤 구독 목록에 반영하는 흐름입니다.</p>
            </section>
            <ProjectMeta project={aekkim} />
            <p className={styles.teamResult}>{aekkimAward}</p>
          </div>
          <PhonePair>
            <EvidenceImage phone src={pmMedia.evidence.aekkimDashboard} alt="애낌 구독 통합 관리 화면" width={1080} height={2284} caption="구독 통합 관리" />
            <EvidenceImage phone src={pmMedia.evidence.aekkimPromotion} alt="디즈니플러스, 티빙, 웨이브 프로모션 상세 화면" width={1080} height={2284} caption="프로모션 상세" />
          </PhonePair>
        </div>
      ),
    },
    {
      id: "pm-print-aekkim-interface",
      eyebrow: "애낌 · 요구사항과 화면 구현",
      title: "구독 후보의 상태에 따라 다음 행동을 구분했습니다.",
      content: (
        <div className={styles.interfaceGrid}>
          <EvidenceImage phone src="/pm-improved/evidence/aekkim-candidate-list-demo.png" alt="여러 구독 후보, 구독 아님 버튼, 확인이 필요한 결제 1건과 확인완료 버튼" width={1080} height={2340} caption="후보·미해결 결제 확인 · 예시 데이터 앱 시연" />
          <ol className={styles.numberedEvidence}>
            <li><span>01</span><div><strong>서비스가 식별되면 확인 후 등록</strong><p>사용자가 목록에서 확인한 후보만 등록 단계로 보냅니다.</p></div></li>
            <li><span>02</span><div><strong>구독이 아닌 결제는 제외</strong><p>‘구독 아님’을 누르면 제외 상태를 표시하고 등록 대상에서 뺍니다.</p></div></li>
            <li><span>03</span><div><strong>서비스를 식별하기 어려우면 수동 확인</strong><p>남은 건수를 표시해 사용자가 결제와 구독 서비스를 직접 연결하도록 합니다.</p></div></li>
          </ol>
          <RoleSplit mine="확인·제외 화면을 구현하고, 후보가 중복으로 보이던 문제와 남은 건수 표시를 수정했습니다." team="구독 등록 요청·실패 처리와 번들 보완" />
        </div>
      ),
    },
    {
      id: "pm-print-busan-intro",
      eyebrow: "Project 02 · 보행약자 길안내 앱",
      title: busan.name,
      className: styles.projectIntro,
      content: (
        <div className={`${styles.introGrid} ${styles.phoneIntro}`}>
          <div className={styles.introCopy}>
            <p className={styles.lead}>{busan.headline}</p>
            <p>{busan.subtitle}</p>
            <section className={styles.problemBox} aria-label="팀의 AI 시설물 데이터 구축">
              <span>TEAM · AI DATA</span>
              <p>로드뷰 수집 → 볼라드·점자블록 식별 → 경로 가중치용 데이터 생성. 공공데이터에 부족한 보행 시설물 정보를 팀의 AI 모델로 보강했습니다.</p>
            </section>
            <ProjectMeta project={busan} />
          </div>
          <PhonePair>
            <EvidenceImage phone src={pmMedia.evidence.busanMap} alt="접근성 시설과 최근 목적지를 표시하는 부산이음길 지도 화면" width={720} height={1560} caption="실제 지도 화면 · 시설 탐색" />
            <EvidenceImage phone src={pmMedia.evidence.busanUserType} alt="저시력자와 보행약자 중 사용자 유형을 선택하는 부산이음길 화면" width={720} height={1560} caption="사용자 유형 선택 · 팀 서비스" />
          </PhonePair>
        </div>
      ),
    },
    {
      id: "pm-print-busan-planning",
      eyebrow: "부산이음길 · 핵심 기여 01",
      title: "기관을 직접 섭외해 현장 의견을 MVP 범위로 연결했습니다.",
      content: (
        <div className={styles.planningGrid}>
          <EvidenceImage src={pmMedia.evidence.busanMeeting} alt="MVP 지도 기능을 설명하고 의견을 나누는 미팅 현장" width={1920} height={1080} caption="MVP 기능을 설명하고 의견을 나눈 미팅 현장" />
          <ol className={styles.numberedEvidence}>
            <li><span>01 · </span><div><strong>초기 기획</strong><p>보행약자의 이동 조건을 다루는 서비스 방향을 처음부터 기획했습니다.</p></div></li>
            <li><span>02 · </span><div><strong>직접 섭외</strong><p>함세상 장애인자립생활센터에 연락해 미팅·인터뷰를 진행했습니다.</p></div></li>
            <li><span>03 · </span><div><strong>MVP 선정</strong><p>경로 비교, 사용자 유형 온보딩, 접근성 시설 탐색을 핵심 범위로 연결했습니다.</p></div></li>
          </ol>
          <blockquote>“이동 보조기기마다 다른 조건”을 화면과 기능의 선택 기준으로 바꿨습니다.</blockquote>
        </div>
      ),
    },
    {
      id: "pm-print-busan-map",
      eyebrow: "부산이음길 · 핵심 기여 02",
      title: "애자일 방식에 맞춰 지도 구현과 문서를 함께 갱신했습니다.",
      content: (
        <div className={styles.mapGrid}>
          <EvidenceImage phone src={pmMedia.evidence.busanMap} alt="부산이음길 길안내 지도 화면" width={720} height={1560} caption="길안내 지도 화면 · 실제 구현 캡처" />
          <div className={styles.mapDetails}>
            <section><span>MAP INTERACTION</span><h3>선택 핀 고정 렌더링</h3><p>길안내 지도 위 선택 핀이 화면의 기준 위치에 유지되도록 하고 카메라 이동·확대 제스처와 동기화했습니다.</p></section>
            <section className={styles.documentSync}>
              <div><span>애자일 문서 동기화</span><h3>구현 변화와 문서를 함께 갱신</h3><p>애자일 방식에서 바뀐 구현 기준을 요구사항·화면명세에 반영했습니다. 최신 문서를 유지하는 일이 팀의 협업 기준을 지키는 데 중요했습니다.</p></div>
              <p className={styles.documentMetric}><strong>{busanDocumentCommitMetric.count}<small>건</small></strong><span>{busanDocumentCommitMetric.label}</span><small>{busanDocumentCommitMetric.scope}</small></p>
            </section>
            <p className={styles.supportingWork}><strong>보조 구현</strong> 글자 크기 즉시 저장·적용 · 승인된 제보 구분 표시와 내용 확인 패널 연결</p>
            <RoleSplit mine="길안내 지도·마커 고정, 문서 갱신, 접근성 설정·제보 표시" team="AI 시설물 식별·경로 가중치용 데이터, 경로 탐색·공간 데이터 개발" />
          </div>
        </div>
      ),
    },
    {
      id: "pm-print-experience-contact",
      eyebrow: "Experience · Education · Awards · Contact",
      title: "현장과 데이터를 읽는 경험을 서비스 기획과 구현으로 넓혔습니다.",
      className: styles.closing,
      content: (
        <div className={styles.closingGrid}>
          <section className={styles.careerBlock}>
            <span>CAREER</span>
            <h3>{career.organization}</h3>
            <p>{career.title} · {career.period}</p>
            <p>
              {career.detail?.split(" / ").map((part, index) => (
                <Fragment key={part}>
                  {index > 0 && " / "}
                  <span className={styles.rolePeriod}>{part}</span>
                </Fragment>
              ))}
            </p>
            <ul>{career.bullets?.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
          </section>
          <section className={fndaStyles.awards} aria-label="수상">
            <h3>AWARDS</h3>
            <dl>
              <div><dt>이보쇼</dt><dd>신세계 FNDA 2차 프로젝트 우수상</dd></div>
              <div><dt>애낌</dt><dd>{aekkimAward}</dd></div>
            </dl>
          </section>
          <section className={styles.educationBlock}>
            <span>EDUCATION</span>
            <dl>{printEducation.map(({ organization, lines }) => (
              <div key={organization}>
                <dt>{organization}</dt>
                {lines.map((line) => <dd key={line}>{line}</dd>)}
              </div>
            ))}</dl>
          </section>
          <section className={`${styles.educationBlock} ${styles.toolsSection}`} aria-label="도구">
            <span>TOOLS</span>
            <dl className={styles.tools}>{skills.map((skill) => <div key={skill.label}><dt>{skill.label}</dt><dd>{skill.items}</dd></div>)}</dl>
          </section>
          <address className={styles.contactBlock}>
            <span>CONTACT</span>
            <strong>이재호 · <span>Product Manager</span></strong>
            <a href={links.email}>{links.email.replace("mailto:", "")}</a>
            <a href="https://ficstory.dev/PM/">ficstory.dev/PM/</a>
            <a href={links.github}>{links.github.replace("https://", "")}</a>
          </address>
        </div>
      ),
    },
  ];

  const orderedSlideIds = [
    "pm-print-cover",
    "pm-print-ibosho-intro",
    "pm-print-ibosho-research",
    "pm-print-ibosho-implementation",
    "pm-print-jos-intro",
    "pm-print-jos-memory",
    "pm-print-jos-execution",
    "pm-print-busan-intro",
    "pm-print-busan-planning",
    "pm-print-busan-map",
    "pm-print-aekkim-intro",
    "pm-print-aekkim-interface",
    "pm-print-experience-contact",
  ] as const;
  const orderedSlides = orderedSlideIds.map((id) => {
    const slide = slides.find((item) => item.id === id);
    if (!slide) throw new Error(`PM print slide not found: ${id}`);
    return slide;
  });
  const total = orderedSlides.length;

  return (
    <section
      className={`${styles.root} ${styles.editorial}`}
      data-pm-print=""
      data-pm-print-preview={preview ? "" : undefined}
      aria-label="이재호 PM 인쇄 포트폴리오 · FNDA 포함본"
    >
      <div className={styles.deck}>
        {orderedSlides.map((slide, index) => {
          const titleId = `${slide.id}-title`;
          const project = projects.find(({ prefix }) => slide.id.startsWith(prefix));
          const projectLabel = project ? `Project ${project.number}` : null;
          const headerLabel = project ? `${projectLabel} · ${project.name}` : slide.eyebrow;
          const description = slide.id.endsWith("-intro") ? project?.description : undefined;
          return (
            <article
              className={`${styles.page} ${slide.className ?? ""}`}
              id={slide.id}
              key={slide.id}
              data-pm-slide=""
              aria-labelledby={titleId}
            >
              <header className={styles.pageHeader}>
                <p>{headerLabel}</p>
              </header>
              <h2 id={titleId} className={description ? fndaStyles.projectTitle : undefined}>
                {description ? <><span>{slide.title}</span>{" "}<span className={fndaStyles.projectDescription}>{description}</span></> : slide.title}
              </h2>
              <div className={styles.pageContent} data-pm-slide-content="">{slide.content}</div>
              <footer className={styles.pageFooter}>
                <span>{projectLabel ?? slide.eyebrow.split(" · ")[0]}</span>
                <span>{String(index + 1).padStart(2, "0")}/{String(total).padStart(2, "0")}</span>
              </footer>
            </article>
          );
        })}
      </div>
    </section>
  );
}
