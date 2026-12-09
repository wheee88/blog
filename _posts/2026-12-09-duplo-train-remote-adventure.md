---
layout: post
title: "26개월 아이 기차에 리모컨을 달아주려다, 결제 직전에 접은 썰"
date: 2026-12-09 09:20:00 +0900
description: "어제 저녁 한 시간 반, 머릿속으로만 완성한 리모컨 이야기"
category: 만들기
tags: [육아, ESP32, 라즈베리파이, 3D프린팅]
image: /assets/images/duplo-01-dream.jpg
thumbnail: /assets/images/duplo-01-dream.jpg
---

어제 저녁, 아이 재우고 딴짓하다가 3D 프린팅 리모컨 모델을 발견했다.
썸네일만 보고 마음이 정해졌다. **이건 우리 애한테 만들어줘야 한다.**

<figure>
  <img src="{{ '/assets/images/duplo-01-dream.jpg' | relative_url }}" alt="거실 바닥에서 장난감 기차를 보는 아이와 머릿속에 떠오른 리모컨 그림" width="1400" height="933">
  <figcaption>아이는 기차를 좋아하고, 나는 리모컨을 좋아한다. 문제는 그 둘이 아직 안 이어진다는 것.</figcaption>
</figure>

<a class="link-card" href="https://www.printables.com/model/878210-remote-compatible-with-lego-duplo-train-using-esp3" target="_blank" rel="noopener">
  <span class="link-card-thumb">
    <img src="{{ '/assets/images/printables-duplo-thumb.jpg' | relative_url }}" alt="3D 프린팅된 듀플로 기차 리모컨" width="132" height="99" loading="lazy">
  </span>
  <span class="link-card-body">
    <span class="link-card-title">Remote compatible with Lego Duplo Train using ESP32</span>
    <span class="link-card-desc">Mav_ · Printables — 듀플로 기차를 ESP32 리모컨으로. 부품 목록부터 납땜 순서까지 다 있다.</span>
    <span class="link-card-url">printables.com</span>
  </span>
</a>
<p class="link-credit">사진·모델: Mav_ · Printables (CC BY-NC-SA 4.0)</p>

## 설계도는 이미 있다

부품만 사서 조립하면 되는 사람이었다. (아니다.)
ESP32 보드, 버튼 4개, 가변저항, 프린팅 파츠 12개. 펌웨어도 GitHub에 공개되어 있다.

<figure>
  <img src="{{ '/assets/images/duplo-02-parts.jpg' | relative_url }}" alt="책상 위에 놓인 마이크로컨트롤러 보드, 버튼, 나사, 프린팅된 리모컨 케이스" width="1400" height="933" loading="lazy">
  <figcaption>부품 6만 7천 원 + 출력 3~5만 원. 아직 아무것도 만들지 않았다.</figcaption>
</figure>

## 현실은 세 번 뒤집힌다

- 출력은 8색이면 10만 원까지 뛴다.
- 정품 리모컨(88010)은 품절. 게다가 듀플로 기차는 폰 앱이 켜져 있어야 한다.
- 기차를 뒤집어 보니 신형(HUB NO.16). BLE 본딩 때문에 예전 ESP32 코드는 안 통한다.

<figure>
  <img src="{{ '/assets/images/duplo-03-thinking.jpg' | relative_url }}" alt="밤에 노트북 앞에서 턱을 괴고 생각하는 아빠와 머릿속 말풍선" width="1400" height="933" loading="lazy">
  <figcaption>Pi 4는 대기 전력만 3W. 배터리 리모컨이 아니라 손난로에 조이스틱을 다는 중이었다.</figcaption>
</figure>

## 결제 버튼 앞에서

라즈베리파이로 가면 된다. 대신 부품값에 출력값, 인두기 놓을 자리까지 계산해야 한다.
아이가 있는 집에 납땜 작업장은 없다. 아내의 “안 돼”는 계산에 넣지도 않았다. 이미 정해진 값이다.

한 시간 반 동안 머릿속에서 완성한 리모컨은, 결제 버튼 앞에서 조용히 접혔다.

<figure>
  <video controls playsinline muted loop preload="metadata" poster="{{ '/assets/images/duplo-video-poster.jpg' | relative_url }}" width="1280" height="720">
    <source src="{{ '/assets/videos/duplo-phone-play.mp4' | relative_url }}" type="video/mp4">
    브라우저가 영상을 지원하지 않습니다.
  </video>
  <figcaption>결국 폰으로 조종하는 걸 제일 좋아한다. (얼굴은 모자이크)</figcaption>
</figure>

<figure>
  <img src="{{ '/assets/images/duplo-04-mic.jpg' | relative_url }}" alt="장난감 마이크를 들고 노래하는 아이와 옆에 세워둔 장난감 기차" width="1400" height="933" loading="lazy">
  <figcaption>그날 저녁은 동요 마이크로 끝났다. 더 싸고, 더 시끄럽다.</figcaption>
</figure>

## 결론 — 공돌이의 행복은 설계에서 끝난다

머릿속 리모컨은 돈도 안 들고, 고장도 안 난다.
아이가 넷이 되면 그때 하지 뭐. 아마 그때도 안 할 것 같다. ㅋㅋ
