/**
 * nhannt Studio — Google Sheets Automated Lead CRM & Webhook Sync (Demo 2)
 * ------------------------------------------------------------------------
 * Paste into Extensions -> Apps Script inside any Google Sheet.
 * Features:
 *  - Custom menu ("nhannt Automation") inside Google Sheets
 *  - Instant lead scoring & priority tagging (Hot / Warm / Standard)
 *  - Automated follow-up status check & daily summary email
 *  - JSON Webhook receiver (doPost) for website / n8n / Zapier forms
 */

const SHEET_NAME = 'Leads';
const HEADERS = [
  'Timestamp',
  'Lead ID',
  'Name',
  'Email',
  'Company',
  'Budget (USD)',
  'Source',
  'Priority',
  'Status',
  'Notes',
];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('nhannt Automation')
    .addItem('1. Initialize Leads Sheet', 'initializeLeadsSheet')
    .addItem('2. Recalculate Lead Priorities', 'recalculateAllPriorities')
    .addItem('3. Send Daily Pipeline Summary', 'sendDailySummaryEmail')
    .addToUi();
}

function initializeLeadsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  sheet.getRange(1, 1, 1, HEADERS.length)
    .setFontWeight('bold')
    .setBackground('#0F172A')
    .setFontColor('#FFFFFF');
  sheet.setFrozenRows(1);
  sheet.autoResizeColumns(1, HEADERS.length);
}

function classifyPriority(budgetUsd) {
  const amount = Number(budgetUsd) || 0;
  if (amount >= 500) return 'HIGH';
  if (amount >= 150) return 'MEDIUM';
  return 'STANDARD';
}

function recalculateAllPriorities() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return;

  const numRows = sheet.getLastRow() - 1;
  const budgets = sheet.getRange(2, 6, numRows, 1).getValues();
  const priorities = budgets.map(([val]) => [classifyPriority(val)]);
  sheet.getRange(2, 8, numRows, 1).setValues(priorities);
}

/**
 * Deploy as Web App (Execute as: Me, Access: Anyone) to accept JSON POST payloads
 * from landing page forms, Make.com, or n8n workflows.
 */
function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents || '{}');
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      initializeLeadsSheet();
      sheet = ss.getSheetByName(SHEET_NAME);
    }

    const leadId = 'LD-' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMdd-HHmmss');
    const budget = Number(payload.budget) || 0;
    const priority = classifyPriority(budget);

    sheet.appendRow([
      new Date().toISOString(),
      leadId,
      String(payload.name || '').trim(),
      String(payload.email || '').trim().toLowerCase(),
      String(payload.company || '').trim(),
      budget,
      String(payload.source || 'webhook').trim(),
      priority,
      'New',
      String(payload.notes || '').trim(),
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, leadId, priority }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function sendDailySummaryEmail() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return;

  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, HEADERS.length).getValues();
  const newLeads = rows.filter((r) => String(r[8]).toLowerCase() === 'new');
  const highPriority = newLeads.filter((r) => r[7] === 'HIGH');
  const totalPipeline = newLeads.reduce((sum, r) => sum + (Number(r[5]) || 0), 0);

  const recipient = Session.getActiveUser().getEmail();
  const subject = `[nhannt CRM] Daily Lead Summary: ${newLeads.length} New ($${totalPipeline})`;
  const body = [
    `Active New Leads: ${newLeads.length}`,
    `High-Priority Leads ($500+): ${highPriority.length}`,
    `Estimated Pipeline Value: $${totalPipeline.toLocaleString()}`,
    '',
    'Top New Leads:',
    ...newLeads.slice(0, 5).map((r) => `- ${r[2]} (${r[3]}) | $${r[5]} | ${r[7]}`),
  ].join('\n');

  MailApp.sendEmail(recipient, subject, body);
}
