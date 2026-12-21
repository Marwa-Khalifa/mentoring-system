/**
 * R4G Mentoring System — Google Apps Script backend.
 * The spreadsheet this script is bound to is the database.
 * LIB_* tabs hold the library (problems, tasks, routines, KPIs, lists).
 * DB_* tabs are created automatically on first run.
 *
 * Deploy: Deploy > New deployment > Web app
 *   Execute as: Me    Who has access: Anyone
 * Then copy the /exec URL into config.js on the website.
 */

var DB = {
  DB_Mentors:  ['MentorID', 'Name', 'Role', 'Active', 'PassHash', 'CreatedAt'],
  DB_Projects: ['ProjectID', 'OwnerName', 'ProjectName', 'ProjectType', 'Round', 'Phone', 'Address',
                'MentorID', 'CoachID', 'Status', 'Profile', 'CreatedAt', 'UpdatedAt'],
  DB_Sessions: ['SessionID', 'ProjectID', 'SessionNo', 'MentorID', 'Status', 'Data', 'StartedAt',
                'SavedAt', 'DurationSec', 'PrintRequested', 'PrintedAt', 'UpdatedAt'],
  DB_CoachVisits: ['VisitID', 'ProjectID', 'CoachID', 'At', 'Notes'],
  DB_Reports:  ['ReportID', 'At', 'MentorID', 'Screen', 'Message', 'Details', 'Status', 'Reply'],
  DB_History:  ['At', 'Who', 'Action', 'ProjectID', 'SessionID', 'Details'],
  DB_Alerts:   ['AlertID', 'MentorID', 'At', 'Message', 'Seen'],
  DB_Settings: ['Key', 'Value']
};
var FILES_FOLDER_NAME = 'R4G Mentoring - الملفات';

/* ---------------- HTTP ---------------- */

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action) return out_(handle_(p.action, p));
  return out_({ ok: true, app: 'R4G Mentoring API' });
}

function doPost(e) {
  var body = {};
  try { body = JSON.parse(e.postData.contents || '{}'); } catch (err) { return out_({ ok: false, error: 'Bad JSON' }); }
  return out_(handle_(body.action, body));
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

var READ_ACTIONS = { bootstrap: 1, getProject: 1, listSessions: 1, allSessions: 1, getAlerts: 1, ping: 1 };

function handle_(action, req) {
  try {
    var fn = API[action];
    if (!fn) return { ok: false, error: 'Unknown action: ' + action };
    if (READ_ACTIONS[action]) return { ok: true, data: fn(req) };
    var lock = LockService.getScriptLock();
    lock.waitLock(25000);
    try {
      ensureSchema_();
      return { ok: true, data: fn(req) };
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return { ok: false, error: String(err && err.message || err) };
  }
}

/* ---------------- Sheet helpers ---------------- */

var _cache = {};

function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }

function ensureSchema_() {
  var ss = ss_();
  Object.keys(DB).forEach(function (name) {
    var sh = ss.getSheetByName(name);
    if (!sh) {
      sh = ss.insertSheet(name);
      sh.getRange(1, 1, 1, DB[name].length).setValues([DB[name]]).setFontWeight('bold');
      sh.setFrozenRows(1);
      sh.setRightToLeft(true);
    }
  });
  var st = readTable_('DB_Settings');
  if (!st.some(function (r) { return r.Key === 'AdminPassHash'; })) {
    // كلمة السر الأولية للوضع المتقدم محفوظة كـ hash فقط (مش مكتوبة صريحة في الكود)
    appendRow_('DB_Settings', { Key: 'AdminPassHash', Value: INITIAL_ADMIN_HASH });
  }
}

function readTable_(name) {
  if (_cache[name]) return _cache[name];
  var sh = ss_().getSheetByName(name);
  if (!sh) return [];
  var vals = sh.getDataRange().getValues();
  var head = vals[0] || [];
  var rows = [];
  for (var i = 1; i < vals.length; i++) {
    var o = { _row: i + 1 };
    var empty = true;
    for (var c = 0; c < head.length; c++) {
      var v = vals[i][c];
      if (v instanceof Date) v = v.toISOString();
      if (v !== '' && v !== null) empty = false;
      o[head[c]] = v;
    }
    if (!empty) rows.push(o);
  }
  _cache[name] = rows;
  return rows;
}

/** LIB sheets have 2 header rows: Arabic labels, then English keys. */
function readLib_(name) {
  var sh = ss_().getSheetByName(name);
  if (!sh) return [];
  var vals = sh.getDataRange().getDisplayValues();
  var keys = vals[1] || [];
  var rows = [];
  for (var i = 2; i < vals.length; i++) {
    if (!vals[i][0]) continue;
    var o = {};
    for (var c = 0; c < keys.length; c++) if (keys[c]) o[keys[c]] = vals[i][c];
    rows.push(o);
  }
  return rows;
}

function appendRow_(name, obj) {
  var sh = ss_().getSheetByName(name);
  var head = DB[name];
  sh.appendRow(head.map(function (h) { return obj[h] === undefined ? '' : obj[h]; }));
  delete _cache[name];
}

function updateRow_(name, row, obj) {
  var sh = ss_().getSheetByName(name);
  var head = DB[name];
  var cur = sh.getRange(row, 1, 1, head.length).getValues()[0];
  var next = head.map(function (h, i) { return obj.hasOwnProperty(h) ? obj[h] : cur[i]; });
  sh.getRange(row, 1, 1, head.length).setValues([next]);
  delete _cache[name];
}

function deleteRow_(name, row) {
  ss_().getSheetByName(name).deleteRow(row);
  delete _cache[name];
}

function findBy_(name, key, val) {
  var rows = readTable_(name);
  for (var i = 0; i < rows.length; i++) if (String(rows[i][key]) === String(val)) return rows[i];
  return null;
}

function now_() { return Utilities.formatDate(new Date(), 'Africa/Cairo', "yyyy-MM-dd HH:mm:ss"); }

var INITIAL_ADMIN_HASH = '1fa0c9702f3455c36f88fae719d1282e24537f9829d7e3df3637e11573ca5298';

function hash_(s) {
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'r4g:' + String(s), Utilities.Charset.UTF_8);
  return b.map(function (x) { return ('0' + (x & 0xff).toString(16)).slice(-2); }).join('');
}

function nextId_(name, key, prefix, width) {
  var max = 0;
  readTable_(name).forEach(function (r) {
    var m = String(r[key]).match(/(\d+)$/);
    if (m && String(r[key]).indexOf(prefix) === 0) max = Math.max(max, Number(m[1]));
  });
  var n = String(max + 1);
  while (n.length < (width || 3)) n = '0' + n;
  return prefix + n;
}

function log_(who, action, projectId, sessionId, details) {
  appendRow_('DB_History', { At: now_(), Who: who || '', Action: action, ProjectID: projectId || '',
    SessionID: sessionId || '', Details: typeof details === 'string' ? details : JSON.stringify(details || '') });
}

function requireAdmin_(req) {
  var st = findBy_('DB_Settings', 'Key', 'AdminPassHash');
  if (!st || hash_(req.adminPassword || '') !== st.Value) throw new Error('كلمة سر الوضع المتقدم غير صحيحة');
}

function clean_(o) { var c = {}; for (var k in o) if (k !== '_row') c[k] = o[k]; return c; }

/* ---------------- API ---------------- */

var API = {};

API.ping = function () { return { at: now_() }; };

API.bootstrap = function () {
  ensureSchemaReadOnly_();
  var steps = {};
  readLib_('LIB_ActionSteps').forEach(function (s) {
    (steps[s.TaskID] = steps[s.TaskID] || []).push({ no: s.StepNo, title: s.StepTitle, text: s.Instruction });
  });
  var rsteps = {};
  readLib_('LIB_RoutineSteps').forEach(function (s) {
    (rsteps[s.RoutineID] = rsteps[s.RoutineID] || []).push({ no: s.StepNo, title: s.StepTitle, text: s.Instruction });
  });
  var lib = {
    areas: readLib_('LIB_Areas').map(function (a) { return { id: a.AreaID, name: a.AreaName }; }),
    problems: readLib_('LIB_Problems').map(function (p) {
      return { id: p.ProblemID, area: p.AreaID, name: p.ProblemName, symptoms: p.Symptoms, questions: p.DiagnosticQuestions, target: p.TargetResult, kpis: p.KPIIDs };
    }),
    tasks: readLib_('LIB_Actions').filter(function (t) { return t.Active !== 'لا'; }).map(function (t) {
      return { id: t.TaskID, area: t.AreaID, problem: t.ProblemID, name: t.TaskName, purpose: t.Purpose,
        when: t.SelectionConditions, freq: t.FrequencyText, output: t.Deliverable, evidence: t.Evidence,
        summary: t.SummaryEg, review: t.ReviewQuestion, steps: steps[t.TaskID] || [] };
    }),
    routines: readLib_('LIB_Routines').filter(function (r) { return r.Active !== 'لا'; }).map(function (r) {
      return { id: r.RoutineID, area: r.AreaID, problem: r.ProblemID, name: r.RoutineName, purpose: r.Purpose,
        freq: r.FrequencyText, times: r.TimesPerPeriod, summary: r.SummaryEg, paper: r.PaperAlternative, steps: rsteps[r.RoutineID] || [] };
    }),
    kpis: readLib_('LIB_KPIs').map(function (k) {
      return { id: k.KPIID, name: k.KPIName, unit: k.Unit, dir: k.Direction, group: k.Group, def: k.Definition };
    }),
    lists: (function () {
      var l = {};
      readLib_('LIB_Lists').forEach(function (x) { (l[x.ListName] = l[x.ListName] || []).push(x.Value); });
      return l;
    })()
  };
  var mentors = readTable_('DB_Mentors').map(function (m) {
    var c = clean_(m); c.HasPassword = !!m.PassHash; delete c.PassHash; return c;
  });
  var sessions = readTable_('DB_Sessions');
  var stats = {};
  sessions.forEach(function (s) {
    var st = stats[s.ProjectID] = stats[s.ProjectID] || { saved: 0, draft: 0, last: '' };
    if (s.Status === 'saved') st.saved++; else st.draft++;
    var t = s.SavedAt || s.UpdatedAt || '';
    if (t > st.last) st.last = t;
  });
  var projects = readTable_('DB_Projects').map(function (p) {
    var c = clean_(p); c.stats = stats[p.ProjectID] || { saved: 0, draft: 0, last: '' };
    c.Profile = parseJson_(p.Profile, {});
    return c;
  });
  var settings = {};
  readTable_('DB_Settings').forEach(function (r) { if (r.Key !== 'AdminPassHash') settings[r.Key] = r.Value; });
  return { lib: lib, mentors: mentors, projects: projects, settings: settings, serverTime: now_() };
};

function ensureSchemaReadOnly_() {
  var ss = ss_();
  var missing = Object.keys(DB).some(function (n) { return !ss.getSheetByName(n); });
  if (missing) {
    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    try { ensureSchema_(); } finally { lock.releaseLock(); }
  }
}

function parseJson_(s, d) { try { return s ? JSON.parse(s) : d; } catch (e) { return d; } }

function sessionOut_(s) {
  var c = clean_(s); c.Data = parseJson_(s.Data, {}); return c;
}

API.getProject = function (req) {
  var p = findBy_('DB_Projects', 'ProjectID', req.projectId);
  if (!p) throw new Error('المشروع غير موجود');
  var sessions = readTable_('DB_Sessions').filter(function (s) { return s.ProjectID === p.ProjectID; })
    .map(sessionOut_).sort(function (a, b) { return Number(a.SessionNo) - Number(b.SessionNo); });
  var visits = readTable_('DB_CoachVisits').filter(function (v) { return v.ProjectID === p.ProjectID; }).map(clean_);
  var pc = clean_(p); pc.Profile = parseJson_(p.Profile, {});
  return { project: pc, sessions: sessions, visits: visits };
};

API.listSessions = function () {
  return readTable_('DB_Sessions').map(function (s) {
    var d = parseJson_(s.Data, {});
    return { SessionID: s.SessionID, ProjectID: s.ProjectID, SessionNo: s.SessionNo, MentorID: s.MentorID,
      Status: s.Status, StartedAt: s.StartedAt, SavedAt: s.SavedAt, UpdatedAt: s.UpdatedAt,
      DurationSec: s.DurationSec, PrintRequested: s.PrintRequested, PrintedAt: s.PrintedAt,
      empty: isEmptySession_(d) };
  });
};

API.allSessions = function () { return readTable_('DB_Sessions').map(sessionOut_); };

function isEmptySession_(d) {
  if (!d) return true;
  var n = (d.reviews || []).filter(function (r) { return r.status; }).length +
    (d.newTasks || []).length + (d.newRoutines || []).length + (d.kpis || []).length;
  return n === 0 && !d.changed && !d.opinion && !d.problem;
}

/** Start (or resume) the draft for a project's next session. */
API.openSession = function (req) {
  var p = findBy_('DB_Projects', 'ProjectID', req.projectId);
  if (!p) throw new Error('المشروع غير موجود');
  var all = readTable_('DB_Sessions').filter(function (s) { return s.ProjectID === p.ProjectID; });
  var draft = all.filter(function (s) { return s.Status === 'draft'; })[0];
  if (draft) return sessionOut_(draft);
  var no = all.length + 1;
  var id = p.ProjectID + '-S' + (no < 10 ? '0' + no : no);
  var t = now_();
  appendRow_('DB_Sessions', { SessionID: id, ProjectID: p.ProjectID, SessionNo: no, MentorID: req.mentorId,
    Status: 'draft', Data: '{}', StartedAt: t, SavedAt: '', DurationSec: 0, PrintRequested: '', PrintedAt: '', UpdatedAt: t });
  log_(req.mentorId, 'فتح جلسة', p.ProjectID, id, '');
  return sessionOut_(findBy_('DB_Sessions', 'SessionID', id));
};

/** Reopen a saved session for editing. */
API.reopenSession = function (req) {
  var s = findBy_('DB_Sessions', 'SessionID', req.sessionId);
  if (!s) throw new Error('الجلسة غير موجودة');
  updateRow_('DB_Sessions', s._row, { Status: 'draft', UpdatedAt: now_() });
  log_(req.mentorId, 'فتح جلسة محفوظة للتعديل', s.ProjectID, s.SessionID, '');
  return sessionOut_(findBy_('DB_Sessions', 'SessionID', req.sessionId));
};

API.saveDraft = function (req) {
  var s = findBy_('DB_Sessions', 'SessionID', req.sessionId);
  if (!s) throw new Error('الجلسة غير موجودة');
  if (s.Status === 'saved') throw new Error('الجلسة محفوظة بالفعل');
  updateRow_('DB_Sessions', s._row, { Data: JSON.stringify(req.data || {}), DurationSec: req.durationSec || s.DurationSec,
    MentorID: req.mentorId || s.MentorID, UpdatedAt: now_() });
  return { savedAt: now_() };
};

API.finalizeSession = function (req) {
  var s = findBy_('DB_Sessions', 'SessionID', req.sessionId);
  if (!s) throw new Error('الجلسة غير موجودة');
  var t = now_();
  updateRow_('DB_Sessions', s._row, { Data: JSON.stringify(req.data || {}), DurationSec: req.durationSec || s.DurationSec,
    MentorID: req.mentorId || s.MentorID, Status: 'saved', SavedAt: s.SavedAt || t, UpdatedAt: t,
    PrintRequested: req.print ? t : s.PrintRequested });
  if (req.data && req.data.description) {
    var p = findBy_('DB_Projects', 'ProjectID', s.ProjectID);
    var prof = parseJson_(p.Profile, {}); prof.description = req.data.description;
    updateRow_('DB_Projects', p._row, { Profile: JSON.stringify(prof), UpdatedAt: t });
  }
  log_(req.mentorId, req.print ? 'حفظ الجلسة + طلب طباعة' : 'حفظ الجلسة', s.ProjectID, s.SessionID, '');
  refreshLogSheet_();
  return { savedAt: t };
};

API.requestPrint = function (req) {
  var s = findBy_('DB_Sessions', 'SessionID', req.sessionId);
  updateRow_('DB_Sessions', s._row, { PrintRequested: now_(), PrintedAt: '' });
  return true;
};

API.markPrinted = function (req) {
  (req.sessionIds || []).forEach(function (id) {
    var s = findBy_('DB_Sessions', 'SessionID', id);
    if (s) updateRow_('DB_Sessions', s._row, { PrintedAt: now_() });
  });
  return true;
};

API.reportProblem = function (req) {
  var id = nextId_('DB_Reports', 'ReportID', 'RP-', 5);
  appendRow_('DB_Reports', { ReportID: id, At: now_(), MentorID: req.mentorId || '', Screen: req.screen || '',
    Message: req.message || '', Details: JSON.stringify(req.details || {}), Status: 'جديد', Reply: '' });
  return { id: id };
};

API.getAlerts = function (req) {
  return readTable_('DB_Alerts').filter(function (a) { return a.MentorID === req.mentorId && !a.Seen; }).map(clean_);
};

API.ackAlert = function (req) {
  var a = findBy_('DB_Alerts', 'AlertID', req.alertId);
  if (a) updateRow_('DB_Alerts', a._row, { Seen: now_() });
  return true;
};

API.coachLogin = function (req) {
  var m = findBy_('DB_Mentors', 'MentorID', req.mentorId);
  if (!m) throw new Error('الاسم غير موجود');
  if (m.PassHash && hash_(req.password || '') !== m.PassHash) throw new Error('كلمة السر غير صحيحة');
  return true;
};

API.setOwnPassword = function (req) {
  var m = findBy_('DB_Mentors', 'MentorID', req.mentorId);
  if (m.PassHash && hash_(req.oldPassword || '') !== m.PassHash) throw new Error('كلمة السر الحالية غير صحيحة');
  updateRow_('DB_Mentors', m._row, { PassHash: req.newPassword ? hash_(req.newPassword) : '' });
  return true;
};

API.addCoachVisit = function (req) {
  var id = nextId_('DB_CoachVisits', 'VisitID', 'CV-', 5);
  appendRow_('DB_CoachVisits', { VisitID: id, ProjectID: req.projectId, CoachID: req.mentorId, At: now_(), Notes: req.notes || '' });
  return { id: id };
};

API.uploadFile = function (req) {
  var p = findBy_('DB_Projects', 'ProjectID', req.projectId);
  if (!p) throw new Error('المشروع غير موجود');
  var root = folder_(DriveApp.getRootFolder(), FILES_FOLDER_NAME);
  var pf = folder_(root, p.OwnerName + ' (' + p.ProjectID + ')');
  var sf = folder_(pf, req.sessionId || 'عام');
  var blob = Utilities.newBlob(Utilities.base64Decode(req.base64), req.mimeType || 'application/octet-stream', req.name || 'file');
  var f = sf.createFile(blob);
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { id: f.getId(), name: f.getName(), url: f.getUrl(), at: now_() };
};

function folder_(parent, name) {
  var it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

/* ---------- Advanced mode (password protected) ---------- */

API.checkAdmin = function (req) { requireAdmin_(req); return true; };

API.setAdminPassword = function (req) {
  requireAdmin_(req);
  var st = findBy_('DB_Settings', 'Key', 'AdminPassHash');
  updateRow_('DB_Settings', st._row, { Value: hash_(req.newPassword) });
  return true;
};

API.saveMentor = function (req) {
  requireAdmin_(req);
  var m = req.mentor || {};
  if (m.MentorID) {
    var cur = findBy_('DB_Mentors', 'MentorID', m.MentorID);
    var upd = { Name: m.Name, Role: m.Role || cur.Role, Active: m.Active === false ? 'لا' : 'نعم' };
    if (m.resetPassword) upd.PassHash = '';
    updateRow_('DB_Mentors', cur._row, upd);
    log_('advanced', 'تعديل منتور', '', '', m.Name);
    return m.MentorID;
  }
  var prefix = m.Role === 'coach' ? 'C-' : 'M-';
  var id = nextId_('DB_Mentors', 'MentorID', prefix, 3);
  appendRow_('DB_Mentors', { MentorID: id, Name: m.Name, Role: m.Role || 'mentor', Active: 'نعم', PassHash: '', CreatedAt: now_() });
  log_('advanced', 'إضافة ' + (m.Role === 'coach' ? 'مدرب' : 'منتور'), '', '', m.Name);
  return id;
};

/** Bulk add/update projects. rows: [{ProjectID?, OwnerName, ProjectName, ProjectType, Round, Phone, Address, MentorName|MentorID, CoachName|CoachID}] */
API.importProjects = function (req) {
  requireAdmin_(req);
  var mentors = readTable_('DB_Mentors');
  function mid(name, id, role) {
    if (id) return id;
    if (!name) return '';
    var m = mentors.filter(function (x) { return String(x.Name).trim() === String(name).trim(); })[0];
    if (m) return m.MentorID;
    var nid = nextId_('DB_Mentors', 'MentorID', role === 'coach' ? 'C-' : 'M-', 3);
    appendRow_('DB_Mentors', { MentorID: nid, Name: name, Role: role, Active: 'نعم', PassHash: '', CreatedAt: now_() });
    mentors = readTable_('DB_Mentors');
    return nid;
  }
  var added = 0, updated = 0;
  (req.rows || []).forEach(function (r) {
    if (!r.OwnerName) return;
    var t = now_();
    var rec = { OwnerName: r.OwnerName, ProjectName: r.ProjectName || '', ProjectType: r.ProjectType || '', Round: r.Round || '',
      Phone: r.Phone || '', Address: r.Address || '', MentorID: mid(r.MentorName, r.MentorID, 'mentor'),
      CoachID: mid(r.CoachName, r.CoachID, 'coach'), UpdatedAt: t };
    var ex = r.ProjectID ? findBy_('DB_Projects', 'ProjectID', r.ProjectID) : null;
    if (ex) { updateRow_('DB_Projects', ex._row, rec); updated++; }
    else {
      rec.ProjectID = r.ProjectID || nextId_('DB_Projects', 'ProjectID', 'R4G-', 3);
      rec.Status = 'نشط'; rec.Profile = '{}'; rec.CreatedAt = t;
      appendRow_('DB_Projects', rec); added++;
    }
  });
  log_('advanced', 'استيراد مشروعات', '', '', { added: added, updated: updated });
  return { added: added, updated: updated };
};

API.updateProject = function (req) {
  requireAdmin_(req);
  var p = findBy_('DB_Projects', 'ProjectID', req.project.ProjectID);
  var upd = {};
  ['OwnerName', 'ProjectName', 'ProjectType', 'Round', 'Phone', 'Address', 'Status', 'CoachID'].forEach(function (k) {
    if (req.project[k] !== undefined) upd[k] = req.project[k];
  });
  if (req.project.Profile) upd.Profile = JSON.stringify(req.project.Profile);
  upd.UpdatedAt = now_();
  updateRow_('DB_Projects', p._row, upd);
  log_('advanced', 'تعديل بيانات مشروع', p.ProjectID, '', upd);
  return true;
};

/** Move projects to another mentor (only the responsible mentor changes; old sessions keep their mentor). */
API.moveProjects = function (req) {
  requireAdmin_(req);
  var to = req.toMentorId;
  if (!to && req.newMentorName) to = API.saveMentor({ adminPassword: req.adminPassword, mentor: { Name: req.newMentorName, Role: 'mentor' } });
  var moved = [];
  (req.projectIds || []).forEach(function (id) {
    var p = findBy_('DB_Projects', 'ProjectID', id);
    if (!p) return;
    var from = p.MentorID;
    updateRow_('DB_Projects', p._row, { MentorID: to, UpdatedAt: now_() });
    readTable_('DB_Sessions').filter(function (s) { return s.ProjectID === id && s.Status === 'draft'; }).forEach(function (s) {
      updateRow_('DB_Sessions', s._row, { MentorID: to });
    });
    log_('advanced', 'نقل مشروع', id, '', { from: from, to: to });
    moved.push(id);
  });
  return { moved: moved, toMentorId: to };
};

API.closeDraft = function (req) {
  requireAdmin_(req);
  var s = findBy_('DB_Sessions', 'SessionID', req.sessionId);
  if (!s) throw new Error('الجلسة غير موجودة');
  if (req.remove) {
    deleteRow_('DB_Sessions', s._row);
    log_('advanced', 'حذف جلسة', s.ProjectID, s.SessionID, '');
  } else {
    var t = now_();
    updateRow_('DB_Sessions', s._row, { Status: 'saved', SavedAt: s.SavedAt || t, UpdatedAt: t });
    log_('advanced', 'حفظ جلسة من المنسق', s.ProjectID, s.SessionID, '');
  }
  refreshLogSheet_();
  return true;
};

API.listReports = function (req) {
  requireAdmin_(req);
  return readTable_('DB_Reports').map(function (r) { var c = clean_(r); c.Details = parseJson_(r.Details, {}); return c; }).reverse();
};

API.replyReport = function (req) {
  requireAdmin_(req);
  var r = findBy_('DB_Reports', 'ReportID', req.reportId);
  updateRow_('DB_Reports', r._row, { Status: req.status || 'تم الرد', Reply: req.reply || '' });
  return true;
};

API.alertMentor = function (req) {
  requireAdmin_(req);
  var id = nextId_('DB_Alerts', 'AlertID', 'AL-', 5);
  appendRow_('DB_Alerts', { AlertID: id, MentorID: req.mentorId, At: now_(), Message: req.message || '', Seen: '' });
  return { id: id };
};

API.history = function (req) {
  requireAdmin_(req);
  return readTable_('DB_History').filter(function (h) { return !req.projectId || h.ProjectID === req.projectId; }).map(clean_).reverse().slice(0, 500);
};

/* ---------- Coordinator sheet ---------- */

/** Rebuilds a readable "سجل الجلسات" tab the coordinator can follow without opening the site. */
function refreshLogSheet_() {
  var ss = ss_();
  var sh = ss.getSheetByName('سجل الجلسات') || ss.insertSheet('سجل الجلسات', 0);
  sh.setRightToLeft(true);
  var mentors = {}; readTable_('DB_Mentors').forEach(function (m) { mentors[m.MentorID] = m.Name; });
  var projects = {}; readTable_('DB_Projects').forEach(function (p) { projects[p.ProjectID] = p; });
  var rows = [['الكود', 'صاحب المشروع', 'الدورة', 'المنتور الحالي', 'الجلسة', 'منتور الجلسة', 'الحالة', 'آخر حفظ',
    'المدة (دقيقة)', 'المهام الجديدة', 'الروتينات', 'المهام المكتملة من السابقة', 'رأي المنتور']];
  readTable_('DB_Sessions').slice().sort(function (a, b) {
    return String(b.SavedAt || b.UpdatedAt).localeCompare(String(a.SavedAt || a.UpdatedAt));
  }).forEach(function (s) {
    var p = projects[s.ProjectID] || {};
    var d = parseJson_(s.Data, {});
    rows.push([s.ProjectID, p.OwnerName || '', p.Round || '', mentors[p.MentorID] || '', Number(s.SessionNo),
      mentors[s.MentorID] || '', s.Status === 'saved' ? 'محفوظة' : 'مسودة', s.SavedAt || s.UpdatedAt,
      Math.round(Number(s.DurationSec || 0) / 60),
      (d.newTasks || []).map(function (t) { return t.name; }).join('، '),
      (d.newRoutines || []).map(function (t) { return t.name; }).join('، '),
      (d.reviews || []).filter(function (r) { return r.status === 'مكتملة'; }).length + ' / ' + (d.reviews || []).length,
      d.opinion || '']);
  });
  sh.clearContents();
  sh.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  sh.getRange(1, 1, 1, rows[0].length).setFontWeight('bold').setBackground('#e8f0e3');
  sh.setFrozenRows(1);
}

/** Run once from the editor to create tabs and see the default admin password. */
function setup() {
  ensureSchema_();
  refreshLogSheet_();
  Logger.log('Ready. Advanced-mode password is the one agreed with the program team (change it from the site if needed).');
}
