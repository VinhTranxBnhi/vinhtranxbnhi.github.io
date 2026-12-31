{
const $ = s => document.querySelector(s);
// Giữ nguyên chiều cao màn đầu khi thanh địa chỉ thu vào hay hiện ra, nếu không cả trang bị đẩy lên xuống lúc lướt
let rong = 0;
const cao = () => { const r = document.documentElement.clientWidth; if (r !== rong) { rong = r; document.documentElement.style.setProperty('--cao', innerHeight + 'px') } };
if (matchMedia('(hover:none),(pointer:coarse)').matches) { cao(); addEventListener('resize', cao) }
const A = p => (window.ANH || {})[p] || p;   // bản gộp một file để ảnh trong window.ANH
const MANG = {
  'tat-ca': ['Tất cả','All'], phim: ['Phim','Film'], tvc: ['TVC','TVC'],
  'su-kien': ['Sự kiện, phóng sự','Events'], vlog: ['Vlog','Vlog'], ngan: ['Video ngắn','Short videos'] };
// Cột vai_tro: ghép bằng dấu +, ví dụ dop+camop+dung. Để trống thì không hiện vai trò
const VAI = { dop: 'DOP', camop: 'Camera Operator', quay: 'Camera Operator', dung: 'Editor' };   // chức danh luôn để tiếng Anh
const vai = s => (s || '').split('+').map(v => VAI[v.trim()]).filter(Boolean).join(', ');
// Chuyển động khi lướt: phần nào vào khung hình thì "nắng hé" một lần rồi đứng yên. Máy bật giảm chuyển động thì tắt hẳn
const DONG = !matchMedia('(prefers-reduced-motion:reduce)').matches && 'IntersectionObserver' in window;
if (DONG) document.documentElement.classList.add('dong');
const heSang = DONG && new IntersectionObserver(E => {
  for (const e of E) if (e.isIntersecting || e.boundingClientRect.top < 0) {
    heSang.unobserve(e.target);
    // các ô cùng hàng hiện lệch nhau rất ít, từ trái sang phải như nắng lan
    e.target.style.setProperty('--tre', Math.round(e.boundingClientRect.left / innerWidth * 260) + 'ms'); e.target.classList.add('sang');
  }
}, { rootMargin: '0px 0px -9% 0px' });
const theoDoi = E => { if (DONG) for (const e of E) heSang.observe(e) };
let en = 0, mang = 'tat-ca', DS = [];
try { en = localStorage.getItem('ngon-ngu') === 'en' ? 1 : 0 } catch {}

// CSV: hiểu dấu phẩy và xuống dòng nằm trong ngoặc kép
function docCSV(t) {
  const R = [[]]; let o = '', q = false;
  t = t.replace(/^\uFEFF/, '').replace(/\r/g, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i+1] === '"') { o += '"'; i++ } else q = false } else o += c }
    else if (c === '"') q = true;
    else if (c === ',') { R.at(-1).push(o); o = '' }
    else if (c === '\n') { R.at(-1).push(o); o = ''; R.push([]) }
    else o += c;
  }
  R.at(-1).push(o);
  const [d, ...r] = R;
  return r.filter(x => x[0]?.trim()).map(x => Object.fromEntries(d.map((k, i) => [k.trim(), (x[i] || '').trim()])));
}
const yt = l => (l.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/) || [])[1];
const gd = l => (l.match(/drive\.google\.com\/file\/d\/([\w-]+)/) || [])[1];
// Video đặt thẳng trên web: cột link ghi video/ten.mp4; video dài chia nhiều phần thì ghi cách nhau bằng dấu cách
const tep = l => l.split(/\s+/).filter(x => /^video\/.+\.mp4$/i.test(x));
const ten = d => en && d.ten_en ? d.ten_en : d.ten;

// Ngắt hẳn video đang tải trước khi bỏ. Sự kiện close tới trễ, nên chỉ dọn khi hộp còn đóng
function don() {
  const v = $('#khung video'); if (v) { v.onerror = null; v.pause(); v.removeAttribute('src'); v.load() }
  $('#khung').replaceChildren(); $('#phan').replaceChildren();
}
function hien(d, e) {
  const tu = nguonBia; nguonBia = null; don();
  $('#khung').className = d.khung; $('#khung').replaceChildren(e); $('#xem-ten').textContent = ten(d);
  $('#reel').pause(); if (!$('#xem').open) $('#xem').showModal();
  // ảnh bìa lớn dần thành khung phát, để mắt không bị ngắt
  if (DONG && tu?.isConnected) {
    const a = tu.getBoundingClientRect(), b = $('#khung').getBoundingClientRect();
    $('#khung').animate([{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 720, easing: 'cubic-bezier(.3,0,.1,1)' });
  }
}
let nguonBia = null;
function chieu(d, T) {
  const bao = t => { const p = document.createElement('p'); p.className = 'bao'; p.textContent = t; return p };
  if (window.VIDEO && !T.every(x => VIDEO[x])) return hien(d, bao('Bản xem thử không kèm video này. Video nằm sẵn trong thư mục web.'));
  const v = document.createElement('video'); v.controls = v.playsInline = true; v.preload = 'auto'; v.setAttribute('aria-label', ten(d));
  if (d.anh_bia) v.poster = A(d.anh_bia);
  const P = T.length > 1 ? T.map((_, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = (en ? 'Part ' : 'Phần ') + (i + 1); b.onclick = () => chay(i); return b }) : [];
  let n = 0;
  const chay = i => { n = i; v.src = (window.VIDEO || {})[T[i]] || T[i]; P.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); if (i) v.removeAttribute('poster'); v.play().catch(() => {}) };
  v.onended = () => { if (n + 1 < T.length) chay(n + 1) };
  v.onerror = () => { if (v.isConnected) $('#khung').replaceChildren(bao(en ? 'This video could not be loaded.' : 'Chưa tải được video này.')) };
  hien(d, v); $('#phan').replaceChildren(...P); chay(0);
}
function mo(d) {
  const y = yt(d.link), g = gd(d.link), T = tep(d.link); if (!y && !g && !T.length) return;
  if (T.length) { chieu(d, T); return }
  const f = document.createElement('iframe');
  f.src = y ? `https://www.youtube-nocookie.com/embed/${y}?autoplay=1&rel=0&playsinline=1` : `https://drive.google.com/file/d/${g}/preview`;
  f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.title = ten(d);
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  hien(d, f);
}
$('#xem').addEventListener('close', () => { if (!$('#xem').open) { don(); phat() } });
$('#xem').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close() });
$('#dong').onclick = () => $('#xem').close();

function the(d) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'the';
  const k = document.createElement('span'); k.className = 'bia';
  const y = yt(d.link), anh = d.anh_bia || (y ? `https://i.ytimg.com/vi/${y}/hqdefault.jpg` : '');
  if (anh) { const i = new Image(); i.loading = 'lazy'; i.decoding = 'async'; i.alt = ''; i.src = A(anh); k.append(i) }
  else { const s = document.createElement('span'); s.className = 'trong'; s.style.setProperty('--x', d.ten.length * 37 % 100 + '%'); s.textContent = ten(d); k.append(s) }
  const p = document.createElement('span'); p.className = 'phat'; k.append(p);
  const t = document.createElement('b'); t.textContent = ten(d);
  const v = document.createElement('small'); v.textContent = [MANG[d.mang]?.[en], vai(d.vai_tro), d.cung && (en ? 'with ' : 'cùng ') + d.cung].filter(Boolean).join(' · ');
  b.append(k, t, v);
  if (y || gd(d.link) || tep(d.link).length) b.onclick = () => { nguonBia = k; mo(d) }; else b.disabled = true;
  return b;
}
function ve() {
  document.documentElement.lang = en ? 'en' : 'vi';
  document.querySelectorAll('[data-vi]').forEach(e => e.textContent = en ? e.dataset.en : e.dataset.vi);
  $('#ngon-ngu').textContent = en ? 'VI' : 'EN';
  $('#ngon-ngu').setAttribute('aria-label', en ? 'Chuyển sang tiếng Việt' : 'Switch to English');
  const co = new Set(DS.map(d => d.mang));
  $('#loc').replaceChildren(...Object.keys(MANG).filter(m => m === 'tat-ca' || co.has(m)).map(m => {
    const a = document.createElement('a'); a.href = '#' + m; a.textContent = MANG[m][en];
    if (m === mang) a.setAttribute('aria-current', 'true');
    a.onclick = e => { e.preventDefault(); history.replaceState(null, '', '#' + m); if (m === mang) return; mang = m; doiLuoi() };
    return a;
  }));
  const L = DS.filter(d => mang === 'tat-ca' || d.mang === mang);
  $('#ngang').replaceChildren(...L.filter(d => d.khung !== 'doc').map(the));
  $('#nhan').hidden = !L.some(d => d.khung === 'doc');
  $('#doc').replaceChildren(...L.filter(d => d.khung === 'doc').map(the));
  theoDoi(document.querySelectorAll('.the'));
  const f = DS.find(d => d.mang === 'phim' && d.vai_tro === 'dop' && (yt(d.link) || tep(d.link).length));
  $('#xem-phim').hidden = !f; $('#xem-phim').onclick = () => mo(f);
}
// Đổi mảng: lưới tối đi rồi các ô mới sáng dần lên
let hen = 0;
function doiLuoi() {
  if (!DONG) return ve();
  document.querySelectorAll('#loc a').forEach(a => a.getAttribute('href') === '#' + mang ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  $('#san-pham').classList.add('doi'); clearTimeout(hen); hen = setTimeout(() => { ve(); $('#san-pham').classList.remove('doi') }, 320);
}
$('#ngon-ngu').onclick = () => { en = 1 - en; try { localStorage.setItem('ngon-ngu', en ? 'en' : 'vi') } catch {} ve() };

// #su-kien, #ngan... là link riêng từng mảng để gửi khách 
function theoLink() {
  const h = location.hash.slice(1);
  if (MANG[h]) { mang = h; ve(); if (DS.length) $('#san-pham').scrollIntoView() }
}
addEventListener('hashchange', theoLink);

// Phim: bấm khung nào thì sân khấu, bảng màu và nền đổi theo khung đó
const MAU = {1:['#2b3b32','#3e554d','#617e7b','#8fa6a6'],2:['#6d5131','#a08166','#c0a68c','#d2c3b8','#e2d9d0'],3:['#354952','#8f5036','#61727b','#b77553','#c1d4d4'],4:['#172234','#36423d','#486865','#63817b','#8badab'],5:['#293927','#684e2e','#828765','#acbaa2','#d5e0d4'],6:['#1c201d','#3f3124','#7b4d28','#8e7147'],7:['#1c1f23','#2f363b','#3c5158','#516b72'],8:['#446431','#729758','#94b27c','#b8d09d','#d5e6bb']};
function khung(n) {
  // ảnh cũ nằm lại phía trên và tan dần, không cắt cụp
  const cu = $('#san');
  if (DONG && cu.complete && cu.naturalWidth && !cu.src.endsWith(`phim-${n}.jpg`)) {
    const g = cu.cloneNode(); g.removeAttribute('id'); g.alt = ''; g.className = 'tan'; cu.after(g);
    const tan = () => g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' }).finished.finally(() => g.remove());
    cu.addEventListener('load', tan, { once: true }); setTimeout(() => { if (g.isConnected && !g.getAnimations().length) g.remove() }, 4000);
  }
  $('#san').src = A(`anh/phim-${n}.jpg`);
  $('#mau').replaceChildren(...MAU[n].map(c => { const s = document.createElement('span'); s.style.background = c; return s }));
  $('.phim').style.setProperty('--tong', MAU[n][n === 2 || n === 8 ? 0 : 1]);
  document.querySelectorAll('#cuon button').forEach(b => b.setAttribute('aria-pressed', b.value == n));
}
$('#cuon').append(...[1,4,2,6,3,5,7,8].map((n, k) => {
  const b = document.createElement('button'), i = new Image(320, 180); b.type = 'button'; b.value = n; b.setAttribute('aria-label', 'Khung hình ' + (k + 1));
  i.loading = 'lazy'; i.alt = ''; i.src = A(`anh/phim-${n}.jpg`); b.append(i); b.onclick = () => khung(n); return b }));
khung(1);

// Showreel: chỉ chạy khi đang nhìn thấy; máy tiết kiệm dữ liệu hoặc giảm chuyển động thì để ảnh
const reel = $('#reel'); let thay = false;
// Ba bản showreel riêng: iPad dọc (3:4), điện thoại (9:16), màn ngang (16:9)
const MQ_IPAD = matchMedia('(min-width:700px) and (max-aspect-ratio:9/10)'), MQ_DOC = matchMedia('(max-aspect-ratio:3/4)');
const banNao = () => MQ_IPAD.matches ? 'ipad' : MQ_DOC.matches ? 'doc' : 'ngang';
let ban = banNao();
// Đổi ảnh hoặc video đầu trang thì tăng MOI, để máy đã xem không giữ bản cũ
const MOI = '?v=6', M = p => (window.ANH || {})[p] || p + MOI;
const ANH_CHO = { ipad: 'anh/mo-ipad.jpg', doc: 'anh/mo-doc.jpg', ngang: 'anh/mo-ngang.jpg' };
reel.poster = M(ANH_CHO[ban]);
// bản gộp một file không kèm bản iPad thì dùng bản điện thoại
const nguon = () => ban === 'ngang' ? window.REEL || 'video/showreel.mp4' + MOI : ban === 'ipad' && !window.REEL_DOC ? 'video/showreel-ipad.mp4' + MOI : window.REEL_DOC || 'video/showreel-doc.mp4' + MOI;
// xoay máy thì đổi đúng bản
for (const q of [MQ_IPAD, MQ_DOC]) q.addEventListener('change', () => { const moi = banNao(); if (moi === ban) return; ban = moi; xongMo(); reel.poster = M(ANH_CHO[ban]); if (reel.src) { reel.src = nguon(); phat() } });
const tinh = matchMedia('(prefers-reduced-motion:reduce)').matches || navigator.connection?.saveData;
function phat() { if (thay && !tinh && !dangMo && !$('#xem').open) { if (!reel.src) reel.src = nguon(); reel.play().catch(() => {}) } else reel.pause() }
// Cảnh mở đầu FX6: chạy một lần rồi tan vào showreel. Cuộn, chạm hay bấm phím là bỏ qua; máy không cho tự phát thì vào thẳng showreel
const goc = document.documentElement, md = $('#mo-dau'); let dangMo = goc.classList.contains('mo-dau');
if (window.TAI_LAI) scrollTo({ top: 0, behavior: 'instant' });   // trình duyệt hay kéo về chỗ đang xem dở
if (dangMo && (scrollY > 40 || tinh)) dangMo = false;
const hienNut = () => goc.classList.remove('mo-dau');
function xongMo() {
  if (!dangMo) return; dangMo = false; hienNut(); clearTimeout(choMo);
  BO.forEach(s => removeEventListener(s, boQua));
  phat(); md.classList.add('tan'); goc.classList.remove('mo-dau-toi');
  setTimeout(() => { md.pause(); md.removeAttribute('src'); md.load(); md.remove() }, 1500);
}
const BO = ['pointerdown', 'keydown', 'wheel', 'touchmove', 'scroll'], boQua = e => { if (e.type !== 'scroll' || scrollY > 40) xongMo() };
let choMo = 0;
if (dangMo) {
  md.src = 'video/mo-dau-' + ban + '.mp4' + MOI; md.preload = 'auto';
  md.onplaying = () => { clearTimeout(choMo); goc.classList.remove('mo-dau-toi') };
  md.ontimeupdate = () => {
    if (md.currentTime > 9 && !reel.src) { reel.src = nguon(); reel.preload = 'auto' }   // tải sẵn showreel để nối liền
    if (md.currentTime > 11.4) hienNut();
  };
  md.onended = md.onerror = xongMo; md.play().catch(xongMo);
  choMo = setTimeout(xongMo, 6000);   // mạng chậm quá thì không bắt người xem chờ
  BO.forEach(s => addEventListener(s, boQua, { passive: true }));
} else { goc.classList.remove('mo-dau', 'mo-dau-toi'); md.remove() }
const io = new IntersectionObserver(e => { thay = e[0].isIntersecting; phat() }, { threshold: .15 }); io.observe(reel);
// Timeline của showreel: mỗi clip là một cảnh, bấm để nhảy tới, dòng chữ báo cảnh thuộc sản phẩm nào
const F = 'Chúng Ta Đang Lớn', N = 'Recap ON AIR NOI';
const CLIP = [[3,F],[2,F],[1.8,F],[1.7,'Bạo Lực Học Đường'],[1.4,F],[1.8,N],[2,F],[1.7,F],[1.6,N],[1.6,F],[2,F]], TONG = 20.6;
let dau = 0; CLIP.forEach(c => { c.t = dau; dau += c[0] });
$('#tl').prepend(...CLIP.map((c, k) => {
  const b = document.createElement('button'); b.type = 'button'; b.style.flexGrow = c[0]; b.setAttribute('aria-label', c[1]);
  b.style.backgroundImage = `url("${M('anh/timeline.jpg')}")`; b.style.backgroundPosition = k * 10 + '% 50%';
  b.onclick = () => { if (reel.src) { reel.currentTime = c.t + .05; nhip() } }; return b }));
let cu = -1, dai = 0;
// Mỗi ô chỉ lấy đúng khung của cảnh mình (phủ kín ô), không lộ mảnh ảnh của cảnh bên cạnh
new ResizeObserver(e => { dai = e[0].contentRect.width; document.querySelectorAll('#tl button').forEach((b, k) => {
  const w = Math.max(b.clientWidth, b.clientHeight * 16 / 9);
  b.style.backgroundSize = `${w * 11}px ${w * 9 / 16}px`; b.style.backgroundPosition = `${b.clientWidth / 2 - (k + .5) * w}px 50%` }) }).observe($('#tl'));
function nhip() {
  const t = reel.currentTime || 0, k = Math.max(0, CLIP.findLastIndex(c => t >= c.t));
  $('#kim').style.transform = `translateX(${t / TONG * dai}px)`;
  if (k !== cu) { cu = k; $('#tl-ten').textContent = CLIP[k][1]; document.querySelectorAll('#tl button').forEach((b, i) => b.classList.toggle('dang', i === k)) }
  if (!reel.paused) requestAnimationFrame(nhip);
}
reel.addEventListener('play', nhip); nhip();
const nav = $('.nav'), cuon = () => nav.classList.toggle('dac', scrollY > 80); addEventListener('scroll', cuon, { passive: true }); cuon();

async function lay() {
  if (window.DU_LIEU) return window.DU_LIEU;
  for (const u of [LINK_SHEET, 'san-pham.csv'].filter(Boolean)) {
    try { const r = await fetch(u); if (r.ok) { const t = await r.text(); if (docCSV(t).length) return t } } catch {}
  }
  return '';
}
theoDoi(document.querySelectorAll('.phim-chu,.san,.mau,.cuon,.tuong,.nhan,.v1,.v2,.v3,.ve-chu h2,.ve-chu p,.credit dt,.credit dd,.lh'));
lay().then(t => { DS = docCSV(t).filter(d => d.hien?.toLowerCase() !== 'khong'); ve(); theoLink() });
}
