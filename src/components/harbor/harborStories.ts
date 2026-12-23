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
  picture: proofPicture("jos"),
  records: plates.restart.rows ?? [],
};

export const fieldMemories = {
  pizza: { name: "이재모피자", role: "주방 보조", periods: ["2015.06 – 2016.09"] },
  fish: { name: "횟집", role: "서빙", periods: ["2019.09 – 2021.03", "2016.09 – 2016.10"] },
  ball: { name: "스크린 야구장", role: "야간 관리", periods: ["2019.10 – 2021.03"] },
  seven: { name: "세븐일레븐", role: "편의점 근무", periods: ["2014.01 – 2014.04"] },
  gs25: { name: "GS25", role: "편의점 근무", periods: ["2015.02 – 2015.05"] },
  hsk: { name: "HSK 시험 감독관", role: "월 1회", periods: ["2020년 – 2023년"] },
  survey: { name: "사회여론조사", role: "분기 1회", periods: [] },
};
