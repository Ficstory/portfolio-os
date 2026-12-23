import Image from "next/image";
import type { Exhibit } from "./content";
import { josRecording } from "./josMedia";
import styles from "./exhibit.module.css";

const evidence = "/pm-improved/evidence/";
const fnda = "/pm-fnda/";

type Asset = { src: string; alt: string };
type Plate = {
  caption: string;
  images?: Asset[];
  rows?: string[][];
};

export const plates: Record<Exhibit, Plate> = {
  survey: {
    caption: "이보쇼 설문 응답 150건 · 직전 집단을 기준으로 계산",
    rows: [
      ["137명", "최근 3개월 내 대형마트 방문", "전체 응답자 150명 중"],
      ["110명", "장보기 중 어려움을 경험", "137명 중 80.3%"],
      ["57명", "일부 해결했지만 판단에 어려움", "110명 중 51.8%"],
    ],
  },
  ibosho: {
    caption: "이보쇼 Android 시제품 · 바코드 인식, 상품 설명, 연관 추천",
    images: [
      { src: fnda + "ibosho-barcode-preview.webp", alt: "제품 바코드를 스캔하는 화면" },
      { src: fnda + "ibosho-conversation.png", alt: "고른 상품에 관해 대화를 이어가는 화면" },
      { src: fnda + "ibosho-recommendations.png", alt: "대화 안에서 함께 살 상품을 추천하는 목록" },
    ],
  },
  cart: {
    caption: "고래잇 세이프 카트 발표 자료 · 시트와 커버를 비치하는 모습의 제안 시안",
    images: [{ src: "/pf/cart-proposal.png", alt: "기존 카트에 거는 노란 시트와 매장에서 위생 커버를 제공하는 방법을 설명한 제안서" }],
  },
  jos: {
    caption: josRecording.caption,
    images: [{ src: josRecording.poster, alt: "J-OS 비서실이 이보쇼의 설문과 프로젝트 성과를 정리한 답변" }],
  },
  restart: {
    caption: "J-OS 실행 기록 · 직접 재현한 세 가지 상황 요약",
    rows: [
      ["01", "취소 후 재시작", "완료한 단계의 결과를 다시 불러옵니다."],
      ["02", "일부 단계 실패", "해당 결과가 필요 없는 작업은 계속합니다."],
      ["03", "호출 한도 도달", "실행을 멈추고 남은 단계를 구분합니다."],
    ],
  },
  route: {
    caption: "함세상 인터뷰 현장과 부산이음길 지도 화면",
    images: [
      { src: evidence + "busan-mvp-meeting.png", alt: "함세상에서 앱의 주요 기능을 설명하고 의견을 듣는 팀 회의" },
      { src: evidence + "busan-route-map.png", alt: "부산이음길 시제품의 지도와 경로 선택 화면" },
    ],
  },
  subscriptions: {
    caption: "애낌 Android 앱 · 구독 목록과 프로모션 상세 화면",
    images: [
      { src: evidence + "aekkim-dashboard-capture.png", alt: "이번 달 구독료 합계와 구독 중인 서비스 목록" },
      { src: evidence + "aekkim-promotion-capture.png", alt: "구독 서비스의 할인 혜택을 보여주는 상세 화면" },
    ],
  },
  review: {
    caption: "애낌 구독 후보 확인 화면 · 예시 결제 데이터",
    images: [
      { src: evidence + "aekkim-candidate-list-demo.png", alt: "결제에서 찾은 구독 후보를 확인하거나 제외하는 목록" },
      { src: evidence + "aekkim-candidate-review-capture.png", alt: "직접 서비스와 연결해야 하는 결제를 확인하는 화면" },
    ],
  },
  report: {
    caption: "2022~2023년 부산시 16개 구·군의회 공무국외출장 실태 분석 · 본인 작성 보고서 1쪽과 41쪽",
    images: [
      { src: "/pf/council-p01.png", alt: "보고서 제목과 작성자 이재호 간사가 명시된 첫 페이지" },
      { src: "/pf/council-p41.png", alt: "심사 독립성, 출국 60일 전 계획서 제출과 사후 평가를 제안한 마지막 페이지" },
    ],
  },
  field: {
    caption: "시민 교육 자료 27~28쪽과 대책위 활동 기록을 바탕으로 정리",
    rows: [
      ["01", "의회모니터단 교육", "질의와 답변, 안건 처리 결과를 구분해 기록"],
      ["02", "현장 방청", "상임위원회 방청일지 작성법 안내"],
      ["03", "전세사기 대책위원회", "피해 현황 설문과 간담회 안건 정리"],
    ],
  },
};

export function ExhibitView({ id, mode }: { id: Exhibit; mode: "preview" | "detail" | "print" }) {
  const plate = plates[id];
  return (
    <div className={styles.frame} data-art={id} data-mode={mode}>
      <div className={styles.art}>
        {plate.images?.map(({ src, alt }) => {
          const image = <Image src={src} alt={alt} fill loading={mode === "print" ? "eager" : "lazy"} sizes="760px" />;
          return mode === "detail"
            ? <a key={src} href={src} target="_blank" rel="noreferrer" aria-label={`${alt} 원본 열기 (새 탭)`}>{image}</a>
            : <span key={src}>{image}</span>;
        })}
        {plate.rows?.map(([value, label, note]) =>
          <div className={styles.row} key={value}>
            <strong>{value}</strong>
            <div><b>{label}</b><span>{note}</span></div>
          </div>
        )}
      </div>
    </div>
  );
}
