import React, { useRef, useState } from 'react';
import { Upload, X, ChevronLeft, ChevronRight, ImagePlus, SlidersHorizontal } from 'lucide-react';
import { readFileAsResizedDataUrl } from '../utils/imageHelpers';

interface PhotoUploaderSectionProps {
  heroImage: string;
  heroPositionY: number;
  heroZoom: number;
  detailImages: [string, string, string, string, string];
  onHeroChange: (url: string) => void;
  onHeroFramingChange: (posY: number, zoom: number) => void;
  onDetailImagesChange: (images: [string, string, string, string, string]) => void;
}

const SLOT_HINTS = ['Dashboard', 'Front Seats', 'Steering', 'Trunk / Rear', 'Back Seats'];

export const PhotoUploaderSection: React.FC<PhotoUploaderSectionProps> = ({
  heroImage,
  heroPositionY,
  heroZoom,
  detailImages,
  onHeroChange,
  onHeroFramingChange,
  onDetailImagesChange,
}) => {
  const heroInputRef = useRef<HTMLInputElement>(null);
  const batchInputRef = useRef<HTMLInputElement>(null);
  const slotInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [draggingHero, setDraggingHero] = useState(false);
  const [draggingSlot, setDraggingSlot] = useState<number | null>(null);
  const [showFraming, setShowFraming] = useState(false);

  const handleHeroFile = async (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const dataUrl = await readFileAsResizedDataUrl(file);
    onHeroChange(dataUrl);
  };

  const handleSlotFile = async (index: number, file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const dataUrl = await readFileAsResizedDataUrl(file);
    const next = [...detailImages] as [string, string, string, string, string];
    next[index] = dataUrl;
    onDetailImagesChange(next);
  };

  const handleBatchFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const imageFiles = Array.from(files)
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, 5);
    if (imageFiles.length === 0) return;

    const urls = await Promise.all(imageFiles.map((f) => readFileAsResizedDataUrl(f)));
    const next = [...detailImages] as [string, string, string, string, string];

    // Fill empty slots first; if fewer empty slots than selected, fill from index 0
    const emptyIndices = next.map((v, i) => (v ? -1 : i)).filter((i) => i !== -1);
    if (emptyIndices.length >= urls.length) {
      urls.forEach((url, idx) => {
        next[emptyIndices[idx]] = url;
      });
    } else {
      urls.forEach((url, idx) => {
        next[idx] = url;
      });
    }
    onDetailImagesChange(next);
  };

  const swapSlots = (idxA: number, idxB: number) => {
    if (idxB < 0 || idxB > 4) return;
    const next = [...detailImages] as [string, string, string, string, string];
    const temp = next[idxA];
    next[idxA] = next[idxB];
    next[idxB] = temp;
    onDetailImagesChange(next);
  };

  const clearSlot = (idx: number) => {
    const next = [...detailImages] as [string, string, string, string, string];
    next[idx] = '';
    onDetailImagesChange(next);
  };

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900">1. Vehicle Photos</h2>
        <button
          type="button"
          onClick={() => setShowFraming((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          {showFraming ? 'Hide Framing' : 'Adjust Framing'}
        </button>
      </div>

      {/* Main Hero Photo Dropzone */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs font-medium text-slate-600">Main Exterior Photo</label>
          {heroImage && (
            <button
              type="button"
              onClick={() => onHeroChange('')}
              className="text-xs text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
            >
              Remove
            </button>
          )}
        </div>

        <input
          ref={heroInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            handleHeroFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        <div
          role="button"
          tabIndex={0}
          onClick={() => heroInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              heroInputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDraggingHero(true);
          }}
          onDragLeave={() => setDraggingHero(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDraggingHero(false);
            handleHeroFile(e.dataTransfer.files?.[0]);
          }}
          className={`relative group rounded-lg border transition-colors overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
            draggingHero
              ? 'border-blue-600 bg-blue-50/60'
              : 'border-slate-200 bg-slate-50 hover:border-slate-300'
          }`}
        >
          {heroImage ? (
            <div className="relative h-36 w-full bg-slate-900">
              <img
                src={heroImage}
                alt="Main vehicle exterior"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                style={{ objectPosition: `50% ${heroPositionY}%` }}
              />
              <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/45 transition-colors flex items-center justify-center">
                <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white text-slate-900 text-xs font-semibold shadow-sm">
                  <Upload className="w-3.5 h-3.5" />
                  Replace Photo
                </span>
              </div>
            </div>
          ) : (
            <div className="h-32 flex flex-col items-center justify-center gap-1.5 px-4 text-center">
              <Upload className="w-5 h-5 text-slate-400" />
              <p className="text-xs font-medium text-slate-700">
                Click or drag main car photo here
              </p>
              <p className="text-[11px] text-slate-400">JPG, PNG, or WEBP</p>
            </div>
          )}
        </div>

        {showFraming && (
          <div className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="hero-pos-y" className="text-xs text-slate-600 whitespace-nowrap">
                Vertical Crop
              </label>
              <input
                id="hero-pos-y"
                type="range"
                min={0}
                max={100}
                value={heroPositionY}
                onChange={(e) => onHeroFramingChange(Number(e.target.value), heroZoom)}
                className="flex-1 accent-blue-700 cursor-pointer"
              />
              <span className="text-xs font-mono tabular-nums text-slate-600 w-9 text-right">
                {heroPositionY}%
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="hero-zoom" className="text-xs text-slate-600 whitespace-nowrap">
                Zoom
              </label>
              <input
                id="hero-zoom"
                type="range"
                min={1}
                max={1.6}
                step={0.05}
                value={heroZoom}
                onChange={(e) => onHeroFramingChange(heroPositionY, Number(e.target.value))}
                className="flex-1 accent-blue-700 cursor-pointer"
              />
              <span className="text-xs font-mono tabular-nums text-slate-600 w-9 text-right">
                {heroZoom.toFixed(2)}x
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 5 Detail Thumbnails Strip */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-medium text-slate-600">
            5 Detail Photos Strip
          </label>
          <input
            ref={batchInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              handleBatchFiles(e.target.files);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => batchInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            Select All 5
          </button>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {detailImages.map((imgSrc, idx) => (
            <div key={idx} className="space-y-1">
              <input
                ref={(el) => {
                  slotInputRefs.current[idx] = el;
                }}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  handleSlotFile(idx, e.target.files?.[0]);
                  e.target.value = '';
                }}
              />

              <div
                role="button"
                tabIndex={0}
                onClick={() => slotInputRefs.current[idx]?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    slotInputRefs.current[idx]?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDraggingSlot(idx);
                }}
                onDragLeave={() => setDraggingSlot(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDraggingSlot(null);
                  handleSlotFile(idx, e.dataTransfer.files?.[0]);
                }}
                className={`relative group aspect-[4/3] rounded-md border overflow-hidden cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  draggingSlot === idx
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                }`}
                title={`Upload photo ${idx + 1} (${SLOT_HINTS[idx]})`}
              >
                {imgSrc ? (
                  <>
                    <img
                      src={imgSrc}
                      alt={`Detail ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        clearSlot(idx);
                      }}
                      aria-label={`Remove photo ${idx + 1}`}
                      className="absolute top-1 right-1 w-5 h-5 rounded bg-slate-900/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                    <Upload className="w-3.5 h-3.5 mb-0.5" />
                    <span className="text-[10px] font-medium tabular-nums">{idx + 1}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between px-0.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => swapSlots(idx, idx - 1)}
                  aria-label={`Move photo ${idx + 1} left`}
                  className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-25 cursor-pointer disabled:cursor-default"
                >
                  <ChevronLeft className="w-3 h-3" />
                </button>
                <span className="text-[10px] text-slate-500 truncate">{SLOT_HINTS[idx]}</span>
                <button
                  type="button"
                  disabled={idx === 4}
                  onClick={() => swapSlots(idx, idx + 1)}
                  aria-label={`Move photo ${idx + 1} right`}
                  className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-25 cursor-pointer disabled:cursor-default"
                >
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
