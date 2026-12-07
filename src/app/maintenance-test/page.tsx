import type { Metadata } from "next";
import Image from "next/image";

import Lagoon from "./Lagoon";
import styles from "./lagoon.module.css";

export const metadata: Metadata = {
  title: "포트폴리오 수정 중",
  description: "현재 포트폴리오 수정 중에 있습니다. 좋은 모습으로 다시 찾아뵙겠습니다.",
  robots: { index: false, follow: false },
};

export default function MaintenanceTestPage() {
  return (
    <main className={styles.page}>
      <div className={styles.scene} aria-hidden="true">
        <Image
          className={styles.backdrop}
          src="/maintenance/lagoon.webp"
          alt=""
          fill
          preload
          sizes="100vw"
          draggable={false}
        />
        <span className={styles.stillDigits}>404</span>
        <Lagoon />
      </div>
      <section className={styles.message}>
        <h1>현재 포트폴리오 <span>수정 중</span>에 있습니다.</h1>
        <p>좋은 모습으로 다시 찾아뵙겠습니다.<br />감사합니다.</p>
        <p className={styles.signature}>이재호 드림</p>
      </section>
    </main>
  );
}
