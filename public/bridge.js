/* ทำงานในหน้าเปล่าของ Google Apps Script (…/exec?sheet=__bridge) รับคำสั่งจากเว็บ FMS Tracer บน Vercel เท่านั้น */
(function () {
  'use strict';
  var SITE = 'https://fms-tracer-pt2.vercel.app';
  var ALLOW = ['getBootData', 'getItemThumbs', 'getThumbs', 'uploadPhoto', 'changeStatus', 'addIssue', 'editIssue', 'dashAll', 'dashImage', 'dashOld'];
  addEventListener('message', function (e) {
    var m = e.data;
    if (e.origin !== SITE || e.source !== window.top || !m || m.fms !== 'call') return;
    var reply = function (ok, value) { e.source.postMessage({ fms: 'result', id: m.id, ok: ok, value: value }, SITE); };
    if (ALLOW.indexOf(m.fn) < 0 || !Array.isArray(m.args)) return reply(false, 'คำสั่งนี้ไม่ได้รับอนุญาต');
    var run = google.script.run.withSuccessHandler(function (v) { reply(true, v); })
      .withFailureHandler(function (x) { reply(false, String((x && x.message) || x || 'เกิดข้อผิดพลาด')); });
    run[m.fn].apply(run, m.args);
  });
  // ถ้าหน้าแม่ไม่ใช่เว็บของเรา เบราว์เซอร์จะไม่ส่งข้อความนี้
  window.top.postMessage({ fms: 'ready' }, SITE);
})();
