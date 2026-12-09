# 퇴근 후 딴생각

연구 빼고 이것저것 적는 잡학 블로그. Jekyll + GitHub Pages로 돌아갑니다.

- 사이트: <https://wheee88.github.io/blog/>
- 피드: <https://wheee88.github.io/blog/feed.xml>

## 구조

```
_config.yml           사이트 설정 (제목, baseurl, 플러그인)
_layouts/default.html 전체 틀 (머리말·꼬리말)
_layouts/post.html    글 한 편의 틀
assets/css/style.css  스타일 (모바일 우선, 다크 모드 대응)
index.html            글 목록
about.md              소개
tags.html             태그 모아 보기
_posts/               글 (YYYY-MM-DD-slug.md)
```

## 새 글 쓰기

`_posts/2026-12-10-my-post.md` 파일을 만들고 아래 머리말을 붙입니다.

```yaml
---
layout: post
title: "제목"
date: 2026-12-10 21:00:00 +0900
description: "목록에 보일 한 줄 요약"
tags: [태그1, 태그2]
---

본문...
```

`main` 브랜치에 올리면 GitHub Pages가 1분 안에 다시 빌드합니다.

## 로컬에서 미리 보기

```bash
gem install bundler jekyll
jekyll serve --baseurl ""
```

`http://localhost:4000` 에서 확인할 수 있습니다.
