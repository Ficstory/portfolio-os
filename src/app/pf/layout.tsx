import type { Metadata } from "next";
import styles from "./base.module.css";

const title = "이재호 포트폴리오";
const description = "고객 조사와 매장 운영 기획, AI 업무 자동화, 서비스 개발, 시민 교육과 공공자료 분석 경험을 소개합니다.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: { title, description, images: [], url: "/pf/" },
  twitter: { card: "summary", title, description, images: [] },
  robots: { index: false, follow: false },
};

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return <div className={styles.portfolio}>{children}</div>;
}
