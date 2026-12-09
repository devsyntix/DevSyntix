export type ServiceHologramId = "saas" | "ai" | "mobile" | "web";

export interface ServiceHologramSpec {
  id: ServiceHologramId;
  code: string;
  tabLabel: string;
  title: string;
  subtitle: string;
  accentHex: number;
  accentCss: string;
  secondaryHex: number;
  metrics: { label: string; value: string }[];
  stackTags: string[];
}

export const HOLOGRAM_SERVICES: ServiceHologramSpec[] = [
  {
    id: "saas",
    code: "01",
    tabLabel: "SaaS",
    title: "Multi-Tenant SaaS Platforms",
    subtitle:
      "End-to-end subscription platforms with real-time telemetry, RBAC, and global edge deployment.",
    accentHex: 0x29d8ff,
    accentCss: "#29d8ff",
    secondaryHex: 0x38bdf8,
    metrics: [
      { label: "Architecture", value: "Multi-Tenant" },
      { label: "Availability", value: "99.99% SLA" },
      { label: "Auth & Billing", value: "Enterprise Ready" },
    ],
    stackTags: ["Next.js 16", "TypeScript", "Edge Postgres", "Stripe Billing"],
  },
  {
    id: "ai",
    code: "02",
    tabLabel: "AI Systems",
    title: "Autonomous AI & Automation",
    subtitle:
      "Deterministic LLM pipelines, vector retrieval engines, and agent workflows engineered with guardrails.",
    accentHex: 0x5ee7ff,
    accentCss: "#5ee7ff",
    secondaryHex: 0x818cf8,
    metrics: [
      { label: "Orchestration", value: "Agent Pipelines" },
      { label: "Evaluation", value: "Zero Hallucination" },
      { label: "Inference", value: "Streaming Edge" },
    ],
    stackTags: ["LLM Agents", "RAG Memory", "Eval Guardrails", "Tool Workflows"],
  },
  {
    id: "mobile",
    code: "03",
    tabLabel: "Mobile Apps",
    title: "Native & Cross-Platform Mobile",
    subtitle:
      "60fps iOS and Android experiences with spatial gestures, offline sync, and real-time push pipelines.",
    accentHex: 0x38bdf8,
    accentCss: "#38bdf8",
    secondaryHex: 0x29d8ff,
    metrics: [
      { label: "Frame Budget", value: "60–120 FPS" },
      { label: "Platforms", value: "iOS & Android" },
      { label: "Sync Core", value: "Offline-First" },
    ],
    stackTags: ["React Native", "SwiftUI", "Biometrics", "Realtime Sync"],
  },
  {
    id: "web",
    code: "04",
    tabLabel: "Custom Web",
    title: "High-Velocity Web Platforms",
    subtitle:
      "Interactive WebGL flagships, bespoke customer portals, and sub-50ms edge-rendered web applications.",
    accentHex: 0x29d8ff,
    accentCss: "#29d8ff",
    secondaryHex: 0x60a5fa,
    metrics: [
      { label: "Edge Latency", value: "< 40ms TTFB" },
      { label: "Core Vitals", value: "99+ Score" },
      { label: "Rendering", value: "Hybrid SSR/Edge" },
    ],
    stackTags: ["React 19", "Three.js WebGL", "Cloudflare Edge", "Design Systems"],
  },
];

export const HOLOGRAM_SERVICE_MAP: Record<ServiceHologramId, ServiceHologramSpec> = {
  saas: HOLOGRAM_SERVICES[0],
  ai: HOLOGRAM_SERVICES[1],
  mobile: HOLOGRAM_SERVICES[2],
  web: HOLOGRAM_SERVICES[3],
};
