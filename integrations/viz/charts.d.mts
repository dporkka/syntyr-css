export type ChartType = 'bar' | 'horizontal-bar' | 'line' | 'area' | 'scatter' | 'donut' | 'pie' | 'waterfall';
export interface ChartPoint { label: string; value: number; x?: number }
export interface ChartSpec { type: ChartType; title: string; data: ChartPoint[] }
export interface MermaidTheme { surface?: string; text?: string; accent?: string; border?: string; dark?: boolean }
export interface GanttTask { label: string; start: string; end: string; progress?: number }
export interface GanttChartSpec { type: 'gantt'; title: string; data: GanttTask[] }
export interface HistogramChartSpec { type: 'histogram'; title: string; samples: number[]; bins?: number }
export interface SeriesPoint { label: string; values: number[] }
export interface SeriesChartSpec { type: 'grouped-bar' | 'stacked-bar'; title: string; series: string[]; data: SeriesPoint[] }
export type RenderChartSpec = ChartSpec | GanttChartSpec | HistogramChartSpec | SeriesChartSpec;
export function renderChart(spec: RenderChartSpec): string;
export const diagramExamples: Readonly<Record<'flowchart'|'sequence'|'state'|'class'|'er'|'gantt'|'journey'|'mindmap'|'pie'|'timeline',string>>;
export function mermaidConfig(theme?: MermaidTheme): Record<string, unknown>;
export function renderMermaid(engine: {initialize(config: any): unknown; render(id: string, source: string): Promise<{svg: string}>}, id: string, source: string, theme?: MermaidTheme): Promise<string>;
