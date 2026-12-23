"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, X } from "lucide-react";
import styles from "./web.module.css";

const sections = [
  ["top", "소개"],
  ["work", "프로젝트"],
  ["experience", "실무 경력"],
  ["about", "교육·활동"],
  ["contact", "연락처"],
];

export function Contents() {
  const [current, setCurrent] = useState("top");

  useEffect(() => {
    const targets = sections.map(([id]) => document.getElementById(id)!);
    const sync = () => {
      const reachedEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const active = targets.filter((target) => target.getBoundingClientRect().top <= window.innerHeight * .28);
      setCurrent(reachedEnd ? "contact" : active.at(-1)?.id ?? "top");
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  return <nav className={styles.contents} aria-label="포트폴리오 목차">
    {sections.map(([id, label]) =>
      <a key={id} href={`#${id}`} aria-current={current === id ? "location" : undefined}>{label}</a>
    )}
  </nav>;
}

type WindowProps = {
  name: string;
  preview: ReactNode;
  chapters: string[];
  children: ReactNode;
};

export function ProjectWindow({ name, preview, chapters, children }: WindowProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const reader = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);

  function trackChapter() {
    const panel = reader.current;
    if (!panel) return;
    const sections = Array.from(panel.querySelectorAll("section"));
    const edge = panel.getBoundingClientRect().top + panel.clientHeight * .22;
    const last = panel.scrollHeight - panel.scrollTop - panel.clientHeight < 2;
    setChapter(last ? sections.length - 1 : Math.max(0, sections.filter((s) => s.getBoundingClientRect().top <= edge).length - 1));
  }

  function open() {
    dialog.current?.showModal();
    reader.current?.scrollTo(0, 0);
    setChapter(0);
  }

  function goTo(index: number) {
    const target = reader.current?.querySelectorAll("section")[index];
    target?.scrollIntoView({ block: "start" });
    target?.focus({ preventScroll: true });
  }

  return <>
    <button type="button" className={styles.launch} onClick={open}
      aria-label={`${name} 상세 보기`} aria-haspopup="dialog">
      {preview}
      <span className={styles.action}>상세 보기 <ArrowRight aria-hidden="true" /></span>
    </button>
    <dialog ref={dialog} aria-label={name + " 상세"} className={styles.dialog}
      onClick={(event) => { if (event.target === dialog.current) dialog.current.close(); }}>
      <div className={styles.window}>
        <div className={styles.titleBar}>
          <span>이재호 / {name}</span>
          <button type="button" aria-label="상세 닫기" onClick={() => dialog.current?.close()}><X aria-hidden="true" size={20} /></button>
        </div>
        <nav aria-label={name + " 상세 목차"} className={styles.tabs}>
          {chapters.map((label, i) =>
            <button type="button" key={label} aria-current={chapter === i ? "location" : undefined} onClick={() => goTo(i)}>{label}</button>
          )}
        </nav>
        <div ref={reader} className={styles.reader} onScroll={trackChapter}>{children}</div>
      </div>
    </dialog>
  </>;
}
