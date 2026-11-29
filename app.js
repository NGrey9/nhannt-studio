const SAMPLE_CSV = `order_id,date,customer,email,amount,status
ord-1001,2026-11-01, alice nguyen ,ALICE@EXAMPLE.COM,$99.00,Paid
ORD-1001,2026-11-01,Alice Nguyen,alice@example.com,$99.00,Paid
ord-1002,02/11/2026,bob smith,bob@corp.io,€120.00,paid
ord-1003,2026-11-05,david tran,invalid-email,$85.00,paid
ord-1004,Nov 10 2026,emma wilson,emma@agency.net,£140.00,Pending
ord-1005,2026-11-12,grace pham,grace@studio.vn,1250000 VND,paid`;

const RATES = { USD: 1.0, EUR: 1.08, GBP: 1.27, VND: 0.00004 };

const rawEl = document.getElementById('rawInput');
const outEl = document.getElementById('cleanOutput');
const runBtn = document.getElementById('runDemoBtn');

if (rawEl) {
  rawEl.textContent = SAMPLE_CSV;
}

function parseAmount(raw) {
  let currency = 'USD';
  if (raw.includes('€') || raw.toUpperCase().includes('EUR')) currency = 'EUR';
  else if (raw.includes('£') || raw.toUpperCase().includes('GBP')) currency = 'GBP';
  else if (raw.toUpperCase().includes('VND')) currency = 'VND';
  const num = parseFloat(raw.replace(/[^0-9.]/g, ''));
  return { amount: Number.isFinite(num) ? num : null, currency };
}

function runDemoCleaner() {
  const lines = SAMPLE_CSV.trim().split('\n').slice(1);
  const seen = new Set();
  const clean = [];
  const anomalies = [];

  lines.forEach((line, idx) => {
    const [rawId, rawDate, rawName, rawEmail, rawAmount, rawStatus] = line.split(',');
    const id = rawId.trim().toUpperCase();
    const email = rawEmail.trim().toLowerCase();

    if (seen.has(id)) {
      anomalies.push({ row: idx + 2, id, reason: 'Duplicate order_id' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      anomalies.push({ row: idx + 2, id, reason: `Invalid email (${email})` });
      return;
    }

    const { amount, currency } = parseAmount(rawAmount);
    const totalUsd = Number((amount * RATES[currency]).toFixed(2));
    seen.add(id);
    clean.push({
      order_id: id,
      customer: rawName.trim().replace(/\s+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      email,
      currency,
      total_usd: totalUsd,
      status: rawStatus.trim().toLowerCase(),
    });
  });

  const totalRevenue = Number(clean.reduce((s, r) => s + r.total_usd, 0).toFixed(2));
  const report = {
    valid_orders: clean.length,
    anomalies_flagged: anomalies.length,
    total_revenue_usd: totalRevenue,
    anomalies,
    cleaned_sample: clean,
  };

  outEl.textContent = JSON.stringify(report, null, 2);
}

if (runBtn) {
  runBtn.addEventListener('click', runDemoCleaner);
}
