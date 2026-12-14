---
layout: post
title: "[2탄] 라즈베리파이 교재를 더 만들었는데, 정작 내가 공부하기 무서워졌습니다"
date: 2026-12-14 21:10:00 +0900
description: "리눅스 커널, 자료구조 실측, USB 네트워크까지 파이에 넣었더니 슬슬 대학원 시험 같아졌다"
category: 만들기
tags: [라즈베리파이, 컴퓨터구조, 자료구조, 네트워크, 교재]
image: /assets/images/pi-2-01-board.webp
thumbnail: /assets/images/pi-2-01-board.webp
---

지난번에 [하드웨어 교재 1탄]({{ '/2026/12/11/raspberry-pi-textbook/' | relative_url }})을 만들고 거기서 멈췄어야 했다.

월요일 아침 출근하자마자 '리눅스 OS랑 자료구조, 네트워크도 체감형으로 넣으면 재밌겠는데?' 싶어 또 손을 댔다.

결과는 성공적이다. 다만 만들어 놓고 보니 내용이 슬슬 전공 시험 뺨치게 본격적이라, 정작 내가 언제 이걸 진지하게 공부해볼지 벌써 무서워졌다.

## 부팅 16.8초의 해부 (/os)

파이에 USB 전원을 꽂고 바탕화면이 뜰 때까지 무슨 일이 일어나는지 초 단위로 쟀다.

부팅 총 16.8초. 커널이 2.13초 만에 깨어났고, 서비스들이 뜨는 데 14.7초가 걸렸다.

<figure>
  <img src="{{ '/assets/images/pi-2-02-boot.webp' | relative_url }}" alt="라즈베리파이 4 부팅 릴레이와 실측 소요 시간" width="2024" height="1832" loading="lazy">
  <figcaption>부팅 릴레이. 가장 오래 걸린 건 블루투스 칩(8.01초) 준비였다.</figcaption>
</figure>

코어는 4개인데 돌아가는 프로세스는 수십 개다. 커널 스케줄러가 시간을 어떻게 쪼개 주는지 확인하려고 nice 대결을 붙여봤다.

같은 3번 코어 하나에 숫자 세기 2개를 3초 동안 동시에 돌렸다. 보통(nice 0)은 12만 번을 돌았는데, 양보 모드(nice 19)는 1,636번에 그쳤다.

<figure>
  <img src="{{ '/assets/images/pi-2-03-nice.webp' | relative_url }}" alt="스케줄링 nice 0과 nice 19의 실측 대결" width="2024" height="1870" loading="lazy">
  <figcaption>nice 대결 — nice 0이 120,961번, nice 19는 1,636번. 스케줄러는 자비가 없다.</figcaption>
</figure>

## 같은 O(n)인데 100배 차이 (/ds)

자료구조 책에선 둘 다 똑같이 원소를 하나씩 다 읽으면 O(n)이라고 배운다.

하지만 파이에서 400만 개를 순차로 읽어보니 배열은 1.97ns인데, 흩어진 연결 리스트는 204ns였다. 104배 차이다. L2 캐시를 지나 DRAM까지 다녀오느라 그렇다.

반대로 맨 앞에 원소를 끼워 넣을 땐 배열이 422배 느렸다. 10만 개를 뒤로 한 칸씩 다 밀어내야 하니까.

<figure>
  <img src="{{ '/assets/images/pi-2-04-array-list.webp' | relative_url }}" alt="배열 vs 연결 리스트 실측 비교 그래프" width="1032" height="1767" style="max-width:680px;margin:0 auto" loading="lazy">
  <figcaption>배열 vs 연결 리스트 — 400만 개 순차 읽기 104배 차이, 맨 앞 삽입은 422배 역전.</figcaption>
</figure>

해시테이블은 조회가 O(1)이라더니 테이블이 꽉 차면 어떻게 될까.

적재율 0.5일 땐 1.24번 만에 찾더니, 0.99가 되자 없는 키 하나 찾는 데 평균 753칸을 뒤졌다. 이론 공식 그대로 그래프가 하늘로 솟구쳤다.

<figure>
  <img src="{{ '/assets/images/pi-2-05-hash.webp' | relative_url }}" alt="해시테이블 적재율에 따른 충돌 및 탐사 횟수 폭발 그래프" width="1032" height="1738" style="max-width:680px;margin:0 auto" loading="lazy">
  <figcaption>해시 적재율 — 0.99에서는 없는 키를 확인하려고 753칸을 뒤진다.</figcaption>
</figure>

100만 개 데이터에서 숫자를 찾는 대결도 시켰다. 선형 탐색 804µs, 이진 탐색 1.42µs, BST 1.74µs.

가장 빠른 건 B-트리였다. 394ns. 캐시 라인(64바이트) 하나에 키 16개가 쏙 들어가서 메모리 왕복을 4분의 1로 줄인 덕분이다. 왜 DB가 B-트리를 쓰는지 비로소 와닿았다.

<figure>
  <img src="{{ '/assets/images/pi-2-06-tree.webp' | relative_url }}" alt="선형·이진·BST·B-트리 탐색 시간과 메모리 실측 비교" width="1032" height="1761" style="max-width:680px;margin:0 auto" loading="lazy">
  <figcaption>탐색 트리 — 캐시 라인을 알뜰하게 쓴 B-트리가 394ns로 1등.</figcaption>
</figure>

## USB 케이블로 날아가는 패킷 (/net)

파이 안에서 도는 루프백과, 노트북까지 나가는 진짜 흰색 USB 케이블의 왕복 시간을 쟀다.

루프백은 63.8µs인데 USB 케이블(ping)은 0.771ms(771µs)였다. 케이블을 건너는 순간 15.5배 느려진다.

최대 속도로 던져봤더니 TCP는 손실률 0%였지만, UDP는 받는 쪽 버퍼가 넘쳐서 3.24%를 그냥 버렸다. 커널이 6,475개를 쓰레기통에 넣었다.

<figure>
  <img src="{{ '/assets/images/pi-2-07-tcpudp.webp' | relative_url }}" alt="TCP vs UDP 연결 지연과 패킷 손실 실측" width="1032" height="1353" style="max-width:680px;margin:0 auto" loading="lazy">
  <figcaption>TCP vs UDP — 최대 속도로 쏘면 UDP는 커널 버퍼가 넘쳐 6,475개를 조용히 버린다.</figcaption>
</figure>

패킷 크기(MTU)도 만져봤다. 16MB를 보낼 때 64바이트씩 쪼개 보내면 26.2Mbps인데, 64KB씩 보내면 4,979Mbps다. 190배 차이다.

데이터 알맹이보다 포장지(헤더)와 시스템콜 줄 서는 비용이 훨씬 커서 그렇다. 심지어 MTU(1500)에서 딱 1바이트만 넘겨도(1473바이트) 패킷이 2개로 쪼개진다.

<figure>
  <img src="{{ '/assets/images/pi-2-08-mtu.webp' | relative_url }}" alt="패킷 크기와 시스템콜 오버헤드 실측 비교" width="1032" height="1481" style="max-width:680px;margin:0 auto" loading="lazy">
  <figcaption>MTU 오버헤드 — 64바이트씩 보내면 케이블 효율이 40.5%로 떨어진다.</figcaption>
</figure>

## 보너스: 폭죽

실험이 무사히 끝나면 원격 보드에 도트 폭죽이 팡 터진다.

<figure>
  <img src="{{ '/assets/images/pi-2-01-board.webp' | relative_url }}" alt="실험 종료 후 파이 원격 화면에 뜬 축하 폭죽 애니메이션" width="1920" height="1080" loading="lazy">
  <figcaption>원격 보드. 측정이 끝나면 소박하게 폭죽이 터진다.</figcaption>
</figure>

하드웨어 찍먹으로 시작했는데 어쩌다 보니 리눅스 커널, 메모리 캐시, 소켓 네트워크까지 한 바퀴를 돌았다.

만들 때는 신나서 이것저것 붙였는데, 막상 완성해 놓고 보니 이걸 다 복습할 생각을 하니 아찔하다.

언젠가 진짜 공부하고 싶어지는 날이 오겠지. (아마 안 올지도 모른다.)
