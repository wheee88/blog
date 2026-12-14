---
layout: post
title: "[1탄] 교재를 사도 이해가 안 되길래, 라즈베리파이로 직접 만들었습니다"
date: 2026-12-11 16:50:00 +0900
description: "1.8GHz가 1초에 18억 번이라는 걸, 책상 밑에서 굴러다니던 파이로 직접 재서 배우는 교재"
category: 만들기
tags: [라즈베리파이, 컴퓨터구조, 하드웨어, 교재]
image: /assets/images/pi-01-desktop.webp
thumbnail: /assets/images/pi-01-desktop.webp
---

하드웨어를 좀 배워보고 싶어서 교재를 샀다. 읽어도 도통 이해가 안 됐다.

그래서 책상 밑에서 굴러다니던 라즈베리파이 4를 꺼냈다. 만질 수 있는 교재를 만들기로.

읽어서 아는 것과 만져서 아는 건 다르다. 늘 만지다 말았으니, 이번엔 일부러 좀 번거롭게 만들어 봤다.

## 왜 하필 파이인가

남들 다 윈도우 쓸 때 혼자 까만 화면 띄워놓고 리눅스 쓰는 그 마이너한 낭만이 멋있어 보였다. 게다가 라즈베리파이는 손바닥만하게 엄청 작다.

딱히 쓸 데는 없다. 센서도 몇 천 원이면 사지만 막상 지르자니 돈 쓰기가 아깝다. 그런데도 예전에 사뒀다. 그냥 곁에 두고 싶은 예쁘고 작은 쓰레기랄까. 이런 데 환장한다.

너무너무 다루고 싶은데, 혼자 리눅스를 공부해서 만지기엔 너무 번거로웠다. 그래서 늘 책상 밑에서 잠만 잤다.

그런데 LLM이 나오더니 이 까다로운 리눅스를 옆에서 툭툭 다뤄준다. 신난다. 그래서 다시 꺼냈다.

## 꽂자마자 LTE가 죽었다

파이를 USB-C로 노트북에 꽂으면 LTE가 끊겼다. Windows가 이걸 유선 인터넷으로 착각하고 셀룰러를 내려버린 거였다.

<figure>
  <img src="{{ '/assets/images/pi-02-setup.jpg' | relative_url }}" alt="노트북 뒤 로지텍 박스 위에 올려 둔 라즈베리파이와 흰색 USB-C 케이블" width="1200" height="1600" style="max-width:520px;margin:0 auto" loading="lazy">
  <figcaption>노트북 뒤에 짱박아 둔 파이. 흰 USB-C 하나로 붙어 있다.</figcaption>
</figure>

연결 정책을 바꾸는 스크립트를 돌리고, 파이는 고정 IP 192.168.7.2를 잡게 했다. 15번 꽂았다 뺐다 했는데 LTE는 한 번도 안 끊겼다.

원격 화면은 기본 원격 데스크톱에서 xrdp, 다시 x11vnc로 넘어가며 겨우 붙였다. 잊어버린 비밀번호는 SD카드에 SSH 키를 넣어 되찾았다.

모니터 없이 굴리니 창 관리자가 아무것도 안 해도 CPU를 33% 먹고 있었다. openbox로 바꾸니 0.3%가 됐다.

## 파이가 스스로 일한다

10초마다 온도·클럭·전압을 찍어서 30일 그래프를 그린다. 지금 51.1℃, 클럭 1800MHz.

<figure>
  <img src="{{ '/assets/images/pi-03-monitor.webp' | relative_url }}" alt="라즈베리파이 모니터 대시보드. CPU 온도, 사용률, 클럭, 전압 그래프" width="1400" height="900" loading="lazy">
  <figcaption>모니터. 10초마다 찍고 30일치를 들고 있는다.</figcaption>
</figure>

`/lab`은 파이가 실험 16종을 스스로 골라 돌린다. 열, 클럭, 메모리, SD카드.

이상한 값이 나오면 한 번 더 재서 확인하고, 결과는 카드로 쌓아 둔다. 몬테카를로로 원주율 3.14도 뽑았다.

<figure>
  <img src="{{ '/assets/images/pi-04-lab.webp' | relative_url }}" alt="자율 실험실 화면. 실험 종류별 최신 결과 카드와 실험 기록" width="1400" height="900" loading="lazy">
  <figcaption>자율 실험실. 실험마다 최신 결과와 판정이 붙는다.</figcaption>
</figure>

## 교재

`/learn`은 1부 기초, 2부 실측으로 나뉜다.

1부는 비트에서 시작해 장난감 CPU 시뮬레이터, 진짜 ARM 기계어, 메모리 주소 지도까지 간다.

지금 클럭은 800MHz. 1사이클이 1.25ns이고, 그동안 빛이 37.5cm를 간다. 최대 1.8GHz면 0.556ns에 16.7cm.

<figure>
  <img src="{{ '/assets/images/pi-05-clock.webp' | relative_url }}" alt="B5 클럭과 시간 단위 화면. 지금 클럭, 1사이클, 빛이 가는 거리, CPU 온도" width="1400" height="808" loading="lazy">
  <figcaption>B5. 클럭과 시간 단위 — 1초에 18억 번.</figcaption>
</figure>

## 실측

2부는 이 파이에서 직접 잰 값으로만 쓴다. 캐시, 분기 예측, SIMD, 멀티코어, OS 비용.

가장 아팠던 건 메모리다. L1 2.23ns, L2 11.9ns, DRAM 206ns. 92배 차이다.

<figure>
  <img src="{{ '/assets/images/pi-06-cache.webp' | relative_url }}" alt="메모리 계층 그래프. 데이터 크기에 따라 L1, L2, DRAM 지연이 계단으로 올라간다" width="1400" height="1038" loading="lazy">
  <figcaption>1. 메모리 계층 — 32KB를 넘기자 계단이 생겼다.</figcaption>
</figure>

같은 덧셈인데 데이터를 정렬만 해도 4배 가까이 빨라진다. 분기 예측 실패 한 번에 약 20사이클이 날아간다.

<figure>
  <img src="{{ '/assets/images/pi-07-branch.webp' | relative_url }}" alt="분기 예측 그래프. 무작위 데이터 13.6사이클, 정렬된 데이터 3.55사이클" width="1400" height="924" loading="lazy">
  <figcaption>5. 분기 예측 — 무작위 13.6사이클, 정렬된 3.55사이클.</figcaption>
</figure>

1사이클을 1초로 늘려 보면 감이 온다. DRAM 한 번이 6.18분, SD카드 4KB 읽기가 10.2일이다.

<figure>
  <img src="{{ '/assets/images/pi-08-ladder.webp' | relative_url }}" alt="지연 시간 사다리. 1사이클부터 SD카드 읽기까지 로그 눈금으로 비교" width="1400" height="847" loading="lazy">
  <figcaption>10. 지연 시간 사다리 — 제일 빠른 것과 제일 느린 것의 차이가 21만 배.</figcaption>
</figure>

## 클릭 한 번에 실행

`/play`는 대시보드에서 예제를 누르면 파이가 실행하고, 결과와 성능 카운터를 한 화면에 띄운다.

만델브로트 54만 픽셀을 0.24초에 그렸다. 초당 223만 픽셀, IPC 1.27.

맨 위 사진처럼 결과가 파이 화면에도 '빵' 하고 뜬다. 그날은 150만 픽셀을 0.60초에 그렸다.

<figure>
  <img src="{{ '/assets/images/pi-09-play.webp' | relative_url }}" alt="코드 실습 화면. 실행 결과, 성능 카운터, 생성된 만델브로트 그림" width="1400" height="1302" loading="lazy">
  <figcaption>코드 실습. 결과·카운터·최근 기록이 같이 남는다.</figcaption>
</figure>

## 보너스

파이 4코어로 만델브로트를 그려 봤다. 1500×1000 한 장에 1초 안팎.

<figure>
  <img src="{{ '/assets/images/pi-10-mandel.webp' | relative_url }}" alt="라즈베리파이가 그린 만델브로트 네 장. 전체, 해마 계곡, 나선, 번개" width="1400" height="942" loading="lazy">
  <figcaption>Pi가 그린 만델브로트 4장. 1.66초, 1.89초, 0.62초, 0.88초.</figcaption>
</figure>

남은 건 정렬 대결, 컴파일러 탐험기, malloc의 비밀. 늘 하던 대로 만지다 말겠지만, 이번엔 번거롭게 만들어 놔서 뭔가 남을 것 같다.

---

👉 이어지는 이야기: [[2탄] 라즈베리파이 교재를 더 만들었는데, 정작 내가 공부하기 무서워졌습니다]({{ '/2026/12/14/raspberry-pi-textbook-2/' | relative_url }})
