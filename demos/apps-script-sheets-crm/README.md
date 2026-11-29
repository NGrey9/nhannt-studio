# Google Sheets CRM & n8n Lead Intake Automation

Built by **nhannt Studio** — production-ready automation templates for capturing, scoring, validating, and reporting business leads with zero manual copy-pasting.

## Included Files
1. `Code.gs` — Google Apps Script adding a custom menu, lead priority engine, daily summary email, and live JSON webhook endpoint (`doPost`).
2. `lead-automation-n8n.json` — Directly importable **n8n** workflow (`Webhook -> Normalize & Score -> Validate Email -> Append Google Sheet -> HTTP JSON Response`).

## Setup (Google Sheets)
1. Open Google Sheets -> **Extensions -> Apps Script**.
2. Paste `Code.gs` and save.
3. Reload the spreadsheet and use the **nhannt Automation** top menu.
4. Click **Deploy -> New deployment -> Web app** to obtain your live webhook URL.

## Setup (n8n)
1. In n8n, open **Workflows -> Import from File** and select `lead-automation-n8n.json`.
2. Connect your Google Sheets credential and paste your Spreadsheet ID.
3. Activate the workflow and point any landing page form to the Webhook URL.
