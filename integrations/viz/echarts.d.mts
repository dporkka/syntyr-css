export type GroupedBarSpec = {type:'grouped-bar'; title:string; categories:string[]; series:{name:string;values:number[]}[]};
export type CompositionSpec = {type:'funnel'|'treemap'; title:string;data:{name:string;value:number}[]};
export type SankeySpec = {type:'sankey';title:string;nodes:string[];links:{source:string;target:string;value:number}[]};
/** Bounded options for an application-owned ECharts engine; no engine import. */
export function buildEChartsOption(spec: GroupedBarSpec | CompositionSpec | SankeySpec, theme?: 'light'|'dark'): Record<string, unknown>;
