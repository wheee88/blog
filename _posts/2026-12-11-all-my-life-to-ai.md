---
layout: post
title: "오늘 아침, 내 모든 걸 AI에게 넘겼습니다"
date: 2026-12-11 16:55:00 +0900
description: "단축어로 기기 로그를 쏘고, 보낼 편지함 151통과 61개 첨부파일을 지나 건강기록까지 넘긴 아침"
category: 만들기
tags: [아이폰, 단축어, AI, 자동화]
image: /assets/images/devlog-01-dialog.jpg
thumbnail: /assets/images/devlog-01-dialog.jpg
---

"내 폰이 아는 모든 걸 매일 AI에게 보내겠다"는 목표를 세웠다. 진짜 비서처럼 쓰려면 내 일상을 알아야 하니까.

아침 8시 반부터 앉아서 단축어를 하나씩 깔았다. 충전 상태, 결제, 공유 시트, 밤 11시 50분 하루 건강 요약.

지시문은 AI가 써 주고, 나는 복사해서 붙이는 사람이었다.

<figure>
  <img src="{{ '/assets/images/devlog-02-shortcuts.jpg' | relative_url }}" alt="아이폰 단축어 편집 화면. 전원 연결 시 배터리 잔량과 충전 상태를 메일로 보내는 동작들" width="942" height="1740" style="max-width:420px;margin:0 auto" loading="lazy">
  <figcaption>전원이 연결될 때마다 배터리와 충전 상태를 메일로 쏜다. 받는 사람은 가렸다.</figcaption>
</figure>

## 보낼 편지함에 151통

테스트 메일이 안 왔다. 앱을 열어 보니 기본 메일 앱 `보낼 편지함`에 메일이 151통 쌓여 있었다.

네이버 앱 비밀번호를 안 넣어 둬서 발송이 전부 막혀 있었고, 어제는 Gmail 발신 한도까지 걸려 있었다.

두 경로를 다 뚫었더니 `기기로그`로 7통이 한꺼번에 들어왔다. 오전 10시 17분이었다.

<figure>
  <img src="{{ '/assets/images/devlog-03-outbox.jpg' | relative_url }}" alt="아이폰 메일 앱의 보낼 편지함에 151통이 쌓인 화면" width="902" height="160" loading="lazy">
  <figcaption>151통. 이게 다 안 나가고 있었다.</figcaption>
</figure>

## 첨부파일 61개

처음 돌린 `하루 건강 요약`은 본문이 비어 있었다. 대신 `.txt` 첨부파일이 61개 붙어 왔다.

건강 샘플마다 파일이 하나씩. `통계 계산`으로 본문에 넣게 고치니 숫자가 들어오기 시작했다.

그런데 만족이 안 됐다. "소수점 첫째 자리까지만, 거의 모든 정보를 다 넣고 싶다. 내가 좀 변태라 미안해."

걸음수, 심박수, HRV, 수면, 소음, 일정까지. 하루를 시간대별로 훑는 보고서가 밤 11시 50분에 도착한다.

<figure>
  <img src="{{ '/assets/images/devlog-04-health.jpg' | relative_url }}" alt="밤 11시 50분에 오늘의 걸음 데이터를 모으는 하루건강요약 자동화 화면" width="942" height="960" loading="lazy">
  <figcaption>하루 건강 요약 자동화. 이제 밤마다 혼자 돌아간다.</figcaption>
</figure>

## 건강기록까지

여기서 멈추면 아깝다 싶었다. 건강검진과 진료이력 PDF를 뽑아서 같이 읽혔다.

비밀번호는 한 번만 쓰고 바로 지우는 방식으로 넘겼다. 내가 채팅창에 적을 일은 없었다.

점심엔 폰 발열까지 감시하고 싶다고 물어봤다. 이쯤 되면 내가 뭘 하는 건지 나도 모르겠다.
