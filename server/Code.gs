/**
 * Khelum session planner: sync server.
 *
 * Runs as a Google Apps Script web app bound to a Google Sheet.
 * Coaches' phones send their profile, groups and sessions here; the head coach
 * reads everything back for the dashboard. The Sheet doubles as a readable record.
 *
 * Setup (once): see server/SETUP.md. In short: paste this file into
 * Extensions > Apps Script of a new Google Sheet, run `setup`, then
 * Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 */

var SHEETS = {
  Coaches: ['id', 'name', 'role', 'centre', 'phone', 'updatedAt', 'json'],
  Groups: ['id', 'coachId', 'coachName', 'name', 'venue', 'age', 'days', 'time', 'players', 'deleted', 'updatedAt', 'json'],
  Sessions: ['id', 'coachId', 'coachName', 'groupId', 'groupName', 'date', 'status', 'age', 'topic', 'theme', 'minutes',
             'activities', 'attended', 'squad', 'notes', 'deleted', 'updatedAt', 'json']
};

/** Run once from the editor: creates the tabs and the two access codes. */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(SHEETS).forEach(function (name) {
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    sh.getRange(1, 1, 1, SHEETS[name].length).setValues([SHEETS[name]]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange(1, 1, sh.getMaxRows(), SHEETS[name].length).setNumberFormat('@'); // keep dates and codes as plain text
  });
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('TEAM_KEY')) props.setProperty('TEAM_KEY', code_());
  if (!props.getProperty('HEAD_KEY')) props.setProperty('HEAD_KEY', code_());
  Logger.log('Team code (give to every coach): ' + props.getProperty('TEAM_KEY'));
  Logger.log('Head coach code (keep private): ' + props.getProperty('HEAD_KEY'));
}

/** Shows the two codes again if you lose them. */
function showCodes() {
  var props = PropertiesService.getScriptProperties();
  Logger.log('Team code: ' + props.getProperty('TEAM_KEY'));
  Logger.log('Head coach code: ' + props.getProperty('HEAD_KEY'));
}

function code_() {
  var c = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', s = '';
  for (var i = 0; i < 8; i++) s += c.charAt(Math.floor(Math.random() * c.length));
  return s;
}

function doGet() {
  return json_({ ok: true, service: 'Khelum sync', time: new Date().toISOString() });
}

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    var props = PropertiesService.getScriptProperties();
    var team = props.getProperty('TEAM_KEY'), head = props.getProperty('HEAD_KEY');
    if (!team) return json_({ ok: false, error: 'Server not set up: run setup in Apps Script' });

    if (body.action === 'team') {
      if (!head || body.key !== head) return json_({ ok: false, error: 'Wrong head coach code' });
      return json_({ ok: true, serverTime: new Date().toISOString(),
        coaches: readAll_('Coaches'), groups: readAll_('Groups'), sessions: readAll_('Sessions') });
    }

    if (body.key !== team && body.key !== head) return json_({ ok: false, error: 'Wrong team code' });

    if (body.action === 'restore') {
      var coach = readAll_('Coaches').filter(function (c) { return c.id === body.coachId; })[0] || null;
      return json_({ ok: true, serverTime: new Date().toISOString(), coach: coach,
        groups: readAll_('Groups', body.coachId), sessions: readAll_('Sessions', body.coachId) });
    }

    if (body.action === 'sync') {
      var c = body.coach;
      if (!c || !c.id) return json_({ ok: false, error: 'Missing coach profile' });
      var serverTime = new Date().toISOString();
      var lock = LockService.getScriptLock();
      lock.waitLock(20000);
      try {
        upsert_('Coaches', [c], function (r) { return [r.id, r.name, r.role, r.centre, r.phone, r.updatedAt, JSON.stringify(r)]; });
        var groupNames = {};
        (body.groups || []).forEach(function (g) { g.coachId = c.id; });
        upsert_('Groups', body.groups || [], function (g) {
          return [g.id, g.coachId, c.name, g.name, g.venue || '', g.age, (g.days || []).map(function (d) { return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d]; }).join(' '), g.time || '',
                  (g.players || []).length, !!g.deleted, g.updatedAt, JSON.stringify(g)];
        });
        readAll_('Groups', c.id).forEach(function (g) { groupNames[g.id] = g.name; });
        (body.sessions || []).forEach(function (s) { s.coachId = c.id; });
        upsert_('Sessions', body.sessions || [], function (s) {
          var p = s.plan || {}, att = s.attendance || {};
          var acts = [].concat(p.warm || [], p.core || []).map(function (x) { return x.title || x.id; }).join(', ');
          var mins = [].concat(p.warm || [], p.core || []).reduce(function (t, x) { return t + (x.min || 0); }, 0) + (p.refMin || 0) + (p.closeMin || 0);
          var attended = Object.keys(att).filter(function (k) { return att[k]; }).length;
          return [s.id, s.coachId, c.name, s.groupId || '', groupNames[s.groupId] || '', s.date, s.status, p.age || '', p.topic || '',
                  p.theme || '', mins, acts, attended, s.squad || '', s.notes || '', !!s.deleted, s.updatedAt, JSON.stringify(s)];
        });
      } finally {
        lock.releaseLock();
      }
      var since = body.since || '';
      var mine = function (r) { return (r.updatedAt || '') > since; };
      return json_({ ok: true, serverTime: serverTime,
        groups: readAll_('Groups', c.id).filter(mine), sessions: readAll_('Sessions', c.id).filter(mine) });
    }
    return json_({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

/** Insert or update rows by id; keeps the newer record (by updatedAt). */
function upsert_(name, records, toRow) {
  if (!records.length) return;
  var sh = sheet_(name), cols = SHEETS[name];
  var idCol = 0, jsonCol = cols.indexOf('json');
  var last = sh.getLastRow();
  var existing = last > 1 ? sh.getRange(2, 1, last - 1, cols.length).getValues() : [];
  var index = {};
  // compare times from the stored JSON: Sheets may turn the updatedAt cell into a date value
  existing.forEach(function (row, i) {
    var upd = '';
    try { upd = JSON.parse(row[jsonCol]).updatedAt || ''; } catch (e) {}
    index[String(row[idCol])] = { row: i + 2, upd: upd };
  });
  var appends = [];
  records.forEach(function (r) {
    if (!r || !r.id) return;
    var row = toRow(r), at = index[r.id];
    if (!at) { appends.push(row); index[r.id] = { row: -1, upd: r.updatedAt }; }
    else if (String(r.updatedAt || '') >= at.upd) sh.getRange(at.row, 1, 1, cols.length).setValues([row]);
  });
  if (appends.length) sh.getRange(sh.getLastRow() + 1, 1, appends.length, cols.length).setValues(appends);
}

/** All records of a tab (parsed from the json column), optionally for one coach. */
function readAll_(name, coachId) {
  var sh = sheet_(name), cols = SHEETS[name], last = sh.getLastRow();
  if (last < 2) return [];
  var jc = cols.indexOf('json'), cc = cols.indexOf('coachId');
  return sh.getRange(2, 1, last - 1, cols.length).getValues()
    .filter(function (row) { return !coachId || cc < 0 || String(row[cc]) === coachId; })
    .map(function (row) { try { return JSON.parse(row[jc]); } catch (e) { return null; } })
    .filter(function (r) { return r; });
}

function sheet_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) { setup(); sh = ss.getSheetByName(name); }
  return sh;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
