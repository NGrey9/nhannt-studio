# nhannt Studio — Portfolio, Demos & Freelance Launch Kit

Workspace for **nhannt** (`Python Automation • n8n & Google Sheets • Fast Landing Pages`).

## Folder Structure
- `index.html`, `styles.css`, `app.js` — Live Portfolio Website (ready for free **GitHub Pages** deployment) with interactive in-browser data-cleaning demo.
- `demos/python-data-cleaner/` — Tested Python ETL pipeline (`pipeline.py`, `sample_raw_orders.csv`, `test_pipeline.py`).
- `demos/apps-script-sheets-crm/` — Google Apps Script CRM & Webhook (`Code.gs`) + importable n8n workflow (`lead-automation-n8n.json`).
- `demos/saas-landing-page/` — Live responsive SaaS landing page demo with interactive ROI calculator & webhook form (`index.html`).
- `fiverr-assets/` — Copy-paste Fiverr Seller Profile (`00-profile-setup.md`), 3 launch-ready Gig listings (`01`–`03`), and 3 custom 16:9 gig cover thumbnails (`images/`).
- `outreach/` — Direct client acquisition & response templates (`direct-client-kit.md`).

## Local Verification
```bash
# Run Python pipeline demo and tests
python demos/python-data-cleaner/pipeline.py --input demos/python-data-cleaner/sample_raw_orders.csv --output-dir demos/python-data-cleaner/output
python -m unittest discover -s demos/python-data-cleaner -v
```
