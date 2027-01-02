// Optional pure Gantt edit proposals. No DOM, mutation, scheduling, or persistence.
import { renderChart } from './charts.mjs';

const DAY = 86400000;
const toDay = value => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    throw new TypeError('Expected YYYY-MM-DD');
  const ms = Date.parse(value+'T00:00:00Z');
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0,10) !== value)
    throw new TypeError('Invalid UTC calendar date');
  return ms/DAY;
};
const toDate = day => new Date(day*DAY).toISOString().slice(0,10);
const dates = (start, end) => Object.freeze({start,end});

// Snapshot only declared chart fields; no host metadata or references leak.
function snapshotTask(task) {
  const {id,label,start,end,progress,dependsOn} = task;
  return Object.freeze({label,start,end,
    ...(id === undefined ? {} : {id}),
    ...(progress === undefined ? {} : {progress}),
    ...(dependsOn === undefined ? {} : {dependsOn:Object.freeze([...dependsOn])})
  });
}

export function proposeGanttEdit(spec, edit, bounds) {
  if (spec?.type !== 'gantt' || !edit || !bounds || typeof edit.id !== 'string')
    throw new TypeError('Expected Gantt spec, edit and bounds');
  // Use the canonical renderer validation, including all dependency graph rules.
  renderChart(spec);
  const min = toDay(bounds.min), max = toDay(bounds.max);
  if (min > max) throw new TypeError('Invalid edit bounds');
  const tasks = spec.data.map(snapshotTask);
  for (const task of tasks)
    if (toDay(task.start) < min || toDay(task.end) > max)
      throw new TypeError('Existing task outside edit bounds');
  const index = tasks.findIndex(task => task.id === edit.id);
  if (index === -1) throw new TypeError('Unknown editable task ID');
  const task = tasks[index];
  const before = dates(task.start,task.end);
  let start = toDay(task.start), end = toDay(task.end);
  const milestone = start === end;
  if (edit.kind === 'set-dates') {
    start = toDay(edit.start); end = toDay(edit.end);
  } else {
    const days = edit.days;
    if (!Number.isSafeInteger(days) || Math.abs(days) > max-min)
      throw new TypeError('Invalid calendar day delta');
    switch (edit.kind) {
      case 'move': start += days; end += days; break;
      case 'resize-start': if (milestone) throw new TypeError('Cannot resize milestone'); start += days; break;
      case 'resize-end': if (milestone) throw new TypeError('Cannot resize milestone'); end += days; break;
      default: throw new TypeError('Unknown Gantt edit');
    }
  }
  if (start < min || end > max || start > end || (start === end) !== milestone)
    throw new TypeError('Edit exceeds bounds or changes task interval kind');
  const after = dates(toDate(start), toDate(end));
  tasks[index] = snapshotTask({...task,...after});
  const next = Object.freeze({type:'gantt',title:spec.title,data:Object.freeze(tasks)});
  renderChart(next);
  // Declared finish-to-start overlaps are advisory: the host decides policy.
  // Independent tasks may overlap; no task is shifted automatically.
  const byId = new Map(tasks.filter(task => task.id !== undefined).map(task => [task.id,task]));
  const conflicts = [];
  for (const [taskIndex, successor] of tasks.entries()) {
    for (const predecessorId of successor.dependsOn ?? []) {
      const days = toDay(byId.get(predecessorId).end) - toDay(successor.start);
      if (days > 0) conflicts.push(Object.freeze({
        predecessorId, taskId:successor.id ?? null, taskIndex, days
      }));
    }
  }
  return Object.freeze({
    id:task.id, before, after, spec:next, conflicts:Object.freeze(conflicts),
    inverse:Object.freeze({id:task.id,kind:'set-dates',...before})
  });
}
