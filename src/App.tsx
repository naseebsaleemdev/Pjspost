/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Trash2, Download } from 'lucide-react';
import {
  BLANK_VEHICLE_DATA,
  CarPostData,
  DEFAULT_POST_DATA,
  SavedDraft,
  YARIS_CROSS_DATA,
} from './types/post';
import { PhotoUploaderSection } from './components/PhotoUploaderSection';
import { CarDetailsForm } from './components/CarDetailsForm';
import { PostPreviewStage } from './components/PostPreviewStage';
import { renderCarPostCanvas } from './utils/renderPostCanvas';

const DRAFTS_STORAGE_KEY = 'pjs_venture_post_drafts_v1';

export default function App() {
  const [postData, setPostData] = useState<CarPostData>(YARIS_CROSS_DATA);
  const [viewMode, setViewMode] = useState<'preview' | 'compare'>('preview');
  const [drafts, setDrafts] = useState<SavedDraft[]>(() => {
    try {
      const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedDraft[]) : [];
    } catch {
      return [];
    }
  });
  const [draftSavedNotice, setDraftSavedNotice] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [drafts]);

  const updateField = <K extends keyof CarPostData>(key: K, value: CarPostData[K]) => {
    setPostData((prev) => ({ ...prev, [key]: value }));
  };

  const bulkUpdateFields = (updates: Partial<CarPostData>) => {
    setPostData((prev) => ({ ...prev, ...updates }));
  };

  const handleSaveDraft = () => {
    const title =
      `${postData.carTitleMain} ${postData.carTitleHighlight}`.trim() || 'Untitled Vehicle';
    const newDraft: SavedDraft = {
      id: `${Date.now()}`,
      title,
      updatedAt: Date.now(),
      data: postData,
    };
    setDrafts((prev) => [newDraft, ...prev].slice(0, 12));
    setDraftSavedNotice(true);
    setTimeout(() => setDraftSavedNotice(false), 2000);
  };

  const handleLoadDraft = (draft: SavedDraft) => {
    setPostData({ ...DEFAULT_POST_DATA, ...draft.data });
  };

  const handleDeleteDraft = (id: string) => {
    setDrafts((prev) => prev.filter((d) => d.id !== id));
  };

  const handleTopBarDownload = async () => {
    const offscreen = document.createElement('canvas');
    await renderCarPostCanvas(offscreen, postData, { showEmptyLabels: false });
    const url = offscreen.toDataURL('image/png', 0.96);
    const raw = `${postData.carTitleMain || 'pjs-venture'} ${postData.carTitleHighlight || 'post'}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${raw || 'pjs-venture-post'}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-3.5">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-8">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            PJS Venture Post Studio
          </span>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setPostData(BLANK_VEHICLE_DATA)}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              New Blank Car
            </button>
            <button
              type="button"
              onClick={() => setPostData(DEFAULT_POST_DATA)}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Load Sample
            </button>
            <button
              type="button"
              onClick={() =>
                setViewMode((m) => (m === 'preview' ? 'compare' : 'preview'))
              }
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {viewMode === 'compare' ? 'Single Preview' : 'Compare Reference'}
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleTopBarDownload}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Post
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col lg:flex-row items-start gap-6">
          {/* Left Editor Panel */}
          <aside className="w-full lg:w-[460px] xl:w-[490px] shrink-0 bg-white border border-slate-200 rounded-xl p-5 space-y-6">
            {/* Mobile quick actions */}
            <div className="flex md:hidden items-center gap-3 pb-3 border-b border-slate-200 text-xs font-medium">
              <button
                type="button"
                onClick={() => setPostData(BLANK_VEHICLE_DATA)}
                className="text-slate-700 hover:text-slate-900 underline underline-offset-4 cursor-pointer"
              >
                New Blank Car
              </button>
              <span className="text-slate-300">/</span>
              <button
                type="button"
                onClick={() => setPostData(DEFAULT_POST_DATA)}
                className="text-slate-700 hover:text-slate-900 underline underline-offset-4 cursor-pointer"
              >
                Load Sample
              </button>
            </div>

            <PhotoUploaderSection
              heroImage={postData.heroImage}
              heroPositionY={postData.heroPositionY}
              heroZoom={postData.heroZoom}
              detailImages={postData.detailImages}
              onHeroChange={(url) => updateField('heroImage', url)}
              onHeroFramingChange={(posY, zoom) => {
                setPostData((prev) => ({
                  ...prev,
                  heroPositionY: posY,
                  heroZoom: zoom,
                }));
              }}
              onDetailImagesChange={(imgs) => updateField('detailImages', imgs)}
            />

            <CarDetailsForm
              data={postData}
              onChange={updateField}
              onBulkUpdate={bulkUpdateFields}
            />

            {/* Saved Vehicle Drafts */}
            {drafts.length > 0 && (
              <section className="pt-5 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-900">Saved Drafts</h2>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {drafts.length} saved
                  </span>
                </div>

                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                  {drafts.map((draft) => (
                    <div
                      key={draft.id}
                      className="flex items-center justify-between gap-3 px-3 py-2.5 bg-white hover:bg-slate-50 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => handleLoadDraft(draft)}
                        className="flex-1 text-left min-w-0 cursor-pointer"
                      >
                        <p className="text-xs font-semibold text-slate-900 truncate">
                          {draft.title}
                        </p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {draft.data.pricePrefix}
                          {draft.data.priceAmount || '0'} · {draft.data.arrivalDate || 'TBA'}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDraft(draft.id)}
                        aria-label={`Delete draft ${draft.title}`}
                        className="p-1.5 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </aside>

          {/* Right Live Preview Stage */}
          <section className="flex-1 w-full lg:sticky lg:top-[76px] bg-slate-100 border border-slate-200 rounded-xl p-4 sm:p-6">
            <PostPreviewStage
              data={postData}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onTemplateChange={(tpl) => updateField('templateId', tpl)}
              onSaveDraft={handleSaveDraft}
              draftSavedNotice={draftSavedNotice}
            />
          </section>
        </div>
      </main>
    </div>
  );
}
