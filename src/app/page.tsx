import type { Metadata } from "next";
import Harbor from "@/components/harbor/Harbor";

export const metadata: Metadata = {
  title: { absolute: "이재호의 항구 · Ficstory" },
  description: "조도에서 출발해 부산참여연대, SSAFY, 신세계 퓨처앤드림아카데미로 이어지는 이재호의 경험과 프로젝트를 만나보세요.",
};

export default function Home() {
  return <Harbor />;
}
