import React, { useEffect, useRef, useState } from 'react';
import { Copy, Check, Download, BookmarkPlus } from 'lucide-react';
import { CarPostData } from '../types/post';
import { renderCarPostCanvas } from '../utils/renderPostCanvas';

interface PostPreviewStageProps {
  data: CarPostData;
  viewMode: 'preview' | 'compare';
  onViewModeChange: (mode: 'preview' | 'compare') => void;
  onSaveDraft: () => void;
  draftSavedNotice: boolean;
}

export const PostPreviewStage: React.FC<PostPreviewStageProps> = ({
  data,
  viewMode,
  onViewModeChange,
  onSaveDraft,
  draftSavedNotice,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);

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
            className={`w-full overflow-hidden rounded-lg border border-slate-200 bg-[#0F2348] shadow-sm ${
              viewMode === 'preview' ? 'max-w-[640px]' : ''
            }`}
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
    </div>
  );
};
