import React, { useMemo, useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { STUDY_PLAN_7_DAYS, STUDY_PLAN_15_DAYS, STUDY_PLAN_30_DAYS } from '../data/studyPlans';
import { EXAM_DATE_DISPLAY } from '../types';

interface StudyPlanViewProps {
  checklist: Record<string, boolean>;
  onToggleTask: (taskId: string) => void;
}

export const StudyPlanView: React.FC<StudyPlanViewProps> = ({ checklist, onToggleTask }) => {
  const [planType, setPlanType] = useState<'7' | '15' | '30'>('15');

  const days = useMemo(() => {
    if (planType === '7') return STUDY_PLAN_7_DAYS;
    if (planType === '30') return STUDY_PLAN_30_DAYS;
    return STUDY_PLAN_15_DAYS;
  }, [planType]);

  const totalTasks = days.reduce((s, d) => s + d.tasks.length, 0);
  const completedTasks = days.reduce(
    (s, d) => s + d.tasks.filter((t) => checklist[t.id]).length,
    0,
  );
  const pct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#0B1F44]">Study Plan</h1>
            <p className="text-xs text-slate-500 mt-1">
              Crash course checklist targeting {EXAM_DATE_DISPLAY} · High-probability topics first
            </p>
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#F4F7FB] border border-[#DCE4F0] rounded-xl shrink-0">
            {[
              { id: '7', label: '7-Day' },
              { id: '15', label: '15-Day' },
              { id: '30', label: '30-Day' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPlanType(p.id as '7' | '15' | '30')}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                  planType === p.id ? 'bg-[#0B1F44] text-white' : 'text-slate-600'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 tabular-nums">
            <span>
              Progress: {completedTasks} / {totalTasks} tasks completed
            </span>
            <span className="font-mono text-[#1D4ED8]">{pct}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1D4ED8] rounded-full transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {days.map((day) => {
          const doneCount = day.tasks.filter((t) => checklist[t.id]).length;
          return (
            <div key={day.id} className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-xs text-slate-500 font-medium">
                    Day {day.day} · {day.priority}
                  </div>
                  <h2 className="text-base font-bold text-[#0B1F44]">{day.title}</h2>
                  <p className="text-xs text-slate-600 mt-0.5">{day.focus}</p>
                </div>
                <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                  {doneCount}/{day.tasks.length}
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {day.tasks.map((task) => {
                  const checked = Boolean(checklist[task.id]);
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className="w-full py-3 flex items-start gap-3 text-left cursor-pointer group"
                    >
                      {checked ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-300 group-hover:text-[#1D4ED8] shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 min-w-0">
                        <span
                          className={`text-sm ${
                            checked ? 'line-through text-slate-400' : 'text-slate-800'
                          }`}
                        >
                          {task.text}
                        </span>
                      </div>
                      <span className="text-xs font-mono text-slate-400 shrink-0">
                        {task.duration}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
