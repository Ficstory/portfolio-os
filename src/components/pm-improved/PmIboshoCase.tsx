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
      <CaseBody labels={{ problem: "고객조사 과정", decision: "서비스 진입점", action: "AI 에이전트 구현", collaboration: "팀 프로젝트에서 맡은 일", learning: "UI·UX 설계" }}>
        <CaseSection id="problem" label="고객조사 과정" title="정보를 찾은 뒤에도 장바구니에 담기가 망설여졌습니다.">
          <p>장을 볼 때는 포장과 후기를 읽고도 선택이 어려울 때가 있습니다. 올리브유의 특징을 알아도 샐러드에 뿌려 먹기에 적당한지는 따로 판단해야 합니다.</p>
          <p>온라인 설문에 응답한 150명에게 최근 3개월간 대형마트를 방문했는지 물었습니다. 방문 경험이 있는 고객에게는 장을 보며 겪은 어려움과 해결 방법을 물었습니다.</p>
          <p>11월 8일, 팀원 5명이 이마트 연제점에서 고객이 가격표와 행사 조건을 살피며 상품을 고르는 모습을 관찰했습니다. 고객 관찰 기록은 총 31건으로, 관찰만 한 사례가 23건, 인터뷰를 함께 진행한 사례가 8건이었습니다.</p>
          <div className={entry.captures}>
            <Capture file="final-research" width={1600} height={900} alt="온라인 설문 150명과 인터뷰 8건을 포함한 현장 관찰 31건의 조사 방법" caption="온라인 설문과 매장 관찰" />
            <Capture file="final-fieldwork" width={1600} height={900} alt="부산 후보 점포 5곳의 반경 5km와 겹치는 행정동에서 50대 여성 거주 규모를 비교한 표" caption="부산 5개 점포 비교와 연제점 선정 근거" />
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
            <Capture file="final-responses" width={1600} height={900} alt="직원 문의 65명, 포장·매장 안내 38명, 인터넷 검색 35명을 비교한 막대그래프" caption="장보기 불편을 해결하려고 시도한 방법 (110명, 복수응답)" />
            <Capture file="final-decision" width={1600} height={900} alt="어느 정도 해결됐지만 구매 판단이 어려웠다고 답한 57명, 어려움 경험자 110명의 51.8%" caption="정보를 찾아도 구매가 어려웠던 고객 57명(51.8%)" />
          </div>
        </CaseSection>
        <CaseSection id="decision" label="서비스 진입점" title="앱에서는 홈에서, 매장에서는 매대 앞에서 질문을 시작합니다.">
          <p>이마트 앱을 열었다면 홈에서 이보쇼를 눌러 질문합니다. 매장에서는 매대 QR로 접속하거나, 이미 고른 상품의 포장 바코드를 비춰 상품을 찾을 수 있도록 설계했습니다.</p>
          <div className={entry.entrances}>
            <figure>
              <h3>앱 홈에서 이보쇼 열기</h3>
              <PmVideoPreview file="ibosho" name="이보쇼 앱 홈 진입" description="이마트 앱 홈에서 이보쇼를 열고 ‘이보쇼 넌 누구야?’라고 묻자, 상품 찾기와 비교를 도와준다는 답변이 나타납니다." width={750} height={810} loop={false} wide />
              <figcaption>앱 홈에서 첫 질문까지</figcaption>
            </figure>
            <figure id="barcode">
              <h3>이미 손에 든 상품은 바코드로 찾기</h3>
              <PmVideoPreview file="iboshoBarcode" name="링귀니 바코드 스캔" description="매장에서 링귀니 포장을 돌려 뒷면 바코드를 비추면 5K프라이스 링귀니 500g 상품 카드와 이보쇼의 확인 답변이 뜹니다." width={504} height={1048} loop />
              <figcaption>링귀니 바코드 스캔 (5.4초) <a className={entry.original} href="/pm-fnda/ibosho-barcode-original.gif" target="_blank" rel="noreferrer">원본 GIF 열기 (새 창)</a></figcaption>
            </figure>
          </div>
          <h3 className={entry.subheading}>포장에 찍힌 번호를 어떻게 상품 카드로 연결했나</h3>
          <p>Android 카메라의 미리보기 영상을 Google ML Kit로 휴대폰 안에서 읽었습니다. 포장에 흔히 쓰이는 EAN-13을 비롯한 유통 바코드를 읽고, 마지막 검증 숫자가 맞는지 확인합니다. 연속된 두 화면에서 같은 번호 하나가 읽혀야 그 번호로 상품 목록을 조회합니다. 옆 상품의 바코드까지 잡히면 어느 쪽인지 정해질 때까지 기다립니다.</p>
          <p>위 시연에서 포장을 돌려 뒷면을 비추면 등록된 상품명 ‘5K프라이스 링귀니 500g’이 카메라 위에 뜹니다. 고객은 손에 든 면과 화면의 이름·용량을 바로 대조할 수 있습니다. 카메라가 번호를 읽기 어려울 때는 포장에 인쇄된 숫자를 직접 입력할 수도 있습니다.</p>
          <div className={entry.captures}>
            <Capture file="final-scan-detail" width={1600} height={900} alt="링귀니 포장 뒷면의 바코드와 5K프라이스 링귀니 500g 상품 카드가 함께 보이는 장표" caption="스캔 결과 · 5K프라이스 링귀니 500g" />
            <Capture file="final-entry-channels" width={1600} height={900} alt="이마트 앱 홈과 매대 QR로 접속한 뒤 글·음성·바코드를 선택해 첫 질문을 하는 흐름" caption="앱 홈·매대 QR에서 첫 질문까지" />
          </div>
        </CaseSection>
        <CaseSection id="action" label="AI 에이전트 구현" title="상품은 바코드로 식별하고, 그 상품에 대한 질문은 AI가 답합니다.">
          <h3 className={entry.subheading}>질문을 받으면 어떤 데이터를 조회할까</h3>
          <p>대화에는 OpenAI의 <strong>gpt-6-luna</strong>를 사용했습니다. 고객의 질문과 함께 현재 점포, 선택한 상품 ID, 최근 대화를 전달합니다. 모델이 상품 검색이나 후기 조회를 요청하면 서버가 해당 도구를 실행하고 결과를 모델에 돌려줍니다. 덕분에 고객은 상품명을 다시 입력하지 않고도 “이 상품 후기 장단점 알려줘”라고 물을 수 있습니다.</p>
          <p>처음 올리브유를 고른 뒤 “같이 살 상품 추천해줘”라고 묻자, 시제품은 ‘같이’를 상품명에서 찾다가 빈 결과를 냈습니다. 이 표현을 선택한 올리브유의 ‘함께 구매한 상품’ 목록을 조회하는 요청으로 처리하도록 고쳤습니다. 실제 휴대폰에서 같은 질문을 다시 보냈을 때 올리브짜파게티 등 세 상품이 카드로 떴고, 그중 하나의 상세 화면을 보고 돌아와도 세 후보를 다시 비교할 수 있었습니다.</p>
          <h3 className={entry.subheading}>포장을 든 채 말로 질문하려면</h3>
          <p>음성 질문은 <strong>gpt-transcribe</strong>로 글로 옮겨 같은 상품 대화에 전달하고, 답변은 <strong>gpt-realtime-2.1-mini</strong>로 읽어줍니다. 카메라에서 고객이 음성 대화를 한 번 시작하면 답변을 읽는 동안에는 마이크 입력을 멈추고, 재생이 끝나면 다음 말을 듣습니다. 포장을 들고 질문할 때마다 마이크 버튼을 누르는 수고를 줄이고, 휴대폰이 읽어준 답이 다시 질문으로 들어가는 것도 막았습니다.</p>
          <figure className={detail.mediaEvidence}>
            <ProjectVisual slug={project.slug} />
            <figcaption>{project.caption}</figcaption>
          </figure>
        </CaseSection>
        <CaseSection id="collaboration" label="팀 프로젝트에서 맡은 일" title="팀장으로 고객조사와 시제품 구현을 맡고, 팀을 대표해 발표했습니다.">
          <p>장보기 경험을 묻는 설문을 설계하고 응답 150건을 분석했습니다. 조사에서 드러난 어려움을 바탕으로 상품 상세 화면에서 바로 질문하는 흐름을 기획하고 Android로 구현했습니다. 용인 최종 발표에서는 고객들이 매장에서 겪은 문제를 소개하고, 링귀니 바코드를 읽어 상품을 찾는 과정을 촬영한 시연으로 보여줬습니다.</p>
          <p>개발 과정에서는 Codex의 GPT-6.1 Sol을 활용해 상품 조회 서버를 구현하고 코드를 검토했습니다. 제가 확인한 기준은 실제 고객이 보게 될 결과였습니다. 휴대폰에서 상품을 고르고 질문한 뒤, 답변이 어떤 상품을 가리키는지와 카드를 열었다가 돌아왔을 때 무엇이 남는지를 점검했습니다.</p>
        </CaseSection>
        <CaseSection id="result" title="이보쇼로 FNDA 산업융합 프로젝트 우수상을 받았습니다.">
          <p>팀은 이마트 앱에서 고객의 장보기를 돕는 AI 에이전트를 제안했습니다. 상품을 스캔한 뒤 그 상품에 대해 묻고 연관 상품을 추천받는 과정을 Android 시제품으로 구현해 발표했습니다.</p>
        </CaseSection>
        <CaseSection id="learning" label="UI·UX 설계" title="상품을 든 손과 방금 나눈 대화를 기준으로 화면을 고쳤습니다.">
          <h3 className={entry.subheading}>스캔이 끝난 뒤에도 카메라를 열어둔 이유</h3>
          <p>매대 앞에서 고객이 하려는 일은 바코드를 찍는 데서 끝나지 않습니다. 손에 든 상품을 제대로 찾았는지 보고, 곧바로 궁금한 점을 물어야 합니다. 그래서 스캔 결과를 별도 채팅 화면으로 넘기던 흐름을 고쳤습니다. 카메라 위에 상품과 답변을 띄우고, 하단의 같은 자리에서 ‘바코드를 비춰주세요’가 ‘읽는 중’으로 바뀌게 했습니다. 상품이 확인되면 안내가 사라집니다.</p>
          <h3 className={entry.subheading}>추천 질문을 눌러도 바로 전송하지 않는 이유</h3>
          <p>같은 링귀니를 골라도 누군가는 소스 하나만 추천받고 싶고, 누군가는 아라비아따처럼 원하는 맛이 이미 정해져 있습니다. 답변 아래에 이어서 물을 만한 질문을 최대 두 개 보여주고, 하나를 누르면 입력창에 초안으로 담았습니다. 고객이 자기 조건을 한마디 보태고 전송할 수 있게 한 겁니다. 갤럭시에서 링귀니에 어울리는 소스를 물었을 때 나폴리탄 한 종류가 나왔고, 아라비아따를 지정하자 추천 카드도 바뀌는 것을 확인했습니다.</p>
        </CaseSection>
      </CaseBody>
      <NextProject project={project} />
    </main>
  );
}
