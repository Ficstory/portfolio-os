import Image from "next/image";
import Link from "next/link";
import { ArrowUp, ArrowUpRight, FileText } from "lucide-react";
import { activities, awards, career, education, profile, projects, type Project } from "./content";
import { ExhibitView, plates } from "./Exhibit";
import { PixelWord, Signature } from "./Lettering";
import { Contents, ProjectWindow } from "./Interactions";
import { Presentation, Showcase } from "./Showcase";
import { JosRecording } from "./JosRecording";
import styles from "./web.module.css";

function Heading({ text, label }: { text: string; label: string }) {
  return <h2 className={styles.heading}><PixelWord text={text} /><span>{label}</span></h2>;
}

function Case({ project, number }: { project: Project; number: string }) {
  const { name, id, area, period, summary, role, award, stories } = project;
  const chapters = stories.length === 1 ? ["개요", "과정과 결과"] :
    ["개요", ...(id === "career" ? ["조사·분석", "교육·협의"] : ["문제와 판단", "구현과 검증"])];
  return <article className={styles.project} id={id}>
    <div className={styles.brief}>
      <div>
        <p className={styles.area}><span>{number}</span> {area}</p>
        <h3>{name}</h3>
        <p className={styles.period}>{period}</p>
      </div>
      <div>
        <p>{summary}</p>
        <p className={styles.role}>{role}</p>
        {award && <p className={styles.award}>{award} · 팀 수상</p>}
      </div>
    </div>
    <ProjectWindow name={name} chapters={chapters} projectId={id}>
      <section tabIndex={-1}>
        <p className={styles.area}>{area}</p>
        <h3>{name}</h3>
        <dl className={styles.meta}>
          <div><dt>기간</dt><dd>{period}</dd></div>
          <div><dt>맡은 일</dt><dd>{role}</dd></div>
          {award && <div><dt>수상</dt><dd>{award} · 팀 수상</dd></div>}
        </dl>
        <p>{summary}</p>
        {id !== "jos" && <Showcase id={id} name={name} />}
      </section>
      {stories.map(({ title, paragraphs, result, exhibit }, index) =>
        <section key={exhibit} tabIndex={-1}>
          <h4>{title}</h4>
          {paragraphs.map((copy) => <p key={copy}>{copy}</p>)}
          {exhibit === "jos" ? <JosRecording /> : exhibit !== "cart" && <figure>
            <ExhibitView id={exhibit} mode="detail" />
            <figcaption>{plates[exhibit].caption}{plates[exhibit].images && <span>사진을 누르면 원본이 새 탭에서 열립니다.</span>}</figcaption>
          </figure>}
          <p className={styles.finding}>{result}</p>
          {index === stories.length - 1 && <Presentation id={id} name={name} />}
        </section>
      )}
    </ProjectWindow>
  </article>;
}

export default function Portfolio() {
  return <div className={styles.web}>
    <a className={styles.skip} href="#work">프로젝트로 건너뛰기</a>
    <Contents />
    <main>
      <header id="top" className={styles.intro}>
        <div className={styles.topline}>
          <span>이재호 <span aria-hidden="true">/</span> PORTFOLIO 2026</span>
          <Link prefetch={false} href="/pf/print/"><FileText size={16} aria-hidden="true" /> PDF 인쇄본 <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
        <h1><span className="sr-only">이재호 포트폴리오 · Jaeho Lee</span><Signature /></h1>
        <p className={styles.statement}>{profile.headline[0]}<br />{profile.headline[1]}</p>
        <p className={styles.blurb}>{profile.intro}</p>
      </header>
      <section id="work">
        <Heading text="WORK" label="프로젝트" />
        {projects.map((project, i) => <Case project={project} number={`0${i + 1}`} key={project.id} />)}
      </section>
      <section id="experience">
        <Heading text="CAREER" label="실무 경력" />
        <Case project={career} number="06" />
      </section>
      <section id="about">
        <Heading text="ABOUT" label="교육과 활동" />
        {([["교육", education], ["수상", awards], ["활동", activities]] as const).map(([name, entries]) =>
          <div key={name} className={styles.history}>
            <h3>{name}</h3>
            <dl>{entries.map(([date, title, note]) =>
              <div key={title}><dt>{date}</dt><dd>{title}<span>{note}</span></dd></div>
            )}</dl>
          </div>
        )}
      </section>
      <section id="contact">
        <Heading text="CONTACT" label="연락처" />
        <div className={styles.contact}>
          <Image alt="이재호" width={110} height={123} src={profile.photo} />
          <div>
            <h3>이재호</h3>
            <a href={`mailto:${profile.email}`}>{profile.email} ↗</a>
            <a href={profile.github}>github.com/Ficstory ↗</a>
          </div>
        </div>
      </section>
    </main>
    <footer className={styles.footer}>
      <span>© 2026 JAEHO LEE</span>
      <a href="#top">맨 위로 <ArrowUp size={16} aria-hidden="true" /></a>
    </footer>
  </div>;
}
