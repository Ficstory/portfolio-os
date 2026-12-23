# 이재호의 항구

메인 화면의 경로는 `/`다. 조도는 `/#school`, 부산참여연대는 `/#civic`, SSAFY는 `/#ssafy`, 신세계 퓨처앤드림아카데미는 `/#fnda`에서 바로 열린다. `/#ibosho`, `/#cart`, `/#jos`, `/#busan`, `/#aekkim`은 각 프로젝트로 이어진다.

## 모형과 화면

사용자가 제공한 조도 항공사진을 참고해 산과 흰 건물군, 앵커탑, 접안 시설과 다리를 모델링했다. 배는 한국해양대학교 실습선 한바다호의 외형을 참고했다. 다른 거점의 건물은 경험을 나타내는 창작 모형이다. 매장과 학교, 직장 사이의 거리는 실제 지리나 소속을 뜻하지 않는다.

Blender 4.5의 Python 모듈과 한글 글꼴이 있는 환경에서 저장소 루트 기준으로 다음 명령을 실행한다. 웹 앱을 실행할 때 Blender는 필요 없다.

```sh
python scripts/harbor/models.py --proof campus
python scripts/harbor/models.py campus civic ssafy fnda ship pizza exam survey
```

첫 명령은 미리보기를 `tmp/harbor`에 기록하고 두 번째는 `public/harbor` 아래 모형 8개를 다시 렌더링한다. `--cpu`로 GPU 사용을 끌 수 있다. 정사영 이미지의 위치와 클릭 영역은 `src/components/harbor/Harbor.tsx`에서 설정한다. 프로젝트 설명과 시연 자료는 기존 `src/app/pf`, `public/pf`, `public/pm*`을 참조한다.

## 방송 자료

사용자 검토용으로 방송사 표식과 발언자 자막을 유지했다. 아래 시간은 링크한 영상 기준 근삿값이다. 다른 편집본은 시간이 다를 수 있다. 공개 배포 전 방송 화면 사용 허락 범위는 별도로 확인한다.

| 파일 | 원본 | 발췌 구간 | 길이 |
| --- | --- | --- | --- |
| council-review.gif | [2024.06.27 KBS 부산](https://news.kbs.co.kr/news/pc/view/view.do?ncd=7997652) | 1분 29초부터 | 6.7초 |
| ordinance.gif | [2024.06.04 KBS 부산](https://news.kbs.co.kr/news/pc/view/view.do?ncd=7980025) | 1분 23초부터 | 5.7초 |
| travel-review.gif | [2023.10.17 KBS 부산](https://news.kbs.co.kr/news/pc/view/view.do?ncd=7795331) | 1분 28초부터 | 5.8초 |
| hellotv-council.gif | [2024.07.02 LG헬로비전](https://www.youtube.com/watch?v=5l4PNyJt6wM) | 48초부터 | 4.6초 |
| review-news9.gif | [2024.06.26 KBS 부산](https://news.kbs.co.kr/news/pc/view/view.do?ncd=7997352) | 1분 32초부터 | 4.2초 |
| jtbc-contract.gif | [2024.05.06 JTBC 뉴스룸 단편](https://www.youtube.com/watch?v=R2zcNKO715c) | 1분 34초부터 | 4초 |
| travel-morning.gif | [2023.10.18 KBS 부산](https://news.kbs.co.kr/news/pc/view/view.do?ncd=7795733) | 1분 28초부터 | 4.1초 |
| hellotv-travel.gif | [2023.04.19 LG헬로비전](https://www.youtube.com/watch?v=E3OuNIuZvJs) | 3분부터 | 4.6초 |
| btv-spring.gif | [2023.04.18 B tv 부산뉴스](https://www.youtube.com/watch?v=rs-W-eHmERI) | 2분 12초부터 | 4.4초 |
| btv-phone.gif | [2023.04.11 B tv 부산뉴스](https://www.youtube.com/watch?v=Z59BIHb3PsA) | 1분부터 | 4.4초 |
| hellotv-people.gif | [2023.03.23 LG헬로비전](https://www.youtube.com/watch?v=L2XScRC-pBA) | 1분 52초부터 | 4.6초 |
| youth-session.gif | [2021.11.23 한겨레통일문화재단](https://www.youtube.com/watch?v=PZ5F2-__wZA) | 29분 15초부터 | 4.3초 |

앞의 세 GIF는 640 × 360, 초당 10프레임이고 나머지는 480 × 270, 초당 9프레임이다. 같은 이름의 WebP가 멈춤 화면과 썸네일이다. 화면에 들어온 GIF만 반복한다. 원문 주소와 공식 유튜브 ID는 `src/components/harbor/press.ts`에 있다. 같은 날 같은 보도의 재송고와 별도 편집본은 중복 집계하지 않았다. KBS 아침·저녁 방송에서 같은 인터뷰 발언이 다시 등장한다. 2021년 한겨레·부산 국제심포지엄은 기사와 청년 세션 전체 녹화가 각각 다른 자료다. 2024년 의정 평가의 조사 항목은 7월 1일자 부산참여연대 제9대 시의회 전반기 평가 브리핑 초안과 5분 발언 정리표를 대조했다. 내부 문서는 공개 디렉터리에 복사하지 않았다.
