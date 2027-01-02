export type ChartType = 'bar' | 'horizontal-bar' | 'line' | 'area' | 'scatter' | 'donut' | 'pie' | 'waterfall';
export interface ChartPoint { label: string; value: number; x?: number }
export interface ChartSpec { type: ChartType; title: string; data: ChartPoint[] }
export interface MermaidTheme { surface?: string; text?: string; accent?: string; border?: string; dark?: boolean }
export interface GanttTask { label: string; start: string; end: string; progress?: number; id?: string; dependsOn?: string[] }
export interface GanttChartSpec { type: 'gantt'; title: string; data: GanttTask[] }
export type ReadonlyGanttTask = Readonly<Omit<GanttTask, 'dependsOn'> & {dependsOn?: readonly string[]}>;
export type ReadonlyGanttChartSpec = Readonly<Omit<GanttChartSpec, 'data'> & {data: readonly ReadonlyGanttTask[]}>;
export interface HistogramChartSpec { type: 'histogram'; title: string; samples: number[]; bins?: number }
export interface SeriesPoint { label: string; values: number[] }
export interface SeriesChartSpec { type: 'grouped-bar' | 'stacked-bar'; title: string; series: string[]; data: SeriesPoint[] }
export interface BoxPlotPoint { label: string; min: number; q1: number; median: number; q3: number; max: number }
export interface BoxPlotChartSpec { type: 'box-plot'; title: string; data: BoxPlotPoint[] }
export interface ProportionalChartSpec { type: 'treemap' | 'funnel'; title: string; data: ChartPoint[] }
export interface BubblePoint { label: string; x: number; y: number; size: number }
export interface BubbleChartSpec { type: 'bubble'; title: string; data: BubblePoint[] }
export interface TrendChartSpec { type: 'multi-line' | 'multi-area'; title: string; series: string[]; data: SeriesPoint[] }
export interface RadarChartSpec { type: 'radar'; title: string; series: string[]; data: SeriesPoint[]; max: number }
export interface CandlestickPoint { label: string; open: number; high: number; low: number; close: number }
export interface CandlestickChartSpec { type: 'candlestick'; title: string; data: CandlestickPoint[] }
export interface SankeyNode { id: string; label: string }
export interface SankeyLink { source: string; target: string; value: number }
export interface SankeyChartSpec { type: 'sankey'; title: string; nodes: SankeyNode[]; links: SankeyLink[] }
export type RenderChartSpec = ChartSpec | GanttChartSpec | HistogramChartSpec | SeriesChartSpec |
  BoxPlotChartSpec | ProportionalChartSpec | BubbleChartSpec | TrendChartSpec | RadarChartSpec | CandlestickChartSpec | SankeyChartSpec;
export function renderChart(spec: RenderChartSpec | ReadonlyGanttChartSpec): string;
export const diagramExamples: Readonly<Record<'flowchart'|'sequence'|'state'|'class'|'er'|'gantt'|'journey'|'mindmap'|'pie'|'timeline',string>>;
export function mermaidConfig(theme?: MermaidTheme): Record<string, unknown>;
export function renderMermaid(engine: {initialize(config: any): unknown; render(id: string, source: string): Promise<{svg: string}>}, id: string, source: string, theme?: MermaidTheme): Promise<string>;
