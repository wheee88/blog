/* 마인크래프트 AI 도시 — 상태 동기화 (assets/minecraft/status.json + latest.png) */
(function () {
  var statusURL = window.MC_STATUS_URL;
  var imgURL = window.MC_IMG_URL;
  var POLL_MS = 60000;
  var lastStamp = null;
  var firstShot = true;

  function el(id) { return document.getElementById(id); }

  function tidy(n) {
    if (typeof n !== 'number' || !isFinite(n)) return String(n);
    var r = Math.round(n * 10) / 10;
    return r.toLocaleString('ko-KR');
  }

  function setKpi(id, value, unit, digits) {
    var dd = el(id);
    if (!dd) return;
    dd.textContent = '';
    if (value === null || value === undefined || value === '') {
      dd.textContent = '—';
      dd.className = 'na';
      return;
    }
    dd.className = '';
    var v = typeof value === 'number' ? tidy(digits === undefined || digits === null ? value : Number(value.toFixed(digits))) : String(value);
    dd.appendChild(document.createTextNode(v));
    if (unit) {
      var s = document.createElement('small');
      s.textContent = unit;
      dd.appendChild(s);
    }
  }

  function pick(obj) {
    for (var i = 1; i < arguments.length; i++) {
      var k = arguments[i];
      if (obj && obj[k] !== undefined && obj[k] !== null && obj[k] !== '') return obj[k];
    }
    return null;
  }

  function parseTime(v) {
    if (!v) return null;
    if (typeof v === 'number') return new Date(v < 1e12 ? v * 1000 : v);
    var s = String(v).trim();
    if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?$/.test(s)) s = s.replace(' ', 'T') + '+09:00';
    var d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }

  function clock(d) {
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return p(d.getMonth() + 1) + '월 ' + p(d.getDate()) + '일 ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function ago(d) {
    var m = Math.round((Date.now() - d.getTime()) / 60000);
    if (m < 1) return '방금';
    if (m < 60) return m + '분 전';
    var h = Math.round(m / 60);
    if (h < 24) return h + '시간 전';
    return Math.round(h / 24) + '일 전';
  }

  var STATE_KO = {
    ENERGIZED: ['정상', 'on'],
    NORMAL: ['정상', 'on'],
    OK: ['정상', 'on'],
    OVERLOAD: ['과부하', 'warn'],
    WARN: ['경고', 'warn'],
    TRIP: ['트립', 'warn'],
    BLACKOUT: ['정전', 'warn'],
    UNCONNECTED: ['미연결', ''],
    IDLE: ['대기', ''],
    BUILDING: ['공사 중', 'on'],
    WORKING: ['작업 중', 'on'],
    OANDM: ['유지관리', 'on'],
    OM: ['유지관리', 'on']
  };

  function stateChip(raw) {
    var li = document.createElement('span');
    var key = raw ? String(raw).toUpperCase().replace(/[^A-Z]/g, '') : '';
    var m = STATE_KO[key];
    li.className = 'st' + (m && m[1] ? ' ' + m[1] : '');
    li.textContent = m ? m[0] : (raw || '—');
    return li;
  }

  function emptyRows(ul, text) {
    ul.textContent = '';
    var li = document.createElement('li');
    li.className = 'empty';
    li.textContent = text;
    ul.appendChild(li);
  }

  function renderDistricts(list) {
    var ul = el('mc-districts');
    if (!ul) return;
    if (!list || !list.length) {
      emptyRows(ul, '동기화되면 구역별 상태와 부하가 여기에 표시됩니다.');
      return;
    }
    ul.textContent = '';
    list.forEach(function (d) {
      if (!d) return;
      var li = document.createElement('li');
      var nm = document.createElement('span');
      nm.className = 'nm';
      nm.textContent = pick(d, 'name', 'district', 'id') || 'District';
      li.appendChild(nm);
      var st = pick(d, 'status', 'state');
      if (st) li.appendChild(stateChip(st));
      var load = pick(d, 'load_kw', 'load', 'demand_kw');
      var cap = pick(d, 'capacity_kw', 'rated_kw');
      var tx = document.createElement('span');
      tx.className = 'tx';
      if (load !== null) {
        tx.textContent = '부하 ' + tidy(load) + ' kW' + (cap !== null ? ' / 정격 ' + tidy(cap) + ' kW' : '');
      } else {
        tx.textContent = pick(d, 'note', 'task') || '';
      }
      li.appendChild(tx);
      ul.appendChild(li);
    });
  }

  function renderBots(list) {
    var ul = el('mc-bots');
    if (!ul) return;
    if (!list || !list.length) {
      emptyRows(ul, '동기화되면 봇별 역할과 하는 일이 여기에 표시됩니다.');
      return;
    }
    ul.textContent = '';
    list.forEach(function (b) {
      if (!b) return;
      var li = document.createElement('li');
      var nm = document.createElement('span');
      nm.className = 'nm';
      nm.textContent = pick(b, 'name', 'bot') || 'Bot';
      li.appendChild(nm);
      var role = pick(b, 'role', 'job');
      if (role) {
        var r = document.createElement('span');
        r.className = 'st';
        r.textContent = role;
        li.appendChild(r);
      }
      var task = pick(b, 'task', 'current_task', 'doing', 'action');
      var st = pick(b, 'status', 'state');
      var tx = document.createElement('span');
      tx.className = 'tx';
      tx.textContent = task || (st ? '' : '');
      if (st && !task) {
        li.appendChild(stateChip(st));
      } else {
        li.appendChild(tx);
        if (st) li.appendChild(stateChip(st));
      }
      ul.appendChild(li);
    });
  }

  function syncNote(data, when) {
    var p = el('mc-sync');
    if (!p) return;
    p.textContent = '';
    var span = document.createElement('span');
    if (!data || !when) {
      p.className = 'mc-sync';
      span.innerHTML = '맥북에서 상태를 아직 보내지 않았습니다. <b>맥북 로컬 동기화 대기 중 — 현재 5봇 + District 전력망 업그레이드 진행 중.</b>';
      p.appendChild(span);
      return;
    }
    var fresh = when && (Date.now() - when.getTime()) < 30 * 60000;
    p.className = 'mc-sync ' + (fresh ? 'ok' : 'late');
    var b = document.createElement('b');
    if (fresh) {
      span.appendChild(document.createTextNode('동기화됨 · '));
      b.textContent = clock(when) + ' (' + ago(when) + ')';
      span.appendChild(b);
      var note = pick(data, 'note', 'summary', 'message');
      if (note) span.appendChild(document.createTextNode(' — ' + note));
    } else {
      span.appendChild(document.createTextNode('마지막 동기화가 '));
      b.textContent = when ? clock(when) + ' (' + ago(when) + ')' : '오래됨';
      span.appendChild(b);
      span.appendChild(document.createTextNode(' · 맥북이 다시 보내면 자동으로 갱신됩니다.'));
    }
    p.appendChild(span);
  }

  function render(data) {
    var stampKnown = data && parseTime(pick(data, 'updated_at', 'updatedAt', 'timestamp'));
    if (!data || !stampKnown) {
      syncNote(null);
      setKpi('kpi-gen', null);
      setKpi('kpi-load', null);
      setKpi('kpi-ess', null);
      setKpi('kpi-blackout', null);
      renderDistricts(null);
      renderBots(null);
      var chip = el('mc-chip-sync');
      if (chip) chip.textContent = '동기화 대기';
      var st = el('mc-stamp');
      if (st) st.textContent = '커밋·수동 기록 기준';
      var note0 = el('mc-img-note');
      if (note0) note0.textContent = '탭하면 원본 크기로 열립니다 · 2026.12.16 13:58 커밋본';
      var phaseChip0 = el('mc-chip-phase');
      var phase0 = data ? pick(data, 'phase_label', 'phase') : null;
      if (phaseChip0 && phase0) phaseChip0.textContent = String(phase0);
      return;
    }

    var when = parseTime(pick(data, 'updated_at', 'updatedAt', 'timestamp'));
    syncNote(data, when);

    var grid = data.grid || {};
    setKpi('kpi-gen', pick(grid, 'generation_kw', 'gen_kw', 'generation'), 'kW');
    setKpi('kpi-load', pick(grid, 'load_kw', 'load', 'demand_kw'), 'kW');
    var soc = pick(grid, 'ess_soc', 'soc', 'essSoc');
    setKpi('kpi-ess', soc, typeof soc === 'number' ? '%' : '', 0);
    setKpi('kpi-blackout', pick(grid, 'blackout_count', 'blackouts'), '회');

    renderDistricts(data.districts);
    renderBots(data.bots);

    var gs = pick(grid, 'state', 'status');
    var stamp = when ? clock(when) + ' 기준' : '시각 미기재';
    if (gs) stamp = String(gs).toUpperCase() + ' · ' + stamp;
    var stampEl = el('mc-stamp');
    if (stampEl) stampEl.textContent = stamp;

    var phaseChip = el('mc-chip-phase');
    var phase = pick(data, 'phase_label', 'phase');
    if (phaseChip && phase) phaseChip.textContent = String(phase);

    var syncChip = el('mc-chip-sync');
    if (syncChip) {
      if (when && (Date.now() - when.getTime()) < 30 * 60000) {
        syncChip.textContent = '상태 ' + ago(when) + ' 동기화';
      } else if (when) {
        syncChip.textContent = '동기화 ' + ago(when);
      } else {
        syncChip.textContent = '동기화 시각 미기재';
      }
    }

    var note = el('mc-img-note');
    if (note) {
      note.textContent = when
        ? '탭하면 원본 크기로 열립니다 · 상태 ' + clock(when) + ' 기준'
        : '탭하면 원본 크기로 열립니다.';
    }

    var key = when ? String(when.getTime()) : String(pick(data, 'shot') || '');
    if (key && key !== lastStamp) {
      lastStamp = key;
      var img = el('mc-latest');
      var link = el('mc-latest-link');
      var src = imgURL + '?t=' + encodeURIComponent(key);
      if (img) img.src = src;
      if (link) link.href = src;
      firstShot = false;
    } else if (firstShot) {
      firstShot = false;
      var im0 = el('mc-latest');
      var lk0 = el('mc-latest-link');
      var src0 = imgURL + '?t=' + Date.now();
      if (im0) im0.src = src0;
      if (lk0) lk0.href = src0;
    }
  }

  function load() {
    if (!statusURL) return;
    fetch(statusURL + '?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      })
      .then(function (data) {
        render(data && typeof data === 'object' ? data : null);
      })
      .catch(function () {
        render(null);
      });
  }

  load();
  setInterval(load, POLL_MS);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) load();
  });
})();
