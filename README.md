# 퇴근 후 딴생각

연구 빼고 이것저것 적는 잡학 블로그. Jekyll + GitHub Pages로 돌아갑니다.

- 사이트: <https://wheee88.github.io/blog/>
- 사이트는 간단한 랜덤 퀴즈를 맞히면 열리는 잠금 화면 뒤에 있고, 검색엔진에는 노출하지 않습니다(noindex, robots.txt).

## 구조

```
_config.yml            사이트 설정 (제목, 카테고리 메뉴, baseurl)
_layouts/default.html  전체 틀 (프로필 헤더 + 카테고리 바 + 꼬리말)
_layouts/post.html     글 한 편의 틀 (표지 이미지, 태그, 목록으로, 이전·다음)
_layouts/category.html 카테고리별 글 목록
_includes/post_cards.html  글 카드(썸네일) 목록
assets/css/style.css   스타일 (모바일 우선, 다크 모드 대응)
assets/images/         글 이미지, 프로필 아바타
index.html             전체 글
category/*.md          카테고리 페이지 (making, parenting, daily, ideas)
tags.html              태그 모아 보기
about.md               소개
_posts/                글 (YYYY-MM-DD-slug.md)
```

## 글 쓰기

`_posts/2026-12-10-my-post.md` 파일을 만들고 아래 머리말을 붙입니다.

```yaml
---
layout: post
title: "제목"
date: 2026-12-10 21:00:00 +0900
description: "목록 카드에 보일 한 줄 요약"
category: 만들기          # 만들기 / 육아 / 일상 / 딴생각 중 하나
tags: [태그1, 태그2]
image: /assets/images/my-post-01.jpg      # 표지 이미지
thumbnail: /assets/images/my-post-01.jpg  # 목록 썸네일 (없으면 image 사용)
---
```

### 글쓰기 규칙

- **그림이 본문의 주인공입니다.** 글마다 3장 이상 넣고, 문단은 1~2줄로 짧게 끊습니다.
- AI 생성 그림과 **실사 사진을 섞습니다** (사진: Pexels/Unsplash 등 무료 라이선스, 캡션에 출처 표기).
- 이미지는 `assets/images/`에 넣고 가로 1400px, JPEG 품질 86~88 정도로 줄여서 올립니다.
- 본문 이미지는 `<figure>` + `<figcaption>`으로 캡션을 답니다.

```html
<figure>
  <img src="{{ '/assets/images/my-post-02.jpg' | relative_url }}" alt="설명" loading="lazy">
  <figcaption>한 줄 캡션.</figcaption>
</figure>
```

- 연구·업무·직장 이야기와 가족 실명, 주소, 직장명은 넣지 않습니다. 아이는 "아이", 배우자는 "아내"로 씁니다.

## 카테고리 추가하기

1. `_config.yml`의 `menu.categories`에 `name`과 `slug`를 추가합니다.
2. `category/<slug>.md` 파일을 만들고 `category_name`에 한글 이름을 넣습니다.

## 로컬에서 미리 보기

```bash
gem install bundler jekyll
jekyll serve --baseurl ""
```

`http://localhost:4000` 에서 확인할 수 있습니다.
