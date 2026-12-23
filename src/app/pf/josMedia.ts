export const josRecording = {
  video: "/pf/motion/jos-ibosho.mp4",
  poster: "/pf/motion/jos-ibosho.webp",
  label: "J-OS에 이보쇼의 설문 결과와 기여를 묻고 답변의 원문 근거를 확인하는 시연",
  caption: "이보쇼 노트 2개에서 답변에 인용한 8곳을 원문과 대조했습니다.",
};

// Only the public excerpts checked against the two Markdown files from the recorded run.
export const josNotes = [
  {
    title: "내 프로젝트 · 이보쇼 · 설문 분석",
    label: "설문 분석",
    x: 24, time: 21,
    passages: [
      { x: 10, y: 23, label: "마트 방문", text: "137명 · 최근 3개월 내 대형마트 방문 · 전체 응답자 150명 중" },
      { x: 32, y: 14, label: "장보기 불편", text: "110명 · 장보기 중 어려움을 경험" },
      { x: 12, y: 75, label: "구매 판단", text: "57명 · 일부 해결했지만 판단에 어려움" },
      { x: 34, y: 82, label: "사용 목적", text: "검색·포장·후기에서 얻은 정보를 자신의 사용 목적에 맞게 해석하는 과제가 남았습니다." },
    ],
  },
  {
    title: "내 프로젝트 · 이보쇼 · 시제품과 팀 수상",
    label: "시제품·수상",
    x: 76, time: 28,
    passages: [
      { x: 68, y: 14, label: "팀장 역할", text: "내 역할 · 팀장 · 고객 조사, 서비스 기획, Android 개발" },
      { x: 90, y: 23, label: "현장 조사", text: "저는 관찰 6건과 인터뷰 4건을 맡았습니다." },
      { x: 66, y: 82, label: "상품 추천", text: "바코드로 상품 확인 → 목적·조건 질문 → 설명·추천 → 쇼핑메모" },
      { x: 88, y: 75, label: "팀 수상", text: "2026.12 · FNDA 산업융합 프로젝트 우수상 · 이보쇼 · 팀 수상" },
    ],
  },
] as const;
