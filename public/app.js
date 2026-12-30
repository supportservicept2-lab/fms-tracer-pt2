/* FMS Tracer บน Vercel: ให้หน้าเว็บเรียกฟังก์ชันของ Google Apps Script ได้เหมือนเดิม
   หน้าเว็บ (Vercel) <-postMessage-> bridge.js (หน้าเปล่าใน Apps Script) <-google.script.run-> ชีตและ Drive */
(function () {
  'use strict';
  var EXEC = 'https://script.google.com/macros/s/AKfycbw0SXidmv-Q6vLVbNTfU4Avhs83bTTvvgCBfXbiOuwNlcNnT008y3ufaOLj0uVjABLr6g/exec';
  var FRAME_ORIGIN = /^https:\/\/[a-z0-9-]+-script\.googleusercontent\.com$/;
  var READY_MS = 30000;   // รอเชื่อมต่อครั้งแรกไม่เกิน 30 วินาที
  var READ_MS = 90000;    // คำสั่งอ่านข้อมูลรอไม่เกิน 90 วินาที (คำสั่งบันทึกไม่ตัดเวลา กันการกดบันทึกซ้ำ)
  var READS = { getBootData: 1, getItemThumbs: 1, getThumbs: 1, dashAll: 1, dashImage: 1, dashOld: 1 };
  var frame = null, peer = null, timer = 0, seq = 0, waiting = {}, queue = [];

  // ข้อความต้องมาจากหน้าที่อยู่ใน iframe ของเราเท่านั้น
  function inFrame(w) {
    for (var i = 0; w && i < 8; i++) { if (frame && w === frame.contentWindow) return true; if (w === w.parent) return false; w = w.parent; }
    return false;
  }
  function connect() {
    if (frame) return;
    frame = document.createElement('iframe');
    frame.title = 'เชื่อมต่อระบบข้อมูล'; frame.tabIndex = -1; frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:absolute;width:1px;height:1px;left:-9999px;top:0;border:0;opacity:0';
    frame.src = EXEC + '?sheet=__bridge';
    (document.body || document.documentElement).appendChild(frame);
    timer = setTimeout(function () {
      var q = queue; queue = []; frame.remove(); frame = null;   // ครั้งถัดไปจะลองเชื่อมต่อใหม่
      q.forEach(function (id) { settle(id, false, 'เชื่อมต่อระบบข้อมูลไม่ได้ กรุณาตรวจอินเทอร์เน็ตแล้วลองใหม่'); });
    }, READY_MS);
  }
  function settle(id, ok, value) {
    var c = waiting[id]; if (!c) return;
    delete waiting[id]; clearTimeout(c.t);
    if (ok) { if (c.ok) c.ok(value); } else if (c.bad) c.bad(new Error(value)); else console.error(value);
  }
  function post(id) {
    var c = waiting[id]; if (!c) return;
    peer.w.postMessage({ fms: 'call', id: id, fn: c.fn, args: c.args }, peer.o);
    if (READS[c.fn]) c.t = setTimeout(function () { settle(id, false, 'ระบบข้อมูลตอบช้าเกินไป กรุณาลองใหม่'); }, READ_MS);
  }
  addEventListener('message', function (e) {
    var m = e.data;
    if (!m || typeof m !== 'object' || !m.fms || !FRAME_ORIGIN.test(e.origin) || !inFrame(e.source)) return;
    if (m.fms === 'ready') { clearTimeout(timer); peer = { w: e.source, o: e.origin }; var q = queue; queue = []; q.forEach(post); }
    else if (m.fms === 'result' && peer && e.source === peer.w) settle(m.id, m.ok, m.value);
  });
  function runner(ok, bad) {
    return new Proxy({}, { get: function (_, k) {
      if (k === 'withSuccessHandler') return function (f) { return runner(f, bad); };
      if (k === 'withFailureHandler') return function (f) { return runner(ok, f); };
      return function () {
        var id = ++seq; waiting[id] = { fn: String(k), args: [].slice.call(arguments), ok: ok, bad: bad };
        if (peer) post(id); else { queue.push(id); connect(); }
      };
    } });
  }
  window.google = { script: { run: runner() } };
  window.FMS_EXEC = EXEC;

  // ลิงก์ที่ยังชี้ไประบบเดิม ให้ไปหน้าบน Vercel แทน (ยกเว้นลิงก์สำรองที่ระบุ data-old)
  addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.hasAttribute('data-old') || a.href.indexOf(EXEC) !== 0) return;
    var u = new URL(a.href), dash = u.searchParams.get('page') === 'dash';
    a.href = (dash ? '/dashboard' : '/upload' + u.search); a.removeAttribute('target');
  }, true);
})();
