/**
 * 우리들의 엔딩크레딧 — 구글 시트 저장소
 * 이 코드는 선생님 구글 시트(확장 프로그램 → Apps Script)에 붙여 넣어 써요.
 * 학생 자료는 이 시트에만 저장돼요.
 */
var SET = '설정', STU = '학생';
var HEAD = ['번호', '이름', '자리', '인사말', '캐릭터', '목소리', '제출시각', '상영제외'];
var KEYS = { className: '반이름', teacherName: '담임', period: '기간', code: '입장코드', pw: '선생님비밀번호' };
var SEATS = (function () { var a = []; for (var c = 1; c <= 5; c++) for (var r = 1; r <= 5; r++) if (!(c === 5 && r === 1)) a.push(c + '-' + r); return a; })();

/** 처음 한 번 실행: 시트를 준비하고 권한을 허락받아요. */
function setup() {
  ensure_();
  Logger.log('준비 끝! 입장 코드: ' + getSettings_().code);
}

function ensure_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var s = ss.getSheetByName(SET);
  if (!s) {
    s = ss.insertSheet(SET);
    s.getRange('B:B').setNumberFormat('@'); // 0으로 시작하는 입장 코드도 그대로 두려고 글자로 저장
    s.getRange(1, 1, 6, 2).setValues([
      ['항목', '값'], [KEYS.className, '4학년 2반'], [KEYS.teacherName, ''],
      [KEYS.period, '2026. 3. 2. ~ 2026. 12. 31.'], [KEYS.code, String(1000 + Math.floor(Math.random() * 9000))], [KEYS.pw, '']
    ]);
    s.setColumnWidth(1, 140); s.setColumnWidth(2, 320);
  }
  var t = ss.getSheetByName(STU);
  if (!t) {
    t = ss.insertSheet(STU);
    t.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold');
    t.setFrozenRows(1);
    t.setColumnWidth(4, 360);
  }
  var first = ss.getSheetByName('시트1') || ss.getSheetByName('Sheet1');
  if (first && ss.getSheets().length > 2 && first.getLastRow() === 0) ss.deleteSheet(first);
  return ss;
}

function getSettings_() {
  var v = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SET).getDataRange().getValues();
  var map = {}; v.forEach(function (r) { map[String(r[0]).trim()] = String(r[1]); });
  var o = {}; Object.keys(KEYS).forEach(function (k) { o[k] = (map[KEYS[k]] || '').trim(); });
  return o;
}
function setSetting_(key, val) {
  var s = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SET), v = s.getDataRange().getValues();
  for (var i = 0; i < v.length; i++) if (String(v[i][0]).trim() === KEYS[key]) { s.getRange(i + 1, 2).setValue(String(val)); return; }
  s.appendRow([KEYS[key], String(val)]);
}
function hash_(pw) {
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'ec-salt:' + pw, Utilities.Charset.UTF_8);
  return 'h:' + b.map(function (x) { return ((x + 256) % 256).toString(16); }).join('');
}

function readStudents_() {
  var t = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(STU);
  var v = t.getDataRange().getValues(), out = [];
  for (var i = 1; i < v.length; i++) {
    var r = v[i]; if (!r[0] && !r[1]) continue;
    out.push({
      row: i + 1, no: Number(r[0]), name: String(r[1]), seat: String(r[2] || ''), msg: String(r[3] || ''),
      char: parse_(r[4]), voice: parse_(r[5]), time: r[6] ? new Date(r[6]).getTime() : 0, exclude: r[7] === true || String(r[7]).toUpperCase() === 'TRUE' || r[7] === 'O'
    });
  }
  return out;
}
function parse_(x) { try { return x ? JSON.parse(x) : null; } catch (e) { return null; } }
function writeStudent_(s) {
  var t = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(STU);
  t.getRange(s.row, 1, 1, HEAD.length).setValues([[s.no, s.name, s.seat, s.msg,
    s.char ? JSON.stringify(s.char) : '', s.voice ? JSON.stringify(s.voice) : '', s.time ? new Date(s.time) : '', s.exclude ? 'O' : '']]);
}

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return out_({ ok: true, msg: '엔딩크레딧 저장소가 잘 동작하고 있어요.' }); }
function doPost(e) {
  var req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, err: 'bad' }); }
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    ensure_();
    return out_(handle_(req));
  } catch (err) {
    return out_({ ok: false, err: 'server', detail: String(err && err.message || err) });
  } finally { try { lock.releaseLock(); } catch (x) { } }
}

function cleanChar_(c) {
  if (!c || typeof c !== 'object') return null;
  var o = {}, keys = ['skin', 'hair', 'hairColor', 'eyes', 'mouth', 'blush', 'top', 'topColor', 'pants', 'acc'];
  keys.forEach(function (k) { var v = c[k]; if (typeof v === 'number' || typeof v === 'boolean' || (typeof v === 'string' && v.length < 20)) o[k] = v; });
  return o;
}
function cleanVoice_(v) {
  v = v || {};
  return { v: Math.max(0, Math.min(9, Number(v.v) || 0)), pitch: Math.max(0, Math.min(2, Number(v.pitch) || 1)), rate: Math.max(0.5, Math.min(2, Number(v.rate) || 1)), preset: String(v.preset || '').slice(0, 12) };
}

function handle_(a) {
  var S = getSettings_();
  var codeOk = function () { return S.code && String(a.code || '').trim() === S.code; };
  var auth = function () { return S.pw && hash_(String(a.pw || '')) === S.pw; };
  var find = function (list, no) { for (var i = 0; i < list.length; i++) if (list[i].no === Number(no)) return list[i]; return null; };
  var list;
  switch (a.fn) {
    case 'roster':
      if (!codeOk()) return { ok: false, err: 'code' };
      return { ok: true, className: S.className, students: readStudents_().map(function (s) { return { no: s.no, name: s.name, seat: s.seat, char: s.char, submitted: !!s.time }; }) };
    case 'mine':
      if (!codeOk()) return { ok: false, err: 'code' };
      var m = find(readStudents_(), a.no); if (!m) return { ok: false, err: 'no_student' };
      delete m.row; delete m.exclude; return { ok: true, student: m };
    case 'submit':
      if (!codeOk()) return { ok: false, err: 'code' };
      list = readStudents_();
      var s = find(list, a.no); if (!s) return { ok: false, err: 'no_student' };
      if (SEATS.indexOf(a.seat) < 0) return { ok: false, err: 'bad_seat' };
      for (var i = 0; i < list.length; i++) if (list[i].no !== s.no && list[i].seat === a.seat) return { ok: false, err: 'seat_taken' };
      s.seat = a.seat; s.char = cleanChar_(a.char); s.msg = String(a.msg || '').slice(0, 100); s.voice = cleanVoice_(a.voice); s.time = Date.now();
      writeStudent_(s); return { ok: true };
    case 'tStatus': return { ok: true, hasPw: !!S.pw };
    case 'tSetPw':
      if (S.pw) return { ok: false, err: 'pw' };
      if (String(a.pw || '').length < 4) return { ok: false, err: 'pw' };
      setSetting_('pw', hash_(String(a.pw))); return { ok: true };
    case 'tAll':
      if (!auth()) return { ok: false, err: 'pw' };
      return { ok: true, settings: { className: S.className, teacherName: S.teacherName, period: S.period, code: S.code }, students: readStudents_().map(function (s) { delete s.row; return s; }) };
    case 'tSettings':
      if (!auth()) return { ok: false, err: 'pw' };
      ['className', 'teacherName', 'period', 'code'].forEach(function (k) { if (a.settings && a.settings[k] != null) setSetting_(k, String(a.settings[k]).slice(0, 60)); });
      return { ok: true };
    case 'tRoster':
      if (!auth()) return { ok: false, err: 'pw' };
      var names = (a.names || []).map(function (n) { return String(n).trim().slice(0, 20); }).filter(function (n) { return n; });
      list = readStudents_();
      var t = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(STU);
      var rows = names.map(function (n, i) {
        var o = find(list, i + 1) || {};
        return [i + 1, n, o.seat || '', o.msg || '', o.char ? JSON.stringify(o.char) : '', o.voice ? JSON.stringify(o.voice) : '', o.time ? new Date(o.time) : '', o.exclude ? 'O' : ''];
      });
      if (t.getLastRow() > 1) t.getRange(2, 1, t.getLastRow() - 1, HEAD.length).clearContent();
      if (rows.length) t.getRange(2, 1, rows.length, HEAD.length).setValues(rows);
      return { ok: true };
    case 'tStudent':
      if (!auth()) return { ok: false, err: 'pw' };
      var st = find(readStudents_(), a.no); if (!st) return { ok: false, err: 'no_student' };
      var p = a.patch || {};
      if (p.clear) { st.seat = ''; st.char = null; st.msg = ''; st.voice = null; st.time = 0; }
      if (p.msg != null) st.msg = String(p.msg).slice(0, 100);
      if (p.exclude != null) st.exclude = !!p.exclude;
      writeStudent_(st); return { ok: true };
    case 'tChangePw':
      if (!auth()) return { ok: false, err: 'pw' };
      if (String(a.newPw || '').length < 4) return { ok: false, err: 'pw' };
      setSetting_('pw', hash_(String(a.newPw))); return { ok: true };
  }
  return { ok: false, err: 'fn' };
}
