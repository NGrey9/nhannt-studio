// Benchmark microservice architectures for BlastGrid SRE Topology & Error-Budget Workbench.
// Baseline node availabilities and latencies are transparent engineering modeling presets
// that operators can fault-inject, upgrade to Active-Active redundancy, or replace.

export const TOPOLOGY_PRESETS = Object.freeze([
  {
    id: "checkout_mesh",
    name: "Global Checkout & Payments Mesh",
    domain: "E-Commerce & FinTech",
    defaultTargetSloPct: 99.9,
    summary: "8-service transactional checkout DAG with serial ledger & external card-processor bottlenecks.",
    nodes: [
      { id: "edge_cdn", name: "Edge CDN", tier: 0, lane: 1, availabilityPct: 99.99, latencyMs: 14, replicas: 2, critical: true, role: "Anycast TLS termination & static cache" },
      { id: "api_gw", name: "API Gateway", tier: 1, lane: 1, availabilityPct: 99.96, latencyMs: 22, replicas: 2, critical: true, role: "Rate limiting, routing & schema gate" },
      { id: "auth_svc", name: "Auth Token Service", tier: 2, lane: 0, availabilityPct: 99.92, latencyMs: 38, replicas: 1, critical: true, role: "JWT validation & session revocation" },
      { id: "checkout_api", name: "Checkout API", tier: 2, lane: 1, availabilityPct: 99.95, latencyMs: 54, replicas: 2, critical: true, role: "Cart pricing, tax & order orchestration" },
      { id: "inventory_eng", name: "Inventory Engine", tier: 2, lane: 2, availabilityPct: 99.93, latencyMs: 41, replicas: 1, critical: true, role: "SKU reservation & stock lock" },
      { id: "payments_adp", name: "Payments Adapter", tier: 3, lane: 0, availabilityPct: 99.91, latencyMs: 78, replicas: 1, critical: true, role: "Idempotent PSP routing & capture" },
      { id: "ledger_db", name: "Primary Ledger DB", tier: 3, lane: 1, availabilityPct: 99.94, latencyMs: 26, replicas: 1, critical: true, role: "ACID order & settlement store" },
      { id: "card_psp", name: "Card Processor Ext", tier: 3, lane: 2, availabilityPct: 99.95, latencyMs: 145, replicas: 1, critical: true, role: "External card network gateway" },
    ],
    // Edge { from, to } means `from` depends on `to` to serve traffic.
    edges: [
      { from: "edge_cdn", to: "api_gw" },
      { from: "api_gw", to: "auth_svc" },
      { from: "api_gw", to: "checkout_api" },
      { from: "checkout_api", to: "inventory_eng" },
      { from: "checkout_api", to: "payments_adp" },
      { from: "checkout_api", to: "ledger_db" },
      { from: "payments_adp", to: "ledger_db" },
      { from: "payments_adp", to: "card_psp" },
      { from: "inventory_eng", to: "ledger_db" },
    ],
  },
  {
    id: "ai_inference_mesh",
    name: "Multi-Region AI Inference Pipeline",
    domain: "AI Platform & RAG",
    defaultTargetSloPct: 99.95,
    summary: "8-service LLM inference & retrieval mesh highlighting vector-index & GPU-pool tail risk.",
    nodes: [
      { id: "edge_router", name: "Edge Router", tier: 0, lane: 1, availabilityPct: 99.99, latencyMs: 12, replicas: 2, critical: true, role: "Geo-routing & streaming SSE ingress" },
      { id: "key_gate", name: "Token Auth Gate", tier: 1, lane: 1, availabilityPct: 99.97, latencyMs: 18, replicas: 2, critical: true, role: "API key quota & tenant isolation" },
      { id: "orchestrator", name: "Prompt Orchestrator", tier: 2, lane: 1, availabilityPct: 99.96, latencyMs: 32, replicas: 2, critical: true, role: "Guardrails, tool schema & routing" },
      { id: "retriever", name: "Context Retriever", tier: 2, lane: 0, availabilityPct: 99.92, latencyMs: 65, replicas: 1, critical: true, role: "Hybrid dense/BM25 chunk assembly" },
      { id: "billing_meter", name: "Billing Meter", tier: 2, lane: 2, availabilityPct: 99.94, latencyMs: 19, replicas: 1, critical: false, role: "Async token accounting (non-blocking)" },
      { id: "vector_db", name: "Vector Index DB", tier: 3, lane: 0, availabilityPct: 99.91, latencyMs: 48, replicas: 1, critical: true, role: "HNSW embedding index shard" },
      { id: "gpu_pool", name: "GPU Model Pool", tier: 3, lane: 1, availabilityPct: 99.88, latencyMs: 280, replicas: 1, critical: true, role: "TensorRT-LLM inference workers" },
      { id: "audit_bus", name: "Audit Telemetry Bus", tier: 3, lane: 2, availabilityPct: 99.96, latencyMs: 15, replicas: 2, critical: false, role: "Buffered trace & metric sink" },
    ],
    edges: [
      { from: "edge_router", to: "key_gate" },
      { from: "key_gate", to: "orchestrator" },
      { from: "orchestrator", to: "retriever" },
      { from: "orchestrator", to: "gpu_pool" },
      { from: "orchestrator", to: "billing_meter" },
      { from: "retriever", to: "vector_db" },
      { from: "billing_meter", to: "audit_bus" },
    ],
  },
  {
    id: "clinical_ehr_core",
    name: "Clinical EHR Telemetry Core",
    domain: "Healthcare Systems",
    defaultTargetSloPct: 99.99,
    summary: "7-service high-assurance clinical charting & medication-safety core targeting four-nines SLO.",
    nodes: [
      { id: "hospital_ingress", name: "Hospital Ingress", tier: 0, lane: 1, availabilityPct: 99.995, latencyMs: 10, replicas: 2, critical: true, role: "Zero-trust clinical mTLS gateway" },
      { id: "sso_gate", name: "SSO Identity Gate", tier: 1, lane: 1, availabilityPct: 99.96, latencyMs: 28, replicas: 2, critical: true, role: "Clinician badge & OIDC verification" },
      { id: "patient_api", name: "Patient Record API", tier: 2, lane: 1, availabilityPct: 99.97, latencyMs: 42, replicas: 2, critical: true, role: "FHIR R4 chart read/write facade" },
      { id: "med_safety", name: "Med Safety Engine", tier: 2, lane: 0, availabilityPct: 99.94, latencyMs: 55, replicas: 1, critical: true, role: "Drug interaction & allergy check" },
      { id: "pacs_gw", name: "Imaging PACS GW", tier: 2, lane: 2, availabilityPct: 99.92, latencyMs: 92, replicas: 1, critical: false, role: "DICOM thumbnail viewer (optional)" },
      { id: "clinical_db", name: "Primary Clinical DB", tier: 3, lane: 1, availabilityPct: 99.96, latencyMs: 22, replicas: 1, critical: true, role: "Encrypted longitudinal EHR store" },
      { id: "hl7_broker", name: "HL7 Lab Broker", tier: 3, lane: 0, availabilityPct: 99.93, latencyMs: 64, replicas: 1, critical: true, role: "Real-time lab & vitals feed" },
    ],
    edges: [
      { from: "hospital_ingress", to: "sso_gate" },
      { from: "sso_gate", to: "patient_api" },
      { from: "patient_api", to: "med_safety" },
      { from: "patient_api", to: "clinical_db" },
      { from: "patient_api", to: "pacs_gw" },
      { from: "med_safety", to: "clinical_db" },
      { from: "med_safety", to: "hl7_broker" },
    ],
  },
]);

export function clonePreset(presetId) {
  const found = TOPOLOGY_PRESETS.find((p) => p.id === presetId) || TOPOLOGY_PRESETS[0];
  return {
    id: found.id,
    name: found.name,
    domain: found.domain,
    defaultTargetSloPct: found.defaultTargetSloPct,
    summary: found.summary,
    nodes: found.nodes.map((n) => ({
      ...n,
      fault: "healthy",
      degradedAvailabilityPct: 98.5,
    })),
    edges: found.edges.map((e) => ({ ...e })),
  };
}
