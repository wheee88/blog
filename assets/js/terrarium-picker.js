/* 퇴근 후 딴생각 — 크롱 아바타를 누르면 테라리움 선택 팝업 */
(function () {
  var trigger = document.getElementById('terrarium-picker-open');
  var dialog = document.getElementById('terrarium-picker');
  if (!trigger || !dialog) return;

  /* showModal을 못 쓰는 브라우저에서는 링크 그대로 #1 테라리움으로 간다. */
  if (typeof dialog.showModal !== 'function') return;

  var closeButton = document.getElementById('terrarium-picker-close');
  var lastFocus = null;

  function open() {
    if (dialog.open) return;
    lastFocus = document.activeElement;
    dialog.showModal();
  }

  function close() {
    if (!dialog.open) return;
    dialog.close();
  }

  trigger.addEventListener('click', function (event) {
    /* 새 탭으로 열기 같은 기본 동작은 건드리지 않는다. */
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    open();
  });

  if (closeButton) closeButton.addEventListener('click', close);

  /* 카드 바깥(어두운 배경)을 누르면 닫는다. */
  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) close();
  });

  /* ESC는 브라우저가 닫아 준다. 닫힌 뒤 초점을 아바타로 돌려놓는다. */
  dialog.addEventListener('close', function () {
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    lastFocus = null;
  });
})();
