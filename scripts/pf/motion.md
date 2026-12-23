# 웹 포트폴리오 시연 자료

발표 장표는 `/pf/`에서 상세 보기를 연 뒤 본문을 내리면 재생된다. 목록과 `/pf/print/`에서는 장표 애니메이션을 불러오지 않는다. 아래 번호는 원본의 첫 페이지를 1로 센 실제 재생 순서다.

| 파일 | 발표 원본 | 장표 번호 |
| --- | --- | --- |
| ibosho.gif | 2026.11.25 용인 최종 발표, [부산대_6조] 상품 선택과 장보기를 돕는 AI 쇼핑 에이전트 이보쇼.pdf | 15, 8, 17, 19, 23, 25 |
| cart.gif | 2026.10.20 최종 제출, FNDA_이마트1조_Equirt_v23_전체44장.pdf | 19, 13, 15, 20, 21, 23 |
| busan.gif | 2026.05.21 자율 프로젝트 최종 발표, [자율프로젝트_260521]최종발표.pptx | 69, 28, 30, 38, 40, 64, 67 |
| aekkim.gif | 2026.03.30 특화 프로젝트 최종 발표, E106_애낌_최종발표.pdf | 1, 9, 19, 40, 41, 42, 58 |

발표 자료는 프로젝트 상세를 열었을 때만 본문 마지막에 표시한다. 애낌과 부산이음길 최종본은 SSAFY 발표·시연 백업에서 확인했다. 고래잇 목록의 회전 모형은 v23 발표 원본의 `assets/goraeit-preview.gif`를 무음 H.264로 변환했다. 7.6초 길이의 제안 시안이다.

PDF는 pdftoppm으로, PPTX는 PowerPoint에서 읽기 전용으로 연 복사본에서 1280×720 PNG로 추출했다. 팀 소개와 응답 원문은 포함하지 않았다. 추출한 장표를 재생 순서대로 frame-01.png부터 번호를 붙여 변환한다. 다음 예시는 이보쇼 기준이다.

```sh
ffmpeg -framerate 1/4 -i frame-%02d.png -filter_complex "split[a][b];[b]palettegen=stats_mode=single[pal];[a][pal]paletteuse=new=1:dither=bayer:bayer_scale=5" -loop 0 -final_delay 400 ibosho.gif
ffmpeg -i frame-%02d.png -vcodec libwebp -q:v 91 ibosho-%d.webp
```

GIF는 장당 4초 간격이다. 일시 정지와 수동 이동에는 같은 원본에서 만든 WebP를 쓴다. 이보쇼와 부산이음길은 기존 Android 녹화를, 애낌은 기존 포트폴리오의 dashboard, analysis, insights 사진을 사용한다. 부산참여연대 인터뷰의 출처와 구간은 [항구 제작 기록](../harbor/README.md)에 있다.

## J-OS 비서실

`jos-ibosho.mp4`는 ai-agent-platform 프로젝트에서 이보쇼 설문과 시제품·팀 수상 자료를 등록한 뒤 새 대화에서 질문하고 원문을 열어 본 무음 녹화다. 응답 대기 구간을 덜어낸 36초 영상이다. 촬영 대본과 검증 기록은 그 프로젝트의 `outputs/jos-ibosho-20261223`에서 관리한다. 웹 목록에서는 화면에 들어오면 재생하고, 상세 본문과 항구에서는 직접 재생할 수 있다. 인쇄 6쪽에는 녹화한 답변의 정지 화면 `jos-ibosho.webp`만 쓴다.

### 옵시디언 노트와 답변

`/pf/`와 항구의 J-OS 상세에서만 시연 영상 아래에 인용 관계를 그린다. 그래프는 시연 보관함의 원문과 실제 답변을 기준으로 포트폴리오에서 재구성했다. 옵시디언 앱 화면 캡처나 전체 개인 보관함은 사용하지 않았다.

- `src/app/pf/josMedia.ts`의 두 노트와 인용 여덟 곳은 시연의 `evidence.json` 및 동기화용 Markdown 파일에 대조했다. 원문 열기 시각은 설문 분석 21초, 시제품과 팀 수상 28초다.
- 시연 자료는 동기화 API를 통해 등록했다. PC와 휴대폰 간 편집 전파는 별도로 검증한 기록을 사용했다. 근거는 ai-agent-platform의 `docs/agent-platform/AGENT_WIKI_SYNC.md` 2026년 10월 7일 기록이다.
- 해당 버전에서 관련 자료는 범위, 검색어, 문서 정보를 사용해 찾는다. 벡터 임베딩을 사용했다고 소개하지 않는다.
