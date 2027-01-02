import type { ReadonlyGanttChartSpec } from './charts.mjs';
export type GanttDateRange = Readonly<{start: string; end: string}>;
export type GanttEdit =
  | Readonly<{id: string; kind:'move'|'resize-start'|'resize-end'; days:number}>
  | Readonly<{id: string; kind:'set-dates'; start:string; end:string}>;
export type GanttEditBounds = Readonly<{min:string; max:string}>;
export type GanttDependencyConflict = Readonly<{
  predecessorId:string; taskId:string|null; taskIndex:number; days:number
}>;
export type GanttEditProposal = Readonly<{
  id:string; before:GanttDateRange; after:GanttDateRange;
  spec:ReadonlyGanttChartSpec; conflicts:readonly GanttDependencyConflict[];
  inverse:Readonly<{id:string;kind:'set-dates';start:string;end:string}>;
}>;
export function proposeGanttEdit(spec:ReadonlyGanttChartSpec,edit:GanttEdit,bounds:GanttEditBounds):GanttEditProposal;
