/**
 * 抹茶代購地圖：雲端同步（Google Apps Script）
 * 用法：在 Google 試算表 → 擴充功能 → Apps Script，把這整段貼上取代原本內容，
 * 再「部署 → 新增部署作業 → 網頁應用程式」，執行身分選「我」，存取權選「所有人」。
 *
 * 資料存在這個指令碼的屬性裡；工作表「購買清單」是給人看的，每次同步會自動重寫。
 */
const LIST_SHEET = '購買清單';

function doGet() {
  return out_(load_());
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const merged = merge_(load_(), body.state || {});
    PropertiesService.getScriptProperties().setProperty('state', JSON.stringify(merged));
    if (body.meta) writeList_(merged, body.meta, body.budgetDefault);
    return out_(merged);
  } finally {
    lock.releaseLock();
  }
}

function load_() {
  const raw = PropertiesService.getScriptProperties().getProperty('state');
  try { return raw ? JSON.parse(raw) : { b: {}, p: {}, g: null }; } catch (err) { return { b: {}, p: {}, g: null }; }
}

// 每個欄位取時間比較新的那一筆
function merge_(a, b) {
  const o = { b: Object.assign({}, a.b), p: Object.assign({}, a.p), g: a.g || null };
  ['b', 'p'].forEach(function (f) {
    const src = b[f] || {};
    Object.keys(src).forEach(function (k) {
      if (src[k] && typeof src[k].t === 'number' && (!o[f][k] || src[k].t > o[f][k].t)) o[f][k] = src[k];
    });
  });
  if (b.g && typeof b.g.t === 'number' && (!o.g || b.g.t > o.g.t)) o.g = b.g;
  return o;
}

function writeList_(s, meta, budgetDefault) {
  const ss = SpreadsheetApp.getActive();
  if (!ss) return;
  const sh = ss.getSheetByName(LIST_SHEET) || ss.insertSheet(LIST_SHEET, 0);
  const rows = Object.keys(s.b).filter(function (k) { return s.b[k].v && meta[k]; })
    .sort(function (x, y) { return s.b[x].t - s.b[y].t; })
    .map(function (k) {
      const m = meta[k], p = s.p[k] && s.p[k].v != null ? s.p[k].v : (m.ref != null ? m.ref : '');
      return [new Date(s.b[k].t), m.shop, m.item, m.size || '', p];
    });
  const spent = rows.reduce(function (n, r) { return n + (Number(r[4]) || 0); }, 0);
  const budget = s.g ? s.g.v : (budgetDefault || 0);
  sh.clear();
  sh.getRange(1, 1, 1, 5).setValues([['購買時間', '店家', '品項', '尺寸', '實付金額（¥）']]).setFontWeight('bold');
  if (rows.length) {
    sh.getRange(2, 1, rows.length, 5).setValues(rows);
    sh.getRange(2, 1, rows.length, 1).setNumberFormat('m/d hh:mm');
  }
  const r = rows.length + 3;
  sh.getRange(r, 4, 3, 2).setValues([['已花', spent], ['預算上限', budget], ['剩餘', budget - spent]]).setFontWeight('bold');
  sh.getRange(r + 4, 1).setValue('最後同步：' + Utilities.formatDate(new Date(), 'Asia/Tokyo', 'M/d HH:mm') + '（日本時間）');
  sh.autoResizeColumns(1, 5);
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
