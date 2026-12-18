import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import styles from "./AekkimScreens.module.css";

const screens = [
  {
    file: "dashboard",
    title: "구독 대시보드",
    alt: "이번 달 구독료, 검토가 필요한 결제 내역, 이용 중인 구독 목록",
  },
  {
    file: "analysis",
    title: "구독 후보 분석",
    alt: "결제 기록과 최근 사용 정보를 바탕으로 정기 결제 후보를 정리하는 화면",
  },
  {
    file: "insights",
    title: "사용량 인사이트",
    alt: "최근 30일간 많이 사용한 서비스 순위와 구독별 사용 현황",
  },
];

export function AekkimScreens() {
  return (
    <div className={styles.gallery}>
      <ul className={styles.screens} role="list" aria-label="애낌 앱 캡처">
        {screens.map(({ file, title, alt }) => {
          const src = `/pm-improved/aekkim/${file}.jpg`;
          return (
            <li key={file}>
              <a className={styles.screen} href={src} target="_blank" rel="noreferrer">
                <Image className={styles.capture} src={src} alt={alt} width={648} height={1370} />
                <span className={styles.label}>
                  {title}
                  <ArrowUpRight size={16} aria-label="크게 보기, 새 탭" />
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <p className={styles.swipeHint}>옆으로 넘겨 다른 화면 보기</p>
    </div>
  );
}
