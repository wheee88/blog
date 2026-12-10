---
layout: post
title: "문자 백업하다 Gmail 발신 한도에 걸린 썰"
date: 2026-12-10 19:50:00 +0900
description: "아이폰 단축어로 문자를 메일로 옮기려다, 하루치 발신 한도를 통째로 태운 기록"
category: 만들기
tags: [아이폰, 단축어, Gmail, 삽질]
image: /assets/images/sms-01-phone.jpg
thumbnail: /assets/images/sms-01-phone.jpg
---

폰에 문자가 몇 년치 쌓여 있었다. 지우기 전에 어딘가 옮겨두면 마음이 편할 것 같았다.

목적지는 Gmail. 주소 뒤에 `+sms`만 붙이면 같은 메일함으로 들어오면서 라벨로 따로 갈라진다. 이게 참 편한 꼼수다.

<figure>
  <img src="{{ '/assets/images/sms-01-phone.jpg' | relative_url }}" alt="문자 화면을 띄운 채 폰을 두 손으로 든 모습" width="1400" height="933">
  <figcaption>옮겨두면 마음이 편할 것 같았다. (사진: Pexels)</figcaption>
</figure>

단축어를 열어 반복문을 짰다. 문자를 하나 읽고, 메일로 보내고, 다음 문자로. 말로는 한 줄인데 손으로는 한참 걸렸다.

문제는 변수였다. 어디에 뭘 담았는지 헷갈려서 처음부터 다시 짠 게 세 번쯤 된다.

<figure>
  <img src="{{ '/assets/images/sms-02-notify.jpg' | relative_url }}" alt="어두운 방에서 켜져 있는 폰 화면과 알림 아이콘들" width="1400" height="933" loading="lazy">
  <figcaption>순서만 맞으면 알아서 돌아갈 줄 알았다. (사진: Pexels)</figcaption>
</figure>

드디어 테스트. 문자 세 통이 메일로 들어왔다. 잘 된다.

그래서 숫자를 늘렸다. 그 순간 화면이 잠깐 멈추더니, 뭔가가 쏟아지기 시작했다.

<figure>
  <img src="{{ '/assets/images/sms-03-mail.jpg' | relative_url }}" alt="종이 봉투가 산더미처럼 쌓인 모습" width="1400" height="933" loading="lazy">
  <figcaption>메일함이 순식간에 이렇게 됐다. (사진: Pexels)</figcaption>
</figure>

몇 통인지 세기도 전에 폰이 뜨거워졌다. 알림음은 끄라는 설정을 안 켜둔 탓에 계속 울렸다.

잠시 뒤 Gmail이 답을 줬다. 하루에 보낼 수 있는 메일 수를 넘겼다는 안내. Gmail은 하루 발신 한도가 정해져 있다. 대략 500통. 그날 내 몫을 저녁 먹기 전에 다 써버린 셈이다.

<figure>
  <img src="{{ '/assets/images/sms-04-error.jpg' | relative_url }}" alt="빨간 글씨로 오류 메시지가 뜬 노트북 화면" width="1400" height="933" loading="lazy">
  <figcaption>빨간 글씨는 언제 봐도 반갑지 않다. (사진: Pexels)</figcaption>
</figure>

결론부터. 문자는 아직 폰에 그대로 있다. 백업은 다음 달로 미뤘다. 한도가 다시 찰 때까지 기다리는 중이다.

그날 배운 건 두 가지다. `+` 뒤에 붙는 별칭은 같은 메일함으로 들어온다는 것, 그리고 반복문의 숫자는 한 번 더 확인하라는 것.
