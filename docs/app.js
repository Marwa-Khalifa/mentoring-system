/* R4G Mentoring — single-page app. Vanilla JS, no build step. */
(function () {
  'use strict';

  var CFG = window.R4G_CONFIG || {};
  var DEMO = !CFG.API_URL;
  var LS = { who: 'r4g_who', last: 'r4g_last_names', adm: 'r4g_adm' };
  var HIGHLIGHT_KPIS = ['GR01', 'GR02', 'GR03', 'GR04'];

  var S = {
    data: null,           // bootstrap: lib, mentors, projects
    me: null,             // {MentorID, Name, Role}
    view: 'projects',
    session: null,        // open session object
    project: null,        // {project, sessions, visits}
    timerStart: 0, timerBase: 0, timerInt: null,
    dirty: false, saveTimer: null,
    admin: sessionStorage.getItem(LS.adm) || ''
  };

  /* ---------------- utils ---------------- */
  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function h(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }
  function toast(msg, err) {
    var t = $('#toast'); t.textContent = msg; t.className = err ? 'err' : ''; t.style.display = 'block';
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.style.display = 'none'; }, err ? 6000 : 2600);
  }
  function fmtDate(s) { return s ? String(s).replace('T', ' ').slice(0, 16) : ''; }
  function mentorName(id) { var m = (S.data.mentors || []).filter(function (x) { return x.MentorID === id; })[0]; return m ? m.Name : (id || '—'); }
  function projectById(id) { return S.data.projects.filter(function (p) { return p.ProjectID === id; })[0]; }
  function L(name) { return (S.data.lib.lists || {})[name] || []; }
  function libTask(id) { return S.data.lib.tasks.filter(function (t) { return t.id === id; })[0]; }
  function libRoutine(id) { return S.data.lib.routines.filter(function (t) { return t.id === id; })[0]; }
  function kpi(id) { return S.data.lib.kpis.filter(function (k) { return k.id === id; })[0]; }
  function uid() { return 'x' + Math.random().toString(36).slice(2, 9); }
  function opts(list, sel, blank) {
    return (blank !== false ? '<option value="">' + (blank || '— اختر —') + '</option>' : '') +
      list.map(function (v) { var val = typeof v === 'object' ? v.v : v, lab = typeof v === 'object' ? v.l : v;
        return '<option value="' + esc(val) + '"' + (String(sel) === String(val) ? ' selected' : '') + '>' + esc(lab) + '</option>'; }).join('');
  }
  var ICON = {
    play: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    edit: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    user: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    print: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7"/><rect x="6" y="14" width="12" height="8"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/></svg>',
    save: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/></svg>',
    plus: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
    x: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    clip: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21 12-9 9a6 6 0 0 1-8-8l9-9a4 4 0 0 1 6 6l-9 9a2 2 0 0 1-3-3l8-8"/></svg>',
    cam: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
    back: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>'
  };

  /* ---------------- API ---------------- */
  function api(action, req) {
    req = req || {};
    if (S.admin && !req.adminPassword) req.adminPassword = S.admin;
    if (DEMO) return window.R4G_DEMO.call(action, req);
    req.action = action;
    return fetch(CFG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j.ok) throw new Error(j.error || 'خطأ في الخادم'); return j.data; });
  }
  function fail(e) { console.error(e); toast(e && e.message ? e.message : 'حصل خطأ', true); }

  function reload() {
    return api('bootstrap').then(function (d) {
      S.data = d;
      if (S.me) { var m = d.mentors.filter(function (x) { return x.MentorID === S.me.MentorID; })[0]; if (m) S.me = m; }
    });
  }

  /* ---------------- modal ---------------- */
  function modal(title, bodyHtml, onMount) {
    var bg = h('<div class="modal-bg"><div class="modal"><div class="mh"><h2>' + esc(title) + '</h2><button class="btn ghost x" data-x>' + ICON.x + '</button></div><div class="mb"></div></div></div>');
    $('.mb', bg).innerHTML = bodyHtml;
    function close() { bg.remove(); }
    bg.addEventListener('click', function (e) { if (e.target === bg || e.target.closest('[data-x]')) close(); });
    document.body.appendChild(bg);
    if (onMount) onMount($('.mb', bg), close);
    return close;
  }
  function confirmBox(msg) {
    return new Promise(function (resolve) {
      var done = false;
      var close = modal('تأكيد', '<p>' + esc(msg) + '</p><div class="row"><button class="btn primary" id="cfYes">نعم</button><button class="btn" id="cfNo">إلغاء</button></div>', function (el, cl) {
        $('#cfYes', el).onclick = function () { done = true; cl(); resolve(true); };
        $('#cfNo', el).onclick = function () { done = true; cl(); resolve(false); };
      });
    });
  }
  function ask(title, label, type) {
    return new Promise(function (resolve) {
      modal(title, '<label class="f">' + esc(label) + '</label><input type="' + (type || 'text') + '" id="askv"><div class="row" style="margin-top:12px"><button class="btn primary" id="askok">موافق</button></div>',
        function (el, close) {
          var i = $('#askv', el); i.focus();
          function ok() { var v = i.value; close(); resolve(v); }
          $('#askok', el).onclick = ok; i.onkeydown = function (e) { if (e.key === 'Enter') ok(); };
        });
    });
  }

  /* ---------------- login ---------------- */
  function renderLogin(role) {
    $('#hdr').classList.add('hidden'); $('#reportBtn').classList.add('hidden'); stopTimer();
    var app = $('#app');
    var last = JSON.parse(localStorage.getItem(LS.last) || '{}');
    if (!role) {
      app.innerHTML = '<div class="login card"><div class="lhead"><div><div class="kicker">برنامج جذور النمو · متابعة المنتورينج</div><h1>أهلاً بيك</h1><div class="small muted">' + esc(CFG.PROGRAM_NAME || '') + '</div></div><div class="logos"><img class="a" src="img/athar-logo.png" alt="athar"><img class="s" src="img/stc-logo.png" alt="Save the Children"></div></div><div class="body">' +
        (DEMO ? '<div class="banner">نسخة تجريبية: البيانات بتتحفظ في المتصفح ده بس. كلمة سر الوضع المتقدم: <b>demo</b></div>' : '') +
        '<h2>إنت داخل بصفتك إيه؟</h2><div class="rolepick"><button data-role="mentor">موجّه<br><span class="small muted">Mentor</span></button><button data-role="coach">مدرّب<br><span class="small muted">Coach</span></button></div>' +
        '<div class="row" style="margin-top:14px"><button class="btn ghost" id="toAdv">الدخول على الوضع المتقدم</button></div></div><img class="deco" src="img/heart-kids.png" alt=""></div>';
      $$('[data-role]', app).forEach(function (b) { b.onclick = function () { renderLogin(b.dataset.role); }; });
      $('#toAdv', app).onclick = function () { enterAdvanced(true); };
      return;
    }
    var people = S.data.mentors.filter(function (m) { return (m.Role || 'mentor') === role && m.Active !== 'لا'; });
    var lastId = last[role];
    people.sort(function (a, b) { return (b.MentorID === lastId) - (a.MentorID === lastId) || a.Name.localeCompare(b.Name, 'ar'); });
    app.innerHTML = '<div class="login solo card"><div class="row"><button class="btn sm" id="back">' + ICON.back + ' رجوع</button><h2 style="margin:0">اختر اسمك</h2></div>' +
      '<input type="search" id="q" placeholder="ابحث بالاسم" style="margin-top:10px">' +
      '<div class="namegrid" id="names">' + people.map(function (m) {
        return '<button data-id="' + esc(m.MentorID) + '" class="' + (m.MentorID === lastId ? 'last' : '') + '">' + esc(m.Name) +
          (m.MentorID === lastId ? '<div class="small muted">آخر دخول</div>' : '') + '</button>';
      }).join('') + '</div>' + (people.length ? '' : '<p class="muted">لا توجد أسماء بعد. أضفها من الوضع المتقدم.</p>') + '</div>';
    $('#back').onclick = function () { renderLogin(); };
    $('#q').oninput = function () { var q = this.value.trim(); $$('#names button').forEach(function (b) { b.style.display = b.textContent.indexOf(q) >= 0 ? '' : 'none'; }); };
    $$('#names button').forEach(function (b) {
      b.onclick = function () {
        var m = people.filter(function (x) { return x.MentorID === b.dataset.id; })[0];
        var go = function () {
          last[role] = m.MentorID; localStorage.setItem(LS.last, JSON.stringify(last));
          S.me = m; sessionStorage.setItem(LS.who, m.MentorID); S.admin = ''; sessionStorage.removeItem(LS.adm);
          S.view = role === 'coach' ? 'coach' : 'projects'; render();
        };
        if (role === 'coach' && m.HasPassword) {
          ask('كلمة السر', 'اكتب كلمة السر الخاصة بك', 'password').then(function (pw) {
            api('coachLogin', { mentorId: m.MentorID, password: pw }).then(go).catch(fail);
          });
        } else go();
      };
    });
  }

  function enterAdvanced(fromLogin) {
    ask('الوضع المتقدم', 'كلمة سر الوضع المتقدم', 'password').then(function (pw) {
      if (!pw) return;
      api('checkAdmin', { adminPassword: pw }).then(function () {
        if (S.session) { saveDraftNow(); }
        S.admin = pw; sessionStorage.setItem(LS.adm, pw);
        S.me = { MentorID: '', Name: 'الوضع المتقدم', Role: 'admin' };
        S.session = null; stopTimer();
        S.view = 'adv'; render();
      }).catch(fail);
    });
  }

  /* ---------------- shell ---------------- */
  function tabsFor() {
    if (S.me.Role === 'admin') return [['adv', 'الوضع المتقدم'], ['projects', 'المشروعات'], ['records', 'السجلات'], ['dash', 'لوحة المؤشرات'], ['reports', 'البلاغات'], ['blank', 'نموذج فارغ للطباعة']];
    if (S.me.Role === 'coach') return [['coach', 'مشروعاتي'], ['blank', 'نموذج فارغ للطباعة']];
    return [['projects', 'المشروعات'], ['records', 'السجلات'], ['dash', 'لوحة المؤشرات'], ['blank', 'نموذج فارغ للطباعة']];
  }
  function render() {
    if (!S.me) return renderLogin();
    $('#hdr').classList.remove('hidden'); $('#reportBtn').classList.remove('hidden');
    $('#who').innerHTML = esc(S.me.Name) + (S.me.Role === 'coach' ? ' · مدرّب' : S.me.Role === 'admin' ? '' : ' · موجّه') +
      '<br><button class="btn sm ghost" id="logout">تغيير الاسم</button>' + (S.me.Role !== 'admin' ? ' <button class="btn sm ghost" id="advBtn">وضع متقدم</button>' : '');
    $('#logout').onclick = function () { leaveSession(function () { S.me = null; S.admin = ''; sessionStorage.removeItem(LS.who); sessionStorage.removeItem(LS.adm); renderLogin(); }); };
    if ($('#advBtn')) $('#advBtn').onclick = function () { enterAdvanced(); };
    $('#tabs').innerHTML = tabsFor().map(function (t) { return '<button data-v="' + t[0] + '" class="' + (S.view === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('');
    $$('#tabs button').forEach(function (b) {
      b.onclick = function () {
        if (b.dataset.v === 'blank') return printBlank();
        leaveSession(function () { S.view = b.dataset.v; render(); });
      };
    });
    var V = { projects: viewProjects, session: viewSession, records: viewRecords, dash: viewDash, adv: viewAdvanced, reports: viewReports, coach: viewCoach };
    (V[S.view] || viewProjects)();
  }
  function leaveSession(cb) {
    if (S.view === 'session' && S.session) { saveDraftNow().then(function () { S.session = null; stopTimer(); cb(); }); }
    else cb();
  }

  /* ---------------- projects ---------------- */
  function myProjects() {
    var all = S.data.projects.filter(function (p) { return p.Status !== 'منسحب'; });
    if (S.me.Role === 'admin') return all;
    if (S.me.Role === 'coach') return all.filter(function (p) { return p.CoachID === S.me.MentorID; });
    return all.filter(function (p) { return p.MentorID === S.me.MentorID; });
  }
  function viewProjects() {
    var list = myProjects();
    var app = $('#app');
    app.innerHTML = '<div class="card"><div class="row"><h2 class="grow" style="margin:0">المشروعات (' + list.length + ')</h2>' +
      (S.me.Role === 'admin' ? '<select id="fm" style="width:auto">' + opts(S.data.mentors.filter(function (m) { return m.Role !== 'coach'; }).map(function (m) { return { v: m.MentorID, l: m.Name }; }), '', 'كل المنتورز') + '</select>' : '') +
      '<input type="search" id="q" placeholder="ابحث باسم صاحب المشروع أو الكود" style="max-width:320px"></div></div><div class="cards" id="cards"></div>';
    function draw() {
      var q = $('#q').value.trim(), fm = $('#fm') ? $('#fm').value : '';
      var rows = list.filter(function (p) { return (!q || (p.OwnerName + ' ' + p.ProjectID + ' ' + p.ProjectName).indexOf(q) >= 0) && (!fm || p.MentorID === fm); });
      rows.sort(function (a, b) { return (b.stats.draft - a.stats.draft) || String(a.OwnerName).localeCompare(b.OwnerName, 'ar'); });
      $('#cards').innerHTML = rows.map(function (p) {
        var st = p.stats || {};
        return '<div class="pcard"><div class="nm">' + esc(p.OwnerName) + '</div>' +
          '<div class="small muted">' + esc(p.ProjectID) + ' · ' + esc(p.ProjectName || p.ProjectType || '') + (p.Round ? ' · ' + esc(p.Round) : '') + '</div>' +
          '<div class="row small">' + '<span class="pill">جلسات محفوظة: ' + (st.saved || 0) + '</span>' + (st.draft ? '<span class="pill warn">جلسة مفتوحة</span>' : '') +
          (S.me.Role === 'admin' ? '<span class="pill">' + esc(mentorName(p.MentorID)) + '</span>' : '') + '</div>' +
          (st.last ? '<div class="small muted">آخر نشاط: ' + fmtDate(st.last) + '</div>' : '') +
          '<div class="acts">' +
          (S.me.Role !== 'admin' ? '<button class="btn primary sm" data-start="' + esc(p.ProjectID) + '">' + ICON.play + (st.draft ? 'استكمال الجلسة' : 'بدء جلسة ' + ((st.saved || 0) + 1)) + '</button>' : '') +
          (st.saved && !st.draft && S.me.Role !== 'admin' ? '<button class="btn sm" data-editlast="' + esc(p.ProjectID) + '">' + ICON.edit + 'تعديل الجلسة</button>' : '') +
          '<button class="btn sm" data-prof="' + esc(p.ProjectID) + '">' + ICON.user + 'البروفايل</button></div></div>';
      }).join('') || '<p class="muted">لا توجد مشروعات.</p>';
      $$('[data-start]').forEach(function (b) { b.onclick = function () { startSession(b.dataset.start); }; });
      $$('[data-editlast]').forEach(function (b) { b.onclick = function () { editLast(b.dataset.editlast); }; });
      $$('[data-prof]').forEach(function (b) { b.onclick = function () { showProfile(b.dataset.prof); }; });
    }
    $('#q').oninput = draw; if ($('#fm')) $('#fm').onchange = draw;
    draw();
  }

  function startSession(pid) {
    $('#app').innerHTML = '<div class="loading">جارٍ فتح الجلسة…</div>';
    Promise.all([api('openSession', { projectId: pid, mentorId: S.me.MentorID }), api('getProject', { projectId: pid })])
      .then(function (r) { openSessionView(r[0], r[1]); }).catch(function (e) { fail(e); render(); });
  }
  function editLast(pid) {
    confirmBox('هتفتح آخر جلسة محفوظة للتعديل. بعد التعديل لازم تحفظها تاني. تكمل؟').then(function (y) { if (y) doEditLast(pid); });
  }
  function doEditLast(pid) {
    api('getProject', { projectId: pid }).then(function (pr) {
      var last = pr.sessions.filter(function (s) { return s.Status === 'saved'; }).pop();
      return api('reopenSession', { sessionId: last.SessionID, mentorId: S.me.MentorID }).then(function (s) {
        return api('getProject', { projectId: pid }).then(function (pr2) { openSessionView(s, pr2); });
      });
    }).catch(fail);
  }
  function openSessionView(s, pr) {
    S.session = s; S.project = pr;
    s.Data = s.Data && typeof s.Data === 'object' ? s.Data : {};
    if (!s.Data.reviews) s.Data = initSessionData(s, pr);
    S.view = 'session'; S.dirty = false;
    startTimer(Number(s.DurationSec || 0));
    render();
  }

  /* Open tasks/routines carried from earlier saved sessions (latest status wins). */
  function carried(pr, beforeNo) {
    var tasks = {}, routines = {};
    pr.sessions.filter(function (s) { return s.Status === 'saved' && Number(s.SessionNo) < beforeNo; })
      .sort(function (a, b) { return a.SessionNo - b.SessionNo; }).forEach(function (s) {
        var d = s.Data || {};
        (d.reviews || []).forEach(function (r) {
          if (!tasks[r.key]) return;
          tasks[r.key].lastStatus = r.status;
          if (r.status === 'مكتملة' || r.decision === 'تم الإنجاز' || r.decision === 'إلغاء لعدم الملاءمة') delete tasks[r.key];
        });
        (d.routineReviews || []).forEach(function (r) { if (r.stop && routines[r.key]) delete routines[r.key]; });
        (d.newTasks || []).forEach(function (t) { tasks[t.key] = { key: t.key, name: t.name, libId: t.libId || '', steps: t.steps || [], fromSession: s.SessionNo }; });
        (d.newRoutines || []).forEach(function (t) { routines[t.key] = { key: t.key, name: t.name, libId: t.libId || '', steps: t.steps || [], freq: t.freq || '', fromSession: s.SessionNo }; });
      });
    return { tasks: Object.keys(tasks).map(function (k) { return tasks[k]; }), routines: Object.keys(routines).map(function (k) { return routines[k]; }) };
  }
  function initSessionData(s, pr) {
    var c = carried(pr, Number(s.SessionNo));
    var prof = pr.project.Profile || {};
    var prevKpis = lastKpis(pr, Number(s.SessionNo));
    return {
      description: prof.description || '',
      reviews: c.tasks.map(function (t) { return { key: t.key, name: t.name, steps: t.steps || [], status: '', decision: '', reason: '', note: '', files: [] }; }),
      routineReviews: c.routines.map(function (t) { return { key: t.key, name: t.name, steps: t.steps || [], freq: t.freq || '', done: '', note: '', stop: false }; }),
      changed: '',
      kpis: prevKpis.map(function (k) { return { id: k.id, value: '', prev: k.value }; }),
      area: '', problem: '', problemNote: '',
      newTasks: [], newRoutines: [],
      opinion: '', capacity: '', files: []
    };
  }
  function lastKpis(pr, beforeNo) {
    var m = {};
    pr.sessions.filter(function (s) { return s.Status === 'saved' && Number(s.SessionNo) < beforeNo; }).forEach(function (s) {
      ((s.Data || {}).kpis || []).forEach(function (k) { if (k.value !== '' && k.value != null) m[k.id] = k.value; else if (!m[k.id]) m[k.id] = ''; });
    });
    return Object.keys(m).map(function (id) { return { id: id, value: m[id] }; });
  }

  /* ---------------- session page ---------------- */
  function viewSession() {
    var s = S.session, d = s.Data, p = S.project.project, no = Number(s.SessionNo);
    var app = $('#app');
    var st = L('حالات التنفيذ'), dec = L('قرارات المنتور'), why = L('أسباب عدم الإنجاز');
    var areas = S.data.lib.areas;
    app.innerHTML =
      '<div class="card"><div class="row"><button class="btn sm" id="backP">' + ICON.back + ' المشروعات</button>' +
      '<h2 class="grow" style="margin:0">' + esc(p.OwnerName) + ' — الجلسة ' + no + '</h2>' +
      '<span class="pill brand">' + esc(s.SessionID) + '</span></div>' +
      '<div class="small muted">' + esc(p.ProjectName || '') + ' · ' + esc(p.ProjectType || '') + ' · المنتور: ' + esc(mentorName(s.MentorID || S.me.MentorID)) + '</div></div>' +

      '<div class="card"><div class="sec"><h2>وصف المشروع</h2>' +
      '<label class="f">وصف مختصر للمشروع ووضعه الحالي' + (no === 1 ? ' <span class="req">*</span>' : '') + '</label>' +
      '<textarea data-k="description" placeholder="بيعمل إيه، بيبيع لمين، فين، وأهم أرقامه">' + esc(d.description) + '</textarea>' +
      (no > 1 ? '<div class="hint">الوصف متعبي من الجلسات اللي فاتت. عدّل فيه لو حاجة اتغيرت.</div>' : '') + '</div>' +

      (d.reviews.length || d.routineReviews.length ? '<div class="sec"><h2>متابعة مهام الجلسة السابقة</h2>' +
        d.reviews.map(function (r, i) {
          var notDone = r.status && r.status !== 'مكتملة';
          return '<div class="task" data-ri="' + i + '"><div class="tname">' + esc(r.name) + '</div>' +
            '<div class="grid3"><div><label class="f">الحالة <span class="req">*</span></label><select data-r="status">' + opts(st, r.status) + '</select></div>' +
            '<div><label class="f">قرار المنتور</label><select data-r="decision">' + opts(dec, r.decision) + '</select></div>' +
            '<div' + (notDone ? '' : ' class="hidden"') + ' data-why><label class="f">سبب عدم الإنجاز</label><select data-r="reason">' + opts(why, r.reason) + '</select></div></div>' +
            '<label class="f">ملاحظات / الدليل</label><input type="text" data-r="note" value="' + esc(r.note) + '">' +
            fileRow('r' + i, r.files) + '</div>';
        }).join('') +
        (d.routineReviews.length ? '<h3>الروتينات المستمرة</h3>' + d.routineReviews.map(function (r, i) {
          return '<div class="task" data-rri="' + i + '"><div class="tname">' + esc(r.name) + '</div><div class="grid3">' +
            '<div><label class="f">الالتزام</label><select data-rr="done">' + opts(['ملتزم دائمًا', 'ملتزم أحيانًا', 'غير ملتزم'], r.done) + '</select></div>' +
            '<div class="grow"><label class="f">ملاحظة</label><input type="text" data-rr="note" value="' + esc(r.note) + '"></div>' +
            '<div><label class="f">&nbsp;</label><label><input type="checkbox" data-rr="stop"' + (r.stop ? ' checked' : '') + '> إيقاف الروتين</label></div></div></div>';
        }).join('') : '') + '</div>' : '') +

      (no > 1 ? '<div class="sec"><label class="f">ما الذي تغيّر في المشروع منذ الجلسة السابقة؟ <span class="req">*</span></label><textarea data-k="changed">' + esc(d.changed) + '</textarea></div>' : '') +

      '<div class="sec"><h2>أرقام المشروع</h2><div class="hint">الخانات المميزة باللون الأصفر هي اللي بتطلع «تغيّر أداء المشروعات» في لوحة المؤشرات. مش إجبارية، بس مهمة.</div><div id="kpis"></div>' +
      '<div class="row" style="margin-top:8px"><select id="kpiAdd" style="max-width:340px">' + opts(S.data.lib.kpis.map(function (k) { return { v: k.id, l: k.name + ' (' + k.unit + ')' }; }), '', '+ إضافة رقم') + '</select></div></div>' +

      '<div class="sec"><h2>المشكلة والمهام الجديدة</h2><div class="grid2">' +
      '<div><label class="f">المجال</label><select data-k="area">' + opts(areas.map(function (a) { return { v: a.id, l: a.name }; }), d.area) + '</select></div>' +
      '<div><label class="f">المشكلة</label><select data-k="problem" id="probSel"></select></div></div>' +
      '<div id="probInfo" class="hint"></div>' +
      '<label class="f">ملاحظة المنتور عن المشكلة</label><input type="text" data-k="problemNote" value="' + esc(d.problemNote) + '">' +
      '<h3>المهام الجديدة</h3><div id="newTasks"></div>' +
      '<div class="row"><button class="btn sm" id="pickTask">' + ICON.plus + 'اختيار مهمة من المكتبة</button><button class="btn sm" id="manTask">' + ICON.plus + 'إضافة مهمة بإيدك</button></div>' +
      '<h3>الروتينات الجديدة</h3><div id="newRoutines"></div>' +
      '<div class="row"><button class="btn sm" id="pickRoutine">' + ICON.plus + 'اختيار روتين من المكتبة</button><button class="btn sm" id="manRoutine">' + ICON.plus + 'إضافة روتين بإيدك</button></div></div>' +

      '<div class="sec"><h2>رأي المنتور في المشروع</h2><textarea data-k="opinion" placeholder="الفيدباك بتاعك عن المشروع وصاحبه">' + esc(d.opinion) + '</textarea>' +
      '<label class="f">تقدير صاحب المشروع لقدرته على تنفيذ المهام</label><select data-k="capacity">' + opts(['عالية', 'متوسطة', 'منخفضة'], d.capacity) + '</select>' +
      '<h3>ملفات إضافية (اختياري)</h3>' + fileRow('s', d.files) + '</div>' +

      '<div class="stickybar"><span class="savestate" id="saveState">' + (s.UpdatedAt ? 'آخر حفظ للمسودة: ' + fmtDate(s.UpdatedAt) : '') + '</span>' +
      '<button class="btn" id="btnDraft">' + ICON.save + 'حفظ مسودة</button>' +
      '<button class="btn" id="btnPreview">' + ICON.print + 'معاينة الورقة</button>' +
      '<button class="btn primary" id="btnSave">' + ICON.save + 'حفظ الجلسة</button>' +
      '<button class="btn primary" id="btnSavePrint">' + ICON.print + 'احفظ وأرسل طلب طباعة</button></div></div>';

    // bindings
    $('#backP').onclick = function () { leaveSession(function () { S.view = 'projects'; reload().then(render); }); };
    $$('[data-k]', app).forEach(function (el) {
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', function () {
        d[el.dataset.k] = el.value; markDirty();
        if (el.dataset.k === 'area') { d.problem = ''; fillProblems(); }
        if (el.dataset.k === 'problem') showProbInfo();
      });
    });
    $$('[data-ri]', app).forEach(function (box) {
      var r = d.reviews[+box.dataset.ri];
      $$('[data-r]', box).forEach(function (el) {
        el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', function () {
          r[el.dataset.r] = el.value; markDirty();
          if (el.dataset.r === 'status') $('[data-why]', box).classList.toggle('hidden', !el.value || el.value === 'مكتملة');
        });
      });
    });
    $$('[data-rri]', app).forEach(function (box) {
      var r = d.routineReviews[+box.dataset.rri];
      $$('[data-rr]', box).forEach(function (el) {
        el.addEventListener('change', function () { r[el.dataset.rr] = el.type === 'checkbox' ? el.checked : el.value; markDirty(); });
        if (el.type === 'text') el.addEventListener('input', function () { r.note = el.value; markDirty(); });
      });
    });
    bindFiles(app);
    fillProblems(); drawKpis(); drawNew();
    $('#kpiAdd').onchange = function () {
      var id = this.value; this.value = '';
      if (!id || d.kpis.some(function (k) { return k.id === id; })) return;
      d.kpis.push({ id: id, value: '', prev: '' }); drawKpis(); markDirty();
    };
    $('#pickTask').onclick = function () { pickFromLib('task'); };
    $('#pickRoutine').onclick = function () { pickFromLib('routine'); };
    $('#manTask').onclick = function () { manualItem('task'); };
    $('#manRoutine').onclick = function () { manualItem('routine'); };
    $('#btnDraft').onclick = function () { saveDraftNow(true); };
    $('#btnPreview').onclick = function () { printSessions([{ s: S.session, p: S.project.project }]); };
    $('#btnSave').onclick = function () { finalize(false); };
    $('#btnSavePrint').onclick = function () { finalize(true); };

    function fillProblems() {
      var probs = S.data.lib.problems.filter(function (x) { return !d.area || x.area === d.area; });
      $('#probSel').innerHTML = opts(probs.map(function (x) { return { v: x.id, l: x.name }; }), d.problem);
      showProbInfo();
    }
    function showProbInfo() {
      var pb = S.data.lib.problems.filter(function (x) { return x.id === d.problem; })[0];
      $('#probInfo').innerHTML = pb && (pb.symptoms || pb.questions) ? (pb.symptoms ? '<b>الأعراض:</b> ' + esc(pb.symptoms) + '<br>' : '') + (pb.questions ? '<b>أسئلة التشخيص:</b> ' + esc(pb.questions) : '') : '';
    }
  }

  function drawKpis() {
    var d = S.session.Data;
    $('#kpis').innerHTML = d.kpis.map(function (k, i) {
      var K = kpi(k.id) || { name: k.id, unit: '' };
      var hi = HIGHLIGHT_KPIS.indexOf(k.id) >= 0;
      return '<div class="row ' + (hi ? 'kpi-hi' : '') + '" style="margin:6px 0"><div class="grow"><b>' + esc(K.name) + '</b> <span class="small muted">(' + esc(K.unit) + ')</span>' +
        (k.prev !== '' && k.prev != null ? '<div class="small muted">آخر قيمة: ' + esc(k.prev) + '</div>' : '') + '</div>' +
        '<input type="text" inputmode="' + (K.unit === 'وصف' ? 'text' : 'decimal') + '" style="max-width:220px" data-kv="' + i + '" value="' + esc(k.value) + '" placeholder="القيمة الحالية">' +
        '<button class="btn sm danger" data-kd="' + i + '" title="حذف">' + ICON.x + '</button></div>';
    }).join('') || '<p class="muted small">لا توجد أرقام بعد. أضف من القائمة.</p>';
    $$('[data-kv]').forEach(function (el) { el.oninput = function () { d.kpis[+el.dataset.kv].value = el.value; markDirty(); }; });
    $$('[data-kd]').forEach(function (el) { el.onclick = function () { d.kpis.splice(+el.dataset.kd, 1); drawKpis(); markDirty(); }; });
  }
  function drawNew() {
    var d = S.session.Data;
    function block(list, kind) {
      return list.map(function (t, i) {
        return '<div class="task"><div class="row"><div class="tname grow">' + esc(t.name) + (t.libId ? '' : ' <span class="pill">يدوي</span>') + '</div>' +
          '<button class="btn sm" data-ed="' + kind + ':' + i + '">' + ICON.edit + 'تعديل</button><button class="btn sm danger" data-del="' + kind + ':' + i + '">' + ICON.x + '</button></div>' +
          (t.freq ? '<div class="small muted">التكرار: ' + esc(t.freq) + '</div>' : '') +
          (t.steps && t.steps.length ? '<ol class="steps">' + t.steps.map(function (st) { return '<li>' + esc(st) + '</li>'; }).join('') + '</ol>' : '') + '</div>';
      }).join('') || '<p class="muted small">لا يوجد.</p>';
    }
    $('#newTasks').innerHTML = block(d.newTasks, 'task');
    $('#newRoutines').innerHTML = block(d.newRoutines, 'routine');
    $$('[data-del]').forEach(function (b) { b.onclick = function () { var x = b.dataset.del.split(':'); (x[0] === 'task' ? d.newTasks : d.newRoutines).splice(+x[1], 1); drawNew(); markDirty(); }; });
    $$('[data-ed]').forEach(function (b) { b.onclick = function () { var x = b.dataset.ed.split(':'); manualItem(x[0], +x[1]); }; });
  }
  function stepsOf(item) { return (item.steps || []).map(function (s) { return (s.title ? s.title + ': ' : '') + (s.text || ''); }); }

  function pickFromLib(kind) {
    var d = S.session.Data;
    var src = kind === 'task' ? S.data.lib.tasks : S.data.lib.routines;
    var chosen = (kind === 'task' ? d.newTasks : d.newRoutines).map(function (t) { return t.libId; });
    modal(kind === 'task' ? 'اختيار مهام من المكتبة' : 'اختيار روتين من المكتبة',
      '<div class="grid2"><select id="lArea">' + opts(S.data.lib.areas.map(function (a) { return { v: a.id, l: a.name }; }), d.area, 'كل المجالات') + '</select>' +
      '<label class="row small"><input type="checkbox" id="lProb"' + (d.problem ? ' checked' : '') + '> المرتبطة بالمشكلة المختارة بس</label></div>' +
      '<input type="search" id="lQ" placeholder="ابحث بكلمة من اسم المهمة" style="margin:8px 0"><div id="lList" style="max-height:55vh;overflow:auto"></div>' +
      '<div class="row" style="margin-top:10px"><button class="btn primary" id="lOk">إضافة المختار</button></div>',
      function (el, close) {
        var sel = {};
        function draw() {
          var a = $('#lArea', el).value, onlyP = $('#lProb', el).checked && d.problem, q = $('#lQ', el).value.trim();
          var rows = src.filter(function (t) { return (!a || t.area === a) && (!onlyP || t.problem === d.problem) && (!q || t.name.indexOf(q) >= 0) && chosen.indexOf(t.id) < 0; });
          $('#lList', el).innerHTML = rows.map(function (t) {
            var stp = stepsOf(t);
            return '<label class="libitem"><input type="checkbox" value="' + esc(t.id) + '"' + (sel[t.id] ? ' checked' : '') + '><div class="grow"><b>' + esc(t.name) + '</b>' +
              (t.summary ? '<div class="small muted">' + esc(t.summary) + '</div>' : '') + (t.freq ? '<div class="small muted">التكرار: ' + esc(t.freq) + '</div>' : '') +
              (stp.length ? '<details><summary class="small">الخطوات (' + stp.length + ')</summary><ol class="steps">' + stp.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></details>' : '') + '</div></label>';
          }).join('') || '<p class="muted">لا توجد نتائج. جرّب تشيل فلتر المشكلة أو تغيّر المجال.</p>';
          $$('input[type=checkbox]', $('#lList', el)).forEach(function (c) { c.onchange = function () { sel[c.value] = c.checked; }; });
        }
        $('#lArea', el).onchange = draw; $('#lProb', el).onchange = draw; $('#lQ', el).oninput = draw; draw();
        $('#lOk', el).onclick = function () {
          Object.keys(sel).filter(function (k) { return sel[k]; }).forEach(function (id) {
            var t = src.filter(function (x) { return x.id === id; })[0];
            var item = { key: uid(), libId: t.id, name: t.name, steps: stepsOf(t), freq: t.freq || '' };
            (kind === 'task' ? d.newTasks : d.newRoutines).push(item);
          });
          close(); drawNew(); markDirty();
        };
      });
  }
  function manualItem(kind, idx) {
    var d = S.session.Data, list = kind === 'task' ? d.newTasks : d.newRoutines;
    var t = idx != null ? list[idx] : { name: '', steps: [], freq: '' };
    modal((idx != null ? 'تعديل ' : 'إضافة ') + (kind === 'task' ? 'مهمة' : 'روتين'),
      '<label class="f">الاسم <span class="req">*</span></label><input type="text" id="mName" value="' + esc(t.name) + '">' +
      (kind === 'routine' ? '<label class="f">التكرار</label><select id="mFreq">' + opts(['يومي', 'أسبوعي', 'شهري', 'عند الحدث'], t.freq) + '</select>' : '') +
      '<label class="f">الخطوات (كل خطوة في سطر)</label><textarea id="mSteps" style="min-height:120px">' + esc((t.steps || []).join('\n')) + '</textarea>' +
      '<div class="row" style="margin-top:10px"><button class="btn primary" id="mOk">حفظ</button></div>',
      function (el, close) {
        $('#mName', el).focus();
        $('#mOk', el).onclick = function () {
          var name = $('#mName', el).value.trim(); if (!name) return toast('اكتب الاسم', true);
          var item = { key: t.key || uid(), libId: t.libId || '', name: name, steps: $('#mSteps', el).value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean),
            freq: $('#mFreq', el) ? $('#mFreq', el).value : '' };
          if (idx != null) list[idx] = item; else list.push(item);
          close(); drawNew(); markDirty();
        };
      });
  }

  /* files */
  function fileRow(id, files) {
    return '<div class="row small" data-files="' + id + '" style="margin-top:6px">' +
      (files || []).map(function (f) { return '<a href="' + esc(f.url) + '" target="_blank" rel="noopener" class="pill">' + esc(f.name) + '</a>'; }).join('') +
      '<label class="btn sm">' + ICON.clip + 'إرفاق ملف<input type="file" hidden data-up="' + id + '"></label>' +
      '<label class="btn sm">' + ICON.cam + 'تصوير<input type="file" accept="image/*" capture="environment" hidden data-up="' + id + '"></label></div>';
  }
  function bindFiles(root) {
    $$('[data-up]', root).forEach(function (inp) {
      inp.onchange = function () {
        var f = inp.files[0]; if (!f) return;
        if (f.size > 15 * 1024 * 1024) return toast('الملف أكبر من 15 ميجا', true);
        var id = inp.dataset.up, d = S.session.Data;
        var target = id === 's' ? (d.files = d.files || []) : (d.reviews[+id.slice(1)].files = d.reviews[+id.slice(1)].files || []);
        toast('جارٍ رفع الملف…');
        var rd = new FileReader();
        rd.onload = function () {
          var b64 = String(rd.result).split(',')[1];
          api('uploadFile', { projectId: S.session.ProjectID, sessionId: S.session.SessionID, name: f.name, mimeType: f.type, base64: b64 }).then(function (res) {
            target.push({ name: res.name, url: res.url, at: res.at }); markDirty(); saveDraftNow();
            var row = inp.closest('[data-files]'); var a = h('<a class="pill" target="_blank" rel="noopener"></a>'); a.href = res.url; a.textContent = res.name; row.insertBefore(a, row.firstChild);
            toast(res.demo ? 'في النسخة التجريبية الملف مش بيترفع فعليًا' : 'اترفع الملف');
          }).catch(fail);
        };
        rd.readAsDataURL(f);
      };
    });
  }

  /* save */
  function markDirty() {
    S.dirty = true; $('#saveState') && ($('#saveState').textContent = 'فيه تعديلات لسه ما اتحفظتش…');
    clearTimeout(S.saveTimer); S.saveTimer = setTimeout(function () { saveDraftNow(); }, 4000);
  }
  function saveDraftNow(manual) {
    if (!S.session || S.session.Status === 'saved') return Promise.resolve();
    clearTimeout(S.saveTimer);
    if (!S.dirty && !manual) return Promise.resolve();
    var s = S.session;
    return api('saveDraft', { sessionId: s.SessionID, data: s.Data, durationSec: timerSecs(), mentorId: S.me.MentorID || s.MentorID }).then(function (r) {
      S.dirty = false; s.UpdatedAt = r.savedAt;
      if ($('#saveState')) $('#saveState').textContent = 'آخر حفظ للمسودة: ' + fmtDate(r.savedAt);
      if (manual) toast('اتحفظت المسودة');
    }).catch(function (e) { if ($('#saveState')) $('#saveState').textContent = 'المسودة ما اتحفظتش، هنحاول تاني'; if (manual) fail(e); });
  }
  function validate() {
    var d = S.session.Data, no = Number(S.session.SessionNo), miss = [];
    if (no === 1 && !String(d.description || '').trim()) miss.push('وصف المشروع');
    d.reviews.forEach(function (r) { if (!r.status) miss.push('حالة مهمة «' + r.name + '»'); });
    if (no > 1 && !String(d.changed || '').trim()) miss.push('ما الذي تغيّر منذ الجلسة السابقة');
    return miss;
  }
  function finalize(print) {
    var miss = validate();
    if (miss.length) return modal('يلزم استكمال ما يلي قبل الحفظ', '<ul>' + miss.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>');
    var s = S.session;
    $('#btnSave').disabled = $('#btnSavePrint').disabled = true;
    api('finalizeSession', { sessionId: s.SessionID, data: s.Data, durationSec: timerSecs(), mentorId: S.me.MentorID || s.MentorID, print: print }).then(function () {
      toast(print ? 'اتحفظت الجلسة واتبعت طلب الطباعة' : 'اتحفظت الجلسة');
      S.session.Status = 'saved'; S.dirty = false; stopTimer();
      var keep = { s: S.session, p: S.project.project };
      S.session = null; S.view = 'projects';
      reload().then(function () {
        render();
        modal('الجلسة اتحفظت', '<p>تحب تطبع ورقة الجلسة دلوقتي؟</p><div class="row"><button class="btn primary" id="pNow">' + ICON.print + 'طباعة</button><button class="btn" data-x>لاحقًا</button></div>',
          function (el, close) { $('#pNow', el).onclick = function () { close(); printSessions([keep]); }; });
      });
    }).catch(function (e) { fail(e); $('#btnSave').disabled = $('#btnSavePrint').disabled = false; });
  }

  /* timer */
  function startTimer(base) {
    stopTimer(); S.timerBase = base || 0; S.timerStart = Date.now();
    var el = $('#timer'); el.classList.remove('hidden');
    tick(); S.timerInt = setInterval(tick, 1000);
    if (!startTimer._drag) { startTimer._drag = true; dragTimer(el); }
  }
  function timerSecs() { return S.timerStart ? S.timerBase + Math.floor((Date.now() - S.timerStart) / 1000) : S.timerBase; }
  function tick() {
    var t = timerSecs(), hh = Math.floor(t / 3600), mm = Math.floor(t % 3600 / 60), ss = t % 60, p = function (n) { return (n < 10 ? '0' : '') + n; };
    $('#timerVal').textContent = (hh ? hh + ':' : '') + p(mm) + ':' + p(ss);
    var el = $('#timer'); el.classList.toggle('t30', t >= 1800 && t < 3600); el.classList.toggle('t60', t >= 3600);
    if (t % 20 === 0 && S.me && S.me.MentorID && !DEMO) checkAlerts();
    if (t % 20 === 0 && DEMO && S.me && S.me.MentorID) checkAlerts();
  }
  function stopTimer() { clearInterval(S.timerInt); S.timerInt = null; S.timerStart = 0; $('#timer').classList.add('hidden'); }
  function dragTimer(el) {
    var sx, sy, ox, oy, on = false;
    el.addEventListener('pointerdown', function (e) { on = true; sx = e.clientX; sy = e.clientY; var r = el.getBoundingClientRect(); ox = r.left; oy = r.top; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', function (e) { if (!on) return; el.style.left = (ox + e.clientX - sx) + 'px'; el.style.top = (oy + e.clientY - sy) + 'px'; });
    el.addEventListener('pointerup', function () { on = false; });
  }
  function checkAlerts() {
    api('getAlerts', { mentorId: S.me.MentorID }).then(function (list) {
      list.forEach(function (a) {
        var el = $('#timer'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
        if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
        if (a.Message) toast('تنبيه من المنسق: ' + a.Message);
        api('ackAlert', { alertId: a.AlertID });
      });
    }).catch(function () {});
  }

  /* ---------------- profile ---------------- */
  function showProfile(pid) {
    api('getProject', { projectId: pid }).then(function (pr) {
      var p = pr.project, prof = p.Profile || {};
      var saved = pr.sessions.filter(function (s) { return s.Status === 'saved'; });
      var kp = lastKpis(pr, 1e9);
      var files = [];
      pr.sessions.forEach(function (s) { var d = s.Data || {}; (d.files || []).concat.apply(d.files || [], (d.reviews || []).map(function (r) { return r.files || []; })).forEach(function (f) { files.push({ f: f, s: s.SessionNo }); }); });
      modal(p.OwnerName,
        '<div class="small muted">' + esc(p.ProjectID) + ' · ' + esc(p.ProjectName || '') + ' · ' + esc(p.ProjectType || '') + (p.Round ? ' · ' + esc(p.Round) : '') + '</div>' +
        '<div class="small">المنتور: <b>' + esc(mentorName(p.MentorID)) + '</b>' + (p.CoachID ? ' · المدرب: <b>' + esc(mentorName(p.CoachID)) + '</b>' : '') + (p.Phone ? ' · ' + esc(p.Phone) : '') + (p.Address ? ' · ' + esc(p.Address) : '') + '</div>' +
        (prof.description ? '<h3>وصف المشروع</h3><p>' + esc(prof.description) + '</p>' : '') +
        (kp.length ? '<h3>آخر أرقام</h3><table class="t">' + kp.map(function (k) { var K = kpi(k.id) || { name: k.id, unit: '' }; return '<tr><td>' + esc(K.name) + '</td><td>' + esc(k.value) + ' ' + esc(K.unit) + '</td></tr>'; }).join('') + '</table>' : '') +
        '<h3>الجلسات</h3>' + (pr.sessions.map(function (s) {
          var d = s.Data || {};
          return '<details class="col"><summary>الجلسة ' + s.SessionNo + ' · ' + esc(mentorName(s.MentorID)) + ' · ' + fmtDate(s.SavedAt || s.UpdatedAt) + ' ' + (s.Status === 'saved' ? '<span class="pill ok">محفوظة</span>' : '<span class="pill warn">مسودة</span>') + '</summary>' +
            (d.newTasks && d.newTasks.length ? '<b>المهام:</b> ' + d.newTasks.map(function (t) { return esc(t.name); }).join('، ') + '<br>' : '') +
            (d.newRoutines && d.newRoutines.length ? '<b>الروتينات:</b> ' + d.newRoutines.map(function (t) { return esc(t.name); }).join('، ') + '<br>' : '') +
            (d.reviews && d.reviews.length ? '<b>متابعة:</b> ' + d.reviews.map(function (r) { return esc(r.name) + ' (' + esc(r.status || '—') + ')'; }).join('، ') + '<br>' : '') +
            (d.opinion ? '<b>رأي المنتور:</b> ' + esc(d.opinion) : '') +
            (s.Status === 'saved' ? '<div><button class="btn sm" data-ps="' + esc(s.SessionID) + '">' + ICON.print + 'طباعة</button></div>' : '') + '</details>';
        }).join('') || '<p class="muted">لا توجد جلسات بعد.</p>') +
        '<h3>الملفات</h3>' + (files.map(function (x) { return '<a class="pill" target="_blank" rel="noopener" href="' + esc(x.f.url) + '">ج' + x.s + ' · ' + esc(x.f.name) + '</a> '; }).join('') || '<p class="muted small">لا توجد ملفات.</p>') +
        (pr.visits.length ? '<h3>زيارات المدرب</h3>' + pr.visits.map(function (v) { return '<div class="small">' + fmtDate(v.At) + ' · ' + esc(mentorName(v.CoachID)) + ': ' + esc(v.Notes) + '</div>'; }).join('') : ''),
        function (el) {
          $$('[data-ps]', el).forEach(function (b) { b.onclick = function () { var s = pr.sessions.filter(function (x) { return x.SessionID === b.dataset.ps; })[0]; printSessions([{ s: s, p: p }]); }; });
        });
    }).catch(fail);
  }

  /* ---------------- printing ---------------- */
  /* ورقة الجلسة على شكل «خطتك لحد الجلسة الجاية» */
  var DAYS = ['سبت', 'أحد', 'اتنين', 'تلات', 'أربع', 'خميس', 'جمعة'];
  var AR_DIG = function (n) { return String(n).replace(/\d/g, function (x) { return '٠١٢٣٤٥٦٧٨٩'[x]; }); };
  function sheetHead() {
    return '<div class="sh-head"><img class="a" src="img/athar-logo.png" alt="athar">' +
      '<div class="mid"><h1 class="ttl">خطتك لحد الجلسة الجاية</h1><div class="sub">برنامج جذور النمو · تدريب أصحاب المشاريع</div></div>' +
      '<img class="s" src="img/stc-logo.png" alt="Save the Children"></div>';
  }
  function sheetFields(proj, mentor, no) {
    return '<div class="fields"><label>اسم المشروع<span class="fld w">' + esc(proj || '') + '</span></label>' +
      '<label>المنتور<span class="fld m">' + esc(mentor || '') + '</span></label>' +
      '<label>رقم الجلسة<span class="fld n">' + (no ? AR_DIG(no) : '') + '</span></label></div>';
  }
  function cb(big) { return '<span class="cb' + (big ? ' big' : '') + '"></span>'; }
  function tasksTable(list, minRows) {
    var rows = list.slice();
    while (rows.length < minRows) rows.push(null);
    return '<div class="seclbl"><span class="tag">المهام</span><span class="tip">علّم ✓ في المربع الكبير لما المهمة تخلص، وفي الصغير لما تخلص كل خطوة.</span></div>' +
      '<table class="plan"><colgroup><col style="width:9%"><col style="width:5%"><col style="width:28%"><col style="width:36%"><col style="width:22%"></colgroup>' +
      '<tr><th>خلصت</th><th>#</th><th>المهمة</th><th>الخطوات</th><th>الدليل</th></tr>' +
      rows.map(function (t, i) {
        var steps = t && t.steps && t.steps.length ? t.steps : (t ? [] : ['', '', '', '']);
        if (t && !steps.length) steps = [''];
        return '<tr><td class="c">' + cb(true) + '</td><td class="c num">' + AR_DIG(i + 1) + '</td>' +
          '<td class="tn">' + (t ? esc(t.name) : '') + '</td>' +
          '<td class="st">' + steps.map(function (x) { return '<div>' + cb() + '<span>' + esc(x) + '</span></div>'; }).join('') + '</td>' +
          '<td class="ev">' + (t ? esc(t.evidence || '') : '') + '</td></tr>';
      }).join('') + '</table>';
  }
  function routinesTable(list, minRows) {
    var rows = list.slice();
    while (rows.length < minRows) rows.push(null);
    return '<div class="seclbl"><span class="tag">الروتينات</span><span class="tip">علّم ✓ في كل يوم تعمل فيه الروتين.</span></div>' +
      '<table class="plan rt"><colgroup><col style="width:38%"><col style="width:16%">' + DAYS.map(function () { return '<col>'; }).join('') + '</colgroup>' +
      '<tr><th>الروتين</th><th>التكرار</th>' + DAYS.map(function (x) { return '<th class="d">' + x + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) {
        return '<tr><td class="tn">' + (r ? esc(r.name) + (r.steps && r.steps.length ? '<div class="rs">' + r.steps.map(esc).join(' · ') + '</div>' : '') : '') + '</td>' +
          '<td class="c">' + (r ? esc(r.freq || '') : '') + '</td>' + DAYS.map(function () { return '<td class="c">' + cb() + '</td>'; }).join('') + '</tr>';
      }).join('') + '</table>';
  }
  function sheetHtml(s, p) {
    var d = s.Data || {};
    var reviews = d.reviews || [];
    function ev(t) { var L = t.libId && S.data.lib.tasks.filter(function (x) { return x.id === t.libId; })[0]; return (L && (L.evidence || L.output)) || ''; }
    var tasks = (d.newTasks || []).map(function (t) { return { name: t.name, steps: t.steps || [], evidence: ev(t) }; }).concat(reviews.filter(function (r) {
      return r.status && r.status !== 'مكتملة' && ['تم الإنجاز', 'إلغاء لعدم الملاءمة', 'إيقاف مؤقت'].indexOf(r.decision) < 0;
    }).map(function (r) { return { name: r.name + ' (مكمّلة من الجلسة اللي فاتت)', steps: r.steps || [], evidence: '' }; }));
    var routines = (d.newRoutines || []).concat((d.routineReviews || []).filter(function (r) { return !r.stop; }));
    var kp = (d.kpis || []).filter(function (k) { return k.value !== ''; });
    var extra = '';
    if (reviews.length) extra += '<div class="seclbl"><span class="tag">الجلسة اللي فاتت</span></div><table class="plan sm"><tr><th>المهمة</th><th>الحالة</th><th>القرار</th></tr>' +
      reviews.map(function (r) { return '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.status) + '</td><td>' + esc(r.decision) + '</td></tr>'; }).join('') + '</table>';
    if (kp.length) extra += '<div class="seclbl"><span class="tag">أرقام المشروع</span></div><table class="plan sm"><tr><th>الرقم</th><th class="g">القيمة</th></tr>' +
      kp.map(function (k) { var K = kpi(k.id) || { name: k.id, unit: '' }; return '<tr><td>' + esc(K.name) + '</td><td class="gold">' + esc(k.value) + ' ' + esc(K.unit) + '</td></tr>'; }).join('') + '</table>';
    return '<div class="sheet">' + sheetHead() + sheetFields(p.ProjectName || p.OwnerName, mentorName(s.MentorID), s.SessionNo) +
      tasksTable(tasks, Math.max(3, Math.min(4, tasks.length))) + routinesTable(routines, Math.max(3, routines.length)) + extra +
      '<div class="sign"><div>توقيع صاحب المشروع: ............................</div><div>توقيع المنتور: ............................</div></div>' +
      '<img class="deco" src="img/heart-kids.png" alt=""></div>';
  }
  function printSessions(list) {
    var html = list.map(function (x) { return sheetHtml(x.s, x.p); }).join('');
    $('#print').innerHTML = html;
    modal('معاينة الورقة (' + list.length + ')', '<div class="row" style="margin-bottom:8px"><button class="btn primary" id="doPrint">' + ICON.print + 'طباعة</button></div><div style="border:1px solid var(--line);padding:12px;max-height:70vh;overflow:auto">' + html + '</div>',
      function (el) { $('#doPrint', el).onclick = function () { $('#print').innerHTML = html; try { window.print(); } catch (e) { toast('الطباعة مش متاحة هنا', true); } }; });
  }
  function printBlank() {
    $('#print').innerHTML = '<div class="sheet">' + sheetHead() + sheetFields('', '', '') + tasksTable([], 4) + routinesTable([], 5) +
      '<img class="deco" src="img/heart-kids.png" alt=""></div>';
    var html = $('#print').innerHTML;
    modal('نموذج فارغ للطباعة', '<div class="row" style="margin-bottom:8px"><button class="btn primary" id="doPrint">' + ICON.print + 'طباعة</button></div><div style="border:1px solid var(--line);padding:12px;max-height:70vh;overflow:auto">' + html + '</div>',
      function (el) { $('#doPrint', el).onclick = function () { $('#print').innerHTML = html; try { window.print(); } catch (e) { toast('الطباعة مش متاحة هنا', true); } }; });
  }

  /* ---------------- records ---------------- */
  function viewRecords() {
    var app = $('#app'); app.innerHTML = '<div class="loading">جارٍ التحميل…</div>';
    api('allSessions').then(function (all) {
      var mineOnly = S.me.Role !== 'admin';
      var rows = all.filter(function (s) { return !mineOnly || s.MentorID === S.me.MentorID; });
      rows.sort(function (a, b) { return String(b.SavedAt && b.Status === 'saved' ? b.UpdatedAt : b.UpdatedAt).localeCompare(String(a.UpdatedAt)); });
      var pending = rows.filter(function (s) { return s.PrintRequested && !s.PrintedAt; });
      app.innerHTML = (pending.length ? '<div class="banner"><b>' + pending.length + ' طلب طباعة جديد</b> <button class="btn sm primary" id="printPending">' + ICON.print + 'طباعة الكل وتعليمها مطبوعة</button></div>' : '') +
        '<div class="card"><div class="row"><h2 class="grow" style="margin:0">السجلات (' + rows.length + ')</h2>' +
        '<select id="fs" style="width:auto">' + opts([{ v: 'saved', l: 'محفوظة' }, { v: 'draft', l: 'مسودات' }, { v: 'print', l: 'طلبات طباعة' }], '', 'الكل') + '</select>' +
        '<input type="search" id="q" placeholder="بحث" style="max-width:240px"><button class="btn sm" id="printSel">' + ICON.print + 'طباعة المحدد</button></div>' +
        '<div style="overflow:auto;max-height:70vh;margin-top:8px"><table class="t"><thead><tr><th></th><th>صاحب المشروع</th><th>الجلسة</th><th>المنتور</th><th>الحالة</th><th>آخر حفظ</th><th>المدة</th><th>الطباعة</th><th></th></tr></thead><tbody id="tb"></tbody></table></div></div>';
      function draw() {
        var f = $('#fs').value, q = $('#q').value.trim();
        $('#tb').innerHTML = rows.filter(function (s) {
          var p = projectById(s.ProjectID) || {};
          return (!f || (f === 'print' ? s.PrintRequested && !s.PrintedAt : s.Status === f)) && (!q || ((p.OwnerName || '') + s.SessionID + mentorName(s.MentorID)).indexOf(q) >= 0);
        }).map(function (s) {
          var p = projectById(s.ProjectID) || {};
          return '<tr><td><input type="checkbox" value="' + esc(s.SessionID) + '"' + (s.Status === 'saved' ? '' : ' disabled') + '></td><td>' + esc(p.OwnerName || s.ProjectID) + '</td><td>' + s.SessionNo + '</td><td>' + esc(mentorName(s.MentorID)) + '</td>' +
            '<td>' + (s.Status === 'saved' ? '<span class="pill ok">محفوظة</span>' : '<span class="pill warn">مسودة</span>') + '</td><td>' + fmtDate(s.UpdatedAt) + '</td><td>' + Math.round((s.DurationSec || 0) / 60) + ' د</td>' +
            '<td>' + (s.PrintRequested ? (s.PrintedAt ? '<span class="pill ok">اتطبعت</span>' : '<span class="pill bad">مطلوبة</span>') : '') + '</td>' +
            '<td>' + (s.Status === 'saved' ? '<button class="btn sm" data-pr="' + esc(s.SessionID) + '">' + ICON.print + '</button>' : '') +
            (S.me.Role === 'admin' && s.Status === 'draft' ? '<button class="btn sm" data-close="' + esc(s.SessionID) + '">حفظ</button><button class="btn sm danger" data-rm="' + esc(s.SessionID) + '">حذف</button>' : '') + '</td></tr>';
        }).join('');
        $$('[data-pr]').forEach(function (b) { b.onclick = function () { doPrint([b.dataset.pr]); }; });
        $$('[data-close]').forEach(function (b) { b.onclick = function () { api('closeDraft', { sessionId: b.dataset.close }).then(function () { toast('اتحفظت'); viewRecords(); }).catch(fail); }; });
        $$('[data-rm]').forEach(function (b) { b.onclick = function () { confirmBox('حذف المسودة نهائيًا؟').then(function (y) { if (y) api('closeDraft', { sessionId: b.dataset.rm, remove: true }).then(function () { toast('اتحذفت'); viewRecords(); }).catch(fail); }); }; });
      }
      function doPrint(ids) {
        var list = ids.map(function (id) { var s = all.filter(function (x) { return x.SessionID === id; })[0]; return { s: s, p: projectById(s.ProjectID) || { OwnerName: s.ProjectID } }; });
        printSessions(list);
        var req = list.filter(function (x) { return x.s.PrintRequested && !x.s.PrintedAt; }).map(function (x) { return x.s.SessionID; });
        if (req.length) api('markPrinted', { sessionIds: req }).then(function () { list.forEach(function (x) { x.s.PrintedAt = 'now'; }); });
      }
      $('#fs').onchange = draw; $('#q').oninput = draw; draw();
      $('#printSel').onclick = function () { var ids = $$('#tb input:checked').map(function (c) { return c.value; }); if (!ids.length) return toast('اختار جلسات الأول', true); doPrint(ids); };
      if ($('#printPending')) $('#printPending').onclick = function () { doPrint(pending.map(function (s) { return s.SessionID; })); setTimeout(viewRecords, 1500); };
    }).catch(fail);
  }

  /* ---------------- dashboard ---------------- */
  function viewDash() {
    var app = $('#app'); app.innerHTML = '<div class="loading">جارٍ حساب المؤشرات…</div>';
    api('allSessions').then(function (all) {
      var mentorF = S.me.Role === 'admin' ? '' : S.me.MentorID;
      app.innerHTML = '<div class="card"><div class="row"><h2 class="grow" style="margin:0">لوحة المؤشرات</h2>' +
        (S.me.Role === 'admin' ? '<select id="dm" style="width:auto">' + opts(S.data.mentors.filter(function (m) { return m.Role !== 'coach'; }).map(function (m) { return { v: m.MentorID, l: m.Name }; }), '', 'كل المنتورز') + '</select>' : '') +
        '<select id="dr" style="width:auto">' + opts(uniq(S.data.projects.map(function (p) { return p.Round; })), '', 'كل الدورات') + '</select></div></div><div id="dash"></div>';
      function draw() {
        var m = $('#dm') ? $('#dm').value : mentorF, rd = $('#dr').value;
        var projs = S.data.projects.filter(function (p) { return (!m || p.MentorID === m) && (!rd || p.Round === rd); });
        var ids = {}; projs.forEach(function (p) { ids[p.ProjectID] = p; });
        var ss = all.filter(function (s) { return ids[s.ProjectID] && s.Status === 'saved'; });
        var reviews = [], tasksNew = 0, routinesNew = 0, dur = [], buckets = { 'مكتملة': [], 'مكتملة جزئيًا': [], 'قيد التنفيذ': [], 'لم تبدأ': [], 'متعثرة': [] }, carried = [], reasons = {}, probs = {};
        ss.forEach(function (s) {
          var d = s.Data || {}, p = ids[s.ProjectID];
          tasksNew += (d.newTasks || []).length; routinesNew += (d.newRoutines || []).length;
          if (s.DurationSec) dur.push(+s.DurationSec);
          if (d.problem) probs[d.problem] = (probs[d.problem] || 0) + 1;
          (d.reviews || []).forEach(function (r) {
            reviews.push(r);
            var item = { owner: p.OwnerName, task: r.name, no: s.SessionNo, mentor: mentorName(s.MentorID) };
            if (buckets[r.status]) buckets[r.status].push(item);
            if (r.decision === 'ترحيل بموعد جديد') carried.push(item);
            if (r.reason) reasons[r.reason] = (reasons[r.reason] || 0) + 1;
          });
        });
        var done = buckets['مكتملة'].length, rate = reviews.length ? Math.round(done / reviews.length * 100) : 0;
        var rr = []; ss.forEach(function (s) { ((s.Data || {}).routineReviews || []).forEach(function (r) { if (r.done) rr.push(r.done); }); });
        var adh = rr.length ? Math.round(rr.filter(function (x) { return x === 'ملتزم دائمًا'; }).length / rr.length * 100) : 0;
        var avg = dur.length ? Math.round(dur.reduce(function (a, b) { return a + b; }, 0) / dur.length / 60) : 0;
        var stats = [
          ['المشروعات', projs.length, null], ['الجلسات المحفوظة', ss.length, null], ['المهام الجديدة', tasksNew, null], ['الروتينات الجديدة', routinesNew, null],
          ['معدل إنجاز المهام', rate + '%', 'مكتملة'], ['المهام المتعثرة', buckets['متعثرة'].length, 'متعثرة'], ['لم تبدأ', buckets['لم تبدأ'].length, 'لم تبدأ'],
          ['مكتملة جزئيًا', buckets['مكتملة جزئيًا'].length, 'مكتملة جزئيًا'], ['المترحّلة', carried.length, '__carried'], ['الالتزام بالروتين', adh + '%', null], ['متوسط مدة الجلسة', avg + ' د', null]
        ];
        // KPI change per project
        var change = [];
        projs.forEach(function (p) {
          var series = {};
          all.filter(function (s) { return s.ProjectID === p.ProjectID && s.Status === 'saved'; }).sort(function (a, b) { return a.SessionNo - b.SessionNo; }).forEach(function (s) {
            ((s.Data || {}).kpis || []).forEach(function (k) { var v = parseFloat(String(k.value).replace(/[,٬]/g, '')); if (!isNaN(v)) (series[k.id] = series[k.id] || []).push(v); });
          });
          Object.keys(series).forEach(function (id) { var a = series[id]; if (a.length >= 2) change.push({ p: p, id: id, first: a[0], last: a[a.length - 1], series: a }); });
        });
        $('#dash').innerHTML = '<div class="card"><h2>جودة عملية المنتورينج</h2><div class="stat">' + stats.map(function (x) {
          return '<div class="s" data-b="' + (x[2] || '') + '"><span class="muted small">' + x[0] + '</span><b>' + x[1] + '</b></div>';
        }).join('') + '</div><div id="drill"></div></div>' +
          '<div class="card"><h2>أكثر أسباب عدم الإنجاز</h2>' + topList(reasons) + '<h2 style="margin-top:14px">أكثر المشكلات اختيارًا</h2>' +
          topList(probs, function (id) { return (S.data.lib.problems.filter(function (x) { return x.id === id; })[0] || {}).name || id; }) + '</div>' +
          '<div class="card"><h2>تغيّر أداء المشروعات</h2><div class="hint">بيظهر لما يكون للمؤشر رقمين أو أكتر في جلسات مختلفة.</div>' +
          (change.length ? groupBy(change, function (c) { return c.p.ProjectID; }).map(function (g) {
            return '<details class="col"><summary>' + esc(g[0].p.OwnerName) + ' <span class="small muted">(' + g.length + ' مؤشر)</span></summary><table class="t">' + g.map(function (c) {
              var K = kpi(c.id) || { name: c.id, unit: '', dir: '' }; var up = c.last > c.first, good = K.dir === 'أقل أفضل' ? !up : up;
              return '<tr><td>' + esc(K.name) + '</td><td>' + c.first + ' ← ' + c.last + ' ' + esc(K.unit) + '</td><td>' + spark(c.series) + '</td><td>' + (c.last === c.first ? '<span class="pill">ثابت</span>' : '<span class="pill ' + (good ? 'ok' : 'bad') + '">' + (up ? '▲' : '▼') + ' ' + pct(c.first, c.last) + '</span>') + '</td></tr>';
            }).join('') + '</table></details>';
          }).join('') : '<p class="muted">لا توجد بيانات كافية بعد.</p>') + '</div>';
        $$('[data-b]', $('#dash')).forEach(function (b) {
          b.onclick = function () {
            var k = b.dataset.b; if (!k) return;
            var list = k === '__carried' ? carried : buckets[k];
            $('#drill').innerHTML = '<h3>' + esc(b.querySelector('span').textContent) + '</h3><table class="t"><tr><th>صاحب المشروع</th><th>المهمة</th><th>الجلسة</th><th>المنتور</th></tr>' +
              list.map(function (x) { return '<tr><td>' + esc(x.owner) + '</td><td>' + esc(x.task) + '</td><td>' + x.no + '</td><td>' + esc(x.mentor) + '</td></tr>'; }).join('') + '</table>';
          };
        });
      }
      if ($('#dm')) $('#dm').onchange = draw; $('#dr').onchange = draw; draw();
    }).catch(fail);
  }
  function uniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }).sort(); }
  function groupBy(a, f) { var m = {}, o = []; a.forEach(function (x) { var k = f(x); if (!m[k]) { m[k] = []; o.push(m[k]); } m[k].push(x); }); return o; }
  function pct(a, b) { return a ? Math.round((b - a) / Math.abs(a) * 100) + '%' : ''; }
  function topList(obj, nameFn) {
    var k = Object.keys(obj).sort(function (a, b) { return obj[b] - obj[a]; }).slice(0, 8);
    return k.length ? '<table class="t">' + k.map(function (x) { return '<tr><td>' + esc(nameFn ? nameFn(x) : x) + '</td><td>' + obj[x] + '</td></tr>'; }).join('') + '</table>' : '<p class="muted small">لا توجد بيانات.</p>';
  }
  function spark(a) {
    var w = 80, hgt = 22, mn = Math.min.apply(0, a), mx = Math.max.apply(0, a), r = mx - mn || 1;
    var pts = a.map(function (v, i) { return (a.length === 1 ? w / 2 : i * w / (a.length - 1)).toFixed(1) + ',' + (hgt - 2 - (v - mn) / r * (hgt - 4)).toFixed(1); }).join(' ');
    return '<svg width="' + w + '" height="' + hgt + '" style="transform:scaleX(-1)"><polyline fill="none" stroke="#c8102e" stroke-width="2" points="' + pts + '"/></svg>';
  }

  /* ---------------- coach ---------------- */
  function viewCoach() {
    var list = myProjects();
    $('#app').innerHTML = '<div class="card"><div class="row"><h2 class="grow" style="margin:0">مشروعاتي (' + list.length + ')</h2><button class="btn sm" id="pw">' + (S.me.HasPassword ? 'تغيير كلمة السر' : 'عمل كلمة سر') + '</button></div>' +
      (S.me.HasPassword ? '' : '<div class="hint">اسمك بيفتح من غير كلمة سر. اعمل كلمة سر علشان محدش يدخل باسمك.</div>') + '</div>' +
      '<div class="cards">' + list.map(function (p) {
        return '<div class="pcard"><div class="nm">' + esc(p.OwnerName) + '</div><div class="small muted">' + esc(p.ProjectID) + ' · ' + esc(p.ProjectName || p.ProjectType || '') + ' · المنتور: ' + esc(mentorName(p.MentorID)) + '</div>' +
          '<div class="acts"><button class="btn sm primary" data-visit="' + esc(p.ProjectID) + '">' + ICON.plus + 'تسجيل زيارة</button><button class="btn sm" data-prof="' + esc(p.ProjectID) + '">' + ICON.user + 'البروفايل</button></div></div>';
      }).join('') + '</div>';
    $$('[data-prof]').forEach(function (b) { b.onclick = function () { showProfile(b.dataset.prof); }; });
    $$('[data-visit]').forEach(function (b) {
      b.onclick = function () {
        modal('تسجيل زيارة', '<label class="f">ملاحظات الزيارة</label><textarea id="vn"></textarea><div class="row" style="margin-top:10px"><button class="btn primary" id="vok">حفظ</button></div>', function (el, close) {
          $('#vok', el).onclick = function () { api('addCoachVisit', { projectId: b.dataset.visit, mentorId: S.me.MentorID, notes: $('#vn', el).value }).then(function () { close(); toast('اتسجلت الزيارة'); }).catch(fail); };
        });
      };
    });
    $('#pw').onclick = function () {
      modal('كلمة السر', (S.me.HasPassword ? '<label class="f">كلمة السر الحالية</label><input type="password" id="op">' : '') +
        '<label class="f">كلمة السر الجديدة</label><input type="password" id="np"><label class="f">تأكيد</label><input type="password" id="np2"><div class="row" style="margin-top:10px"><button class="btn primary" id="pok">حفظ</button></div>',
        function (el, close) {
          $('#pok', el).onclick = function () {
            if ($('#np', el).value !== $('#np2', el).value) return toast('كلمتين السر مش زي بعض', true);
            api('setOwnPassword', { mentorId: S.me.MentorID, oldPassword: $('#op', el) ? $('#op', el).value : '', newPassword: $('#np', el).value })
              .then(function () { close(); toast('اتحفظت كلمة السر'); return reload(); }).then(render).catch(fail);
          };
        });
    };
  }

  /* ---------------- advanced ---------------- */
  function viewAdvanced() {
    var app = $('#app');
    var mentors = S.data.mentors;
    app.innerHTML =
      '<div class="card"><h2>نقل المشروعات</h2><div class="grid3">' +
      '<div><label class="f">من المنتور</label><select id="tFrom">' + opts(mentors.filter(function (m) { return m.Role !== 'coach'; }).map(function (m) { return { v: m.MentorID, l: m.Name }; }), '', 'كل المنتورز') + '</select></div>' +
      '<div><label class="f">إلى المنتور</label><select id="tTo">' + opts(mentors.filter(function (m) { return m.Role !== 'coach'; }).map(function (m) { return { v: m.MentorID, l: m.Name }; }), '') + '<option value="__new">+ منتور جديد</option></select></div>' +
      '<div><label class="f">بحث</label><input type="search" id="tQ"></div></div><div id="tList" style="max-height:300px;overflow:auto;margin-top:8px"></div>' +
      '<div class="row" style="margin-top:8px"><button class="btn primary" id="tGo">نقل المحدد</button><span class="hint">النقل بيغيّر المنتور المسؤول بس. الجلسات القديمة بتفضل بأسامي المنتورز اللي عملوها.</span></div></div>' +

      '<div class="card"><h2>المنتورز والمدربين</h2><table class="t"><tr><th>الاسم</th><th>الصفة</th><th>المشروعات</th><th>كلمة سر</th><th></th></tr>' + mentors.map(function (m) {
        var n = S.data.projects.filter(function (p) { return p.MentorID === m.MentorID || p.CoachID === m.MentorID; }).length;
        return '<tr><td>' + esc(m.Name) + (m.Active === 'لا' ? ' <span class="pill">موقوف</span>' : '') + '</td><td>' + (m.Role === 'coach' ? 'مدرّب' : 'موجّه') + '</td><td>' + n + '</td><td>' + (m.HasPassword ? 'بكلمة سر' : 'من غير') + '</td>' +
          '<td><button class="btn sm" data-em="' + esc(m.MentorID) + '">' + ICON.edit + '</button> <button class="btn sm" data-al="' + esc(m.MentorID) + '" title="تنبيه بالوقت">تنبيه</button></td></tr>';
      }).join('') + '</table><div class="row" style="margin-top:8px"><button class="btn" id="addM">' + ICON.plus + 'إضافة منتور</button><button class="btn" id="addC">' + ICON.plus + 'إضافة مدرّب</button></div></div>' +

      '<div class="card"><h2>إضافة مشروعات (رفع شيت)</h2><p class="small muted">نزّل التيمبلت، املاه في Excel أو Google Sheets، واحفظه CSV، وارفعه هنا. لو كتبت كود مشروع موجود هيتحدث بدل ما يتكرر. أسماء المنتورز والمدربين الجديدة بتتضاف لوحدها.</p>' +
      '<div class="row"><button class="btn" id="tpl">تنزيل التيمبلت (CSV)</button><label class="btn primary">رفع ملف CSV<input type="file" accept=".csv,text/csv" hidden id="csv"></label></div><div id="impRes"></div></div>' +

      '<div class="card"><h2>الإعدادات</h2><div class="row"><button class="btn" id="chPw">تغيير كلمة سر الوضع المتقدم</button><button class="btn" id="hist">سجل كل الحركات</button>' +
      (DEMO ? '<button class="btn danger" id="resetDemo">مسح بيانات النسخة التجريبية</button>' : '') + '</div></div>';

    function drawT() {
      var f = $('#tFrom').value, q = $('#tQ').value.trim();
      $('#tList').innerHTML = '<table class="t">' + S.data.projects.filter(function (p) { return (!f || p.MentorID === f) && (!q || (p.OwnerName + p.ProjectID).indexOf(q) >= 0); }).map(function (p) {
        return '<tr><td><input type="checkbox" value="' + esc(p.ProjectID) + '"></td><td>' + esc(p.OwnerName) + '</td><td>' + esc(p.ProjectID) + '</td><td>' + esc(mentorName(p.MentorID)) + '</td></tr>';
      }).join('') + '</table>';
    }
    $('#tFrom').onchange = drawT; $('#tQ').oninput = drawT; drawT();
    $('#tGo').onclick = function () {
      var ids = $$('#tList input:checked').map(function (c) { return c.value; }); var to = $('#tTo').value;
      if (!ids.length || !to) return toast('اختار المشروعات والمنتور', true);
      var go = function (name) {
        api('moveProjects', { projectIds: ids, toMentorId: to === '__new' ? '' : to, newMentorName: name || '' }).then(function (r) {
          toast('اتنقل ' + r.moved.length + ' مشروع'); return reload();
        }).then(render).catch(fail);
      };
      if (to === '__new') ask('منتور جديد', 'اسم المنتور الجديد').then(function (n) { if (n) go(n); }); else confirmBox('نقل ' + ids.length + ' مشروع إلى ' + mentorName(to) + '؟').then(function (y) { if (y) go(); });
    };
    $$('[data-em]').forEach(function (b) {
      b.onclick = function () {
        var m = mentors.filter(function (x) { return x.MentorID === b.dataset.em; })[0];
        modal('تعديل', '<label class="f">الاسم</label><input type="text" id="en" value="' + esc(m.Name) + '"><label class="f"><input type="checkbox" id="ea"' + (m.Active !== 'لا' ? ' checked' : '') + '> نشط</label>' +
          (m.HasPassword ? '<label class="f"><input type="checkbox" id="er"> مسح كلمة السر</label>' : '') + '<div class="row" style="margin-top:10px"><button class="btn primary" id="eok">حفظ</button></div>',
          function (el, close) {
            $('#eok', el).onclick = function () {
              api('saveMentor', { mentor: { MentorID: m.MentorID, Name: $('#en', el).value, Role: m.Role, Active: $('#ea', el).checked, resetPassword: $('#er', el) && $('#er', el).checked } })
                .then(function () { close(); return reload(); }).then(render).catch(fail);
            };
          });
      };
    });
    $$('[data-al]').forEach(function (b) {
      b.onclick = function () {
        modal('تنبيه ' + mentorName(b.dataset.al) + ' بالوقت', '<label class="f">رسالة (اختياري)</label><input type="text" id="am" placeholder="مثلًا: الجلسة عدّت ساعة">' +
          '<div class="row" style="margin-top:10px"><button class="btn primary" id="aok">إرسال تنبيه</button><button class="btn" id="avib">اهتزاز التايمر بس (من غير رسالة)</button></div>',
          function (el, close) {
            function send(msg) { api('alertMentor', { mentorId: b.dataset.al, message: msg }).then(function () { close(); toast('اتبعت التنبيه، هيوصل خلال 20 ثانية'); }).catch(fail); }
            $('#aok', el).onclick = function () { send($('#am', el).value); }; $('#avib', el).onclick = function () { send(''); };
          });
      };
    });
    function addPerson(role) { ask(role === 'coach' ? 'إضافة مدرّب' : 'إضافة منتور', 'الاسم').then(function (n) { if (n) api('saveMentor', { mentor: { Name: n, Role: role } }).then(function () { toast('اتضاف'); return reload(); }).then(render).catch(fail); }); }
    $('#addM').onclick = function () { addPerson('mentor'); }; $('#addC').onclick = function () { addPerson('coach'); };
    var COLS = ['ProjectID', 'OwnerName', 'ProjectName', 'ProjectType', 'Round', 'Phone', 'Address', 'MentorName', 'CoachName'];
    var COLS_AR = ['كود المشروع (اختياري)', 'اسم صاحب المشروع', 'اسم المشروع', 'نوع المشروع', 'الدورة', 'التليفون', 'العنوان', 'اسم المنتور', 'اسم المدرب'];
    $('#tpl').onclick = function () {
      var csv = '\ufeff' + COLS_AR.join(',') + '\n' + ',مثال: سعاد محمد,محل ملابس,ملابس وتفصيل,R1,,القرية,' + (mentors[0] ? mentors[0].Name : '') + ',\n';
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'r4g-projects-template.csv'; a.click();
    };
    $('#csv').onchange = function () {
      var f = this.files[0]; if (!f) return;
      f.text().then(function (txt) {
        var rows = parseCsv(txt.replace(/^\ufeff/, '')); rows.shift();
        var objs = rows.filter(function (r) { return r.some(Boolean); }).map(function (r) { var o = {}; COLS.forEach(function (c, i) { o[c] = (r[i] || '').trim(); }); return o; })
          .filter(function (o) { return o.OwnerName && o.OwnerName.indexOf('مثال') !== 0; });
        if (!objs.length) return toast('الملف فاضي', true);
        confirmBox('هيتضاف/يتحدث ' + objs.length + ' مشروع. تكمل؟').then(function (y) {
          if (y) api('importProjects', { rows: objs }).then(function (r) { $('#impRes').innerHTML = '<p class="pill ok">اتضاف ' + r.added + ' واتحدث ' + r.updated + '</p>'; return reload(); }).then(function () { toast('تم'); }).catch(fail);
        });
      });
    };
    $('#chPw').onclick = function () {
      ask('كلمة سر جديدة', 'كلمة سر الوضع المتقدم الجديدة', 'password').then(function (np) {
        if (!np) return; api('setAdminPassword', { newPassword: np }).then(function () { S.admin = np; sessionStorage.setItem(LS.adm, np); toast('اتغيرت كلمة السر'); }).catch(fail);
      });
    };
    $('#hist').onclick = function () {
      api('history', {}).then(function (h) {
        modal('سجل الحركات', '<div style="max-height:65vh;overflow:auto"><table class="t"><tr><th>الوقت</th><th>مين</th><th>الحركة</th><th>المشروع</th><th>الجلسة</th></tr>' +
          h.map(function (x) { return '<tr><td>' + fmtDate(x.At) + '</td><td>' + esc(x.Who === 'advanced' ? 'الوضع المتقدم' : mentorName(x.Who)) + '</td><td>' + esc(x.Action) + '</td><td>' + esc((projectById(x.ProjectID) || {}).OwnerName || x.ProjectID) + '</td><td>' + esc(x.SessionID) + '</td></tr>'; }).join('') + '</table></div>');
      }).catch(fail);
    };
    if ($('#resetDemo')) $('#resetDemo').onclick = function () { confirmBox('مسح كل البيانات التجريبية؟').then(function (y) { if (y) { window.R4G_DEMO.reset(); location.reload(); } }); };
  }
  function parseCsv(t) {
    var rows = [], row = [], cur = '', q = false;
    for (var i = 0; i < t.length; i++) {
      var c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true; else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += c;
    }
    if (cur || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }

  /* reports (bug reports from mentors) */
  function viewReports() {
    var app = $('#app'); app.innerHTML = '<div class="loading">جارٍ التحميل…</div>';
    api('listReports', {}).then(function (list) {
      app.innerHTML = '<div class="card"><h2>بلاغات المنتورز (' + list.length + ')</h2>' + (list.map(function (r) {
        return '<div class="task"><div class="row"><b class="grow">' + esc(mentorName(r.MentorID)) + '</b><span class="pill ' + (r.Status === 'جديد' ? 'bad' : 'ok') + '">' + esc(r.Status) + '</span><span class="small muted">' + esc(r.ReportID) + ' · ' + fmtDate(r.At) + '</span></div>' +
          '<div>' + esc(r.Message) + '</div><div class="small muted">الشاشة: ' + esc(r.Screen) + (r.Details && r.Details.session ? ' · الجلسة: ' + esc(r.Details.session) : '') + (r.Details && r.Details.ua ? ' · ' + esc(r.Details.ua) : '') + '</div>' +
          (r.Reply ? '<div class="small"><b>الرد:</b> ' + esc(r.Reply) + '</div>' : '') +
          '<div class="row" style="margin-top:6px"><input type="text" placeholder="الرد على المنتور" data-rp="' + esc(r.ReportID) + '"><button class="btn sm" data-rs="' + esc(r.ReportID) + '">حفظ الرد</button></div></div>';
      }).join('') || '<p class="muted">لا توجد بلاغات.</p>') + '</div>';
      $$('[data-rs]').forEach(function (b) { b.onclick = function () { api('replyReport', { reportId: b.dataset.rs, reply: $('[data-rp="' + b.dataset.rs + '"]').value }).then(function () { toast('اتحفظ'); viewReports(); }).catch(fail); }; });
    }).catch(fail);
  }

  $('#reportBtn').onclick = function () {
    modal('الإبلاغ عن مشكلة', '<label class="f">إيه اللي حصل؟</label><textarea id="rpm"></textarea><div class="row" style="margin-top:10px"><button class="btn primary" id="rpok">إرسال</button></div>', function (el, close) {
      $('#rpok', el).onclick = function () {
        api('reportProblem', { mentorId: S.me ? S.me.MentorID : '', screen: S.view, message: $('#rpm', el).value,
          details: { session: S.session ? S.session.SessionID : '', ua: navigator.userAgent.slice(0, 120), screen: innerWidth + '×' + innerHeight } })
          .then(function (r) { close(); toast('اتبعت البلاغ ' + r.id); }).catch(fail);
      };
    });
  };
  window.addEventListener('beforeunload', function (e) { if (S.dirty) { saveDraftNow(); e.preventDefault(); e.returnValue = ''; } });

  /* ---------------- boot ---------------- */
  if (CFG.PROGRAM_NAME) $('#appSub').textContent = CFG.PROGRAM_NAME;
  reload().then(function () {
    // Always ask for the name on a fresh visit, so nobody works under another mentor's name by mistake.
    var adm = sessionStorage.getItem(LS.adm), who = sessionStorage.getItem(LS.who);
    if (adm) { S.me = { MentorID: '', Name: 'الوضع المتقدم', Role: 'admin' }; S.view = 'adv'; }
    else if (who) { S.me = S.data.mentors.filter(function (m) { return m.MentorID === who; })[0] || null; if (S.me) S.view = S.me.Role === 'coach' ? 'coach' : 'projects'; }
    render();
  }).catch(function (e) {
    $('#app').innerHTML = '<div class="card"><h2>تعذّر الاتصال بالخادم</h2><p>' + esc(e.message) + '</p><button class="btn" onclick="location.reload()">إعادة المحاولة</button></div>';
  });
})();
