interface RendererState {
  prefs: RendererPrefs;
}

interface RendererPrefs {
  dashboardLayout?: unknown;
  widgetOpts?: Record<string, unknown>;
  [key: string]: unknown;
}

interface WeatherResult {
  error?: string;
  code: number;
  isDay: boolean;
  city: string;
  country: string;
  temp: number;
  humidity: number;
  wind: number;
  windUnit: string;
  sunrise: string;
  sunset: string;
  hours?: Array<{ h: string; t: number }>;
}

interface SystemStats {
  cpu: number;
  mem: number;
  memUsed: number;
  memTotal: number;
  uptime: number;
}

interface GpuStats {
  util?: number;
  name?: string;
  temp?: number;
  memUsed?: number;
  memTotal?: number;
  power?: number;
}

interface SpotlightRendererApi {
  getState(): Promise<RendererState>;
  onState(callback: (state: RendererState) => void): void;
  saveDashboardLayout(layout: unknown): Promise<unknown>;
  closeDashboard(): void;
  showSpotlight(): void;
  weather(city: string, units: 'c' | 'f'): Promise<WeatherResult | null>;
  stats(): Promise<SystemStats>;
  gpuStats(): Promise<GpuStats | null>;
  specs(): Promise<Record<string, unknown> | null>;
}

interface Window {
  api?: SpotlightRendererApi;
}
