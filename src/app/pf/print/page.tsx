import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { activities, awards, career, education, profile, projects, strengths, type Project, type Story } from "../content";
import { ExhibitView, plates } from "../Exhibit";
import { PixelWord, Signature } from "../Lettering";
import { PrintButton } from "./PrintButton";
import s from "./print.module.css";

export const metadata: Metadata = {
  title: { absolute: "이재호 포트폴리오 | A4 가로 인쇄본" },
};

const entries = [...projects, career];
const cases = entries.flatMap((project) => project.stories.map((story) => ({ project, story })));
const count = cases.length + 3;
const pageNo = (n: number) => String(n).padStart(2, "0");

function Sheet({ n, label, children }: { n: number; label: string; children: ReactNode }) {
  return <section id={`p${n}`} className={s.sheet} aria-label={`${n}쪽 ${label}`}>
    <div className={s.paper}>
      <div className={s.running}><span>JAEHO LEE / 2026</span><span>{label}</span></div>
      {children}
      <footer className={s.running}><span>이재호 · {profile.email}</span><span>{pageNo(n)} / {count}</span></footer>
    </div>
  </section>;
}

function Cover() {
  return <Sheet n={1} label="PORTFOLIO">
    <div className={s.cover}>
      <div className={s.sign}><Signature /></div>
      <div className={s.index}>
        <h2>이재호 <span>포트폴리오</span></h2>
        <ol>
          <li><span>핵심 역량</span>02</li>
          {entries.map((item) => <li key={item.id}>
            <span>{item.name}</span>{pageNo(3 + cases.findIndex(({ project }) => project === item))}
          </li>)}
          <li><span>교육·수상·활동</span>{count}</li>
        </ol>
      </div>
      <p>{profile.headline.join(" ")}</p>
    </div>
  </Sheet>;
}

function Overview() {
  return <Sheet n={2} label="핵심 역량">
    <div className={s.overview}>
      <div className={s.bio}>
        <Image width={660} height={736} loading="eager" src={profile.photo} alt="이재호" />
        <h2>이재호</h2>
        <p>{profile.intro}</p>
      </div>
      <div className={s.skills}>
        <PixelWord text="SKILLS" />
        {strengths.map(([title, copy, source]) =>
          <div key={title}>
            <h3>{title} <small>{source}</small></h3>
            <p>{copy}</p>
          </div>
        )}
      </div>
    </div>
  </Sheet>;
}

function CasePage({ n, project, story }: { n: number; project: Project; story: Story }) {
  const { name, role, area, period, stories, award } = project;
  const { title, paragraphs, result, exhibit } = story;
  const section = entries.indexOf(project) + 1;
  return <Sheet n={n} label={`${pageNo(section)} / ${name} · ${area}`}>
    <header className={s.caseTitle}>
      <h2>{title}</h2>
      <p>{period}　/　{role}</p>
    </header>
    <div className={s.caseGrid}>
      <div className={s.copy}>
        {paragraphs.map((p) => <p key={p}>{p}</p>)}
        <p className={s.result}>{result}</p>
        {award && story === stories.at(-1) && <p className={s.award}>{award} · 팀 수상</p>}
      </div>
      <figure>
        <ExhibitView id={exhibit} mode="print" />
        <figcaption>{plates[exhibit].caption}</figcaption>
      </figure>
    </div>
  </Sheet>;
}

function Credentials() {
  return <Sheet n={count} label="교육·수상·활동">
    <div className={s.credentials}>
      <h2>교육과 수상, 함께한 활동</h2>
      {([["교육", education], ["수상", awards], ["활동", activities]] as const).map(([title, rows]) =>
        <section key={title}>
          <h3>{title}</h3>
          <dl>
            {rows.map(([period, name, note]) =>
              <div key={name}>
                <dt>{period}</dt>
                <dd><strong>{name}</strong><p>{note}</p></dd>
              </div>
            )}
          </dl>
        </section>
      )}
      <p className={s.links}><a href={`mailto:${profile.email}`}>{profile.email}</a><a href={profile.github}>github.com/Ficstory</a></p>
    </div>
  </Sheet>;
}

export default function PrintPage() {
  return <main className={s.preview}>
    <div className={s.toolbar}>
      <Link href="/pf/">← 웹으로</Link>
      <h1>이재호 포트폴리오 <span>A4 가로 · {count}쪽</span></h1>
      <PrintButton />
    </div>
    <div className={s.book}>
      <Cover />
      <Overview />
      {cases.map(({ project, story }, index) =>
        <CasePage key={story.exhibit} n={index + 3} project={project} story={story} />
      )}
      <Credentials />
    </div>
  </main>;
}
