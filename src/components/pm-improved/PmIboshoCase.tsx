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
          <p>온라인 설문에서는 최근 3개월 안에 대형마트를 방문했는지, 장을 보며 무엇이 어려웠는지, 어떻게 해결하려 했는지 물었습니다. 11월 8일에는 팀원 5명이 이마트 연제점에서 고객이 가격표와 행사 조건을 확인하고 상품을 고르는 과정을 살폈습니다. 현장 기록 31건에는 고객 인터뷰 8건이 포함돼 있습니다.</p>
          <div className={entry.captures}>
            <Capture file="final-research" width={1600} height={900} alt="온라인 설문 150명과 인터뷰 8건을 포함한 현장 관찰 31건의 조사 방법" caption="용인 최종 발표 31쪽 · 설문에서는 불편과 해결 행동을, 매장에서는 상품 앞에서 무엇을 확인하는지 조사했습니다." />
            <Capture file="final-fieldwork" width={1600} height={900} alt="부산 후보 점포 5곳의 반경 5km와 겹치는 행정동에서 50대 여성 거주 규모를 비교한 표" caption="용인 최종 발표 32쪽 · 후보 점포 5곳 중 주변에 50대 여성이 가장 많이 거주하는 연제점을 조사 장소로 골랐습니다." />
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
            <Capture file="final-responses" width={1600} height={900} alt="직원 문의 65명, 포장·매장 안내 38명, 인터넷 검색 35명을 비교한 막대그래프" caption="용인 최종 발표 7쪽 · 어려움을 겪은 110명이 시도한 해결 행동입니다. 복수응답으로 집계했습니다." />
            <Capture file="final-decision" width={1600} height={900} alt="어느 정도 해결됐지만 구매 판단이 어려웠다고 답한 57명, 어려움 경험자 110명의 51.8%" caption="용인 최종 발표 8쪽 · 51.8%의 분모는 어려움을 겪은 110명입니다." />
          </div>
        </CaseSection>
        <CaseSection id="decision" label="서비스 진입점" title="앱에서는 홈에서, 매장에서는 매대 앞에서 질문을 시작합니다.">
          <p>이마트 앱을 열었다면 홈에서 이보쇼를 눌러 질문합니다. 매장에서는 매대 QR로 접속하거나, 이미 고른 상품의 포장 바코드를 비춰 상품을 찾을 수 있도록 설계했습니다.</p>
          <div className={entry.entrances}>
            <figure>
              <h3>앱 홈에서 이보쇼 열기</h3>
              <PmVideoPreview file="ibosho" name="이보쇼 앱 홈 진입" description="이마트 앱 홈에서 이보쇼를 열고 ‘이보쇼 넌 누구야?’라고 묻자, 상품 찾기와 비교를 도와준다는 답변이 나타납니다." width={750} height={810} loop={false} wide />
              <figcaption>용인 최종 발표 16쪽 · 홈 화면에서 첫 질문과 답변까지 이어집니다.</figcaption>
            </figure>
            <figure id="barcode">
              <h3>이미 손에 든 상품은 바코드로 찾기</h3>
              <PmVideoPreview file="iboshoBarcode" name="링귀니 바코드 스캔" description="매장에서 링귀니 포장을 돌려 뒷면 바코드를 비추면 5K프라이스 링귀니 500g 상품 카드와 이보쇼의 확인 답변이 뜹니다." width={504} height={1048} loop />
              <figcaption>용인 최종 발표 20쪽 · 링귀니 포장을 돌려 바코드를 읽고 상품을 확인하는 5.4초 현장 촬영입니다. <a className={entry.original} href="/pm-fnda/ibosho-barcode-original.gif" target="_blank" rel="noreferrer">원본 GIF 열기 (새 창)</a></figcaption>
            </figure>
          </div>
          <div className={entry.captures}>
            <Capture file="final-scan-detail" width={1600} height={900} alt="링귀니 포장 뒷면의 바코드와 5K프라이스 링귀니 500g 상품 카드가 함께 보이는 장표" caption="용인 최종 발표 20쪽 · 스캔으로 찾은 상품명과 용량을 확인한 뒤 그 상품에 대해 질문할 수 있습니다." />
            <Capture file="final-entry-channels" width={1600} height={900} alt="이마트 앱 홈과 매대 QR로 접속한 뒤 글·음성·바코드를 선택해 첫 질문을 하는 흐름" caption="용인 최종 발표 46쪽 · 앱 홈과 매대 QR에서 첫 질문까지 필요한 동의와 입력 단계를 정리했습니다." />
          </div>
        </CaseSection>
        <CaseSection id="action" title="“같이 살 상품”을 물으면 방금 본 상품을 기준으로 추천합니다.">
          <p>초기 시제품은 이 요청을 새 검색으로 처리했습니다. 선택한 상품과 연결된 추천을 보여주도록 동작을 고치고, 추천 카드를 눌러 상세를 확인한 뒤 돌아와도 기존 목록이 남게 했습니다.</p>
          <figure className={detail.mediaEvidence}>
            <ProjectVisual slug={project.slug} />
            <figcaption>{project.caption}</figcaption>
          </figure>
        </CaseSection>
        <CaseSection id="collaboration" label="팀 프로젝트에서 맡은 일" title="팀장으로 고객조사와 시제품 구현을 맡고, 팀을 대표해 발표했습니다.">
          <p>장보기 경험을 묻는 설문을 설계하고 응답 150건을 분석했습니다. 조사에서 드러난 어려움을 바탕으로 상품 상세 화면에서 바로 질문하는 흐름을 기획하고 Android로 구현했습니다. 용인 최종 발표에서는 고객들이 매장에서 겪은 문제를 소개하고, 링귀니 바코드를 읽어 상품을 찾는 과정을 촬영한 시연으로 보여줬습니다.</p>
        </CaseSection>
        <CaseSection id="result" title="이보쇼로 FNDA 프로젝트 우수상을 받았습니다.">
          <p>팀은 이마트 앱에서 고객의 장보기를 돕는 AI 에이전트를 제안했습니다. 상품을 스캔한 뒤 그 상품에 대해 묻고 연관 상품을 추천받는 과정을 Android 시제품으로 구현해 발표했습니다.</p>
        </CaseSection>
        <CaseSection id="learning" title="추천을 검증할 때는 고객의 두 번째 질문까지 봐야 했습니다.">
          <p>바코드로 링귀니를 찾은 고객에게는 “이 면에 어울리는 소스는?”이라는 질문이면 충분합니다. 이 요청을 처리하려면 에이전트가 앞에서 찾은 상품을 기억해야 합니다. 시제품을 만들면서 첫 검색의 정확도와 후속 추천의 적절성을 따로 확인해야 한다는 점을 배웠습니다.</p>
        </CaseSection>
      </CaseBody>
      <NextProject project={project} />
    </main>
  );
}
