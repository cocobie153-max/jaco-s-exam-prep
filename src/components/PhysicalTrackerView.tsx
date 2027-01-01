import React, { useEffect, useState } from 'react';
import { Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { PhysicalRecord } from '../types';

interface PhysicalTrackerViewProps {
  records: PhysicalRecord[];
  onAddRecord: (rec: PhysicalRecord) => void;
  onDeleteRecord: (id: string) => void;
}

const TARGETS: Array<{ event: PhysicalRecord['event']; target: string; unitHint: string }> = [
  { event: '1.6km Run', target: 'Under 6:30 min', unitHint: 'e.g. 6:22 min' },
  { event: '100m Sprint', target: 'Under 14.5 sec', unitHint: 'e.g. 13.8 sec' },
  { event: 'Push-ups', target: '30+ reps', unitHint: 'e.g. 32 reps' },
  { event: 'Sit-ups', target: '35+ reps', unitHint: 'e.g. 38 reps' },
  { event: 'Long Jump', target: '12+ ft / 3.65m', unitHint: 'e.g. 12.5 ft' },
  { event: 'Height', target: '168 cm+ (verify official)', unitHint: 'e.g. 170 cm' },
  { event: 'Weight', target: 'Proportional to height', unitHint: 'e.g. 62 kg' },
  { event: 'Chest (Normal)', target: '81 cm+ (verify official)', unitHint: 'e.g. 82 cm' },
  { event: 'Chest (Expanded)', target: '86 cm+ (+5 cm exp.)', unitHint: 'e.g. 88 cm' },
];

export const PhysicalTrackerView: React.FC<PhysicalTrackerViewProps> = ({
  records,
  onAddRecord,
  onDeleteRecord,
}) => {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [event, setEvent] = useState<PhysicalRecord['event']>('1.6km Run');
  const [value, setValue] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!running) return;
    const start = Date.now() - elapsedMs;
    const id = setInterval(() => setElapsedMs(Date.now() - start), 100);
    return () => clearInterval(id);
  }, [running]);

  const mins = Math.floor(elapsedMs / 60000);
  const secs = Math.floor((elapsedMs % 60000) / 1000);
  const tenths = Math.floor((elapsedMs % 1000) / 100);
  const formattedWatch = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim()) return;
    onAddRecord({
      id: `phys-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      event,
      value: value.trim(),
      note: note.trim() || undefined,
    });
    setValue('');
    setNote('');
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5">
        <h1 className="text-xl font-bold text-[#0B1F44]">Physical Test Tracker</h1>
        <p className="text-xs text-slate-500 mt-1">
          Running stopwatch, strength workouts, and physical measurements. Always confirm exact official cutoffs in the recruitment notice.
        </p>
      </div>

      {/* Live Stopwatch */}
      <div className="bg-[#0B1F44] text-white rounded-3xl p-6 text-center space-y-4">
        <div className="text-xs text-sky-200 font-medium">Running Stopwatch</div>
        <div className="text-5xl font-mono font-bold tabular-nums tracking-tight">
          {formattedWatch}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="min-h-[48px] px-6 rounded-xl bg-white text-[#0B1F44] font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Pause' : 'Start Run'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setElapsedMs(0);
            }}
            className="min-h-[48px] px-5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setEvent('1.6km Run');
              setValue(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')} min`);
            }}
            className="min-h-[48px] px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-xs cursor-pointer"
          >
            Use Time Below
          </button>
        </div>
      </div>

      {/* Add Record Form */}
      <form onSubmit={handleSave} className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-4">
        <h2 className="text-sm font-bold text-[#0B1F44]">Log Workout / Measurement</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={event}
            onChange={(e) => setEvent(e.target.value as PhysicalRecord['event'])}
            className="min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
          >
            {TARGETS.map((t) => (
              <option key={t.event} value={t.event}>
                {t.event}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={TARGETS.find((t) => t.event === event)?.unitHint || 'Enter value'}
            className="min-h-[46px] px-3 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#1D4ED8]"
          />
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note"
            className="min-h-[46px] px-3 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#1D4ED8]"
          />
        </div>
        <button
          type="submit"
          className="min-h-[46px] px-5 rounded-xl bg-[#0B1F44] hover:bg-[#102A5C] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Save Record
        </button>
      </form>

      {/* Targets Reference */}
      <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5">
        <h2 className="text-sm font-bold text-[#0B1F44] mb-3">Practice Targets</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-sm">
          {TARGETS.map((t) => (
            <div key={t.event} className="bg-[#F4F7FB] border border-[#DCE4F0] rounded-xl p-3">
              <div className="font-semibold text-[#0B1F44]">{t.event}</div>
              <div className="text-xs text-slate-600 mt-0.5">{t.target}</div>
            </div>
          ))}
        </div>
      </div>

      {/* History */}
      <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold text-[#0B1F44]">Saved Records ({records.length})</h2>
        {records.length === 0 ? (
          <p className="text-xs text-slate-500 py-3">
            No physical records saved yet. Use the form above to track your daily improvement.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {records.map((r) => (
              <div key={r.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                <div>
                  <div className="font-semibold text-slate-900">
                    {r.event} — <span className="font-mono text-[#1D4ED8]">{r.value}</span>
                  </div>
                  <div className="text-xs text-slate-500">
                    {r.date}
                    {r.note ? ` · ${r.note}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteRecord(r.id)}
                  aria-label="Delete record"
                  className="w-9 h-9 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
