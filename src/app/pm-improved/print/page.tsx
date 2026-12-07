import type { Metadata } from "next";

import { PmPrintPortfolio } from "@/components/pm-improved/print/PmPrintPortfolio";
import { PmPrintToolbar } from "@/components/pm-improved/PmPrintToolbar";
import styles from "@/components/pm-improved/printPreview.module.css";
import fnda from "@/components/pm-improved/print/PmPrintFndaSlides.module.css";
import { baseUrl } from "@/lib/seo";

const description = "이보쇼, J-OS, 부산이음길, 애낌을 담은 13쪽 PM 포트폴리오입니다.";

export const metadata: Metadata = {
  title: { absolute: "인쇄 미리보기 | 이재호 PM 포트폴리오" },
  description,
  alternates: { canonical: new URL("/PM/print/", baseUrl).toString() },
  openGraph: {
    title: "인쇄 미리보기 | 이재호 PM 포트폴리오",
    description,
    url: new URL("/PM/print/", baseUrl).toString(),
    type: "website",
    images: [],
  },
  twitter: {
    card: "summary",
    title: "인쇄 미리보기 | 이재호 PM 포트폴리오",
    description,
    images: [],
  },
  robots: { follow: false, index: false },
};

export default function PmPrintPreviewPage() {
  return <main id="pm-content" tabIndex={-1} className={styles.previewMain}>
    <nav className={fnda.previewNav} aria-label="인쇄 포트폴리오 바로가기">
      <div><h1>이재호 PM 포트폴리오</h1><p>13쪽 · 고객 조사부터 서비스 기획과 시제품까지</p></div>
      <div>
        <a href="#pm-print-cover">표지</a>
        <a href="#pm-print-ibosho-intro">01 · 이보쇼</a>
        <a href="#pm-print-jos-intro">02 · J-OS</a>
        <a href="#pm-print-busan-intro">03 · 부산이음길</a>
        <a href="#pm-print-aekkim-intro">04 · 애낌</a>
        <a href="/pm-fnda/PM-FNDA-13p.pdf" download="이재호 PM 포트폴리오.pdf">PDF 다운로드</a>
      </div>
    </nav>
    <PmPrintToolbar />
    <PmPrintPortfolio preview />
  </main>;
}
