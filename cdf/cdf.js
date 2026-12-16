/* ========== 사주(오행·띠) 분석 ========== */
const GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥';
const GAN_EL = ['목','목','화','화','토','토','금','금','수','수'];
const ZHI_EL = ['수','토','목','목','토','화','화','토','금','금','토','수'];
const ZODIAC = ['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'];
const SHENG = { 목:'화', 화:'토', 토:'금', 금:'수', 수:'목' };   // 상생
const KE    = { 목:'토', 토:'수', 수:'화', 화:'금', 금:'목' };   // 상극

// 연주·월주·일주 6글자(입춘/절기 기준 만세력)로 오행 개수를 세고, 최다 오행을 대표 오행으로 선정
function analyze(y, m, d) {
  const ec = Solar.fromYmd(y, m, d).getLunar().getEightChar();
  const pillars = [ec.getYear(), ec.getMonth(), ec.getDay()];
  const cnt = { 목:0, 화:0, 토:0, 금:0, 수:0 };
  pillars.forEach(p => { cnt[GAN_EL[GAN.indexOf(p[0])]]++; cnt[ZHI_EL[ZHI.indexOf(p[1])]]++; });
  const max = Math.max(...Object.values(cnt));
  const tied = Object.keys(cnt).filter(k => cnt[k] === max);
  // 동점이면 일간 → 월간 → 연간 순으로 우선
  const prio = [2, 1, 0].map(i => GAN_EL[GAN.indexOf(pillars[i][0])]);
  const element = prio.find(e => tied.includes(e)) || tied[0];
  const zi = ZHI.indexOf(pillars[0][1]);
  return { element, zi, zodiac: ZODIAC[zi], counts: cnt };
}

/* ========== 궁합 점수 ========== */
const LIUHE = [[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]];             // 육합
const SANHE = [[8,0,4],[2,6,10],[5,9,1],[11,3,7]];                // 삼합
const YUANJIN = [[0,7],[1,6],[2,9],[3,8],[4,11],[5,10]];          // 원진
function zodiacScore(a, b) {
  const has = (arr, n) => arr.some(g => g.includes(a) && g.includes(b) && (n || a !== b));
  if (a === b) return 1;
  if (has(LIUHE)) return 4;
  if (has(SANHE)) return 3;
  if ((a - b + 12) % 12 === 6) return -3;                          // 충
  if (has(YUANJIN)) return -2;
  return 0;
}
function elementScore(a, b) {
  if (a === b) return 1;
  if (SHENG[a] === b || SHENG[b] === a) return 3;
  if (KE[a] === b || KE[b] === a) return -2;
  return 0;
}
function hashStr(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
function findMatch(user) {
  const scored = BANDS.map(b => {
    const [y, m, d] = b.debut.split('-').map(Number);
    const a = analyze(y, m, d);
    return { band: b, score: zodiacScore(user.zi, a.zi) + elementScore(user.element, a.element) };
  });
  const top = Math.max(...scored.map(s => s.score));
  const pool = scored.filter(s => s.score === top);               // 동점 후보
  return pool[hashStr(user.birth) % pool.length].band;            // 생년월일로 고정 선택
}

/* ========== 화면 ========== */
const $ = s => document.querySelector(s);
let state = { name: '', user: null };
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $('#screen-' + id).classList.add('active');
  $('.app').dataset.screen = id;
  window.scrollTo(0, 0);
  if (id === 'result') { fitAll(); if (document.fonts) document.fonts.ready.then(fitAll); }
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 1800); }

$('#btn-start').onclick = () => show('input');
const BACK_TO = { input: 'start', result: 'input', match: 'result' };
$('#btn-back').onclick = () => {
  const to = BACK_TO[$('.app').dataset.screen];
  if (to) show(to);
};
['yy', 'mm', 'dd'].forEach(id => $('#' + id).addEventListener('input', e => e.target.value = e.target.value.replace(/\D/g, '')));

$('#btn-go').onclick = () => {
  const y = +$('#yy').value, m = +$('#mm').value, d = +$('#dd').value;
  const dt = new Date(y, m - 1, d);
  const ok = y >= 1900 && y <= new Date().getFullYear() && dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  if (!ok) { $('#error').textContent = '생년월일을 정확히 입력해주세요.'; return; }
  $('#error').textContent = '';
  state.name = $('#name').value.trim() || '당신';
  state.user = { ...analyze(y, m, d), birth: `${y}-${m}-${d}` };
  show('loading');
  setTimeout(() => { renderResult(); show('result'); }, 2500);
};

const ZODIAC_EN = ['rat','ox','tiger','rabbit','dragon','snake','horse','sheep','monkey','rooster','dog','pig'];
const icon = (file, cls = 'icon') => `<img class="${cls}" src="cdf_picture/${file}" alt="" onerror="this.remove()">`;

// 줄바꿈(\n)이 있는 글은 한 줄씩 묶어서, 좁은 폰에서는 글자를 살짝 줄여 한 줄에 맞춰요
const LN_STYLE = 'display:block;width:max-content;margin:0 auto;white-space:nowrap';
const lines = (t, force) => (force || String(t).includes('\n'))
  ? String(t).split('\n').map(s => `<span class="ln" style="${LN_STYLE}">${s || '&nbsp;'}</span>`).join('')
  : t;

const FIT_SELECTORS = ['.dash', '.oneline', '.card p', '.song-text', '.tagline'];
function fitAll() {
  FIT_SELECTORS.forEach(sel => {
    const els = [...document.querySelectorAll('#screen-result ' + sel)].filter(el => el.querySelector('.ln'));
    if (!els.length) return;
    els.forEach(el => {
      el.style.fontSize = '';
      el.querySelectorAll('.ln').forEach(l => l.style.cssText = LN_STYLE);
    });
    const base = parseFloat(getComputedStyle(els[0]).fontSize);
    let scale = 1;
    const wrapped = new Set();
    els.forEach(el => {
      const cs = getComputedStyle(el);
      const avail = el.clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0);
      const widest = Math.max(...[...el.querySelectorAll('.ln')].map(l => l.getBoundingClientRect().width));
      if (!avail || !widest || widest <= avail) return;
      const need = avail / widest;
      if (need < 0.8) wrapped.add(el);   // 너무 길면 자동 줄바꿈 허용
      else scale = Math.min(scale, need);
    });
    wrapped.forEach(el => el.querySelectorAll('.ln').forEach(l => l.style.cssText = 'display:block;white-space:normal'));
    if (scale < 1) {
      const size = Math.floor(base * scale * 20) / 20 - 0.1;
      els.filter(el => !wrapped.has(el)).forEach(el => el.style.fontSize = size + 'px');
    }
  });
}
window.addEventListener('resize', () => { if ($('.app').dataset.screen === 'result') fitAll(); });

// 추천곡 아티스트-곡명 스타일 (여기 숫자만 바꾸면 크기/행간이 바뀌어요)
const SONG_SIZE = 20;   // 글자 크기(px) — "추천곡"(38px)보다 작게
const SONG_LH = 1;      // 행간
const SONG_STYLE = `flex:1;min-width:0;margin-top:0;transform:none;font-size:${SONG_SIZE}px !important;line-height:${SONG_LH} !important;letter-spacing:-0.05em;white-space:normal`;
const SONG_PART = `display:inline-block;font-size:${SONG_SIZE}px !important;line-height:${SONG_LH} !important;vertical-align:top`;

function renderResult() {
  const { zodiac, element, zi } = state.user;
  const z = ZODIAC_DATA[zodiac], e = ELEMENT_DATA[element];
  const wait = '<p style="text-align:center;color:#888;padding:20px 0">운세 데이터 준비 중이에요.</p>';
  let h = `<h2 class="sec-title">${icon('icon-summary.png')}총평</h2>`;
  h += z ? `<div class="dash">${lines(z.summary)}</div>` : wait;                      // ← 바뀜 ①
  if (e) h += `<div class="two">
      <div><h4>신년 키워드</h4><div>${e.keywords}</div></div>
      <div><h4>기대하는 일자리</h4><div>${e.jobs}</div></div></div>
    <div class="oneline-wrap">${icon('icon-hat.png', 'icon-hat')}<div class="oneline" style="min-width:0">${lines(e.oneLine)}</div></div>`;   // ← 바뀜 ②
  h += `<h2 class="sec-title zodiac-title">${icon('zodiac/' + ZODIAC_EN[zi] + '.png')}<span class="tt-wrap"><span class="tt">띠별운세</span><span class="zodiac">${zodiac}띠</span></span></h2>`;
  if (z) {
    if (z.tagline) h += `<p class="tagline">${lines(z.tagline, true)}</p>`;
    h += z.fortunes.map((f, i) => `<div class="card"><h3>${String(i + 1).padStart(2, '0')}. ${f.title}</h3><div class="tag">${f.tag}</div>${f.body.map(p => `<p>${lines(p)}</p>`).join('')}</div>`).join('');   // ← 바뀜 ③
    const [sa, ...sr] = z.song.title.split(' - ');
    const songTitle = sr.length ? `<span class="sa" style="${SONG_PART}">${sa} -</span> <span class="st" style="${SONG_PART}">${sr.join(' - ')}</span>` : z.song.title;
    h += `<div class="song" style="align-items:center"><div class="song-l">${icon('icon-music.png')}추천곡</div><span class="song-t" style="${SONG_STYLE}">${songTitle}</span></div><div class="song-text">${lines(z.song.text)}</div>`;   // ← 바뀜 ④
  }
  h += `<button class="btn" id="btn-match">찰떡궁합 아티스트 보기</button>
  <p class="privacy">입력하신 생년월일은 본 콘텐츠의 운세 결과를 제공하는 데에만 사용되며,<br>이용 목적이 달성된 후 파기됩니다.</p>`;
  $('#screen-result').innerHTML = h;
  $('#btn-match').onclick = renderMatch;
}

function getBandImageUrl(band) {
  const fileName = band.image || `${band.name}.${BAND_IMAGE_EXT}`;
  return `${BAND_IMAGE_DIR}/${fileName}`;
}

function fitName() {
  const el = $('.m-name');
  if (!el) return;
  el.style.fontSize = '';
  let size = parseFloat(getComputedStyle(el).fontSize);
  while (el.scrollWidth > el.clientWidth && size > 22) {
    size -= 1;
    el.style.fontSize = size + 'px';
  }
}
window.addEventListener('resize', fitName);

function renderMatch() {
  const band = findMatch(state.user);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const who = state.name && state.name !== '당신' ? `${esc(state.name)}님의 찰떡궁합은` : '당신의 찰떡궁합은';
  const imgUrl = encodeURI(getBandImageUrl(band));
  const bandColor = BAND_COLORS[band.name] || '#ff4d00';
  const fallbackBg = DEFAULT_BAND_IMAGE ? `, url('${encodeURI(DEFAULT_BAND_IMAGE)}')` : '';
  $('#screen-match').innerHTML = `
    <div class="m-top">${who}</div>
    <div class="m-name" style="color:${bandColor}">${band.name}</div>
    <div class="photo" style="background-image:url('${imgUrl}')${fallbackBg};border-color:${bandColor}"></div>
    <p class="m-desc">2027년 당신의 사주궁합과 가장 잘 맞는<br><mark>찰떡궁합 밴드</mark>를 찾았어요</p>
    <button class="btn" id="btn-time">찰떡궁합과 만날 수 있는 시간</button>`;
  $('#btn-time').onclick = () => (band.scheduleUrl || TIMETABLE_URL) ? window.open(band.scheduleUrl || TIMETABLE_URL, '_blank') : toast('타임테이블 준비 중이에요!');
  show('match');
  fitName();
  document.fonts.ready.then(fitName);
}
