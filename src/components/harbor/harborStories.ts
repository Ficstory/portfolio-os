import { plates } from "@/app/pf/Exhibit";
import { activities, education, projects, type Exhibit, type Story } from "@/app/pf/content";
import { pmMedia } from "@/components/pm-improved/content";

export const stations = ["school", "civic", "ssafy", "fnda"] as const;

type Picture = { src: string; alt: string };
type Demo = {
  title: string;
  description: string;
  video: string;
  poster: string;
  story: Story;
};

function proofPicture(exhibit: Exhibit, index = 0): Picture {
  const picture = plates[exhibit].images?.[index];
  if (!picture) throw new Error(`Missing portfolio exhibit image: ${exhibit} ${index}`);
  return picture;
}

function projectById(id: string) {
  const project = projects.find((item) => item.id === id);
  if (!project) throw new Error(`Missing portfolio project: ${id}`);
  return project;
}

const ibosho = projectById("ibosho");
const cart = projectById("cart");
const busan = projectById("busan");
const aekkim = projectById("aekkim");

export const academy = {
  fnda: {
    education: education[0],
    cases: [
      {
        project: ibosho,
        status: "Android 시제품",
        preview: { picture: proofPicture("ibosho", 1), fit: "screen" },
        demos: [
          {
            ...pmMedia.previews.iboshoSearch,
            title: "링귀니에 어울리는 소스 찾기",
            description: "링귀니에 어떤 소스가 어울리는지 묻자 앱이 나폴리탄 소스를 추천합니다.",
            story: ibosho.stories[0],
          },
          {
            ...pmMedia.previews.iboshoDetail,
            title: "용량을 비교한 뒤 상품 상세 열기",
            description: "소스 260g과 390g을 비교하고 아라비아따 390g 상품의 상세 화면을 엽니다.",
            story: ibosho.stories[1],
          },
        ],
      },
      {
        project: cart,
        status: "운영안 제안",
        preview: { picture: proofPicture("cart"), fit: "contain" },
        demos: [],
      },
    ],
    activity: activities[0],
  },
  ssafy: {
    education: education[1],
    cases: [
      {
        project: busan,
        status: "Android 시제품",
        preview: { picture: proofPicture("route", 0), fit: "cover" },
        demos: [
          {
            poster: "/pm-improved/busan/font-size.jpg",
            video: "/pm-improved/busan/font-size-v2.mp4",
            title: "글자 크기 설정을 즉시 적용하기",
            description: "기본·크게·매우 크게를 누르면 화면의 글자가 즉시 바뀝니다. 선택한 크기는 앱에 저장됩니다.",
            story: busan.stories[0],
          },
        ],
      },
      {
        project: aekkim,
        status: "Android 팀 프로젝트",
        preview: { picture: proofPicture("subscriptions"), fit: "screen" },
        demos: [
          {
            ...pmMedia.previews.aekkim,
            title: "발견한 결제를 확인하고 구독에 추가하기",
            description: "예시 결제 내역에서 찾아낸 후보를 확인하면 구독 목록과 이번 달 합계에 반영됩니다.",
            story: aekkim.stories[0],
          },
        ],
        furtherProof: { picture: proofPicture("review"), story: aekkim.stories[1] },
      },
    ],
  },
} satisfies Record<"fnda" | "ssafy", {
  education: string[];
  cases: AcademyCase[];
  activity?: string[];
}>;

export type AcademyCase = {
  project: (typeof projects)[number];
  status: string;
  preview: { picture: Picture; fit: "contain" | "cover" | "screen" };
  demos: Demo[];
  furtherProof?: { picture: Picture; story: Story };
};

export const council = {
  report: proofPicture("report"),
  proposal: proofPicture("report", 1),
};

export const automation = {
  project: projectById("jos"),
  records: plates.restart.rows ?? [],
};

export const fieldMemories = {
  pizza: {
    name: "이재모피자", role: "주방 보조", periods: ["2015.06 – 2016.09"],
    confirmed: true,
    lesson: "20초에 한 판, 어디부터 손을 써야 할까",
    reflection: "20초에 한 판씩 피자가 나와야 하는 주방이었습니다. 한 가지 일이 꼬이면 그 뒤에 기다리던 일까지 줄줄이 밀렸습니다.\n여러 일이 한꺼번에 밀릴 때는 어디가 가장 급한지부터 살폈습니다. 지금 어느 일을 먼저 풀어야 다음 사람이 일을 이어갈 수 있을지 판단하는 법을 주방에서 배웠습니다.",
  },
  fish: {
    name: "횟집", role: "손님 응대와 서빙", periods: ["2019.09 – 2021.03", "2016.09 – 2016.10"],
    confirmed: true,
    lesson: "다음 음식을 낼 때는 손님이 정합니다",
    reflection: "테이블마다 식사 속도가 달라 다음 음식을 내는 시간도 달랐습니다. 손님들이 얼마나 드셨는지 수시로 살피며 음식을 낼 때를 맞췄습니다.\n사장님은 손님이 공기밥이나 냉면 사리를 더 달라고 하면 언제든 내주셨습니다. 사장님께는 밥 한 공기를 아끼는 것보다 손님 마음을 얻는 게 더 중요해 보였습니다.",
  },
  ball: {
    name: "스크린 야구장", role: "야간 관리", periods: ["2019.10 – 2021.03"],
    confirmed: true,
    lesson: "야구를 기다리는 동안 사격과 양궁을",
    reflection: "스크린 야구 순서를 기다리는 손님들은 매장에 있는 사격 기기나 양궁을 이용할 수 있었습니다. 기다리는 동안에도 일행과 함께 즐길 거리가 있었고, 그 이용료는 매장의 추가 매출이 됐습니다.\n그때부터 매장에 대기 줄이 생기면 손님이 얼마나 기다릴지와 함께 그 시간을 어떻게 보낼지도 생각하게 됐습니다.",
  },
  seven: {
    name: "세븐일레븐", role: "편의점 야간 근무", periods: ["2014.01 – 2014.04"],
    lesson: "중간에 멈춰도 되는 일 구분하기",
    reflection: "밤에는 매장이 한산하다가도 갑자기 계산대에 손님이 섭니다. 매장을 정리할 때도 어디서 잠시 손을 떼고 손님을 응대할 수 있을지 생각하게 됐습니다.",
  },
  gs25: {
    name: "GS25", role: "편의점 근무", periods: ["2015.02 – 2015.05"],
    lesson: "손님이 선 곳에서 길 안내하기",
    reflection: "매일 보는 진열대도 처음 오는 손님에게는 낯섭니다. 상품 위치를 설명할 때는 제 자리에서 보이는 방향보다 손님이 선 곳에서 눈에 띄는 물건을 기준으로 삼는 게 더 쉽다는 걸 배웠습니다.",
  },
  hsk: {
    name: "HSK iBT 시험 감독관", role: "시험 감독 · 월 1회", periods: ["2020년 – 2023년"],
    confirmed: true,
    lesson: "수험생이 자주 헷갈리는 내용을 모아 만든 OT 대본",
    reflection: "부정행위를 살피면서 수험생이 기기 사용에 어려움을 겪는지도 지켜봤습니다. 듣기 평가 소리가 잘 들리지 않거나 중국어 입력기 사용이 익숙하지 않은 분께는 제가 먼저 다가가 도왔습니다.\n감독을 맡을 때마다 수험생들이 비슷한 부분에서 헷갈려 했습니다. 시험 전에 미리 설명할 수 있도록 그 내용을 모아 제 나름의 오리엔테이션 대본을 만들었습니다.",
  },
  survey: {
    name: "사회여론조사", role: "조사원 · 분기 1회", periods: ["2018년 – 2020년"],
    confirmed: true,
    lesson: "낯선 전화의 첫 몇 마디",
    reflection: "처음 통화하는 분께 시간을 내어 설문에 참여해 달라고 부탁하는 일이었습니다. 전화를 받은 분은 누가 무슨 일로 걸었는지부터 궁금하겠다는 생각이 들었습니다.\n첫인사와 조사 목적은 차분한 목소리로 또렷하게 전하고, 참여를 부탁한 뒤에는 한 박자 쉬어 상대가 답할 틈을 주는 게 중요했습니다. 같은 부탁도 말의 속도와 목소리의 톤에 따라 신뢰감이 달라진다는 걸 배웠습니다.",
  },
};
