'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { CheckCircle2, CloudCheck, Download, Eraser, Highlighter, PenTool, RotateCcw, Trash2, Type } from 'lucide-react';

export type AttemptGrade = 'got_it' | 'partial' | 'review';

interface SavedAttempt {
  grade?: AttemptGrade;
  scorePct?: number;
  typedNotes?: string;
  feedback?: string;
  updatedAt?: string;
}

interface WorksheetWorkingPadProps {
  scopeKey: string;
  lessonId: string;
  lessonTitle: string;
  topicLabel: string;
  initialAttempt?: SavedAttempt;
  onAttemptSaved?: (lessonId: string, attempt: { grade: AttemptGrade; scorePct: number; typedNotes: string; feedback: string; updatedAt: string }) => void;
}

const SYMBOLS = ['²', '³', '√', 'π', 'θ', 'Δ', '°', '×', '÷', '±', '≤', '≥', '≠', '∝', '→', '⇌', 'CO₂', 'H₂O', 'mol/dm³'];
const COLORS = [
  { label: 'Ink', hex: '#0F172A' },
  { label: 'Blue', hex: '#0B5ED7' },
  { label: 'Red', hex: '#DC2626' },
  { label: 'Green', hex: '#059669' },
];

function getSupabaseToken() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return Promise.resolve('');
  const client = createClient(url, anon);
  return client.auth.getSession().then(({ data }) => data.session?.access_token || '').catch(() => '');
}

export default function WorksheetWorkingPad({
  scopeKey,
  lessonId,
  lessonTitle,
  topicLabel,
  initialAttempt,
  onAttemptSaved,
}: WorksheetWorkingPadProps) {
  const storageBase = 'cme_pad_v1_' + lessonId;
  const [open, setOpen] = useState(true);
  const [mode, setMode] = useState<'both' | 'type' | 'draw'>('both');
  const [notes, setNotes] = useState('');
  const [feedback, setFeedback] = useState('');
  const [hasDrawn, setHasDrawn] = useState(false);
  const [tool, setTool] = useState<'pen' | 'highlight' | 'eraser'>('pen');
  const [color, setColor] = useState('#0F172A');
  const [size, setSize] = useState(2.5);
  const [assessment, setAssessment] = useState<AttemptGrade | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [undoStack, setUndoStack] = useState<string[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const localNotes = window.localStorage.getItem(storageBase + '_text') || '';
    const localFeedback = window.localStorage.getItem(storageBase + '_fb') || '';
    const localGrade = window.localStorage.getItem(storageBase + '_grade');
    setNotes(initialAttempt?.typedNotes || localNotes);
    setFeedback(initialAttempt?.feedback || localFeedback);
    const resolvedGrade =
      initialAttempt?.grade ||
      (localGrade === 'got_it' || localGrade === 'partial' || localGrade === 'review' ? localGrade : null);
    setAssessment(resolvedGrade);
    setSaveMsg('');

    const savedImg = window.localStorage.getItem(storageBase + '_img');
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        if (savedImg) {
          const img = new Image();
          img.onload = () => {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            setHasDrawn(true);
          };
          img.src = savedImg;
        } else {
          setHasDrawn(false);
        }
      }
    }
    setUndoStack([]);
  }, [storageBase, initialAttempt?.grade, initialAttempt?.typedNotes, initialAttempt?.feedback]);

  function saveNotes(val: string) {
    setNotes(val);
    if (typeof window !== 'undefined') window.localStorage.setItem(storageBase + '_text', val);
  }

  function saveFeedback(val: string) {
    setFeedback(val);
    if (typeof window !== 'undefined') window.localStorage.setItem(storageBase + '_fb', val);
  }

  function insertSymbol(sym: string) {
    const el = textareaRef.current;
    if (!el) { saveNotes(notes + sym); return; }
    const start = el.selectionStart ?? notes.length;
    const end = el.selectionEnd ?? notes.length;
    const next = notes.slice(0, start) + sym + notes.slice(end);
    saveNotes(next);
    window.setTimeout(() => { el.focus(); el.setSelectionRange(start + sym.length, start + sym.length); }, 10);
  }

  function getPoint(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function persistCanvas() {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
    try { window.localStorage.setItem(storageBase + '_img', canvas.toDataURL('image/png')); } catch {}
  }

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    try { setUndoStack((prev) => [...prev.slice(-14), canvas.toDataURL('image/png')]); } catch {}
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (tool === 'eraser') {
      ctx.globalAlpha = 1; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = size * 6;
    } else if (tool === 'highlight') {
      ctx.globalAlpha = 0.28; ctx.strokeStyle = '#FACC15'; ctx.lineWidth = size * 7;
    } else {
      ctx.globalAlpha = 1; ctx.strokeStyle = color; ctx.lineWidth = size;
    }
    ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
    ctx.stroke();
    setHasDrawn(true);
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  }

  function onPointerUp() {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) { ctx.globalAlpha = 1; ctx.closePath(); }
    persistCanvas();
  }

  function handleUndo() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || undoStack.length === 0) return;
    const prevUrl = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    const img = new Image();
    img.onload = () => {
      ctx.globalAlpha = 1; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      persistCanvas();
    };
    img.src = prevUrl;
  }

  function handleClearCanvas() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.globalAlpha = 1; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    setUndoStack([]);
    if (typeof window !== 'undefined') window.localStorage.removeItem(storageBase + '_img');
  }

  function handleDownloadWork() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const out = document.createElement('canvas');
    out.width = canvas.width;
    out.height = canvas.height + 170;
    const ctx = out.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, out.width, out.height);
    ctx.fillStyle = '#0B5ED7'; ctx.fillRect(0, 0, out.width, 60);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 20px sans-serif';
    ctx.fillText('Cambridge Made Easy — ' + lessonTitle, 20, 38);
    ctx.fillStyle = '#475569'; ctx.font = '13px sans-serif';
    ctx.fillText(topicLabel + '  |  Working: ' + (notes.trim().slice(0, 100) || '(none)'), 20, 90);
    if (feedback.trim()) ctx.fillText('Corrections/Feedback: ' + feedback.trim().slice(0, 100), 20, 114);
    if (assessment) {
      const label = assessment === 'got_it' ? 'Got it (100%)' : assessment === 'partial' ? 'Partial (50%)' : 'Needs review';
      ctx.fillStyle = '#059669';
      ctx.fillText('Score: ' + label, 20, 138);
    }
    ctx.strokeStyle = '#E2E8F0'; ctx.strokeRect(10, 156, out.width - 20, canvas.height);
    ctx.drawImage(canvas, 0, 156);
    const link = document.createElement('a');
    link.download = lessonTitle.replace(/[^a-z0-9]+/gi, '_').slice(0, 40) + '_working.png';
    link.href = out.toDataURL('image/png');
    link.click();
  }

  async function saveScoreToCloud(grade: AttemptGrade) {
    setAssessment(grade);
    if (typeof window !== 'undefined') window.localStorage.setItem(storageBase + '_grade', grade);
    const scorePct = grade === 'got_it' ? 100 : grade === 'partial' ? 50 : 0;
    const nowIso = new Date().toISOString();

    setSaving(true);
    setSaveMsg('');
    try {
      const token = await getSupabaseToken();
      if (!token) {
        setSaveMsg('Saved locally (sign in to sync across devices & parent reports).');
        onAttemptSaved?.(lessonId, { grade, scorePct, typedNotes: notes, feedback, updatedAt: nowIso });
        return;
      }
      const res = await fetch('/api/worksheets/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ scopeKey, lessonId, title: lessonTitle, topicLabel, grade, typedNotes: notes, feedback }),
      });
      if (!res.ok) {
        setSaveMsg('Saved locally — cloud sync will retry next save.');
        return;
      }
      setSaveMsg('Score & working saved to your account!');
      onAttemptSaved?.(lessonId, { grade, scorePct, typedNotes: notes, feedback, updatedAt: nowIso });
    } catch {
      setSaveMsg('Saved locally — check connection for cloud sync.');
    } finally {
      setSaving(false);
    }
  }

  const hasAttempt = notes.trim().length > 0 || hasDrawn;

  return (
    <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[13.5px] font-bold text-[#0F172A]">
            Type, Draw &amp; Record Score &middot; Synced to Account
          </p>
          <p className="text-[12px] text-[#475569]">
            Write working, add corrections/feedback, then record your score so progress saves across devices.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {open && (
            <div className="flex items-center gap-1 rounded-lg bg-white p-1 ring-1 ring-slate-200">
              {([
                { k: 'both', label: 'Type + Draw' },
                { k: 'type', label: 'Type' },
                { k: 'draw', label: 'Draw' },
              ] as const).map((item) => (
                <button
                  key={item.k}
                  type="button"
                  onClick={() => setMode(item.k)}
                  className={
                    'cursor-pointer rounded-md px-2.5 py-1 text-[11.5px] font-semibold transition ' +
                    (mode === item.k ? 'bg-[#0B5ED7] text-white' : 'text-[#475569] hover:bg-slate-100')
                  }
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-[#0F172A] hover:bg-slate-50"
          >
            {open ? 'Hide pad' : 'Open working pad'}
          </button>
        </div>
      </div>

      {open && (
        <div className="mt-3 space-y-3">
          {(mode === 'both' || mode === 'type') && (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
              <div className="flex flex-wrap items-center gap-1">
                <span className="mr-1 inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#475569]">
                  <Type className="h-3.5 w-3.5" aria-hidden="true" /> Symbols:
                </span>
                {SYMBOLS.map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => insertSymbol(sym)}
                    className="cursor-pointer rounded-md border border-slate-200 bg-[#F8FAFC] px-2 py-0.5 font-mono text-[12px] font-semibold text-[#0F172A] hover:border-[#0B5ED7] hover:bg-blue-50"
                  >
                    {sym}
                  </button>
                ))}
              </div>
              <textarea
                ref={textareaRef}
                value={notes}
                onChange={(e) => saveNotes(e.target.value)}
                rows={4}
                placeholder="Type your steps, final answer, explanations, or balanced equations here..."
                className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-[13px] text-[#0F172A] placeholder:text-slate-400 focus:border-[#0B5ED7] focus:bg-white focus:outline-none"
              />
              <textarea
                value={feedback}
                onChange={(e) => saveFeedback(e.target.value)}
                rows={2}
                placeholder="Correct answer / feedback notes (what to remember next time)..."
                className="w-full rounded-lg border border-emerald-200 bg-emerald-50/40 px-3 py-2 text-[12.5px] text-[#0F172A] placeholder:text-slate-500 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>
          )}

          {(mode === 'both' || mode === 'draw') && (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button type="button" onClick={() => setTool('pen')} className={'inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[12px] font-semibold ' + (tool === 'pen' ? 'bg-[#0B5ED7] text-white' : 'border border-slate-200 bg-white text-[#475569]')}>
                    <PenTool className="h-3.5 w-3.5" aria-hidden="true" /> Pen
                  </button>
                  <button type="button" onClick={() => setTool('highlight')} className={'inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[12px] font-semibold ' + (tool === 'highlight' ? 'bg-amber-400 text-slate-900' : 'border border-slate-200 bg-white text-[#475569]')}>
                    <Highlighter className="h-3.5 w-3.5" aria-hidden="true" /> Highlight
                  </button>
                  <button type="button" onClick={() => setTool('eraser')} className={'inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[12px] font-semibold ' + (tool === 'eraser' ? 'bg-slate-800 text-white' : 'border border-slate-200 bg-white text-[#475569]')}>
                    <Eraser className="h-3.5 w-3.5" aria-hidden="true" /> Eraser
                  </button>
                  <div className="mx-1 flex items-center gap-1">
                    {COLORS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        aria-label={c.label}
                        onClick={() => { setColor(c.hex); setTool('pen'); }}
                        className={'h-5 w-5 cursor-pointer rounded-full border-2 ' + (color === c.hex && tool === 'pen' ? 'border-[#0B5ED7] scale-110' : 'border-slate-300')}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                  <select aria-label="Pen thickness" value={size} onChange={(e) => setSize(Number(e.target.value))} className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2 py-1 text-[12px] text-[#0F172A]">
                    <option value={2}>Fine</option>
                    <option value={3.5}>Medium</option>
                    <option value={6}>Thick</option>
                  </select>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button type="button" disabled={undoStack.length === 0} onClick={handleUndo} className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[12px] font-semibold text-[#475569] hover:bg-slate-50 disabled:opacity-40">
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Undo
                  </button>
                  <button type="button" onClick={handleClearCanvas} className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[12px] font-semibold text-rose-600 hover:bg-rose-50">
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Clear
                  </button>
                  <button type="button" onClick={handleDownloadWork} className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[12px] font-semibold text-white hover:bg-emerald-700">
                    <Download className="h-3.5 w-3.5" aria-hidden="true" /> Save PNG
                  </button>
                </div>
              </div>
              <canvas
                ref={canvasRef}
                width={960}
                height={340}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                className="w-full cursor-crosshair touch-none rounded-lg border border-slate-200 bg-white"
              />
            </div>
          )}

          {/* Attempt-gated Score Recording */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-[12.5px]">
              <CheckCircle2 className={'h-4 w-4 ' + (hasAttempt ? 'text-emerald-600' : 'text-slate-300')} aria-hidden="true" />
              <span className="font-semibold text-[#0F172A]">
                {saveMsg || (hasAttempt ? 'Select your score to save working & feedback:' : 'Type or draw your attempt first to unlock scoring.')}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {([
                { k: 'got_it', label: 'Got it · 100%', active: 'bg-emerald-600 text-white' },
                { k: 'partial', label: 'Partial · 50%', active: 'bg-amber-500 text-white' },
                { k: 'review', label: 'Need review', active: 'bg-rose-600 text-white' },
              ] as const).map((opt) => (
                <button
                  key={opt.k}
                  type="button"
                  disabled={!hasAttempt || saving}
                  onClick={() => saveScoreToCloud(opt.k)}
                  className={
                    'cursor-pointer rounded-lg px-3 py-1 text-[12px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ' +
                    (assessment === opt.k ? opt.active : 'border border-slate-200 bg-[#F8FAFC] text-[#475569] hover:border-[#0B5ED7]/40')
                  }
                >
                  {saving && assessment === opt.k ? 'Saving...' : opt.label}
                </button>
              ))}
            </div>
          </div>
          {saveMsg && (
            <p className="inline-flex items-center gap-1.5 text-[12px] font-medium text-emerald-700">
              <CloudCheck className="h-3.5 w-3.5" aria-hidden="true" /> {saveMsg}
            </p>
          )}
        </div>
      )}
    </div>
  );
}