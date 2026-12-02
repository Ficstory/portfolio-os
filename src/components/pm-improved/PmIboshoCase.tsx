import { TILMedia } from "@/components/til/TILMedia";
import type { PmProject } from "./content";
import { CaseBody, CaseHero, CaseSection, EvidenceList, NextProject } from "./PmCaseStudy";
import { ProjectVisual } from "./PmVisuals";
import { PmVideoPreview } from "./PmVideoPreview";
import entry from "./iboshoCase.module.css";
import base from "./pm.module.css";
import detail from "./caseStudy.module.css";

function Capture({ file, width, height, alt, caption }: {
  file: string; width: number; height: number; alt: string; caption: string;
}) {
  return <TILMedia block={{ type: "image", src: `/pm-fnda/ibosho-${file}.webp`, width, height, alt, caption }} />;
}

export function PmIboshoCase({ project }: { project: PmProject }) {
  return (
    <main id="pm-content" tabIndex={-1} className={`${base.container} ${entry.casePage}`}>
      <CaseHero project={project} />
      <CaseBody labels={{ problem: "고객조사 과정", decision: "서비스 진입점", collaboration: "팀 프로젝트에서 맡은 일" }}>
        <CaseSection id="problem" label="고객조사 과정" title="정보를 찾은 뒤에도 장바구니에 담기가 망설여졌습니다.">
          <p>장을 볼 때는 포장과 후기를 읽고도 선택이 어려울 때가 있습니다. 올리브유의 특징을 알아도 샐러드에 뿌려 먹기에 적당한지는 따로 판단해야 합니다. 설문에서는 고객이 장을 보며 어떤 어려움을 겪었고, 정보를 찾아본 뒤 궁금한 점이 얼마나 풀렸는지 물었습니다.</p>
          <p>최근 3개월 안에 대형마트를 방문했는지 먼저 물었습니다. 장을 보며 어려움을 겪은 응답자에게는 가장 최근의 한 장면을 떠올려 달라고 했습니다. 이어서 무엇이 어려웠는지, 어떻게 해결하려 했는지, 그 뒤 구매를 결정할 수 있었는지 순서대로 물었습니다.</p>
          <div className={entry.captures}>
            <Capture file="survey-flow" width={1075} height={1252} alt="방문·구매 경험에 따라 어려움과 해결 경험 문항으로 이동하는 설문 분기표" caption="설문 설계서 4쪽 · 방문 경험과 구매 역할에 따라 응답자가 받을 질문을 나눴습니다." />
            <Capture file="survey-questions" width={1080} height={1200} alt="어려웠던 점, 시도한 행동, 해결 정도를 차례로 묻는 설계 문항과 보기" caption="설문 설계서 8쪽 · 설계 당시의 질문과 보기입니다. 실제 조사에서는 불편을 최대 두 개, 해결 행동은 여러 개 고를 수 있었습니다." />
          </div>
        </CaseSection>
        <CaseSection id="evidence" title="장보기에 어려움을 겪은 110명 중 57명은 판단할 정보가 더 필요했습니다.">
          <EvidenceList items={[
            { title: "설문 응답 150건", text: "11월 6일까지 수집한 응답에서 최근 3개월 안에 대형마트를 방문한 사람은 137명이었습니다." },
            { title: "137명 중 110명 · 80.3%", text: "최근 방문자 중 장을 보며 어려움을 겪었다고 답한 사람입니다." },
            { title: "110명 중 57명 · 51.8%", text: "어려움을 겪은 사람 중 문제를 일부 해결한 뒤에도 구매를 판단하기 어려웠다고 답한 사람입니다." },
          ]} />
          <p>어려움을 겪은 110명 중 65명은 직원에게 물었고, 38명은 포장이나 매장 안내를 확인했고, 35명은 인터넷을 검색했습니다. 한 사람이 여러 행동을 고를 수 있었습니다. 다음 질문에서는 궁금증이 어느 정도 풀렸지만 구매를 결정하기에는 부족했다고 답한 사람이 57명이었습니다.</p>
          <p>지인과 가족을 중심으로 모은 응답입니다. 팀은 이 결과를 바탕으로 고객이 손에 든 상품을 자기 용도에 맞춰 물어볼 수 있는 흐름을 설계했습니다.</p>
          <div className={entry.captures}>
            <Capture file="responses" width={1600} height={900} alt="직원 문의 65명, 포장·매장 안내 38명, 인터넷 검색 35명을 비교한 막대그래프" caption="발표자료 9쪽 · 어려움을 겪은 110명이 시도한 해결 행동입니다. 복수응답으로 집계했습니다." />
            <Capture file="decision" width={1600} height={900} alt="어느 정도 해결됐지만 구매 판단이 어려웠다고 답한 57명, 어려움 경험자 110명의 51.8%" caption="발표자료 10쪽 · 51.8%의 분모는 어려움을 겪은 110명입니다." />
          </div>
        </CaseSection>
        <CaseSection id="decision" label="서비스 진입점" title="앱에서는 홈에서, 매장에서는 매대 앞에서 질문을 시작합니다.">
          <p>이마트 앱을 이미 열었다면 홈에서 이보쇼를 누르고, 장을 보다가 궁금해졌다면 매대의 QR을 찍도록 기획했습니다. 발표에서는 두 장면을 이렇게 보여줬습니다.</p>
          <div className={entry.entrances}>
            <figure>
              <h3>앱 홈에서 이보쇼 열기</h3>
              <PmVideoPreview file="ibosho" name="이보쇼 앱 홈 진입" description="이마트 앱 홈에서 이보쇼를 열고 ‘이보쇼 넌 누구야?’라고 묻자, 상품 찾기와 비교를 도와준다는 답변이 나타납니다." width={750} height={810} loop={false} wide />
              <figcaption>발표 시연 · 4초. 홈 화면에서 첫 질문과 답변까지 이어집니다.</figcaption>
            </figure>
            <div>
              <h3>매대에서 QR로 질문하기</h3>
              <Capture file="shelf-qr" width={840} height={560} alt="올리브유 매대에서 고객이 ‘샐러드에 쓸 올리브유를 찾고 계신가요?’라고 적힌 안내판의 QR을 찍는 시안" caption="매대 안내물 시안 · 어떤 상품을 살지 정하기 전, 안내판의 질문을 읽고 QR을 찍어 대화를 시작합니다." />
            </div>
          </div>
          <div className={entry.barcode}>
            <h3>이미 손에 든 상품은 바코드로 찾기</h3>
            <p>포장 바코드를 비추면 상품명과 용량이 뜹니다. 고객은 이름을 다시 입력할 필요 없이 그 상품을 두고 “샐러드에 써도 될까?”라고 물을 수 있습니다.</p>
            <Capture file="scan-detail" width={1600} height={900} alt="올리브유 병의 바코드를 비추는 휴대폰 화면과 스캔 결과인 피코크 올리브오일 500ml 상품 카드" caption="발표자료 22쪽 · 카메라에 비춘 포장과 스캔으로 찾은 상품 카드를 함께 볼 수 있습니다." />
          </div>
        </CaseSection>
        <CaseSection id="action" title="“같이 살 상품”을 물으면 방금 본 상품을 기준으로 추천합니다.">
          <p>초기 시제품은 이 요청을 새 검색으로 처리했습니다. 선택한 상품과 연결된 추천을 보여주도록 동작을 고치고, 추천 카드를 눌러 상세를 확인한 뒤 돌아와도 기존 목록이 남게 했습니다.</p>
          <figure className={detail.mediaEvidence}>
            <ProjectVisual slug={project.slug} />
            <figcaption>{project.caption}</figcaption>
          </figure>
        </CaseSection>
        <CaseSection id="collaboration" label="팀 프로젝트에서 맡은 일" title="고객 설문부터 서비스 설계와 시제품 구현까지 맡았습니다.">
          <p>신세계 FNDA 2차 프로젝트의 팀장을 맡아 설문을 설계하고 응답을 수집·분석했습니다. 조사에서 확인한 구매 판단의 어려움을 바탕으로 상품 상세와 대화 화면을 기획하고, Android 시제품에서 두 화면을 연결했습니다.</p>
        </CaseSection>
        <CaseSection id="result" title="상품 검색부터 대화로 돌아오는 과정까지 휴대폰에서 확인했습니다.">
          <p>상품을 찾아 질문하고, 추천 상품의 상세 정보를 확인한 뒤 대화로 돌아오는 과정을 실제 휴대폰에서 점검했습니다. 팀 프로젝트의 결과물은 이마트 앱에 제안한 서비스 기획서와 발표자료, 별도로 제작한 Android 시제품입니다.</p>
        </CaseSection>
        <CaseSection id="learning" title="화면이 바뀌어도 고객의 질문은 이어집니다.">
          <p>이 사례에서 중요한 단서는 ‘같이’라는 한 단어였습니다. 무엇과 같이 살지를 알려면 직전에 고른 상품을 기억해야 합니다. 추천 목록으로 돌아올 때까지 살펴보니, 화면 사이에 어떤 정보를 남겨야 하는지도 분명해졌습니다.</p>
        </CaseSection>
      </CaseBody>
      <NextProject project={project} />
    </main>
  );
}
