"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { josNotes, josRecording } from "./josMedia";
import styles from "./jos-recording.module.css";

export function JosRecording() {
  const video = useRef<HTMLVideoElement>(null);
  const [selection, setSelection] = useState({ note: 0, passage: 2 });
  const note = josNotes[selection.note];
  const excerpt = note.passages[selection.passage];

  function showSource() {
    const player = video.current;
    if (!player) return;
    player.currentTime = note.time;
    player.focus({ preventScroll: true });
    player.scrollIntoView({ block: "center", inline: "nearest" });
    void player.play().catch(() => { /* Native controls remain available. */ });
  }

  return <div className={styles.demo}>
    <figure className={styles.recording}>
      <video ref={video} controls muted playsInline preload="none" poster={josRecording.poster}
        aria-label={josRecording.label} src={josRecording.video} />
      <figcaption>
        <span>이보쇼 자료로 답변을 생성하고 원문을 여는 과정</span>
        <a href={josRecording.video} target="_blank" rel="noreferrer">영상 크게 보기 (36초) <span aria-hidden="true">↗</span></a>
      </figcaption>
    </figure>
    <div className={styles.notes} role="group" aria-label="옵시디언 노트 연결 그래프">
      <strong className={styles.graphTitle}>옵시디언 노트 연결 그래프</strong>
      <div className={styles.hint}>시연에 쓴 노트 2개와 인용 8곳의 관계를 재구성했습니다. 작은 점을 누르면 해당 노트의 인용 구절이 보입니다.</div>
      <div className={styles.graph}>
        <svg aria-hidden="true" width="100%" height="100%">
          {josNotes.map((item, i) => <g key={item.title}>
            <line x1="50%" y1="46%" x2={item.x + "%"} y2="46%" data-lit={i === selection.note} />
            {item.passages.map((part, j) =>
              <line key={part.label} x1={item.x + "%"} y1="46%" x2={part.x + "%"} y2={part.y + "%"}
                data-lit={i === selection.note && j === selection.passage} />)}
          </g>)}
        </svg>
        <span className={styles.center}><span>이보쇼 답변</span></span>
        {josNotes.map((item, i) =>
          <div key={item.title} role="group" aria-label={item.title}>
            <span className={styles.hub} data-lit={i === selection.note} style={{ left: item.x + "%" }}><span>{item.label}</span></span>
            {item.passages.map((part, j) =>
              <button key={part.label} type="button" className={styles.point}
                style={{ left: part.x + "%", top: part.y + "%" }}
                aria-pressed={i === selection.note && j === selection.passage}
                onClick={() => setSelection({ note: i, passage: j })}><span>{part.label}</span></button>)}
          </div>)}
      </div>
      <div className={styles.excerpt}>
        <div role="status" aria-atomic="true">
          <span>{note.title}</span>
          <blockquote>{excerpt.text}</blockquote>
        </div>
        <button type="button" onClick={showSource}>
          <Play size={14} aria-hidden="true" fill="currentColor" /> 00:{note.time} 원문 장면 보기
        </button>
      </div>
    </div>
  </div>;
}
