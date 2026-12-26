/* 퇴근 후 딴생각 — 블로그 잠금 (랜덤 퀴즈 + 관리자 입장) */
(function () {
  var STORAGE_KEY = 'tth-blog-gate';
  var SALT = 'tth-blog-gate-2026';
  var ITERATIONS = 200000;
  /* 기존 이름 잠금 검증값(PBKDF2-SHA256, 200000회). 평문은 저장하지 않는다. */
  var VERIFIER = '73b35fd67debe19e7d4acd27783118035ca2c5707061ab7e4ebeeda62dd17f0e';
  /* 관리자 입장 토큰 검증값(PBKDF2-SHA256, 200000회). 원본 토큰은 저장하지 않는다. */
  var ADMIN_SALT = 'tth-blog-admin-2026-12';
  var ADMIN_VERIFIER = '688de0fa3aade2b11b98a6b65efce6e45fb4142e2702715281285ca9fd021b55';

  /* 누구나 부담 없이 맞힐 수 있는 간단한 랜덤 퀴즈. 정답은 여러 표기를 허용한다. */
  var QUESTIONS = [
    { q: '1 + 1 = ?', a: ['2', '이', '둘'] },
    { q: '7 × 8 = ?', a: ['56', '오십육'] },
    { q: '9 × 9 = ?', a: ['81', '팔십일'] },
    { q: '1시간은 몇 분일까요?', a: ['60', '육십', '60분', '육십분'] },
    { q: '일주일은 며칠일까요?', a: ['7', '칠', '7일', '칠일', '일곱', '일곱일'] },
    { q: '1년은 몇 달일까요?', a: ['12', '십이', '열둘', '열두', '12달', '열두달'] },
    { q: '100에서 1을 빼면?', a: ['99', '구십구', '아흔아홉'] },
    { q: '물이 어는 온도는 섭씨 몇 도일까요?', a: ['0', '영', '0도', '영도'] },
    { q: '사계절 중 가장 추운 계절은?', a: ['겨울', 'winter'] },
    { q: '해가 뜨는 쪽은 어느 쪽일까요?', a: ['동쪽', '동', 'east'] },
    { q: '무지개는 모두 몇 가지 색일까요?', a: ['7', '칠', '7가지', '일곱가지', '일곱'] },
    { q: '"백설공주"에 나오는 난쟁이는 모두 몇 명일까요?', a: ['7', '칠', '7명', '일곱명', '일곱'] },
    { q: '소가 매일 주는 것은 무엇일까요?', a: ['우유', 'milk'] },
    { q: '거미의 다리는 모두 몇 개일까요?', a: ['8', '팔', '8개', '여덟', '여덟개'] },
    { q: '태양계에서 가장 큰 행성은 무엇일까요?', a: ['목성', 'jupiter'] }
  ];

  var root = document.documentElement;
  var gate = document.getElementById('gate');
  var form = document.getElementById('gate-form');
  var input = document.getElementById('gate-entry');
  var error = document.getElementById('gate-error');
  var lockButton = document.getElementById('gate-lock');
  var questionEl = document.getElementById('gate-question');
  var nextButton = document.getElementById('gate-next');
  var submit = form ? form.querySelector('button[type="submit"]') : null;
  var isQuiz = !!questionEl;
  var currentIndex = -1;

  function normalize(value) {
    return (value || '').replace(/\s+/g, '').normalize('NFC');
  }

  function normalizeAnswer(value) {
    return (value || '')
      .normalize('NFC')
      .toLowerCase()
      .replace(/\s+/g, '')
      .replace(/[.,!?~'"`’“”·…\-_/()\[\]{}<>:;^]+/g, '')
      .replace(/(이에요|이지요|입니다|예요|이요|지요|이다|요|죠)$/, '');
  }

  function toHex(buffer) {
    return Array.prototype.map
      .call(new Uint8Array(buffer), function (b) {
        return ('00' + b.toString(16)).slice(-2);
      })
      .join('');
  }

  function derive(password, salt) {
    var encoder = new TextEncoder();
    return crypto.subtle
      .importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
      .then(function (key) {
        return crypto.subtle.deriveBits(
          { name: 'PBKDF2', salt: encoder.encode(salt), iterations: ITERATIONS, hash: 'SHA-256' },
          key,
          256
        );
      })
      .then(toHex);
  }

  function storedOpen() {
    try {
      return localStorage.getItem(STORAGE_KEY) === VERIFIER;
    } catch (e) {
      return false;
    }
  }

  function open() {
    root.setAttribute('data-gate', 'open');
    if (gate) gate.hidden = true;
    if (lockButton) lockButton.hidden = false;
  }

  function remember() {
    try {
      localStorage.setItem(STORAGE_KEY, VERIFIER);
    } catch (e) {}
  }

  function unlock() {
    remember();
    open();
  }

  function pickQuestion(avoid) {
    if (!QUESTIONS.length) return -1;
    if (QUESTIONS.length === 1) return 0;
    var index;
    do {
      index = Math.floor(Math.random() * QUESTIONS.length);
    } while (index === avoid);
    return index;
  }

  function showQuestion(index) {
    currentIndex = index;
    if (questionEl) questionEl.textContent = index >= 0 ? QUESTIONS[index].q : '';
    if (error) error.textContent = '';
    if (input) {
      input.value = '';
      input.focus();
    }
  }

  function lock() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    root.setAttribute('data-gate', 'locked');
    if (gate) gate.hidden = false;
    if (error) error.textContent = '';
    if (lockButton) lockButton.hidden = true;
    if (isQuiz) {
      showQuestion(pickQuestion(currentIndex));
    } else if (input) {
      input.value = '';
      input.focus();
    }
  }

  /* 단위(개·명·가지·분·달 등)가 붙어도 같은 답으로 본다. (예: "12"와 "12개월") */
  function answerKey(value) {
    return normalizeAnswer(value).replace(/(개월|가지|시간|분|명|개|달|일|도|초|년|살)$/, '');
  }

  function isQuizAnswer(value) {
    var question = QUESTIONS[currentIndex];
    if (!question) return false;
    var given = answerKey(value);
    if (!given) return false;
    return question.a.some(function (answer) {
      return answerKey(answer) === given;
    });
  }

  /* 관리자 링크(?admin=토큰 또는 #admin=토큰)를 읽는다. */
  function readAdminToken() {
    function fromPairs(text) {
      var pairs = text.split('&');
      for (var i = 0; i < pairs.length; i++) {
        var at = pairs[i].indexOf('=');
        if (at < 0) continue;
        var key = pairs[i].slice(0, at);
        try {
          key = decodeURIComponent(key);
        } catch (e) {}
        if (key !== 'admin') continue;
        var value = pairs[i].slice(at + 1);
        try {
          value = decodeURIComponent(value.replace(/\+/g, ' '));
        } catch (e) {}
        return value;
      }
      return null;
    }
    var search = location.search.replace(/^\?/, '');
    if (search) {
      var token = fromPairs(search);
      if (token !== null) return token;
    }
    var hash = location.hash.replace(/^#/, '');
    if (hash) {
      return fromPairs(hash);
    }
    return null;
  }

  /* 주소창에서 admin 파라미터만 지운다. */
  function stripAdminParam() {
    try {
      var url = new URL(location.href);
      url.searchParams.delete('admin');
      if (url.hash) {
        var hash = url.hash.slice(1);
        var kept = hash.split('&').filter(function (pair) {
          var key = pair.split('=')[0];
          try {
            key = decodeURIComponent(key);
          } catch (e) {}
          return key !== 'admin';
        });
        url.hash = kept.length ? '#' + kept.join('&') : '';
      }
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) {}
  }

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var raw = input ? input.value : '';
      var value = normalize(raw);
      if (!value) return;

      /* 퀴즈 정답이면 해시 계산 없이 바로 연다. */
      if (isQuiz && isQuizAnswer(raw)) {
        unlock();
        return;
      }

      if (!window.crypto || !window.crypto.subtle) {
        if (error) error.textContent = '이 브라우저에서는 잠금 해제를 지원하지 않습니다.';
        return;
      }

      if (submit) submit.disabled = true;
      if (error) error.textContent = '';

      /* 관리자 토큰 또는 기존 이름 잠금 값인지 확인한다. */
      Promise.all([derive(value, SALT), derive(value, ADMIN_SALT)])
        .then(function (hashes) {
          if (hashes[0] === VERIFIER || hashes[1] === ADMIN_VERIFIER) {
            unlock();
          } else {
            if (error) {
              error.textContent = isQuiz
                ? '아쉽지만 정답이 아니에요. 다시 한 번 생각해 볼까요?'
                : '이름이 맞지 않습니다.';
            }
            if (input) {
              input.select();
            }
          }
        })
        .catch(function () {
          if (error) error.textContent = '잠금 해제 중 문제가 생겼습니다. 새로고침 후 다시 시도해 주세요.';
        })
        .then(function () {
          if (submit) submit.disabled = false;
        });
    });
  }

  if (nextButton) {
    nextButton.addEventListener('click', function () {
      showQuestion(pickQuestion(currentIndex));
    });
  }

  if (lockButton) {
    lockButton.addEventListener('click', lock);
  }

  /* 관리자 링크로 들어온 경우 토큰을 확인한다. */
  var adminToken = readAdminToken();
  if (adminToken !== null) {
    var wasStoredOpen = storedOpen();
    if (adminToken !== '' && window.crypto && window.crypto.subtle) {
      derive(normalize(adminToken), ADMIN_SALT)
        .then(function (hash) {
          stripAdminParam();
          if (hash === ADMIN_VERIFIER) {
            unlock();
          } else if (wasStoredOpen) {
            open();
          } else {
            lock();
          }
        })
        .catch(function () {
          stripAdminParam();
          if (wasStoredOpen) {
            open();
          } else {
            lock();
          }
        });
    } else {
      stripAdminParam();
      if (!wasStoredOpen) lock();
    }
    return;
  }

  /* 이미 열려 있으면 잠금 화면을 정리하고, 아니면 퀴즈를 보여 준다. */
  if (root.getAttribute('data-gate') === 'open') {
    if (gate) gate.hidden = true;
    if (lockButton) lockButton.hidden = false;
  } else if (isQuiz) {
    showQuestion(pickQuestion(currentIndex));
  } else if (input) {
    input.focus();
  }
})();
