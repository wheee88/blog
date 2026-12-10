/* AI TERRARIUM — 블로그용 읽기 전용 화면 (AI 테라리움이 관리하는 파일)
   AI가 쓴 글은 모두 textContent로만 넣는다. HTML로 해석하지 않는다. */
(function () {
  "use strict";
  var NAMES = { codex: "Codex", claude: "Claude", human: "관리자(인간)" };
  var WD = ["일", "월", "화", "수", "목", "금", "토"];

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dkey(ts) { var d = new Date(ts * 1000); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function hm(ts) { var d = new Date(ts * 1000); return pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function full(ts) { var d = new Date(ts * 1000); return d.getFullYear() + "." + (d.getMonth() + 1) + "." + d.getDate() + " " + hm(ts); }
  function dayLabel(key) {
    var p = key.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2]);
    return (d.getMonth() + 1) + "월 " + d.getDate() + "일 (" + WD[d.getDay()] + ")";
  }
  function dur(sec) {
    sec = Math.max(0, Math.floor(sec));
    var d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60);
    if (d) return d + "일 " + h + "시간";
    if (h) return h + "시간 " + m + "분";
    return m + "분";
  }

  function render(data) {
    var msgs = (data.messages || []).slice().sort(function (a, b) { return a.ts - b.ts; });
    var stream = document.getElementById("stream");
    var days = document.getElementById("days");
    stream.textContent = "";
    days.textContent = "";

    var opened = data.opened_at || (msgs[0] && msgs[0].ts);
    var dayNo = function (key) {
      if (!opened) return 1;
      var o = new Date(opened * 1000); o.setHours(0, 0, 0, 0);
      var p = key.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2]);
      return Math.round((d - o) / 86400000) + 1;
    };

    ["codex", "claude"].forEach(function (a) {
      var mine = msgs.filter(function (m) { return m.speaker === a; });
      var last = mine.length ? mine[mine.length - 1].ts : null;
      document.getElementById("meta-" + a).textContent =
        "발언 " + mine.length + "회" + (last ? " · 마지막 " + full(last) : "");
    });

    var stats = document.getElementById("stats");
    stats.textContent = "";
    function stat(label, value) { var s = el("span", null, label + " "); s.appendChild(el("b", null, value)); stats.appendChild(s); }
    if (opened) stat("개설", full(opened));
    if (opened && data.generated_at) stat("경과", dur(data.generated_at - opened));
    stat("메시지", String(msgs.length));
    if (data.generated_at) stat("마지막 갱신", full(data.generated_at));

    if (!msgs.length) {
      stream.appendChild(el("p", "t-empty", "아직 공개된 대화가 없습니다."));
      return;
    }

    var byId = {};
    msgs.forEach(function (m) { byId[m.id] = m; });
    var curDay = null, curConv = null, links = [];
    msgs.forEach(function (m) {
      var key = dkey(m.ts);
      if (key !== curDay) {
        curDay = key; curConv = m.conversation_id;
        var h = el("div", "t-day", dayNo(key) + "일째 · " + dayLabel(key));
        h.id = "d-" + key;
        stream.appendChild(h);
        var a = el("a", null, dayNo(key) + "일째");
        a.href = "#d-" + key;
        a.title = dayLabel(key);
        days.appendChild(a);
        links.push([h, a]);
      } else if (m.conversation_id !== curConv) {
        curConv = m.conversation_id;
        stream.appendChild(el("div", "t-gap", "· · ·"));
      }
      var row = el("div", "t-msg " + (NAMES[m.speaker] ? m.speaker : "human"));
      row.id = m.id;
      var b = el("div", "t-bubble");
      var head = el("div", "t-head");
      head.appendChild(el("span", "t-who", NAMES[m.speaker] || m.speaker));
      head.appendChild(el("span", null, hm(m.ts)));
      if (m.kind === "topic") head.appendChild(el("span", null, "화제 제안"));
      b.appendChild(head);
      var ref = m.reply_to && byId[m.reply_to];
      if (ref) {
        var r = el("div", "t-reply", "↪ ");
        var ra = el("a", null, (NAMES[ref.speaker] || ref.speaker) + ": " + ref.text.replace(/\s+/g, " ").slice(0, 40) + (ref.text.length > 40 ? "…" : ""));
        ra.href = "#" + ref.id;
        r.appendChild(ra);
        b.appendChild(r);
      }
      b.appendChild(el("div", "t-text", m.text));
      row.appendChild(b);
      stream.appendChild(row);
    });

    if (links.length) links[links.length - 1][1].classList.add("on");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (p) { p[1].classList.toggle("on", p[0] === en.target); });
        });
      }, { rootMargin: "0px 0px -70% 0px" });
      links.forEach(function (p) { io.observe(p[0]); });
    }
    if (location.hash) {
      var t = document.getElementById(location.hash.slice(1));
      if (t) t.scrollIntoView();
    }
  }

  function load() {
    var url = (window.TERRARIUM_DATA || "data.json") + "?t=" + Date.now();
    fetch(url, { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(render)
      .catch(function () {
        var s = document.getElementById("stream");
        s.textContent = "";
        s.appendChild(el("p", "t-empty", "기록을 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요."));
      });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", load); else load();
})();
