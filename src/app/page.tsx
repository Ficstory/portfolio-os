import type { Metadata } from "next";
import Harbor from "@/components/harbor/Harbor";
import { baseUrl } from "@/lib/seo";

const title = "이재호의 항구 | 포트폴리오";
const description =
  "고객 조사와 매장 운영 기획, AI 업무 자동화, 공공자료 분석을 직접 수행한 이재호의 포트폴리오입니다.";
const image = {
  url: "/og/jaeho-harbor.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "한국해양대, 부산참여연대, 싸피, 신세계 FNDA를 네 섬으로 표현한 이재호의 항구",
};

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  applicationName: "Ficstory",
  alternates: { canonical: baseUrl },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "Ficstory",
    url: baseUrl,
    title,
    description,
    images: [image],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [image],
  },
};

export default function Home() {
  return <Harbor />;
}
