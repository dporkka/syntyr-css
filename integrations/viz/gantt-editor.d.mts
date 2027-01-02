import type { ReadonlyGanttChartSpec, ReadonlyGanttTask } from './charts.mjs';
import type { GanttEditBounds, GanttEditProposal } from './gantt-edit.mjs';
export type GanttControlKind = 'move'|'resize-start'|'resize-end';
export type GanttControlRange = Readonly<{min:number;max:number}>;
export type GanttEditorState = Readonly<{
  spec:ReadonlyGanttChartSpec; bounds:GanttEditBounds; revision:string
}>;
export type GanttEditorReceipt = Readonly<{revision:string;proposal:GanttEditProposal}>;
export type GanttEditorOptions = GanttEditorState & Readonly<{
  onProposal:(receipt:GanttEditorReceipt)=>void|Promise<void>
}>;
export function ganttControlRange(task:Pick<ReadonlyGanttTask,'start'|'end'>,bounds:GanttEditBounds,kind:GanttControlKind):GanttControlRange;
export function ganttPointerDays(dx:number,width:number,span:number,range:GanttControlRange):number;
export function ganttKeyboardDays(key:string,range:GanttControlRange):number|null;
export function mountGanttEditor(root:HTMLElement,options:GanttEditorOptions):Readonly<{
  update(state:GanttEditorState):void; destroy():void
}>;
