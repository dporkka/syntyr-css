export type ChartType = 'bar' | 'horizontal-bar' | 'line' | 'area' | 'scatter' | 'donut';
export interface ChartPoint { label: string; value: number; x?: number }
export interface ChartSpec { type: ChartType; title: string; data: ChartPoint[] }
export interface MermaidTheme { surface?: string; text?: string; accent?: string; border?: string; dark?: boolean }
export function renderChart(spec: ChartSpec): string;
export const diagramExamples: Readonly<Record<'flowchart'|'sequence'|'state'|'class'|'er'|'gantt'|'journey'|'mindmap'|'pie'|'timeline',string>>;
export function mermaidConfig(theme?: MermaidTheme): Record<string, unknown>;
export function renderMermaid(engine: {initialize(config: any): unknown; render(id: string, source: string): Promise<{svg: string}>}, id: string, source: string, theme?: MermaidTheme): Promise<string>;
