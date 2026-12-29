'use client';

import { useEffect, useState } from 'react';
import { uploadFileDirectToSupabase } from '@/lib/direct-upload';

export interface PaperQuestion {
  id: string;
  subtopic: string;
  tier: string;
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface RawPaperPdfItem {
  id: string;
  subtopic: string;
  title: string;
  qpFileName: string;
  qpStorageName: string;
  msFileName: string;
  msStorageName: string;
  createdAt: string;
}

interface PaperDefItem {
  id: string;
  label: string;
  kind: 'mcq' | 'structured';
}

interface PaperBulkImporterProps {
  isAdmin?: boolean;
  paperKey: string;
  paperLabel: string;
  paperKind: 'mcq' | 'structured';
  papers?: PaperDefItem[];
  activePaperId?: string;
  onSelectPaper?: (id: any) => void;
  selectedSubtopic?: string;
  subtopics?: string[];
}

export default function PaperBulkImporter({
  isAdmin = false,
  paperKey,
  paperLabel,
  papers = [],
  activePaperId = '',
  onSelectPaper,
  selectedSubtopic = 'ALL',
  subtopics = [],
}: PaperBulkImporterProps) {
  const [rawItems, setRawItems] = useState<RawPaperPdfItem[]>([]);
  const [uploadSubtopic, setUploadSubtopic] = useState<string>(
    selectedSubtopic && selectedSubtopic !== 'ALL' ? selectedSubtopic : ''
  );
  const [docTitle, setDocTitle] = useState<string>('');
  const [qpFile, setQpFile] = useState<File | null>(null);
  const [msFile, setMsFile] = useState<File | null>(null);
  const [status, setStatus] = useState<string>('Ready');
  const [activePreviewUrl, setActivePreviewUrl] = useState<string>('');
  const [activePreviewTitle, setActivePreviewTitle] = useState<string>('');

  useEffect(() => {
    if (selectedSubtopic && selectedSubtopic !== 'ALL') {
      setUploadSubtopic(selectedSubtopic);
    }
  }, [selectedSubtopic]);

  useEffect(() => {
    if (!paperKey) return;
    let cancelled = false;
    setStatus('Loading...');
    setActivePreviewUrl('');

    fetch(
      '/api/portal/state?scope_key=' +
        encodeURIComponent(paperKey) +
        '&paper_tab=raw_pdfs'
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { payload?: { items?: RawPaperPdfItem[] } | null } | null) => {
        if (cancelled) return;
        const saved = data?.payload?.items;
        setRawItems(Array.isArray(saved) ? saved : []);
        setStatus('Synced');
      })
      .catch(() => {
        if (cancelled) return;
        setRawItems([]);
        setStatus('Local only');
      });

    return () => {
      cancelled = true;
    };
  }, [paperKey]);

  async function handleRawPdfSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!qpFile) {
      setStatus('Select a Question Paper PDF first');
      return;
    }

    const chosenSub =
      uploadSubtopic.trim() ||
      (selectedSubtopic && selectedSubtopic !== 'ALL' ? selectedSubtopic : 'ALL');

    setStatus('Uploading PDF & Mark Scheme...');
    try {
        setStatus('Uploading Question Paper...');
        const qpUploaded = await uploadFileDirectToSupabase(qpFile, 'qp');
        let msUploaded: { storageName: string; fileName: string } | null = null;
        if (msFile) {
          setStatus('Uploading Mark Scheme...');
          msUploaded = await uploadFileDirectToSupabase(msFile, 'ms');
        }
        setStatus('Saving to Paper Bank...');
        const res = await fetch('/api/worksheets/raw-upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            paperKey,
            subtopic: chosenSub,
            title: docTitle.trim() || qpFile.name.replace(/\.pdf$/i, ''),
            qpFileName: qpUploaded.fileName,
            qpStorageName: qpUploaded.storageName,
            msFileName: msUploaded?.fileName || null,
            msStorageName: msUploaded?.storageName || null,
          }),
        });
        const text = await res.text();
        let data: { items?: unknown[]; error?: string } = {};
        try { data = JSON.parse(text); } catch {}
        if (!res.ok) {
          setStatus(data?.error || `Upload failed (${res.status})`);
          return;
        }
        if (Array.isArray(data.items)) {
          setRawItems(data.items as Parameters<typeof setRawItems>[0]);
        }
        setDocTitle('');
        setQpFile(null);
        setMsFile(null);
        setStatus('Saved to Paper Bank');
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Upload failed';
        setStatus(msg);
      }
  }

  function handleDeleteRawItem(id: string) {
    const next = rawItems.filter((item) => item.id !== id);
    setRawItems(next);
    setStatus('Saving...');
    fetch('/api/portal/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scope_key: paperKey,
        paper_tab: 'raw_pdfs',
        payload: { items: next },
      }),
    })
      .then((res) => setStatus(res.ok ? 'Saved' : 'Save error'))
      .catch(() => setStatus('Local only'));
  }

  const visibleItems =
    selectedSubtopic === 'ALL'
      ? rawItems
      : rawItems.filter(
          (item) => item.subtopic === selectedSubtopic || item.subtopic === 'ALL'
        );

  return (
    <section className="space-y-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-1">
          <h2 className="font-bold text-amber-950">
            02 · Past Paper &amp; Mark Scheme Bank ({paperLabel})
          </h2>
          <p className="text-[13.6px] text-amber-900/80">
            Filter: <span className="font-semibold">{selectedSubtopic === 'ALL' ? 'All subtopics' : selectedSubtopic}</span> · {visibleItems.length} resource(s)
          </p>
        </div>
        <span className="rounded-full border border-amber-300 bg-white px-3 py-1 font-mono text-[13.6px] font-semibold uppercase tracking-wider text-amber-900">
          {status}
        </span>
      </div>

      {papers.length > 0 && onSelectPaper && (
        <div className="flex flex-wrap gap-2 border-b border-amber-200 pb-3">
          {papers.map((p) => {
            const isActive = p.id === activePaperId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPaper(p.id)}
                className={
                  isActive
                    ? 'rounded-lg border border-amber-700 bg-amber-700 px-3.5 py-1.5 font-semibold text-white transition'
                    : 'rounded-lg border border-amber-200 bg-white px-3.5 py-1.5 font-medium text-amber-950 hover:bg-amber-100 transition'
                }
              >
                {p.label}
              </button>
            );
          })}
        </div>
      )}

      {isAdmin && (
        <form
          onSubmit={handleRawPdfSubmit}
          className="space-y-3 rounded-xl border border-amber-300 bg-white p-4"
        >
          <p className="font-semibold text-amber-950">
            Admin Upload: Topical Question Paper PDF + Mark Scheme PDF (Saved Untouched)
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-medium text-slate-700">
                Assign to Subtopic
              </label>
              <select
                value={uploadSubtopic}
                onChange={(e) => setUploadSubtopic(e.target.value)}
                className="mt-1 w-full rounded-lg border border-amber-200 bg-white p-2 text-slate-900"
              >
                <option value="ALL">All subtopics (General paper resource)</option>
                {subtopics.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-700">
                Resource Title (optional)
              </label>
              <input
                type="text"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="e.g. Oct/Nov 2024 Topical Questions"
                className="mt-1 w-full rounded-lg border border-amber-200 bg-white p-2 text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 rounded-lg border border-dashed border-amber-300 bg-amber-50/50 p-3 cursor-pointer">
              <span className="font-semibold text-amber-950">
                1. Question Paper PDF *
              </span>
              <span className="text-slate-600">
                {qpFile ? qpFile.name : 'Click to select Question Paper (.pdf)'}
              </span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => setQpFile(e.target.files?.[0] || null)}
              />
            </label>

            <label className="flex flex-col gap-1 rounded-lg border border-dashed border-emerald-300 bg-emerald-50/50 p-3 cursor-pointer">
              <span className="font-semibold text-emerald-950">
                2. Mark Scheme PDF (optional)
              </span>
              <span className="text-slate-600">
                {msFile ? msFile.name : 'Click to select Mark Scheme (.pdf)'}
              </span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => setMsFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-amber-700 px-4 py-2 font-semibold text-white transition hover:bg-amber-800"
          >
            Upload Question Paper &amp; Mark Scheme
          </button>
        </form>
      )}

      {activePreviewUrl && (
        <div className="space-y-2 rounded-xl border border-amber-300 bg-white p-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-amber-950">{activePreviewTitle}</span>
            <button
              type="button"
              onClick={() => setActivePreviewUrl('')}
              className="rounded border border-slate-300 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100"
            >
              Close Viewer
            </button>
          </div>
          <iframe
            src={activePreviewUrl}
            title={activePreviewTitle}
            className="h-[520px] w-full rounded-lg border border-slate-200 bg-white"
          />
        </div>
      )}

      <div className="space-y-2.5">
        {visibleItems.length === 0 ? (
          <div className="rounded-xl border border-amber-200 bg-white p-4 text-slate-600">
            No uploaded PDFs for this paper &amp; subtopic yet. Switch to &ldquo;All subtopics&rdquo; above or check another paper.
          </div>
        ) : (
          visibleItems.map((item) => {
            const qpUrl =
              '/api/worksheets/page?file=' +
              encodeURIComponent(item.qpStorageName) +
              '&page=1&endPage=99';
            const msUrl = item.msStorageName
              ? '/api/worksheets/page?file=' +
                encodeURIComponent(item.msStorageName) +
                '&page=1&endPage=99'
              : '';

            return (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-white p-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-amber-100 px-2 py-0.5 font-mono font-semibold text-amber-950">
                      {item.subtopic === 'ALL' ? 'All Subtopics' : item.subtopic}
                    </span>
                    <h3 className="font-bold text-slate-900">{item.title}</h3>
                  </div>
                  <p className="text-slate-500">
                    Question Paper: {item.qpFileName}
                    {item.msFileName ? ' · Mark Scheme: ' + item.msFileName : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActivePreviewTitle(item.title + ' — Question Paper');
                      setActivePreviewUrl(qpUrl);
                    }}
                    className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    View Questions
                  </button>
                  <a
                    href={qpUrl}
                    download={item.qpFileName || 'question-paper.pdf'}
                    className="rounded-lg bg-[#4f46e5] px-3 py-1.5 font-semibold text-white hover:bg-indigo-700"
                  >
                    Download QP
                  </a>

                  {msUrl && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setActivePreviewTitle(item.title + ' — Mark Scheme');
                          setActivePreviewUrl(msUrl);
                        }}
                        className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        View MS
                      </button>
                      <a
                        href={msUrl}
                        download={item.msFileName || 'mark-scheme.pdf'}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                      >
                        Download MS
                      </a>
                    </>
                  )}

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleDeleteRawItem(item.id)}
                      className="rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}