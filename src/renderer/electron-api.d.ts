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

interface BatteryStatus {
  percent: number;
  charging: boolean;
}

interface DashboardPhoto {
  name: string;
  url: string;
}

interface DashboardTask {
  id: string;
  text: string;
  done: boolean;
}

interface MediaInfo {
  app: string;
  status: string;
  title?: string;
  artist?: string;
  album?: string;
  canPlay?: boolean;
  canPause?: boolean;
  canNext?: boolean;
  canPrev?: boolean;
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
  setSetting(key: string, value: unknown): void;
  saveDashboardLayout(layout: unknown): Promise<unknown>;
  choosePhotoFolder(): Promise<string | null>;
  getDashboardPhotos(): Promise<DashboardPhoto[]>;
  saveDashboardTasks(tasks: DashboardTask[]): Promise<DashboardTask[]>;
  saveDashboardWidgetOptions(widgetId: string, options: Record<string, unknown>): Promise<Record<string, unknown>>;
  closeDashboard(): void;
  showSpotlight(): void;
  weather(city: string, units: 'c' | 'f'): Promise<WeatherResult | null>;
  stats(): Promise<SystemStats>;
  battery(): Promise<BatteryStatus | null>;
  gpuStats(): Promise<GpuStats | null>;
  specs(): Promise<Record<string, unknown> | null>;
  mediaInfo(): Promise<MediaInfo | null>;
  mediaControl(action: 'play' | 'pause' | 'toggle' | 'next' | 'prev'): void;
  dashboardMediaControl(action: 'play' | 'pause' | 'toggle' | 'next' | 'prev'): Promise<boolean>;
}

interface Window {
  api?: SpotlightRendererApi;
}
