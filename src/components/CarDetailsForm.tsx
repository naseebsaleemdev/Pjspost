import React, { useRef, useState } from 'react';
import { ChevronDown, ClipboardPaste, Lock, Unlock, Upload } from 'lucide-react';
import { CarPostData } from '../types/post';
import { readFileAsResizedDataUrl } from '../utils/imageHelpers';
import { parseVehicleSpecsText } from '../utils/parseSpecsText';

interface CarDetailsFormProps {
  data: CarPostData;
  onChange: <K extends keyof CarPostData>(key: K, value: CarPostData[K]) => void;
  onBulkUpdate: (updates: Partial<CarPostData>) => void;
}

const inputClass =
  'w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors';

const labelClass = 'block text-xs font-medium text-slate-600 mb-1';

export const CarDetailsForm: React.FC<CarDetailsFormProps> = ({
  data,
  onChange,
  onBulkUpdate,
}) => {
  const [showBrandSettings, setShowBrandSettings] = useState(false);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = async (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const url = await readFileAsResizedDataUrl(file, 600);
    onChange('logoImage', url);
  };

  const handleApplyPaste = () => {
    if (!pasteText.trim()) return;
    const parsed = parseVehicleSpecsText(pasteText);
    onBulkUpdate(parsed);
    setPasteText('');
    setShowPasteBox(false);
  };

  return (
    <div className="space-y-6">
      {/* Section 2: Title, Deal Badge & Pricing */}
      <section className="space-y-4 pt-5 border-t border-slate-200">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">2. Car Title, Price & Arrival</h2>
          <button
            type="button"
            onClick={() => setShowPasteBox((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ClipboardPaste className="w-3.5 h-3.5" />
            {showPasteBox ? 'Close Paste' : 'Paste Specs Text'}
          </button>
        </div>

        {showPasteBox && (
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
            <label htmlFor="paste-specs-area" className="block text-xs font-medium text-slate-700">
              Paste Make, Model, Year, Mileage, Engine, Fuel, Transmission, and Price:
            </label>
            <textarea
              id="paste-specs-area"
              rows={5}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={`Make : Toyota\nModel : Yaris Cross\nYear : 2022\nMileage : 108,537 km\nFuel : Hybrid\nTransmission : AT\nEngine Size : 1,500 cc\nThe C&F price is US $13,750 landed`}
              className="w-full p-2.5 rounded-md border border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPasteBox(false)}
                className="px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyPaste}
                className="px-3 py-1.5 rounded-md bg-blue-700 hover:bg-blue-800 text-xs font-semibold text-white cursor-pointer"
              >
                Fill Details
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-8">
            <label htmlFor="car-title-main" className={labelClass}>
              Car Name & Year (White Text)
            </label>
            <input
              id="car-title-main"
              type="text"
              value={data.carTitleMain}
              onChange={(e) => onChange('carTitleMain', e.target.value)}
              placeholder="e.g. HONDA FIT 2016"
              className={inputClass}
            />
          </div>
          <div className="col-span-4">
            <label htmlFor="car-title-highlight" className={labelClass}>
              Highlight (Gold)
            </label>
            <input
              id="car-title-highlight"
              type="text"
              value={data.carTitleHighlight}
              onChange={(e) => onChange('carTitleHighlight', e.target.value)}
              placeholder="e.g. HYBRID"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-6">
            <label htmlFor="price-prefix" className={labelClass}>
              Price Prefix
            </label>
            <input
              id="price-prefix"
              type="text"
              value={data.pricePrefix}
              onChange={(e) => onChange('pricePrefix', e.target.value)}
              placeholder="C&F US $"
              className={inputClass}
            />
          </div>
          <div className="col-span-6">
            <label htmlFor="price-amount" className={labelClass}>
              Price Amount
            </label>
            <input
              id="price-amount"
              type="text"
              value={data.priceAmount}
              onChange={(e) => onChange('priceAmount', e.target.value)}
              placeholder="5,610"
              className={`${inputClass} font-mono tabular-nums`}
            />
          </div>
        </div>

        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-7">
            <label htmlFor="arrival-line1" className={labelClass}>
              Port / Arrival Label
            </label>
            <input
              id="arrival-line1"
              type="text"
              value={data.arrivalLine1}
              onChange={(e) => onChange('arrivalLine1', e.target.value)}
              placeholder="Arriving Castries Port"
              className={inputClass}
            />
          </div>
          <div className="col-span-5">
            <label htmlFor="arrival-date" className={labelClass}>
              Arrival Date (Gold)
            </label>
            <input
              id="arrival-date"
              type="text"
              value={data.arrivalDate}
              onChange={(e) => onChange('arrivalDate', e.target.value)}
              placeholder="12 January"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="deal-badge" className={labelClass}>
            Top-Right Banner
          </label>
          <input
            id="deal-badge"
            type="text"
            value={data.dealBadge}
            onChange={(e) => onChange('dealBadge', e.target.value)}
            placeholder="PORT BALANCE DEAL"
            className={inputClass}
          />
        </div>
      </section>

      {/* Section 3: 4 Specs Grid */}
      <section className="space-y-4 pt-5 border-t border-slate-200">
        <h2 className="text-sm font-semibold text-slate-900">3. Specifications</h2>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="spec-1" className={labelClass}>
              {data.spec1Label || 'Spec 1'}
            </label>
            <input
              id="spec-1"
              type="text"
              value={data.spec1Value}
              onChange={(e) => onChange('spec1Value', e.target.value)}
              placeholder="89,258 km"
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="spec-2" className={labelClass}>
              {data.spec2Label || 'Spec 2'}
            </label>
            <input
              id="spec-2"
              type="text"
              value={data.spec2Value}
              onChange={(e) => onChange('spec2Value', e.target.value)}
              placeholder="1,500 cc"
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="spec-3" className={labelClass}>
              {data.spec3Label || 'Spec 3'}
            </label>
            <input
              id="spec-3"
              type="text"
              value={data.spec3Value}
              onChange={(e) => onChange('spec3Value', e.target.value)}
              placeholder="Hybrid"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="spec-4" className={labelClass}>
              {data.spec4Label || 'Spec 4'}
            </label>
            <input
              id="spec-4"
              type="text"
              value={data.spec4Value}
              onChange={(e) => onChange('spec4Value', e.target.value)}
              placeholder="Automatic"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2.5 pt-1">
          <div>
            <label htmlFor="caption-year" className={labelClass}>
              Year
            </label>
            <input
              id="caption-year"
              type="text"
              value={data.carYear}
              onChange={(e) => onChange('carYear', e.target.value)}
              placeholder="2016"
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="caption-steering" className={labelClass}>
              Steering
            </label>
            <input
              id="caption-steering"
              type="text"
              value={data.steering}
              onChange={(e) => onChange('steering', e.target.value)}
              placeholder="RHD"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="caption-color" className={labelClass}>
              Color
            </label>
            <input
              id="caption-color"
              type="text"
              value={data.color}
              onChange={(e) => onChange('color', e.target.value)}
              placeholder="Blue"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="caption-seats" className={labelClass}>
              Seats
            </label>
            <input
              id="caption-seats"
              type="text"
              value={data.seats}
              onChange={(e) => onChange('seats', e.target.value)}
              placeholder="5"
              className={`${inputClass} tabular-nums`}
            />
          </div>
        </div>
      </section>

      {/* Watermark Toggle */}
      <section className="pt-5 border-t border-slate-200">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <label
              htmlFor="bottom-watermark-toggle"
              className="block text-sm font-semibold text-slate-900 cursor-pointer"
            >
              PJS Venture Watermark
            </label>
            <p className="text-xs text-slate-500 mt-0.5">
              Add branded PJS Venture logo badge at the bottom-right corner
            </p>
          </div>
          <button
            id="bottom-watermark-toggle"
            type="button"
            role="switch"
            aria-checked={data.showBottomWatermark}
            onClick={() => onChange('showBottomWatermark', !data.showBottomWatermark)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
              data.showBottomWatermark ? 'bg-blue-700' : 'bg-slate-200'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                data.showBottomWatermark ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Section 4: Optional Fixed Template Branding & Footer Overrides */}
      <section className="pt-5 border-t border-slate-200">
        <button
          type="button"
          onClick={() => setShowBrandSettings((v) => !v)}
          className="w-full flex items-center justify-between text-left py-1 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            {showBrandSettings ? (
              <Unlock className="w-3.5 h-3.5 text-blue-600" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-slate-400" />
            )}
            Brand, Tagline & Footer Details (Default Locked)
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform ${
              showBrandSettings ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showBrandSettings && (
          <div className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="price-sub1" className={labelClass}>
                  Price Tag Line 1
                </label>
                <input
                  id="price-sub1"
                  type="text"
                  value={data.priceSubLine1}
                  onChange={(e) => onChange('priceSubLine1', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="price-sub2" className={labelClass}>
                  Price Tag Line 2
                </label>
                <input
                  id="price-sub2"
                  type="text"
                  value={data.priceSubLine2}
                  onChange={(e) => onChange('priceSubLine2', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="tagline" className={labelClass}>
                Bottom Tagline
              </label>
              <input
                id="tagline"
                type="text"
                value={data.tagline}
                onChange={(e) => onChange('tagline', e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="fb-handle" className={labelClass}>
                  Facebook Name
                </label>
                <input
                  id="fb-handle"
                  type="text"
                  value={data.socialFb}
                  onChange={(e) => onChange('socialFb', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ig-handle" className={labelClass}>
                  Instagram Name
                </label>
                <input
                  id="ig-handle"
                  type="text"
                  value={data.socialIg}
                  onChange={(e) => onChange('socialIg', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="footer-email" className={labelClass}>
                  Email
                </label>
                <input
                  id="footer-email"
                  type="text"
                  value={data.email}
                  onChange={(e) => onChange('email', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="footer-web" className={labelClass}>
                  Website
                </label>
                <input
                  id="footer-web"
                  type="text"
                  value={data.website}
                  onChange={(e) => onChange('website', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              <div>
                <label htmlFor="lbl-1" className={labelClass}>
                  Tab 1
                </label>
                <input
                  id="lbl-1"
                  type="text"
                  value={data.spec1Label}
                  onChange={(e) => onChange('spec1Label', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="lbl-2" className={labelClass}>
                  Tab 2
                </label>
                <input
                  id="lbl-2"
                  type="text"
                  value={data.spec2Label}
                  onChange={(e) => onChange('spec2Label', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="lbl-3" className={labelClass}>
                  Tab 3
                </label>
                <input
                  id="lbl-3"
                  type="text"
                  value={data.spec3Label}
                  onChange={(e) => onChange('spec3Label', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="lbl-4" className={labelClass}>
                  Tab 4
                </label>
                <input
                  id="lbl-4"
                  type="text"
                  value={data.spec4Label}
                  onChange={(e) => onChange('spec4Label', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2.5">
                {data.logoImage && (
                  <img
                    src={data.logoImage}
                    alt="Brand logo"
                    className="w-9 h-9 rounded border border-slate-200 object-contain bg-white p-0.5"
                  />
                )}
                <span className="text-xs text-slate-600">Top-left Logo Badge</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    handleLogoUpload(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Change Logo
                </button>
                {data.logoImage !== '/assets/pjs-logo.png' && (
                  <button
                    type="button"
                    onClick={() => onChange('logoImage', '/assets/pjs-logo.png')}
                    className="text-xs text-blue-700 hover:underline cursor-pointer"
                  >
                    Restore PJS Logo
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
