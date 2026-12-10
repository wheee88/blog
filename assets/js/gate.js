/* 퇴근 후 딴생각 — 블로그 잠금 */
(function () {
  var STORAGE_KEY = 'tth-blog-gate';
  var SALT = 'tth-blog-gate-2026';
  var ITERATIONS = 200000;
  /* 비밀번호(이름)를 PBKDF2-SHA256으로 돌린 값. 평문은 저장하지 않는다. */
  var VERIFIER = '73b35fd67debe19e7d4acd27783118035ca2c5707061ab7e4ebeeda62dd17f0e';

  var root = document.documentElement;
  var gate = document.getElementById('gate');
  var form = document.getElementById('gate-form');
  var input = document.getElementById('gate-password');
  var error = document.getElementById('gate-error');
  var lockButton = document.getElementById('gate-lock');
  var submit = form ? form.querySelector('button[type="submit"]') : null;

  function normalize(value) {
    return (value || '').replace(/\s+/g, '').normalize('NFC');
  }

  function toHex(buffer) {
    return Array.prototype.map
      .call(new Uint8Array(buffer), function (b) {
        return ('00' + b.toString(16)).slice(-2);
      })
      .join('');
  }

  function derive(password) {
    var encoder = new TextEncoder();
    return crypto.subtle
      .importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
      .then(function (key) {
        return crypto.subtle.deriveBits(
          { name: 'PBKDF2', salt: encoder.encode(SALT), iterations: ITERATIONS, hash: 'SHA-256' },
          key,
          256
        );
      })
      .then(toHex);
  }

  function open() {
    root.setAttribute('data-gate', 'open');
    if (gate) gate.hidden = true;
    if (lockButton) lockButton.hidden = false;
  }

  function lock() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    root.setAttribute('data-gate', 'locked');
    if (gate) gate.hidden = false;
    if (error) error.textContent = '';
    if (lockButton) lockButton.hidden = true;
    if (input) {
      input.value = '';
      input.focus();
    }
  }

  function remember() {
    try {
      localStorage.setItem(STORAGE_KEY, VERIFIER);
    } catch (e) {}
  }

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var value = normalize(input ? input.value : '');
      if (!value) return;

      if (!window.crypto || !window.crypto.subtle) {
        if (error) error.textContent = '이 브라우저에서는 잠금 해제를 지원하지 않습니다.';
        return;
      }

      if (submit) submit.disabled = true;
      if (error) error.textContent = '';

      derive(value)
        .then(function (hash) {
          if (hash === VERIFIER) {
            remember();
            open();
          } else {
            if (error) error.textContent = '이름이 맞지 않습니다.';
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

  if (lockButton) {
    lockButton.addEventListener('click', lock);
  }

  /* 이미 열려 있으면 잠금 화면을 정리하고, 아니면 입력창에 초점을 준다. */
  if (root.getAttribute('data-gate') === 'open') {
    if (gate) gate.hidden = true;
    if (lockButton) lockButton.hidden = false;
  } else if (input) {
    input.focus();
  }
})();
