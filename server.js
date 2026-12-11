const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = Number(process.env.PORT || 8088);
const HOST = process.env.HOST || '0.0.0.0';
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, 'data');
const BACKUP_DIR = path.join(DATA_DIR, 'backups');
const DB_FILE = path.join(DATA_DIR, 'database.json');
const CRON_SECRET = process.env.CRON_SECRET || '';

const MONTH_NAMES = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
fs.mkdirSync(BACKUP_DIR, { recursive: true });

function readDatabase() {
  try { return fs.existsSync(DB_FILE) ? JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) : null; }
  catch (err) { console.error('[DB] Gagal membaca database.json:', err.message); return null; }
}
function writeDatabaseAtomic(data) {
  const tmpFile = DB_FILE + '.tmp';
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}
function createDailyBackup(data, dateISO) {
  try {
    const backupPath = path.join(BACKUP_DIR, 'db-' + dateISO + '.json');
    if (!fs.existsSync(backupPath)) {
      fs.writeFileSync(backupPath, JSON.stringify(data, null, 2), 'utf8');
      const files = fs.readdirSync(BACKUP_DIR).filter(f => f.startsWith('db-') && f.endsWith('.json')).sort().reverse();
      files.slice(14).forEach(oldFile => fs.unlinkSync(path.join(BACKUP_DIR, oldFile)));
    }
  } catch (err) { console.error('[BACKUP] Gagal:', err.message); }
}
function getArmbianSystemInfo() {
  let cpuTempC = null;
  try {
    const raw = Number(fs.readFileSync('/sys/class/thermal/thermal_zone0/temp', 'utf8').trim());
    if (!Number.isNaN(raw) && raw > 0) cpuTempC = Number((raw > 1000 ? raw / 1000 : raw).toFixed(1));
  } catch (e) {}
  const totalMemMB = Math.round(os.totalmem() / 1024 / 1024);
  const usedMemMB = Math.max(0, totalMemMB - Math.round(os.freemem() / 1024 / 1024));
  const memPercent = totalMemMB ? Math.round((usedMemMB / totalMemMB) * 100) : 0;
  const upSec = Math.floor(os.uptime());
  const uptimeText = Math.floor(upSec / 86400) + 'h ' + Math.floor((upSec % 86400) / 3600) + 'j ' + Math.floor((upSec % 3600) / 60) + 'm';
  let lanIp = '127.0.0.1';
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) { for (const net of nets[name] || []) { if (net.family === 'IPv4' && !net.internal) { lanIp = net.address; break; } } }
  let backupCount = 0;
  try { backupCount = fs.readdirSync(BACKUP_DIR).filter(f => f.startsWith('db-') && f.endsWith('.json')).length; } catch (e) {}
  return { hostname: os.hostname(), platform: os.platform() + ' (' + os.arch() + ')', nodeVersion: process.version, lanIp, port: PORT, cpuTempC, usedMemMB, totalMemMB, memPercent, loadAvg1m: Number((os.loadavg()[0] || 0).toFixed(2)), uptimeText, backupCount, dbInitialized: fs.existsSync(DB_FILE) };
}
function getNowParts(timezone = 'Asia/Makassar') {
  const full = new Intl.DateTimeFormat('sv-SE', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date());
  const [datePart, timePart] = full.split(' ');
  const [year, month, day] = datePart.split('-').map(Number);
  return { datePart, timePart, full, year, month, day };
}
function formatRupiah(num) { return 'Rp ' + (Number(num) || 0).toLocaleString('id-ID'); }
function formatDateIndo(iso) { if (!iso) return '-'; const p = String(iso).split(' ')[0].split('-'); return p.length === 3 ? (parseInt(p[2], 10) + ' ' + (MONTH_NAMES[parseInt(p[1], 10) - 1] || p[1]) + ' ' + p[0]) : iso; }
function formatPeriodName(m, y) { return MONTH_NAMES[(Number(m) || 1) - 1] + ' ' + y; }
function normalizeWhatsApp(phone) { let c = String(phone || '').replace(/\D/g, ''); if (c.startsWith('0')) c = '62' + c.slice(1); else if (c.startsWith('8')) c = '62' + c; return c; }
function diffDaysISO(fromISO, toISO) { return Math.round((new Date(toISO + 'T00:00:00Z') - new Date(fromISO + 'T00:00:00Z')) / 86400000); }
function parseTemplate(body, map) { return String(body || '').replace(/\{([a-z_]+)\}/g, (m, k) => (map[k] !== undefined ? map[k] : m)); }
function buildVarMap(db, inv, cus, pkg) {
  return { nama: cus?.name || 'Pelanggan', id_pelanggan: cus?.id || '-', paket: pkg?.name || '-', tagihan: formatRupiah(inv.totalAmount), jatuh_tempo: formatDateIndo(inv.dueDate), bulan: formatPeriodName(inv.month, inv.year), status: inv.status || '-', invoice_id: inv.id || '-', metode_bayar: inv.paymentMethod || '-', tanggal_bayar: inv.paidAt || '-', nomor_rekening: db.settings?.bankInfo || '-', nama_isp: db.settings?.ispName || 'ALTRA-BILLING' };
}
function pushLog(db, channel, target, status, response, timestamp) {
  if (!Array.isArray(db.logs)) db.logs = [];
  db.logs.unshift({ id: 'LOG-CRON-' + Date.now() + '-' + Math.floor(100 + Math.random() * 900), timestamp, channel, target, status, response: String(response || '').slice(0, 250) });
  if (db.logs.length > 60) db.logs.length = 60;
}
async function sendWhatsAppServer(db, phone, message, timestamp) {
  const { waEndpoint, waApiKey, waPayloadType } = db.settings || {};
  if (!waEndpoint || !waApiKey) return { ok: false, skipped: true };
  const target = normalizeWhatsApp(phone);
  if (target.length < 10 || target.length > 15) return { ok: false, error: 'Nomor tidak valid' };
  let payload = { target, message };
  if (waPayloadType === 'wablas') payload = { phone: target, message };
  else if (waPayloadType === 'generic') payload = { number: target, message };
  try {
    const res = await fetch(waEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': waApiKey }, body: JSON.stringify(payload) });
    const text = await res.text();
    pushLog(db, 'WhatsApp (Cron)', target, res.ok ? 'Berhasil' : 'Gagal', text || ('HTTP ' + res.status), timestamp);
    return { ok: res.ok };
  } catch (err) { pushLog(db, 'WhatsApp (Cron)', target, 'Gagal', err.message, timestamp); return { ok: false, error: err.message }; }
}
async function sendTelegramServer(db, htmlMessage, timestamp) {
  const { tgBotToken, tgChatId } = db.settings || {};
  if (!tgBotToken || !tgChatId) return { ok: false, skipped: true };
  try {
    const res = await fetch('https://api.telegram.org/bot' + tgBotToken + '/sendMessage', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: tgChatId, text: htmlMessage, parse_mode: 'HTML' }) });
    const data = await res.json();
    const ok = res.ok && data.ok;
    pushLog(db, 'Telegram (Cron)', tgChatId, ok ? 'Berhasil' : 'Gagal', data.description || 'OK', timestamp);
    return { ok };
  } catch (err) { pushLog(db, 'Telegram (Cron)', tgChatId, 'Gagal', err.message, timestamp); return { ok: false, error: err.message }; }
}
async function runDailyCronJob() {
  const db = readDatabase();
  if (!db || !Array.isArray(db.customers) || !Array.isArray(db.invoices)) return { ok: false, message: 'Database belum terinisialisasi.' };
  const now = getNowParts(db.settings?.timezone || 'Asia/Makassar');
  const pad = n => String(n).padStart(2, '0');
  createDailyBackup(db, now.datePart);
  let generatedCount = 0, overdueUpdated = 0, waSentCount = 0, waFailedCount = 0;
  db.customers.filter(c => c.status === 'Aktif').forEach((cus, idx) => {
    const exists = db.invoices.some(inv => inv.customerId === cus.id && Number(inv.month) === now.month && Number(inv.year) === now.year);
    if (exists) return;
    const pkg = (db.packages || []).find(p => p.id === cus.packageId);
    const price = pkg ? Number(pkg.price) : 0;
    const dueDate = now.year + '-' + pad(now.month) + '-' + pad(cus.dueDay || 10);
    db.invoices.unshift({ id: 'INV-' + now.year + pad(now.month) + '-' + Math.floor(1000 + Math.random() * 9000) + '-' + (idx + 1), customerId: cus.id, packageId: cus.packageId, month: now.month, year: now.year, baseAmount: price, extraFee: 0, discount: 0, totalAmount: price, dueDate, status: dueDate < now.datePart ? 'Jatuh Tempo' : 'Belum Bayar', paymentMethod: '', paidAt: '', remindersSent: [], isDummy: false });
    generatedCount++;
  });
  for (const inv of db.invoices) {
    if (inv.status === 'Lunas') continue;
    if (inv.status === 'Belum Bayar' && inv.dueDate < now.datePart) { inv.status = 'Jatuh Tempo'; overdueUpdated++; }
    const cus = db.customers.find(c => c.id === inv.customerId);
    if (!cus) continue;
    const pkg = (db.packages || []).find(p => p.id === inv.packageId);
    const daysLeft = diffDaysISO(now.datePart, inv.dueDate);
    if (!Array.isArray(inv.remindersSent)) inv.remindersSent = [];
    let reminderTag = '', tplCategory = '';
    if (daysLeft === 3) { reminderTag = 'H-3'; tplCategory = 'Pengingat Sebelum Jatuh Tempo'; }
    else if (daysLeft === 0) { reminderTag = 'H-0'; tplCategory = 'Tagihan Jatuh Tempo'; }
    else if (daysLeft === -3) { reminderTag = 'ISOLIR-H+3'; tplCategory = 'Pemberitahuan Isolir Layanan'; cus.status = 'Isolir'; }
    if (reminderTag && !inv.remindersSent.includes(reminderTag)) {
      const tpl = (db.templates || []).find(t => t.channel === 'WhatsApp' && t.category === tplCategory);
      if (tpl) {
        const res = await sendWhatsAppServer(db, cus.phone, parseTemplate(tpl.body, buildVarMap(db, inv, cus, pkg)), now.full);
        if (res.ok) { inv.remindersSent.push(reminderTag); waSentCount++; } else if (!res.skipped) { waFailedCount++; }
        await new Promise(r => setTimeout(r, 1200));
      }
    }
  }
  writeDatabaseAtomic(db);
  const curMonthInvs = db.invoices.filter(i => Number(i.month) === now.month && Number(i.year) === now.year);
  const monthlyIncome = curMonthInvs.filter(i => i.status === 'Lunas').reduce((s, i) => s + Number(i.totalAmount || 0), 0);
  const unpaidInvs = db.invoices.filter(i => i.status !== 'Lunas');
  const totalArrears = unpaidInvs.reduce((s, i) => s + Number(i.totalAmount || 0), 0);
  const tgMsg = '🤖 <b>LAPORAN CRON HARIAN ALTRA-BILLING</b>\n<b>' + (db.settings?.ispName || 'ALTRA-BILLING') + '</b>\nTanggal: ' + formatDateIndo(now.datePart) + ' (' + now.timePart.slice(0, 5) + ')\n━━━━━━━━━━━━━━━━━━\n• Tagihan Baru: <b>' + generatedCount + '</b>\n• Jatuh Tempo Baru: <b>' + overdueUpdated + '</b>\n• WA Terkirim: <b>' + waSentCount + '</b> (Gagal: ' + waFailedCount + ')\n• Pendapatan Bulan Ini: <b>' + formatRupiah(monthlyIncome) + '</b>\n• Total Tunggakan (' + unpaidInvs.length + ' inv): <b>' + formatRupiah(totalArrears) + '</b>\n━━━━━━━━━━━━━━━━━━\n<i>Berjalan otomatis dari STB Armbian.</i>';
  await sendTelegramServer(db, tgMsg, now.full);
  writeDatabaseAtomic(db);
  const result = { ok: true, timestamp: now.full, generatedCount, overdueUpdated, waSentCount, waFailedCount };
  console.log('[CRON] Selesai:', JSON.stringify(result));
  return result;
}
function sendJson(res, code, payload) { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(payload)); }
function readRequestBody(req, maxBytes = 10 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let total = 0; const chunks = [];
    req.on('data', chunk => { total += chunk.length; if (total > maxBytes) { reject(new Error('Payload terlalu besar')); req.destroy(); return; } chunks.push(chunk); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}
const server = http.createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://' + (req.headers.host || 'localhost')).pathname;
  try {
    if (pathname === '/api/health' && req.method === 'GET') return sendJson(res, 200, { ok: true, mode: 'armbian-server', time: new Date().toISOString() });
    if (pathname === '/api/system' && req.method === 'GET') return sendJson(res, 200, { ok: true, system: getArmbianSystemInfo() });
    if (pathname === '/api/db' && req.method === 'GET') { const db = readDatabase(); return sendJson(res, 200, db ? { initialized: true, data: db } : { initialized: false, data: null }); }
    if (pathname === '/api/db' && req.method === 'POST') { const parsed = JSON.parse(await readRequestBody(req)); if (!parsed || !Array.isArray(parsed.customers) || !Array.isArray(parsed.invoices)) return sendJson(res, 400, { ok: false, error: 'Struktur tidak valid' }); writeDatabaseAtomic(parsed); return sendJson(res, 200, { ok: true }); }
    if (pathname === '/api/cron/run' && req.method === 'POST') { if (CRON_SECRET && req.headers['x-cron-secret'] !== CRON_SECRET) return sendJson(res, 401, { ok: false, error: 'Unauthorized' }); return sendJson(res, 200, await runDailyCronJob()); }
    if (pathname === '/' || pathname === '/index.html') {
      const indexFile = fs.existsSync(path.join(ROOT_DIR, 'index.html')) ? path.join(ROOT_DIR, 'index.html') : path.join(ROOT_DIR, 'altra-billing.html');
      if (!fs.existsSync(indexFile)) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('index.html tidak ditemukan.'); }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return fs.createReadStream(indexFile).pipe(res);
    }
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not Found');
  } catch (err) { console.error('[SERVER ERROR]', err.message); sendJson(res, 500, { ok: false, error: err.message }); }
});
server.listen(PORT, HOST, () => { console.log('ALTRA-BILLING Server aktif di http://' + HOST + ':' + PORT); });
