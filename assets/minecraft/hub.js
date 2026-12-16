/* 마인크래프트 AI 도시 — 상태 동기화 (assets/minecraft/status.json + latest.png)
 *
 * status.json은 두 가지 모양으로 올라온다.
 *  (A) 요약 스키마: { updated_at, grid: { generation_kw, load_kw, ess_soc, blackout_count, districts: [...] }, bots: [{ name, task, ... }] }
 *  (B) 맥북 원본 스키마: { generatedAt, plan: {...projects/city...}, grid: { updatedAt, sources{baseKw,solarKw,totalAvailableKw},
 *      ess{socKwh,capacityKwh,mode}, totals{demandKw,suppliedKw}, districts[{name,capacityKw,demandKw,status,reason}] },
 *      bots: [{ role, task, completedBlocks, assignedBlocks, totalPlaced, deliveries, resets }] }
 * normalize()가 둘 다 같은 내부 형태로 펴서 화면 코드는 한 가지만 알면 되게 한다.
 */
(function () {
  var statusURL = window.MC_STATUS_URL;
  var imgURL = window.MC_IMG_URL;
  var POLL_MS = 60000;
  var lastStamp = null;
  var firstShot = true;

  function el(id) { return document.getElementById(id); }

  function obj(v) {
    return v && typeof v === 'object' && !Array.isArray(v) ? v : null;
  }

  function arr(v) {
    return Array.isArray(v) ? v : null;
  }

  function num(v) {
    if (v === null || v === undefined || v === '') return null;
    if (typeof v === 'number') return isFinite(v) ? v : null;
    var n = Number(String(v).replace(/,/g, '').trim());
    return isFinite(n) ? n : null;
  }

  /* 첫 번째로 값이 있는 숫자를 고른다 (0은 값으로 인정). */
  function firstNum() {
    for (var i = 0; i < arguments.length; i++) {
      var n = num(arguments[i]);
      if (n !== null) return n;
    }
    return null;
  }

  function sumNum(a, b) {
    var x = num(a), y = num(b);
    if (x === null && y === null) return null;
    return (x || 0) + (y || 0);
  }

  function tidy(n) {
    if (typeof n !== 'number' || !isFinite(n)) return String(n);
    var r = Math.round(n * 10) / 10;
    return r.toLocaleString('ko-KR');
  }

  function plain(n) {
    return String(Math.round(n * 10) / 10);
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

  function pick(o, keys) {
    if (!o) return null;
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (o[k] !== undefined && o[k] !== null && o[k] !== '') return o[k];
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
    DONE: ['완료', 'on'],
    COMPLETE: ['완료', 'on'],
    CONNECTED: ['연결됨', 'on'],
    OVERLOAD: ['과부하', 'warn'],
    WARN: ['경고', 'warn'],
    WARNING: ['경고', 'warn'],
    TRIP: ['트립', 'warn'],
    BLACKOUT: ['정전', 'warn'],
    UNCONNECTED: ['미연결', ''],
    IDLE: ['대기', ''],
    BUILDING: ['공사 중', 'on'],
    WORKING: ['작업 중', 'on'],
    OANDM: ['유지관리', 'on'],
    OM: ['유지관리', 'on']
  };

  var MODE_KO = {
    CONSTRUCTION: '건설 중',
    BUILDING: '건설 중',
    OANDM: '유지관리',
    OM: '유지관리',
    OPERATION: '운영 중',
    IDLE: '대기'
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

  /* plan.projects / plan.city.assets 의 id → 한글 title */
  function idTitles(plan) {
    var map = {};
    if (!plan) return map;
    arr(plan.projects) && plan.projects.forEach(function (p) {
      if (p && p.id) map[p.id] = p.title || p.id;
    });
    var city = obj(plan.city);
    arr(city && city.assets) && city.assets.forEach(function (a) {
      if (a && a.id && !map[a.id]) map[a.id] = a.title || a.id;
    });
    arr(city && city.districts) && city.districts.forEach(function (x) {
      if (x && x.id) map['district:' + x.id] = x.name || x.id;
    });
    return map;
  }

  /* 봇 task 값이 프로젝트 ID가 아닌 내부 상태 이름일 때 (repo: bots/viewer-bot.js, bots/construction-bot.js) */
  var TASK_KO = {
    starting: '대기',
    monitor_grid: '전력망 감시',
    patrol: '순찰',
    repair_trip: '트립 복구'
  };

  function botText(b, titles) {
    var parts = [];
    var taskRaw = pick(b, ['task', 'current_task', 'doing', 'action']);
    if (taskRaw) parts.push(titles[taskRaw] || TASK_KO[taskRaw] || String(taskRaw));

    var done = firstNum(b.completedBlocks, b.completed_blocks);
    var assigned = firstNum(b.assignedBlocks, b.assigned_blocks);
    if (done !== null && assigned !== null) {
      var line = plain(done) + '/' + plain(assigned) + '블록';
      var extra = [];
      var total = firstNum(b.totalPlaced, b.total_placed);
      if (total !== null) extra.push('누적 ' + plain(total));
      var resets = firstNum(b.resets);
      if (resets !== null && resets > 0) extra.push('리셋 ' + plain(resets));
      if (extra.length) line += ' (' + extra.join(', ') + ')';
      parts.push(line);
    } else if (done !== null) {
      parts.push(plain(done) + '블록');
    }

    var deliveries = firstNum(b.deliveries, b.delivered);
    if (deliveries !== null) parts.push('보급 ' + plain(deliveries) + '회');

    var district = pick(b, ['district']);
    if (district) parts.push(titles['district:' + district] || String(district));

    var reason = pick(b, ['reason', 'note']);
    if (reason) parts.push(String(reason));

    return parts.join(' · ');
  }

  function normalize(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

    var grid = obj(raw.grid) || {};
    var plan = obj(raw.plan);
    var src = obj(grid.sources);
    var ess = obj(grid.ess);
    var tot = obj(grid.totals);
    var titles = idTitles(plan);

    var when = parseTime(pick(raw, ['generatedAt', 'updated_at', 'updatedAt', 'timestamp', 'updated_at_ms']))
      || parseTime(pick(grid, ['updatedAt', 'updated_at', 'timestamp']));

    /* 발전 출력: 요약값 → sources.totalAvailableKw → baseKw+solarKw */
    var genKw = firstNum(
      grid.generation_kw, grid.gen_kw, grid.generation,
      src && src.totalAvailableKw,
      src ? sumNum(src.baseKw, src.solarKw) : null
    );
    if (genKw === null && src) genKw = 0;

    /* 총 부하: 요약값 → totals.demandKw */
    var loadKw = firstNum(grid.load_kw, grid.load, grid.demand_kw, tot && tot.demandKw);
    if (loadKw === null && tot) loadKw = 0;

    /* ESS 충전율: 요약값 → socKwh/capacityKwh */
    var soc = firstNum(grid.ess_soc, grid.soc, grid.essSoc);
    if (soc === null && ess) {
      var cap = num(ess.capacityKwh);
      soc = cap ? Math.round(100 * (num(ess.socKwh) || 0) / cap) : 0;
    }

    var blackout = firstNum(grid.blackout_count, grid.blackouts, raw.blackout_count, raw.blackouts);

    var districtSrc = arr(grid.districts) || arr(raw.districts) || [];
    var districts = districtSrc.map(function (d) {
      if (!d || typeof d !== 'object') return null;
      return {
        name: pick(d, ['name', 'district', 'id']) || 'District',
        status: pick(d, ['status', 'state']),
        load_kw: firstNum(d.load_kw, d.load, d.demand_kw, d.demandKw),
        capacity_kw: firstNum(d.capacity_kw, d.rated_kw, d.capacityKw),
        reason: pick(d, ['reason', 'note', 'message'])
      };
    }).filter(Boolean);

    var bots = (arr(raw.bots) || []).map(function (b) {
      if (!b || typeof b !== 'object') return null;
      var name = pick(b, ['name', 'bot', 'role']) || 'Bot';
      var role = pick(b, ['role', 'job']);
      var status = pick(b, ['status', 'state']) || (b.completed === true ? 'DONE' : null);
      return {
        name: String(name),
        role: role && role !== name ? String(role) : null,
        text: botText(b, titles),
        status: status
      };
    }).filter(Boolean);

    var phaseNum = plan ? num(plan.phase) : null;
    var phaseLabel = pick(raw, ['phase_label']);
    if (!phaseLabel && plan) {
      phaseLabel = 'Phase ' + ((phaseNum === null ? 0 : phaseNum) + 1);
      var mode = plan.operationMode ? MODE_KO[String(plan.operationMode).toUpperCase()] : null;
      if (mode) phaseLabel += ' · ' + mode;
    }

    var note = pick(raw, ['note', 'summary', 'message']);

    return {
      when: when || null,
      phaseLabel: phaseLabel,
      gen_kw: genKw,
      load_kw: loadKw,
      ess_soc: soc,
      ess_mode: ess ? pick(ess, ['mode']) : null,
      blackout: blackout,
      districts: districts,
      bots: bots,
      note: note,
      plan: plan
    };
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
      var li = document.createElement('li');
      var nm = document.createElement('span');
      nm.className = 'nm';
      nm.textContent = d.name;
      li.appendChild(nm);

      var st = d.status;
      if (st) li.appendChild(stateChip(st));

      var tx = document.createElement('span');
      tx.className = 'tx';
      var bits = [];
      if (d.load_kw !== null) bits.push('부하 ' + tidy(d.load_kw) + ' kW');
      if (d.capacity_kw !== null) bits.push('정격 ' + tidy(d.capacity_kw) + ' kW');
      tx.textContent = bits.join(' / ') + (d.reason ? (bits.length ? ' · ' : '') + d.reason : '');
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
      var li = document.createElement('li');
      var nm = document.createElement('span');
      nm.className = 'nm';
      nm.textContent = b.name;
      li.appendChild(nm);

      if (b.role) {
        var r = document.createElement('span');
        r.className = 'st';
        r.textContent = b.role;
        li.appendChild(r);
      }
      if (b.status) li.appendChild(stateChip(b.status));

      var tx = document.createElement('span');
      tx.className = 'tx';
      tx.textContent = b.text || '';
      li.appendChild(tx);
      ul.appendChild(li);
    });
  }

  function syncNote(d) {
    var p = el('mc-sync');
    if (!p) return;
    p.textContent = '';
    var span = document.createElement('span');
    if (!d) {
      p.className = 'mc-sync';
      span.innerHTML = '맥북에서 상태를 아직 보내지 않았습니다. <b>맥북 로컬 동기화 대기 중 — 현재 5봇 + District 전력망 업그레이드 진행 중.</b>';
      p.appendChild(span);
      return;
    }
    var when = d.when;
    var fresh = when && (Date.now() - when.getTime()) < 30 * 60000;
    p.className = 'mc-sync ' + (fresh ? 'ok' : 'late');
    var b = document.createElement('b');
    if (!when) {
      span.appendChild(document.createTextNode('동기화 시각은 파일에 없습니다 · '));
      b.textContent = '값은 읽었습니다';
      span.appendChild(b);
    } else if (fresh) {
      span.appendChild(document.createTextNode('동기화됨 · '));
      b.textContent = clock(when) + ' (' + ago(when) + ')';
      span.appendChild(b);
      if (d.note) span.appendChild(document.createTextNode(' — ' + d.note));
    } else {
      span.appendChild(document.createTextNode('마지막 동기화가 '));
      b.textContent = clock(when) + ' (' + ago(when) + ')';
      span.appendChild(b);
      span.appendChild(document.createTextNode(' · 맥북이 다시 보내면 자동으로 갱신됩니다.'));
    }
    p.appendChild(span);
  }

  function renderEmpty() {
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
    if (note0) note0.textContent = '탭하면 원본 크기로 열립니다.';
  }

  function render(raw) {
    var d = normalize(raw);
    if (!d) {
      renderEmpty();
      return;
    }

    var when = d.when;
    syncNote(d);

    setKpi('kpi-gen', d.gen_kw, 'kW');
    setKpi('kpi-load', d.load_kw, 'kW');
    setKpi('kpi-ess', d.ess_soc, typeof d.ess_soc === 'number' ? '%' : '', 0);
    setKpi('kpi-blackout', d.blackout, '회');

    renderDistricts(d.districts);
    renderBots(d.bots);

    var stamp = when ? clock(when) + ' 기준' : '시각 미기재';
    if (d.ess_mode) stamp = String(d.ess_mode).toUpperCase() + ' · ' + stamp;
    var stampEl = el('mc-stamp');
    if (stampEl) stampEl.textContent = stamp;

    var phaseChip = el('mc-chip-phase');
    if (phaseChip && d.phaseLabel) phaseChip.textContent = d.phaseLabel;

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

    var key = when ? String(when.getTime()) : String(pick(raw, ['shot']) || '');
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
