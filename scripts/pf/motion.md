# 웹 포트폴리오 시연 자료

`/pf/`에서만 재생한다. `/pf/print/`는 인쇄용 정지 이미지를 유지한다. 아래 번호는 원본의 첫 페이지를 1로 센 실제 재생 순서다.

| 파일 | 발표 원본 | 장표 번호 |
| --- | --- | --- |
| ibosho.gif | 2026.11.25 용인 최종 발표, [부산대_6조] 상품 선택과 장보기를 돕는 AI 쇼핑 에이전트 이보쇼.pdf | 15, 8, 17, 19, 23, 25 |
| cart.gif | 2026.10.20 최종 제출, FNDA_이마트1조_Equirt_v23_전체44장.pdf | 19, 13, 15, 20, 21, 23 |
| busan.gif | 팀 기획 발표, 2026-04-17_기획발표_장표.pptx | 24, 25, 46, 60, 66, 67, 85 |

PDF는 pdftoppm으로, PPTX는 PowerPoint에서 읽기 전용으로 연 복사본에서 1280×720 PNG로 추출했다. 팀 소개와 응답 원문은 포함하지 않았다. 추출한 장표를 재생 순서대로 frame-01.png부터 번호를 붙여 변환한다. 다음 예시는 이보쇼 기준이다.

```sh
ffmpeg -framerate 1/4 -i frame-%02d.png -filter_complex "split[a][b];[b]palettegen=stats_mode=single[pal];[a][pal]paletteuse=new=1:dither=bayer:bayer_scale=5" -loop 0 -final_delay 400 ibosho.gif
ffmpeg -i frame-%02d.png -vcodec libwebp -q:v 91 ibosho-%d.webp
```

GIF는 장당 4초 간격이다. 일시 정지와 수동 이동에는 같은 원본에서 만든 WebP를 쓴다. 이보쇼와 부산이음길은 기존 Android 녹화를, 애낌은 기존 포트폴리오의 dashboard, analysis, insights 사진을 사용한다. J-OS는 시연용 데이터가 담긴 응답 화면을 확대한다. 부산참여연대 인터뷰의 출처와 구간은 [항구 제작 기록](../harbor/README.md)에 있다.
