export type ServiceGrade = "light" | "standard" | "heavy";
export type Environment = "indoor" | "washdown" | "outdoor" | "corrosive" | "hightemp";
export type Mounting = "foot" | "flange" | "shaft";

export interface Series {
  code: string;
  name: string;
  shortName: string;
  family: string;
  tagline: string;
  summary: string;
  highlights: string[];
}

export interface Dimensions {
  length: number;
  width: number;
  height: number;
}

export interface Product {
  id: string;
  series: string;
  seriesName: string;
  name: string;
  tagline: string;
  description: string;
  ratedTorqueNm: number;
  ratio: number;
  inputSpeedRpm: number;
  outputSpeedRpm: number;
  ratedPowerKw: number;
  efficiencyPct: number;
  backlashArcmin: number;
  ipRating: string;
  tempMinC: number;
  tempMaxC: number;
  mountings: Mounting[];
  weightKg: number;
  dimensionsMm: Dimensions;
  dimensionsToleranceMm: number;
  noiseDb: number;
  leadTimeWeeks: number;
  foodGrade: boolean;
  tags: string[];
  applications: string[];
  manualLabel: string;
  catalogRef: string;
}

export interface Catalog {
  meta: {
    dataset: string;
    version: string;
    generator: string;
    seed: number;
    synthetic: boolean;
    disclaimer: string;
    modelCount: number;
    seriesCount: number;
    mountingLabels: Record<string, string>;
  };
  series: Series[];
  models: Product[];
}

export interface SelectionConditions {
  loadTorqueNm: number;
  serviceGrade: ServiceGrade;
  outputSpeedRpm: number;
  environment: Environment;
  mounting: Mounting | "any";
  noiseSensitive: boolean;
  foodContact: boolean;
}

export interface ScenarioMetric { label: string; value: string; }

export interface Scenario {
  slug: string;
  name: string;
  kicker: string;
  summary: string;
  challenge: string;
  metrics: ScenarioMetric[];
  defaultConditions: SelectionConditions;
  focusTags: string[];
}

export interface NavItem { label: string; path: string; }
export interface LinkItem { label: string; path: string; }

export interface SiteCopy {
  brand: { name: string; legalName: string; englishName: string; tagline: string; foundedYear: number; location: string; email: string; responsePromise: string };
  nav: NavItem[];
  home: {
    heroKicker: string; heroTitle: string; heroLead: string;
    primaryCta: LinkItem; secondaryCta: LinkItem;
    stats: { key: string; value: number; unit: string; label: string }[];
    sections: {
      seriesKicker: string; seriesTitle: string; seriesLead: string;
      flowKicker: string; flowTitle: string; flowSteps: { title: string; body: string }[];
      industriesKicker: string; industriesTitle: string; industriesLead: string;
    };
    valueProps: { title: string; body: string }[];
    ctaBand: { title: string; body: string; action: LinkItem };
  };
  productsPage: {
    title: string; lead: string; keywordLabel: string; keywordHint: string; seriesLabel: string;
    torqueLabel: string; torqueOptions: { value: string; label: string }[];
    ipLabel: string; ipOptions: { value: string; label: string }[];
    mountingLabel: string; mountingOptions: { value: string; label: string }[];
    resetLabel: string; emptyTitle: string; emptyBody: string;
  };
  selectorPage: {
    title: string; lead: string; formulaNote: string; disclaimer: string;
    fields: { loadTorqueNm: string; outputSpeedRpm: string; serviceGrade: string; environment: string; mounting: string; noiseSensitive: string; foodContact: string };
    serviceGrades: { value: ServiceGrade; label: string }[];
    environments: { value: Environment; label: string }[];
    resetLabel: string; emptyTitle: string; emptyBody: string;
  };
  comparePage: { title: string; lead: string; emptyTitle: string; emptyBody: string; limitNotice: string };
  inquiryPage: {
    title: string; lead: string; listTitle: string; formTitle: string;
    fields: { company: string; name: string; contact: string; message: string };
    hints: { company: string; name: string; contact: string; message: string };
    messageCounterPrefix: string; messageCounterSuffix: string; submitLabel: string; clearLabel: string;
    emptyTitle: string; emptyBody: string; successTitle: string; successNote: string;
  };
  about: { title: string; lead: string; story: string[]; values: { title: string; body: string }[]; milestones: { year: string; event: string }[] };
  footer: { note: string; columns: { title: string; links: LinkItem[] }[] };
  notFound: { title: string; body: string; action: LinkItem };
}
