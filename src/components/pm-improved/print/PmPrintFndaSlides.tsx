import Image from "next/image";
import barcodeResult from "./ibosho-barcode-result.webp";
import type { PrintSlide } from "./PmPrintPortfolio";
import base from "./PmPrintPortfolio.module.css";
import styles from "./PmPrintFndaSlides.module.css";

function Shot({ src, alt, caption, width = 1440, height = 3120 }: { src: string; alt: string; caption: string; width?: number; height?: number }) {
  return <figure className={styles.phone}>
    <Image src={src} alt={alt} width={width} height={height} loading="eager" sizes="230px" />
    <figcaption>{caption}</figcaption>
  </figure>;
}

export const fndaSlides: PrintSlide[] = [
  {
    id: "pm-print-ibosho-intro",
    eyebrow: "FNDA 2차 · 서비스 제안 · Android 시제품",
    title: "이보쇼",
    className: styles.slide,
    content: <div className={styles.appIntro}>
      <div>
        <p className={base.lead}>정보를 찾은 다음,<br />내 상황에 맞게 고르는 대화.</p>
        <p className={styles.description}>상품 설명·추천·쇼핑메모를 연결하는 AI 쇼핑 에이전트입니다. 이마트 앱 내 기능으로 기획하고, 별도 Android 시제품을 제작했습니다.</p>
        <section className={base.problemBox}><span>CORE EXPERIENCE</span><p>바코드로 상품 확인 → 목적·조건 질문 → 설명·추천 → 쇼핑메모</p></section>
        <dl className={base.projectMeta}>
          <div><dt>기간</dt><dd>2026.10.21–11.13</dd></div>
          <div><dt>결과물</dt><dd>기획서 · Android 앱 · 발표자료</dd></div>
          <div><dt>내 역할</dt><dd>설문 설계·조사·분석 / 서비스·UI 기획 / 시제품 구현·개선</dd></div>
        </dl>
        <p className={base.teamResult}>FNDA 산업융합 프로젝트 우수상 · 2026.12 · 팀 수상</p>
      </div>
      <div className={styles.phones}>
        <Shot src={barcodeResult.src} width={barcodeResult.width} height={barcodeResult.height} alt="포장 바코드 아래에 인식한 상품의 사진·이름·용량이 카드로 표시된 시제품 화면" caption="바코드로 상품 찾기" />
        <Shot src="/pm-fnda/ibosho-conversation.png" alt="선택한 상품을 바탕으로 함께 구매할 상품을 추천받는 대화 화면" caption="상품을 고른 뒤 추천 대화" />
        <p className={styles.phoneNote}>Android 시제품 화면</p>
      </div>
    </div>,
  },
  {
    id: "pm-print-ibosho-research",
    eyebrow: "이보쇼 · 고객 문제와 서비스 기획",
    title: "정보를 확인해도 구매 판단이 어려운 고객에 주목했습니다.",
    className: styles.slide,
    content: <div className={styles.iboshoResearch}>
      <div className={styles.surveyStats}>
        <section><span>장보기 중 어려움 경험</span><strong>80.3<small>%</small></strong><p>최근 3개월 대형마트 방문자<br /><b>137명 중 110명</b></p></section>
        <section><span>부분 해결 후에도 판단 부족</span><strong>51.8<small>%</small></strong><p>어려움을 경험한 응답자<br /><b>110명 중 57명</b></p></section>
      </div>
      <div className={styles.researchReasoning}>
        <section><span>INTERPRETATION</span><h3>찾는 것에서, 이해하고 선택하는 것으로</h3><p>검색·포장·후기에서 얻은 정보를 자신의 사용 목적에 맞게 해석하는 과제가 남았습니다.</p></section>
        <section><span>SERVICE DECISION</span><h3>목적과 조건을 이어받는 대화</h3><p>“샐러드에 쓸 거예요”처럼 고객이 알려주는 상황을 상품 설명·추천 이유·후속 질문에 연결하도록 기획했습니다.</p></section>
        <section><span>내 기여 · 설문 설계와 응답 분석</span><p>최근 3개월 내 대형마트 방문 여부로 문항을 나누고, 불편을 겪은 고객에게 해결 방법과 그 결과를 차례로 물었습니다. 응답 150건을 분석해 정보를 찾고도 구매 판단이 어려웠던 57명을 확인했습니다.</p></section>
      </div>
    </div>,
  },
  {
    id: "pm-print-ibosho-implementation",
    eyebrow: "이보쇼 · 핵심 경험 구현",
    title: "선택한 상품을 중심으로 대화와 추천이 이어지게 했습니다.",
    className: styles.slide,
    content: <div className={styles.implementation}>
      <Shot src="/pm-fnda/ibosho-recommendations.png" alt="이보쇼 Android 시제품의 연관 상품 추천 카드" caption="선택한 상품에 대한 연관 추천" />
      <div className={styles.implementationCopy}>
        <ol className={base.numberedEvidence}>
          <li><span>01</span><div><h3>상품을 다시 설명하지 않아도 이어지는 대화</h3><p>화면에서 선택한 상품을 대화의 기준으로 유지하도록 설계했습니다. 상품 상세를 확인한 뒤 같은 상품에 대해 질문할 수 있게 구현했습니다.</p></div></li>
          <li><span>02</span><div><h3>“같이 살 상품”을 새로운 검색으로 처리하던 문제 개선</h3><p>연관 추천 요청을 일반 검색으로 해석하던 동작을 수정했습니다. 선택한 상품을 유지하고, 그 상품과 연결된 추천을 보여주도록 바꿨습니다.</p></div></li>
          <li><span>03</span><div><h3>고객의 장보기 성향을 다음 추천에 반영</h3><p>고객이 직접 밝힌 선호를 저장해 다음 장보기에도 활용하도록 설계했습니다. 시제품에서는 저장한 쇼핑메모와 시연용 구매 이력을 바탕으로 고객별로 어울리는 상품을 추천했습니다.</p></div></li>
        </ol>
        <div className={styles.callout}><strong>Android 시제품 구현</strong><p>상품 검색부터 추천 상품 상세 확인·대화 복귀까지 실제 휴대폰에서 동작을 확인했습니다.</p></div>
      </div>
    </div>,
  },
];
