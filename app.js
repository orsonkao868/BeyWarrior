/**
 * BeyWarrior｜陀螺鬥士輔助系統
 * 製作人：OK
 * app.js — 所有功能邏輯
 */

// ═══════════════════════════════════════════════
//  STATE  ─ 所有資料統一存放，並同步 localStorage
// ═══════════════════════════════════════════════
const state = {
  parts:        JSON.parse(localStorage.getItem('bey_parts')    || '[]'),
  matches:      JSON.parse(localStorage.getItem('bey_matches')  || '[]'),
  personalLogs: JSON.parse(localStorage.getItem('bey_personal') || '[]'),
};

function save() {
  localStorage.setItem('bey_parts',    JSON.stringify(state.parts));
  localStorage.setItem('bey_matches',  JSON.stringify(state.matches));
  localStorage.setItem('bey_personal', JSON.stringify(state.personalLogs));
}


// ═══════════════════════════════════════════════
//  NAVIGATION
// ═══════════════════════════════════════════════

/**
 * 切換主頁面
 * @param {string} id  - 頁面名稱 (scoreboard / bracket / parts / records)
 * @param {Element} btn - 被點擊的 nav-tab 元素
 */
function switchPage(id, btn) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  if (btn) btn.classList.add('active');
}

/**
 * 切換頁面內的子 Tab
 * @param {string} group - 父頁面名稱
 * @param {string} id    - 子頁面名稱
 * @param {Element} btn  - 被點擊的 inner-tab 元素
 */
function switchInner(group, id, btn) {
  const page = document.getElementById('page-' + group);
  page.querySelectorAll(':scope > .inner-page').forEach(p => p.classList.remove('active'));
  page.querySelectorAll(':scope > .inner-tabs > .inner-tab').forEach(t => t.classList.remove('active'));
  document.getElementById(group + '-' + id).classList.add('active');
  if (btn) btn.classList.add('active');
}

/** 分組賽「返回設定」 */
function backToSetup() {
  switchInner('bracket', 'setup', null);
  const tabs = document.querySelectorAll('#page-bracket > .inner-tabs > .inner-tab');
  tabs[0].classList.add('active');
  tabs[1].classList.remove('active');
}


// ═══════════════════════════════════════════════
//  SCOREBOARD  ─ 計分板
// ═══════════════════════════════════════════════
let scores    = [0, 0];
let touchTimer = null;

/** 分數 +1 */
function addScore(p) {
  scores[p - 1]++;
  updateScoreDisplay();
}

/** 分數 -1，右鍵或長按觸發 */
function subScore(p, e) {
  if (e) e.preventDefault();
  if (scores[p - 1] > 0) {
    scores[p - 1]--;
    updateScoreDisplay();
  }
}

/** 更新畫面分數與高亮 */
function updateScoreDisplay() {
  document.getElementById('score1').textContent = scores[0];
  document.getElementById('score2').textContent = scores[1];
  const c1 = document.getElementById('card1');
  const c2 = document.getElementById('card2');
  c1.classList.remove('winning');
  c2.classList.remove('winning');
  if (scores[0] > scores[1])      c1.classList.add('winning');
  else if (scores[1] > scores[0]) c2.classList.add('winning');
}

/** 重置雙方分數 */
function resetScores() {
  scores = [0, 0];
  updateScoreDisplay();
  document.getElementById('card1').classList.remove('winning');
  document.getElementById('card2').classList.remove('winning');
}

/** 長按 -1（行動裝置） */
function touchStart(p) {
  touchTimer = setTimeout(() => {
    subScore(p, null);
    touchTimer = null;
  }, 600);
}
function touchEnd() {
  if (touchTimer) { clearTimeout(touchTimer); touchTimer = null; }
}

/** 宣告勝利，彈出覆蓋層 */
function declareWinner() {
  const p1  = document.getElementById('p1name').value || '選手 A';
  const p2  = document.getElementById('p2name').value || '選手 B';
  const won = scores[0] >= scores[1];
  document.getElementById('victoryName').textContent  = won ? p1 : p2;
  document.getElementById('victoryScore').textContent = `${scores[0]} : ${scores[1]}`;
  document.getElementById('victoryOverlay').classList.add('show');
  launchConfetti();
}

/** 關閉勝利覆蓋層 */
function closeVictory() {
  document.getElementById('victoryOverlay').classList.remove('show');
  document.getElementById('confettiWrap').innerHTML = '';
}

/** 撒花彩帶動畫 */
function launchConfetti() {
  const wrap   = document.getElementById('confettiWrap');
  wrap.innerHTML = '';
  // 金色系彩帶
  const colors = ['#c9a84c','#e8c97a','#8c6e2a','#fff8e0','#f5dfa0','#fffde7'];
  const style  = document.createElement('style');
  style.textContent =
    '@keyframes f0{to{transform:translateY(105vh) rotate(360deg);opacity:0}}' +
    '@keyframes f1{to{transform:translateY(105vh) rotate(-360deg) translateX(60px);opacity:0}}' +
    '@keyframes f2{to{transform:translateY(105vh) rotate(180deg) translateX(-60px);opacity:0}}';
  wrap.appendChild(style);
  for (let i = 0; i < 80; i++) {
    const c  = document.createElement('div');
    const sz = 6 + Math.random() * 8;
    c.style.cssText =
      `position:absolute;width:${sz}px;height:${sz}px;` +
      `background:${colors[Math.floor(Math.random() * colors.length)]};` +
      `left:${Math.random() * 100}vw;top:-20px;` +
      `border-radius:${Math.random() > .5 ? '50%' : '2px'};` +
      `animation:f${Math.floor(Math.random() * 3)} ${1.5 + Math.random() * 2}s ${Math.random() * .5}s linear forwards;` +
      `opacity:${.7 + Math.random() * .3}`;
    wrap.appendChild(c);
  }
}


// ═══════════════════════════════════════════════
//  SAVE MATCH  ─ 記錄多人比賽配置
// ═══════════════════════════════════════════════
let matchConfigs = { p1: {}, p2: {} };

/** 開啟記錄比賽 Modal */
function saveMatch() {
  const p1n = document.getElementById('p1name').value || '選手 A';
  const p2n = document.getElementById('p2name').value || '選手 B';
  document.getElementById('saveP1Label').textContent = p1n + ' 的配置';
  document.getElementById('saveP2Label').textContent = p2n + ' 的配置';
  matchConfigs = { p1: {}, p2: {} };
  buildConfigUI('p1');
  buildConfigUI('p2');
  document.getElementById('saveMatchModal').classList.add('show');
}

/**
 * 渲染某選手的配置選單
 * @param {'p1'|'p2'} player
 */
function buildConfigUI(player) {
  const elId = player === 'p1' ? 'configBuilderP1' : 'configBuilderP2';
  const el   = document.getElementById(elId);
  const cfg  = matchConfigs[player];

  // 系列選擇 Tabs
  let html = '<div class="config-series-tabs">' +
    ['BX','UX','CX'].map(s =>
      `<button class="config-series-tab${cfg.series === s ? ' active' : ''}"
         onclick="setConfigSeries('${player}','${s}')">${s}</button>`
    ).join('') + '</div>';

  if (!cfg.series) {
    el.innerHTML = html + '<div class="no-parts-msg">請先選擇系列</div>';
    return;
  }

  const types = SERIES_TYPES[cfg.series];
  const isCX  = cfg.series === 'CX';

  if (isCX) {
    // CX：鋼鐵戰刃區塊
    html += '<div class="ptype-group" style="margin-bottom:8px"><div class="ptype-group-label">🌟 鋼鐵戰刃</div><div style="display:flex;flex-direction:column;gap:6px">';
    types.filter(t => !['ratchet','bit'].includes(t.key)).forEach(t => {
      html += buildConfigRow(player, t);
    });
    html += '</div></div>';
    types.filter(t => ['ratchet','bit'].includes(t.key)).forEach(t => {
      html += buildConfigRow(player, t);
    });
  } else {
    types.forEach(t => { html += buildConfigRow(player, t); });
  }

  el.innerHTML = html;
}

/**
 * 渲染單一零件類型的下拉選單列
 */
function buildConfigRow(player, typeObj) {
  const { key, label } = typeObj;
  const parts = state.parts.filter(p => p.series === matchConfigs[player].series && p.type === key);
  const sel   = matchConfigs[player][key] || '';

  if (!parts.length) {
    return `<div class="config-step">
      <div class="config-step-label">${label}</div>
      <div class="no-parts-msg">尚未新增此零件</div>
    </div>`;
  }
  return `<div class="config-step">
    <div class="config-step-label">${label}</div>
    <select class="form-select" style="padding:8px 12px;font-size:.85rem"
      onchange="setConfigPart('${player}','${key}',this.value)">
      <option value="">— 未使用 —</option>
      ${parts.map(p => `<option value="${p.id}"${sel == p.id ? ' selected' : ''}>${p.name}${p.spin ? ' (' + p.spin + ')' : ''}</option>`).join('')}
    </select>
  </div>`;
}

function setConfigSeries(player, series) {
  matchConfigs[player] = { series };
  buildConfigUI(player);
}
function setConfigPart(player, key, val) {
  matchConfigs[player][key] = val;
}

/** 確認儲存多人比賽記錄 */
function confirmSaveMatch() {
  const p1n    = document.getElementById('p1name').value || '選手 A';
  const p2n    = document.getElementById('p2name').value || '選手 B';
  const winner = scores[0] >= scores[1] ? p1n : p2n;
  const collect = cfg => Object.entries(cfg).filter(([k, v]) => k !== 'series' && v).map(([, v]) => v);
  const p1parts = collect(matchConfigs.p1);
  const p2parts = collect(matchConfigs.p2);

  state.matches.unshift({
    id:      Date.now(),
    date:    new Date().toLocaleString('zh-TW'),
    p1: p1n, p2: p2n, s1: scores[0], s2: scores[1], winner,
    p1series: matchConfigs.p1.series || '',
    p2series: matchConfigs.p2.series || '',
    p1parts, p2parts,
  });

  // 更新零件使用次數
  [...p1parts, ...p2parts].forEach(pid => {
    const p = state.parts.find(p => p.id == pid);
    if (p) p.uses = (p.uses || 0) + 1;
  });

  save();
  closeModal('saveMatchModal');
  showToast('✅ 比賽記錄已儲存！', 'success');
}


// ═══════════════════════════════════════════════
//  BRACKET  ─ 分組晉級賽
// ═══════════════════════════════════════════════
let bracketData = { players: [], rounds: [] };

/** 產生選手名稱輸入欄位 */
function genPlayerInputs() {
  const n     = Math.min(1000, Math.max(2, parseInt(document.getElementById('playerCount').value) || 2));
  const slots = nextPow2(n);
  document.getElementById('bracketInfo').textContent =
    `${n} 位選手 → ${slots} 格晉級賽（${Math.log2(slots)} 輪）`;

  const list     = document.getElementById('playerListEditor');
  const existing = [...list.querySelectorAll('input')].map(i => i.value);
  list.innerHTML = '';

  for (let i = 0; i < n; i++) {
    const d = document.createElement('div');
    d.className = 'player-entry';
    d.innerHTML = `<span class="player-num">${i + 1}</span>
      <input placeholder="選手 ${i + 1}" value="${existing[i] || ''}">`;
    list.appendChild(d);
  }
}

/** 取得大於等於 n 的最小 2 的次方 */
function nextPow2(n) {
  let p = 1;
  while (p < n) p *= 2;
  return p;
}

/** 生成並顯示賽表 */
function generateBracket() {
  const n     = Math.min(1000, Math.max(2, parseInt(document.getElementById('playerCount').value) || 2));
  const names = [...document.querySelectorAll('#playerListEditor input')].map((el, i) => el.value || `選手${i + 1}`);
  const slots = nextPow2(n);

  // 補輪空
  while (names.length < slots) names.push('BYE');

  // 隨機洗牌
  for (let i = names.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [names[i], names[j]] = [names[j], names[i]];
  }

  bracketData = buildBracketData(names);
  renderBracket();

  // 切換至賽表子頁
  switchInner('bracket', 'draw', null);
  const tabs = document.querySelectorAll('#page-bracket > .inner-tabs > .inner-tab');
  tabs[0].classList.remove('active');
  tabs[1].classList.add('active');
}

function resetBracket() {
  bracketData = { players: [], rounds: [] };
  document.getElementById('bracketContainer').innerHTML = '';
}

/** 建立賽表資料結構 */
function buildBracketData(names) {
  const rounds = [];
  let cur = [];
  for (let i = 0; i < names.length; i += 2) {
    cur.push({ p1: names[i], p2: names[i + 1], winner: null });
  }
  rounds.push(cur);
  while (cur.length > 1) {
    const next = [];
    for (let i = 0; i < cur.length; i += 2) {
      next.push({ p1: null, p2: null, winner: null, srcA: cur[i], srcB: cur[i + 1] });
    }
    rounds.push(next);
    cur = next;
  }
  return { players: names, rounds };
}

/** 渲染賽表 HTML */
function renderBracket() {
  const container  = document.getElementById('bracketContainer');
  const roundNames = ['第一輪','第二輪','第三輪','第四輪','第五輪','第六輪','第七輪','準決賽','決賽'];
  const total      = bracketData.rounds.length;

  container.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'bracket';
  container.appendChild(wrap);

  bracketData.rounds.forEach((round, ri) => {
    const rd = document.createElement('div');
    rd.className = 'bracket-round';
    rd.innerHTML = `<div class="round-label">${ri === total - 1 ? '🏆 決賽' : roundNames[ri] || `第${ri+1}輪`}</div>`;

    const md = document.createElement('div');
    md.className = 'round-matches';

    round.forEach((match, mi) => {
      const p1   = ri === 0 ? match.p1 : (match.srcA?.winner || '待定');
      const p2   = ri === 0 ? match.p2 : (match.srcB?.winner || '待定');
      const bye1 = p1 === 'BYE';
      const bye2 = p2 === 'BYE';

      const slot = document.createElement('div');
      slot.className = 'match-slot';
      slot.innerHTML = `
        <div class="match-player${match.winner === p1 ? ' winner' : ''}${bye1 ? ' bye' : ''}"
             onclick="${!bye1 && !bye2 ? `setWinner(${ri},${mi},0)` : ''}">
          <span class="seed">${ri === 0 ? mi * 2 + 1 : ''}</span>
          <span>${bye1 ? '輪空' : p1}</span>
        </div>
        <div class="match-player${match.winner === p2 ? ' winner' : ''}${bye2 ? ' bye' : ''}"
             onclick="${!bye1 && !bye2 ? `setWinner(${ri},${mi},1)` : ''}">
          <span class="seed">${ri === 0 ? mi * 2 + 2 : ''}</span>
          <span>${bye2 ? '輪空' : p2}</span>
        </div>`;

      // 輪空自動晉級
      if ((bye1 || bye2) && !match.winner) {
        setTimeout(() => setWinner(ri, mi, bye1 ? 1 : 0, true), 50);
      }

      md.appendChild(slot);
    });

    rd.appendChild(md);
    wrap.appendChild(rd);
  });
}

/**
 * 設定某場勝者，並傳遞至下一輪
 * @param {number}  ri       - 輪次索引
 * @param {number}  mi       - 場次索引
 * @param {0|1}     idx      - 0 = 上方選手, 1 = 下方選手
 * @param {boolean} silent   - 是否不彈出勝利框（輪空自動晉級用）
 */
function setWinner(ri, mi, idx, silent) {
  const match  = bracketData.rounds[ri][mi];
  const p1     = ri === 0 ? match.p1 : (match.srcA?.winner || '待定');
  const p2     = ri === 0 ? match.p2 : (match.srcB?.winner || '待定');
  match.winner = idx === 0 ? p1 : p2;

  // 傳遞到下一輪
  if (ri + 1 < bracketData.rounds.length) {
    const nm = bracketData.rounds[ri + 1][Math.floor(mi / 2)];
    if (mi % 2 === 0) nm.srcA = match;
    else              nm.srcB = match;
  }

  renderBracket();

  // 最後一輪決出冠軍
  if (!silent && ri === bracketData.rounds.length - 1) {
    setTimeout(() => {
      document.getElementById('victoryName').textContent  = match.winner;
      document.getElementById('victoryScore').textContent = '🏆 晉級賽冠軍！';
      document.getElementById('victoryOverlay').classList.add('show');
      launchConfetti();
    }, 200);
  }
}


// ═══════════════════════════════════════════════
//  PARTS DB  ─ 零件資料庫
// ═══════════════════════════════════════════════

/**
 * 各系列的零件類型定義
 * BX/UX：3 個區塊
 * CX：   6 個區塊（鋼鐵戰刃拆成4種 + 鎖固輪盤 + 軸心）
 */
const SERIES_TYPES = {
  BX: [
    { key: 'blade_bxux', label: '鋼鐵戰刃' },
    { key: 'ratchet',    label: '鎖固輪盤' },
    { key: 'bit',        label: '軸心'     },
  ],
  UX: [
    { key: 'blade_bxux', label: '鋼鐵戰刃' },
    { key: 'ratchet',    label: '鎖固輪盤' },
    { key: 'bit',        label: '軸心'     },
  ],
  CX: [
    { key: 'emblem',     label: '紋章'     },
    { key: 'main_blade', label: '主要戰刃' },
    { key: 'sub_blade',  label: '輔助戰刃' },
    { key: 'over_blade', label: '超越戰刃' },
    { key: 'ratchet',    label: '鎖固輪盤' },
    { key: 'bit',        label: '軸心'     },
  ],
};

const TYPE_LABELS = {
  blade_bxux: '鋼鐵戰刃',
  ratchet:    '鎖固輪盤',
  bit:        '軸心',
  emblem:     '紋章',
  main_blade: '主要戰刃',
  sub_blade:  '輔助戰刃',
  over_blade: '超越戰刃',
};

let currentAddSeries = 'BX';
let currentAddType   = 'blade_bxux';
let currentPartId    = null;

/** 切換新增零件的系列 */
function selectSeries(s) {
  currentAddSeries = s;
  document.querySelectorAll('.series-btn').forEach(b => b.classList.toggle('active', b.dataset.series === s));
  currentAddType = SERIES_TYPES[s][0].key;
  renderPartTypeSelector();
}

/** 切換零件類型按鈕 */
function selectPartType(key) {
  currentAddType = key;
  renderPartTypeSelector();
}

/** 渲染零件類型選擇器 */
function renderPartTypeSelector() {
  const el    = document.getElementById('partTypeSelector');
  const types = SERIES_TYPES[currentAddSeries];
  const isCX  = currentAddSeries === 'CX';

  if (isCX) {
    const blades = types.filter(t => !['ratchet','bit'].includes(t.key));
    const others = types.filter(t =>  ['ratchet','bit'].includes(t.key));
    el.innerHTML = `<div class="ptype-flow">
      <div class="ptype-group">
        <div class="ptype-group-label">🌟 鋼鐵戰刃（選一種）</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          ${blades.map(t => `<button class="ptype-btn cx-only${currentAddType===t.key?' active':''}" onclick="selectPartType('${t.key}')">${t.label}</button>`).join('')}
        </div>
      </div>
      <span class="ptype-arrow">→</span>
      ${others.map((t, i) =>
        `<button class="ptype-btn${currentAddType===t.key?' active':''}" onclick="selectPartType('${t.key}')">${t.label}</button>` +
        (i < others.length - 1 ? '<span class="ptype-arrow">→</span>' : '')
      ).join('')}
    </div>`;
  } else {
    el.innerHTML = `<div class="ptype-flow">` +
      types.map((t, i) =>
        `<button class="ptype-btn${currentAddType===t.key?' active':''}" onclick="selectPartType('${t.key}')">${t.label}</button>` +
        (i < types.length - 1 ? '<span class="ptype-arrow">→</span>' : '')
      ).join('') +
      `</div>`;
  }
}

/** 新增零件 */
function addPart() {
  const name = document.getElementById('newPartName').value.trim();
  if (!name) { showToast('請輸入零件名稱', 'error'); return; }

  state.parts.push({
    id:     Date.now(),
    name,
    series: currentAddSeries,
    type:   currentAddType,
    spin:   document.getElementById('newPartSpin').value,
    note:   document.getElementById('newPartNote').value,
    uses:   0,
  });
  save();
  showToast(`✅ ${TYPE_LABELS[currentAddType]}「${name}」已新增！`, 'success');
  document.getElementById('newPartName').value = '';
  document.getElementById('newPartNote').value = '';
}

/** 渲染零件列表 */
function renderParts() {
  const search   = (document.getElementById('partSearch')?.value || '').toLowerCase();
  const seriesF  = document.getElementById('partSeriesFilter')?.value || '';
  const filtered = state.parts.filter(p =>
    (!search  || p.name.toLowerCase().includes(search)) &&
    (!seriesF || p.series === seriesF)
  );

  const grid = document.getElementById('partsGrid');
  if (!grid) return;

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state">
      <div class="empty-icon">📦</div>
      <div>尚無零件</div>
      <div style="font-size:.8rem;margin-top:8px;">前往「新增零件」建立零件庫</div>
    </div>`;
    return;
  }

  // 依系列分組
  const grouped = {};
  filtered.forEach(p => { (grouped[p.series] = grouped[p.series] || []).push(p); });

  let html = '';
  ['BX','UX','CX'].forEach(s => {
    if (!grouped[s]) return;
    html += `<div style="grid-column:1/-1;margin:8px 0 4px;">
      <span class="part-type-badge badge-series-${s.toLowerCase()}" style="font-size:.85rem;padding:4px 14px;">${s} 系列</span>
    </div>`;
    grouped[s].forEach(p => {
      html += `<div class="part-card" onclick="showPart(${p.id})">
        <div class="part-card-header">
          <span class="part-type-badge badge-${p.type}">${TYPE_LABELS[p.type] || p.type}</span>
          <div class="part-uses-badge">×${p.uses || 0}</div>
        </div>
        <div class="part-name">${p.name}</div>
        ${p.spin || p.note ? `<div style="font-size:.78rem;color:var(--text2);margin-top:4px;">${p.spin || ''}${p.note ? ' · ' + p.note : ''}</div>` : ''}
      </div>`;
    });
  });

  grid.innerHTML = html;
}

/** 顯示零件詳情 Modal */
function showPart(id) {
  currentPartId = id;
  const p = state.parts.find(p => p.id === id);
  if (!p) return;

  document.getElementById('partModalTitle').textContent = p.name;
  document.getElementById('partModalContent').innerHTML = `
    <div style="margin-bottom:12px;display:flex;gap:8px;flex-wrap:wrap;">
      <span class="part-type-badge badge-series-${p.series.toLowerCase()}" style="padding:4px 12px;">${p.series} 系列</span>
      <span class="part-type-badge badge-${p.type}">${TYPE_LABELS[p.type] || p.type}</span>
    </div>
    <div class="part-detail-grid">
      <div class="part-detail-item"><div class="form-label">旋轉方向</div><div>${p.spin || '—'}</div></div>
      <div class="part-detail-item"><div class="form-label">使用次數</div>
        <div style="font-family:Rajdhani;font-size:1.6rem;font-weight:700;color:var(--gold-dk);">${p.uses || 0}</div>
      </div>
    </div>
    ${p.note ? `<div class="part-detail-item" style="margin-top:8px;"><div class="form-label">備注</div><div>${p.note}</div></div>` : ''}`;

  document.getElementById('partModal').classList.add('show');
}

/** 刪除零件 */
function deletePart() {
  state.parts = state.parts.filter(p => p.id !== currentPartId);
  save();
  renderParts();
  closeModal('partModal');
  showToast('零件已刪除', 'error');
}

/** 渲染零件統計 */
function renderPartStats() {
  const bxCnt  = state.parts.filter(p => p.series === 'BX').length;
  const uxCnt  = state.parts.filter(p => p.series === 'UX').length;
  const cxCnt  = state.parts.filter(p => p.series === 'CX').length;
  const totalU = state.parts.reduce((a, p) => a + (p.uses || 0), 0);

  document.getElementById('partStatsCards').innerHTML = `
    <div class="stat-card"><div class="stat-card-val">${state.parts.length}</div><div class="stat-card-label">零件總數</div></div>
    <div class="stat-card"><div class="stat-card-val" style="color:var(--blue);">${bxCnt}</div><div class="stat-card-label">BX 零件</div></div>
    <div class="stat-card"><div class="stat-card-val" style="color:var(--green);">${uxCnt}</div><div class="stat-card-label">UX 零件</div></div>
    <div class="stat-card"><div class="stat-card-val" style="color:var(--gold-dk);">${cxCnt}</div><div class="stat-card-label">CX 零件</div></div>
    <div class="stat-card"><div class="stat-card-val">${totalU}</div><div class="stat-card-label">總使用次數</div></div>`;

  // 各類型數量
  const tc = {};
  state.parts.forEach(p => { tc[p.type] = (tc[p.type] || 0) + 1; });
  const maxT = Math.max(1, ...Object.values(tc));
  document.getElementById('partTypeChart').innerHTML = Object.entries(tc)
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => `<div class="bar-row">
      <div class="bar-label">${TYPE_LABELS[k] || k}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${v/maxT*100}%"></div></div>
      <div class="bar-val">${v}</div>
    </div>`).join('') || '<div style="color:var(--text2)">暫無數據</div>';

  // 使用次數排行
  const sorted = [...state.parts].sort((a, b) => (b.uses || 0) - (a.uses || 0)).slice(0, 10);
  const maxU   = Math.max(1, sorted[0]?.uses || 0);
  document.getElementById('partUsageChart').innerHTML = sorted.length
    ? sorted.map(p => `<div class="bar-row">
        <div class="bar-label">${p.name} <span style="font-size:.65rem;color:var(--text2);">${p.series}</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${(p.uses||0)/maxU*100}%"></div></div>
        <div class="bar-val">${p.uses || 0}</div>
      </div>`).join('')
    : '<div style="color:var(--text2)">暫無數據</div>';
}


// ═══════════════════════════════════════════════
//  PERSONAL LOG  ─ 個人戰績記帳
// ═══════════════════════════════════════════════
let editingPersonalId = null;
let pLogSeries = 'BX';
let pLogConfig = {};

/** 開啟新增/編輯個人記錄 Modal */
function openPersonalForm(id) {
  editingPersonalId = id;
  const entry = id ? state.personalLogs.find(l => l.id === id) : null;

  document.getElementById('personalFormTitle').textContent = id ? '✏️ 編輯記錄' : '➕ 新增個人記錄';
  document.getElementById('pLogDate').value     = entry?.date     || new Date().toISOString().slice(0, 10);
  document.getElementById('pLogOpponent').value = entry?.opponent || '';
  document.getElementById('pLogMyScore').value  = entry?.myScore  ?? 0;
  document.getElementById('pLogOppScore').value = entry?.oppScore ?? 0;
  document.getElementById('pLogResult').value   = entry?.result   || 'win';
  document.getElementById('pLogNote').value     = entry?.note     || '';

  pLogSeries = entry?.series || 'BX';
  pLogConfig = entry ? { ...entry.config } : {};

  document.querySelectorAll('#pLogSeriesTabs .config-series-tab').forEach(t => {
    t.classList.toggle('active', t.textContent.trim() === (pLogSeries || '未記錄'));
  });
  renderPLogConfigArea();
  document.getElementById('personalFormModal').classList.add('show');
}

/** 切換個人記錄的系列 */
function setPLogSeries(s, btn) {
  pLogSeries = s;
  pLogConfig = {};
  document.querySelectorAll('#pLogSeriesTabs .config-series-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  renderPLogConfigArea();
}

/** 渲染個人記錄的零件配置選單 */
function renderPLogConfigArea() {
  const el = document.getElementById('pLogConfigArea');
  if (!pLogSeries) { el.innerHTML = ''; return; }

  const types = SERIES_TYPES[pLogSeries];
  const isCX  = pLogSeries === 'CX';
  const row   = t => {
    const parts = state.parts.filter(p => p.series === pLogSeries && p.type === t.key);
    const sel   = pLogConfig[t.key] || '';
    if (!parts.length) {
      return `<div class="config-step"><div class="config-step-label">${t.label}</div><div class="no-parts-msg">尚未新增此零件</div></div>`;
    }
    return `<div class="config-step">
      <div class="config-step-label">${t.label}</div>
      <select class="form-select" style="padding:8px 12px;font-size:.85rem;" onchange="pLogConfig['${t.key}']=this.value">
        <option value="">— 未使用 —</option>
        ${parts.map(p => `<option value="${p.id}"${sel == p.id ? ' selected' : ''}>${p.name}</option>`).join('')}
      </select>
    </div>`;
  };

  let html = '<label class="form-label">自己的零件配置</label>';
  if (isCX) {
    html += `<div class="ptype-group" style="margin-bottom:8px;">
      <div class="ptype-group-label">🌟 鋼鐵戰刃</div>
      ${types.filter(t => !['ratchet','bit'].includes(t.key)).map(row).join('')}
    </div>`;
    types.filter(t => ['ratchet','bit'].includes(t.key)).forEach(t => { html += row(t); });
  } else {
    types.forEach(t => { html += row(t); });
  }
  el.innerHTML = html;
}

/** 儲存個人記錄 */
function savePersonalLog() {
  const entry = {
    id:       editingPersonalId || Date.now(),
    date:     document.getElementById('pLogDate').value,
    opponent: document.getElementById('pLogOpponent').value.trim() || '未知對手',
    myScore:  parseInt(document.getElementById('pLogMyScore').value)  || 0,
    oppScore: parseInt(document.getElementById('pLogOppScore').value) || 0,
    result:   document.getElementById('pLogResult').value,
    note:     document.getElementById('pLogNote').value.trim(),
    series:   pLogSeries,
    config:   { ...pLogConfig },
  };

  if (editingPersonalId) {
    const idx = state.personalLogs.findIndex(l => l.id === editingPersonalId);
    if (idx !== -1) state.personalLogs[idx] = entry;
  } else {
    state.personalLogs.unshift(entry);
  }

  save();
  closeModal('personalFormModal');
  renderPersonalLog();
  showToast('✅ 記錄已儲存！', 'success');
}

/** 刪除個人記錄 */
function deletePersonalLog(id) {
  if (!confirm('確定刪除這筆記錄？')) return;
  state.personalLogs = state.personalLogs.filter(l => l.id !== id);
  save();
  renderPersonalLog();
  showToast('記錄已刪除', 'error');
}

/** 渲染個人戰績列表 */
function renderPersonalLog() {
  const filter = document.getElementById('pLogFilter')?.value || '';
  const logs   = state.personalLogs.filter(l => !filter || l.result === filter);
  const total  = state.personalLogs.length;
  const wins   = state.personalLogs.filter(l => l.result === 'win').length;
  const loses  = state.personalLogs.filter(l => l.result === 'lose').length;
  const wr     = total ? Math.round(wins / total * 100) : 0;

  const statsEl = document.getElementById('personalStats');
  if (statsEl) statsEl.innerHTML = `
    <div class="stat-card"><div class="stat-card-val">${total}</div><div class="stat-card-label">總場次</div></div>
    <div class="stat-card"><div class="stat-card-val" style="color:var(--green);">${wins}</div><div class="stat-card-label">勝場</div></div>
    <div class="stat-card"><div class="stat-card-val" style="color:var(--accent);">${loses}</div><div class="stat-card-label">敗場</div></div>
    <div class="stat-card"><div class="stat-card-val" style="color:${wr>=60?'var(--green)':wr>=40?'var(--gold-dk)':'var(--accent)'};">${wr}%</div><div class="stat-card-label">勝率</div></div>`;

  const el = document.getElementById('personalLog');
  if (!el) return;

  if (!logs.length) {
    el.innerHTML = `<div class="empty-state">
      <div class="empty-icon">📒</div>
      <div>${total ? '沒有符合的記錄' : '尚無個人戰績'}</div>
      <div style="font-size:.8rem;margin-top:8px;">點擊「新增記錄」開始你的戰績日記</div>
    </div>`;
    return;
  }

  const cfgText = (series, config) => {
    if (!series) return '';
    const parts = (SERIES_TYPES[series] || []).map(t => {
      const pid = config?.[t.key];
      const p   = pid ? state.parts.find(p => p.id == pid) : null;
      return `<span><strong>${t.label}：</strong>${p ? p.name : '—'}</span>`;
    }).join('　');
    return `<div class="plog-config"><strong>${series} 系列</strong>　${parts}</div>`;
  };

  const rl = { win: '✅ 勝', lose: '❌ 負', draw: '🤝 平' };
  el.innerHTML = '<div class="plog-list">' +
    logs.map(l => `
      <div class="plog-card ${l.result}">
        <div class="plog-result-badge badge-${l.result}">${rl[l.result] || l.result}</div>
        <div class="plog-meta">
          <div class="plog-opponent">vs　${l.opponent}</div>
          <div class="plog-score-line"><span>${l.myScore}</span> : <span>${l.oppScore}</span></div>
          <div class="plog-date">📅 ${l.date}</div>
          ${cfgText(l.series, l.config)}
          ${l.note ? `<div class="plog-note">💬 ${l.note}</div>` : ''}
        </div>
        <div class="plog-actions">
          <button class="btn-icon" onclick="openPersonalForm(${l.id})">✏️</button>
          <button class="btn-icon" onclick="deletePersonalLog(${l.id})" style="color:var(--accent);">🗑</button>
        </div>
      </div>`).join('') +
    '</div>';
}


// ═══════════════════════════════════════════════
//  MULTI LOG  ─ 多人戰績
// ═══════════════════════════════════════════════

/** 渲染多人比賽記錄 */
function renderMultiLog() {
  const wins = {};
  state.matches.forEach(m => { wins[m.winner] = (wins[m.winner] || 0) + 1; });
  const top = Object.entries(wins).sort((a, b) => b[1] - a[1])[0];

  const se = document.getElementById('overallStats');
  if (se) se.innerHTML = `
    <div class="stat-card"><div class="stat-card-val">${state.matches.length}</div><div class="stat-card-label">總場次</div></div>
    <div class="stat-card"><div class="stat-card-val" style="color:var(--gold-dk);">${top ? top[0] : '—'}</div><div class="stat-card-label">勝場最多</div></div>
    <div class="stat-card"><div class="stat-card-val">${top ? top[1] : 0}</div><div class="stat-card-label">最高勝場</div></div>`;

  const le = document.getElementById('matchLog');
  if (!le) return;

  if (!state.matches.length) {
    le.innerHTML = '<div class="empty-state"><div class="empty-icon">⚔️</div><div>尚無多人記錄</div></div>';
    return;
  }

  const pn = id => { const p = state.parts.find(p => p.id == id); return p ? p.name : '—'; };
  const ct = (parts, series) => {
    const n = (parts || []).map(pn).filter(Boolean).join(' / ');
    return `${series || ''}${n ? ' · ' + n : ''}` || '—';
  };

  le.innerHTML = state.matches.map(m => `
    <div class="log-entry">
      <div>
        <div class="log-player">${m.p1}${m.winner === m.p1 ? ' <span class="log-winner-tag">✔ 勝</span>' : ''}</div>
        <div class="log-parts">${ct(m.p1parts, m.p1series)}</div>
      </div>
      <div>
        <div class="log-score">${m.s1} : ${m.s2}</div>
        <div class="log-date">${m.date}</div>
      </div>
      <div style="text-align:right;">
        <div class="log-player">${m.p2}${m.winner === m.p2 ? ' <span class="log-winner-tag">✔ 勝</span>' : ''}</div>
        <div class="log-parts" style="text-align:right;">${ct(m.p2parts, m.p2series)}</div>
      </div>
    </div>`).join('');
}


// ═══════════════════════════════════════════════
//  ANALYSIS  ─ 強度分析
// ═══════════════════════════════════════════════
let analysisMode = 'config';

function switchAnalysis(mode) {
  analysisMode = mode;
  document.getElementById('analysisConfig').style.display = mode === 'config' ? '' : 'none';
  document.getElementById('analysisParts').style.display  = mode === 'parts'  ? '' : 'none';
  document.getElementById('anaTab1').classList.toggle('active', mode === 'config');
  document.getElementById('anaTab2').classList.toggle('active', mode === 'parts');
  renderAnalysis();
}

function renderAnalysis() {
  renderConfigAnalysis();
  renderPartsAnalysis();
}

/** 配置勝率分析 */
function renderConfigAnalysis() {
  const el = document.getElementById('analysisConfig');
  if (!el) return;

  const cfgKey = (parts, series) => {
    if (!series || !parts?.length) return null;
    const names = parts.map(id => state.parts.find(p => p.id == id)?.name || '').filter(Boolean);
    return `[${series}] ${names.join(' / ')}`;
  };

  const cs = {};
  // 從多人比賽收集
  state.matches.forEach(m => {
    [[m.p1, m.p1parts, m.p1series, m.winner === m.p1],
     [m.p2, m.p2parts, m.p2series, m.winner === m.p2]].forEach(([, parts, series, won]) => {
      const k = cfgKey(parts, series);
      if (!k) return;
      if (!cs[k]) cs[k] = { key: k, wins: 0, total: 0, series };
      cs[k].total++; if (won) cs[k].wins++;
    });
  });
  // 從個人記錄收集
  state.personalLogs.forEach(l => {
    const names = (SERIES_TYPES[l.series] || [])
      .map(t => { const pid = l.config?.[t.key]; return pid ? state.parts.find(p => p.id == pid)?.name : ''; })
      .filter(Boolean);
    const k = names.length ? `[${l.series}] ${names.join(' / ')}` : null;
    if (!k) return;
    if (!cs[k]) cs[k] = { key: k, wins: 0, total: 0, series: l.series };
    cs[k].total++; if (l.result === 'win') cs[k].wins++;
  });

  const rows = Object.values(cs).sort((a, b) => (b.wins / b.total) - (a.wins / a.total) || b.total - a.total);

  if (!rows.length) {
    el.innerHTML = '<div class="analysis-empty">📊 比賽場次不足，尚無法進行分析<br><small>需要有完整零件配置的記錄</small></div>';
    return;
  }

  el.innerHTML = `
    <div class="analysis-section-title">配置勝率排行（個人 ＋ 多人記錄）</div>
    <table class="analysis-table">
      <thead><tr><th>#</th><th>配置</th><th>場次</th><th>勝場</th><th>勝率</th></tr></thead>
      <tbody>${rows.map((r, i) => {
        const wr  = Math.round(r.wins / r.total * 100);
        const cls = wr >= 60 ? 'win-rate-high' : wr >= 40 ? 'win-rate-mid' : 'win-rate-low';
        return `<tr>
          <td style="color:var(--text2);">${i + 1}</td>
          <td><span class="part-type-badge badge-series-${(r.series||'').toLowerCase()}" style="margin-right:6px;">${r.series||'—'}</span>${r.key.replace(/^\[.*?\]\s*/, '')}</td>
          <td>${r.total}</td>
          <td style="color:var(--green);">${r.wins}</td>
          <td><div class="win-rate-val ${cls}">${wr}%</div>
            <div class="win-rate-bar"><div class="win-rate-fill" style="width:${wr}%"></div></div>
          </td>
        </tr>`;
      }).join('')}</tbody>
    </table>`;
}

/** 零件勝率分析 */
function renderPartsAnalysis() {
  const el = document.getElementById('analysisParts');
  if (!el) return;

  const ps = {};
  const track = (pid, won) => {
    const p = state.parts.find(p => p.id == pid);
    if (!p) return;
    if (!ps[p.id]) ps[p.id] = { id: p.id, name: p.name, type: p.type, series: p.series, wins: 0, total: 0 };
    ps[p.id].total++; if (won) ps[p.id].wins++;
  };

  state.matches.forEach(m => {
    m.p1parts?.forEach(pid => track(pid, m.winner === m.p1));
    m.p2parts?.forEach(pid => track(pid, m.winner === m.p2));
  });
  state.personalLogs.forEach(l => {
    (SERIES_TYPES[l.series] || []).forEach(t => {
      const pid = l.config?.[t.key]; if (pid) track(pid, l.result === 'win');
    });
  });

  const rows = Object.values(ps).sort((a, b) => (b.wins / b.total) - (a.wins / a.total) || b.total - a.total);

  if (!rows.length) {
    el.innerHTML = '<div class="analysis-empty">⚙️ 尚無零件使用記錄</div>';
    return;
  }

  const byType = {};
  rows.forEach(r => { (byType[r.type] = byType[r.type] || []).push(r); });

  let html = '';
  ['blade_bxux','emblem','main_blade','sub_blade','over_blade','ratchet','bit'].forEach(type => {
    const g = byType[type]; if (!g) return;
    html += `<div class="analysis-section-title">${TYPE_LABELS[type] || type}</div>
      <table class="analysis-table">
        <thead><tr><th>#</th><th>零件名稱</th><th>系列</th><th>場次</th><th>勝場</th><th>勝率</th></tr></thead>
        <tbody>${g.map((r, i) => {
          const wr  = Math.round(r.wins / r.total * 100);
          const cls = wr >= 60 ? 'win-rate-high' : wr >= 40 ? 'win-rate-mid' : 'win-rate-low';
          return `<tr>
            <td style="color:var(--text2);">${i + 1}</td>
            <td><strong>${r.name}</strong></td>
            <td><span class="part-type-badge badge-series-${(r.series||'').toLowerCase()}">${r.series || '—'}</span></td>
            <td>${r.total}</td>
            <td style="color:var(--green);">${r.wins}</td>
            <td><div class="win-rate-val ${cls}">${wr}%</div>
              <div class="win-rate-bar"><div class="win-rate-fill" style="width:${wr}%"></div></div>
            </td>
          </tr>`;
        }).join('')}</tbody>
      </table>`;
  });
  el.innerHTML = html;
}


// ═══════════════════════════════════════════════
//  EXCEL EXPORT  ─ 匯出 CSV
// ═══════════════════════════════════════════════

/** 匯出個人戰績 CSV */
function exportPersonalExcel() {
  if (!state.personalLogs.length) { showToast('尚無個人記錄', 'error'); return; }
  const rl      = { win: '勝', lose: '負', draw: '平' };
  const headers = ['日期','對手','結果','自己分數','對手分數','系列','鋼鐵戰刃/紋章','鎖固輪盤','軸心','備注'];
  const rows    = state.personalLogs.map(l => {
    const cfg    = l.config || {};
    const blade  = ['blade_bxux','emblem','main_blade'].map(k => { const pid = cfg[k]; return pid ? state.parts.find(p => p.id == pid)?.name : ''; }).filter(Boolean).join('/');
    const ratchet = cfg.ratchet ? state.parts.find(p => p.id == cfg.ratchet)?.name || '' : '';
    const bit     = cfg.bit     ? state.parts.find(p => p.id == cfg.bit)?.name     || '' : '';
    return [l.date, l.opponent, rl[l.result] || l.result, l.myScore, l.oppScore, l.series || '', blade, ratchet, bit, l.note || ''];
  });
  downloadCSV([headers, ...rows], '個人戰績.csv');
}

/** 匯出多人戰績 CSV */
function exportMultiExcel() {
  if (!state.matches.length) { showToast('尚無多人比賽記錄', 'error'); return; }
  const headers = ['日期','選手A','A分數','選手B','B分數','勝者','A系列','A零件','B系列','B零件'];
  const pNames  = ids => (ids || []).map(id => state.parts.find(p => p.id == id)?.name || '').filter(Boolean).join(' / ');
  const rows    = state.matches.map(m => [
    m.date, m.p1, m.s1, m.p2, m.s2, m.winner,
    m.p1series || '', pNames(m.p1parts),
    m.p2series || '', pNames(m.p2parts),
  ]);
  downloadCSV([headers, ...rows], '多人戰績.csv');
}

/**
 * 建立並下載 CSV 檔案
 * @param {Array[]}  data     - 二維陣列（第一列為標題）
 * @param {string}   filename - 下載檔名
 */
function downloadCSV(data, filename) {
  const csv  = '\uFEFF' + data.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  a.download = filename;
  a.click();
  showToast(`✅ ${filename} 已下載！`, 'success');
}


// ═══════════════════════════════════════════════
//  UTILS  ─ 共用工具
// ═══════════════════════════════════════════════

/** 關閉指定 Modal */
function closeModal(id) {
  document.getElementById(id).classList.remove('show');
}

/**
 * 顯示 Toast 通知
 * @param {string} msg  - 訊息文字
 * @param {string} type - '' | 'success' | 'error'
 */
function showToast(msg, type = '') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className   = 'toast' + (type ? ' ' + type : '');
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}


// ═══════════════════════════════════════════════
//  INIT  ─ 頁面初始化
// ═══════════════════════════════════════════════
genPlayerInputs();
document.getElementById('playerCount').dispatchEvent(new Event('input'));
renderPartTypeSelector();
renderParts();
