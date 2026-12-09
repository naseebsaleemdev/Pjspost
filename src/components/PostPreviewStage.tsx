import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Copy, Check, Download, BookmarkPlus, RotateCcw } from 'lucide-react';
import { CarPostData, POST_TEMPLATES, PostTemplateId } from '../types/post';
import { renderCarPostCanvas } from '../utils/renderPostCanvas';
import { generatePostDescription } from '../utils/generatePostDescription';

interface PostPreviewStageProps {
  data: CarPostData;
  viewMode: 'preview' | 'compare';
  onViewModeChange: (mode: 'preview' | 'compare') => void;
  onTemplateChange: (templateId: PostTemplateId) => void;
  onSaveDraft: () => void;
  draftSavedNotice: boolean;
}

const TemplateWireframeIcon: React.FC<{ id: PostTemplateId; active: boolean }> = ({
  id,
  active,
}) => {
  const stroke = active ? '#1D4ED8' : '#64748B';
  const fillMuted = active ? '#DBEAFE' : '#E2E8F0';
  const fillAccent = active ? '#F5A623' : '#94A3B8';

  if (id === 'classic') {
    return (
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
        <rect x="1.5" y="1.5" width="23" height="23" rx="2.5" stroke={stroke} strokeWidth="1.5" />
        <rect x="3" y="3" width="20" height="10" rx="1" fill={fillMuted} />
        <rect x="3" y="14.5" width="20" height="3.5" rx="0.75" fill={fillAccent} />
        <rect x="3" y="19.5" width="9" height="3" rx="0.75" fill={stroke} />
      </svg>
    );
  }
  if (id === 'split_showcase') {
    return (
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
        <rect x="1.5" y="1.5" width="23" height="23" rx="2.5" stroke={stroke} strokeWidth="1.5" />
        <rect x="3" y="3" width="13.5" height="13" rx="1" fill={fillMuted} />
        <rect x="18" y="3" width="5" height="2.6" rx="0.6" fill={fillAccent} />
        <rect x="18" y="6.5" width="5" height="2.6" rx="0.6" fill={fillAccent} />
        <rect x="18" y="10" width="5" height="2.6" rx="0.6" fill={fillAccent} />
        <rect x="18" y="13.5" width="5" height="2.5" rx="0.6" fill={fillAccent} />
        <rect x="3" y="18" width="20" height="4.5" rx="0.75" fill={stroke} />
      </svg>
    );
  }
  if (id === 'magazine_hero') {
    return (
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
        <rect x="1.5" y="1.5" width="23" height="23" rx="2.5" stroke={stroke} strokeWidth="1.5" />
        <rect x="3" y="3" width="20" height="13" rx="1" fill={fillMuted} />
        <rect x="4.5" y="11" width="9" height="3.5" rx="0.75" fill={stroke} />
        <rect x="15" y="11" width="6.5" height="3.5" rx="0.75" fill={fillAccent} />
        <rect x="3" y="17.5" width="20" height="5" rx="0.75" fill={fillMuted} />
      </svg>
    );
  }
  if (id === 'clean_card') {
    return (
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
        <rect x="1.5" y="1.5" width="23" height="23" rx="2.5" stroke={stroke} strokeWidth="1.5" />
        <rect x="3" y="3" width="20" height="4" rx="0.75" fill={stroke} />
        <rect x="3.5" y="8.5" width="19" height="9" rx="1.2" fill={fillMuted} />
        <rect x="3.5" y="19" width="4" height="3.5" rx="0.75" fill={fillAccent} />
        <rect x="8.8" y="19" width="4" height="3.5" rx="0.75" fill={fillAccent} />
        <rect x="14.1" y="19" width="4" height="3.5" rx="0.75" fill={fillAccent} />
        <rect x="19.4" y="19" width="3.2" height="3.5" rx="0.75" fill={fillAccent} />
      </svg>
    );
  }
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <rect x="1.5" y="1.5" width="23" height="23" rx="2.5" fill="#FFFFFF" stroke={stroke} strokeWidth="1.5" />
      <rect x="4" y="3.5" width="18" height="2.5" rx="0.6" fill="#CBD5E1" />
      <rect x="4" y="7.5" width="18" height="9" rx="1.2" fill={fillMuted} stroke={stroke} strokeWidth="0.9" />
      <rect x="13.5" y="13.5" width="7.5" height="4" rx="1" fill="#0F172A" />
      <rect x="4" y="19" width="3.8" height="3.2" rx="0.6" fill={stroke} />
      <rect x="8.7" y="19" width="3.8" height="3.2" rx="0.6" fill={stroke} />
      <rect x="13.4" y="19" width="3.8" height="3.2" rx="0.6" fill={stroke} />
      <rect x="18.2" y="19" width="3.8" height="3.2" rx="0.6" fill={stroke} />
    </svg>
  );
};

export const PostPreviewStage: React.FC<PostPreviewStageProps> = ({
  data,
  viewMode,
  onViewModeChange,
  onTemplateChange,
  onSaveDraft,
  draftSavedNotice,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [customDescription, setCustomDescription] = useState<string | null>(null);
  const [descCopied, setDescCopied] = useState(false);

  const autoDescription = useMemo(() => generatePostDescription(data), [data]);
  const activeDescription = customDescription ?? autoDescription;

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;

    renderCarPostCanvas(canvas, data, { showEmptyLabels: true }).then(() => {
      if (cancelled) return;
    });

    return () => {
      cancelled = true;
    };
  }, [data]);

  const getCleanFilename = (ext: 'png' | 'jpg') => {
    const raw = `${data.carTitleMain || 'pjs-venture'} ${data.carTitleHighlight || 'post'}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    return `${raw || 'pjs-venture-post'}.${ext}`;
  };

  const handleDownload = async (format: 'png' | 'jpg') => {
    setExporting(true);
    try {
      const offscreen = document.createElement('canvas');
      await renderCarPostCanvas(offscreen, data, { showEmptyLabels: false });
      const mime = format === 'png' ? 'image/png' : 'image/jpeg';
      const url = offscreen.toDataURL(mime, 0.96);
      const a = document.createElement('a');
      a.href = url;
      a.download = getCleanFilename(format);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setExporting(false);
    }
  };

  const handleCopyImage = async () => {
    setExporting(true);
    try {
      const offscreen = document.createElement('canvas');
      await renderCarPostCanvas(offscreen, data, { showEmptyLabels: false });
      const blob = await new Promise<Blob | null>((resolve) =>
        offscreen.toBlob((b) => resolve(b), 'image/png')
      );
      if (blob && navigator.clipboard && 'write' in navigator.clipboard) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Fallback gracefully if clipboard permission is blocked in iframe
      await handleDownload('png');
    } finally {
      setExporting(false);
    }
  };

  const handleCopyDescription = async () => {
    try {
      if (navigator.clipboard && 'writeText' in navigator.clipboard) {
        await navigator.clipboard.writeText(activeDescription);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = activeDescription;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setDescCopied(true);
    setTimeout(() => setDescCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Stage Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/80 rounded-lg">
          <button
            type="button"
            onClick={() => onViewModeChange('preview')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'preview'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Live Post
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('compare')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'compare'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Compare Original
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSaveDraft}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {draftSavedNotice ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Saved
              </>
            ) : (
              <>
                <BookmarkPlus className="w-3.5 h-3.5" />
                Save Draft
              </>
            )}
          </button>

          <button
            type="button"
            disabled={exporting}
            onClick={handleCopyImage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy
              </>
            )}
          </button>

          <button
            type="button"
            disabled={exporting}
            onClick={() => handleDownload('jpg')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            JPG
          </button>

          <button
            type="button"
            disabled={exporting}
            onClick={() => handleDownload('png')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            Download PNG
          </button>
        </div>
      </div>

      {/* Format Selector Strip */}
      <div className="mb-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2">
          {POST_TEMPLATES.map((tpl) => {
            const active = (data.templateId || 'classic') === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onTemplateChange(tpl.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-white border-blue-600 ring-1 ring-blue-600/20 text-slate-900 shadow-sm'
                    : 'bg-white/75 border-slate-200 text-slate-700 hover:bg-white hover:border-slate-300'
                }`}
              >
                <TemplateWireframeIcon id={tpl.id} active={active} />
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{tpl.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{tpl.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Canvas Preview Surface */}
      <div
        className={`grid gap-5 items-start ${
          viewMode === 'compare' ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        <div className="flex flex-col items-center">
          {viewMode === 'compare' && (
            <p className="text-xs font-medium text-slate-500 mb-2 self-start">
              Your Generated Post · 1600 × 1600 px
            </p>
          )}
          <div
            className={`w-full overflow-hidden rounded-lg border border-slate-200 shadow-sm ${
              data.templateId === 'minimalist' ? 'bg-white' : 'bg-[#0F2348]'
            } ${viewMode === 'preview' ? 'max-w-[640px]' : ''}`}
          >
            <canvas
              ref={canvasRef}
              width={1600}
              height={1600}
              className="w-full h-auto block aspect-square"
            />
          </div>
        </div>

        {viewMode === 'compare' && (
          <div className="flex flex-col items-center">
            <p className="text-xs font-medium text-slate-500 mb-2 self-start">
              Original Reference Template · 1600 × 1600 px
            </p>
            <div className="w-full overflow-hidden rounded-lg border border-slate-200 bg-[#0F2348] shadow-sm">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-11-24_at_4.47.58_AM_8228f1cc.jpeg"
                alt="Original PJS Venture reference post"
                referrerPolicy="no-referrer"
                className="w-full h-auto block aspect-square object-cover"
              />
            </div>
          </div>
        )}
      </div>

      <p className="mt-3 text-center text-xs text-slate-500 tabular-nums">
        Output resolution: 1600 × 1600 px (1:1 Instagram & Facebook ready)
      </p>

      {/* Auto-Generated Post Description */}
      <div className="mt-5 bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Post Description
            </h3>
            <p className="text-xs text-slate-500">
              Auto-updates from your car details — copy and paste when posting
            </p>
          </div>
          <div className="flex items-center gap-2">
            {customDescription !== null && (
              <button
                type="button"
                onClick={() => setCustomDescription(null)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Auto
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyDescription}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {descCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Copied Description
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Description
                </>
              )}
            </button>
          </div>
        </div>

        <textarea
          aria-label="Generated post description"
          rows={15}
          value={activeDescription}
          onChange={(e) => setCustomDescription(e.target.value)}
          className="w-full p-3 rounded-lg border border-slate-200 bg-slate-50 text-xs sm:text-[13px] leading-relaxed text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors resize-y"
        />
      </div>
    </div>
  );
};
