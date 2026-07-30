import React, { useState } from 'react';
import { Image as ImageIcon, Upload, AlertCircle, Copy, Check, Sparkles, X, FileText, CheckCircle2 } from 'lucide-react';
import { ClassificationResult } from '../types';
import { SCREENSHOT_SAMPLES } from '../data/sampleMessages';
import { useLanguage } from '../context/LanguageContext';
import { FuturisticVisionCanvas } from './FuturisticVisionCanvas';

interface ScreenshotScannerProps {
  onClassificationComplete: (result: ClassificationResult) => void;
}

export const ScreenshotScanner: React.FC<ScreenshotScannerProps> = ({ onClassificationComplete }) => {
  const [selectedImageBase64, setSelectedImageBase64] = useState<string | null>(null);
  const [imageFileName, setImageFileName] = useState<string>('');
  const [ocrText, setOcrText] = useState('');
  const [sampleTitle, setSampleTitle] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { language, t } = useLanguage();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG or JPG).');
      return;
    }

    setError(null);
    setImageFileName(file.name);
    setSampleTitle('');

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedImageBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSelectSample = (sample: typeof SCREENSHOT_SAMPLES[0]) => {
    setSampleTitle(sample.title);
    setOcrText(sample.messageText);
    setImageFileName(sample.title);
    setError(null);

    // Generate a clean mock canvas receipt representation as base64 data URL
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, 400, 300);
      ctx.fillStyle = sample.expectedVerdict === 'FRAUD' ? '#F43F5E' : '#10B981';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(sample.title.toUpperCase(), 20, 40);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '12px sans-serif';
      ctx.fillText(`Receipt Text: ${sample.messageText.substring(0, 45)}...`, 20, 80);
      ctx.fillText(`Expected Status: ${sample.expectedVerdict}`, 20, 110);
      ctx.strokeStyle = '#334155';
      ctx.strokeRect(10, 10, 380, 280);
      setSelectedImageBase64(canvas.toDataURL('image/png'));
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImageBase64 && !ocrText.trim()) {
      setError(t.scanners?.errorEmpty || 'Please upload a payment screenshot or select a sample receipt.');
      return;
    }

    setError(null);
    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/classify-screenshot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: selectedImageBase64 || '',
          ocrText: ocrText.trim() || `Receipt File: ${imageFileName}`,
          sampleTitle: sampleTitle || imageFileName,
          language,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const data: ClassificationResult = await response.json();
      onClassificationComplete(data);
    } catch (err: any) {
      console.error('Screenshot Analysis error:', err);
      setError(err?.message || 'Failed to communicate with RakshakAI vision server.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleClear = () => {
    setSelectedImageBase64(null);
    setImageFileName('');
    setOcrText('');
    setSampleTitle('');
    setError(null);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 border-b border-slate-800 pb-4">
        <div>
          <div className="text-xs sm:text-sm font-extrabold text-rose-400 uppercase tracking-widest flex items-center gap-1.5">
            <ImageIcon className="w-4 h-4 text-rose-400" />
            <span>MODULE 04</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mt-1">📸 Payment Screenshot Forensics</h1>
          <p className="text-sm sm:text-base text-slate-300 mt-1 font-semibold">
            Detect manipulated GPay, PhonePe, Paytm, and bank transfer receipts using AI Vision & UTR analysis.
          </p>
        </div>
        <div className="text-xs sm:text-sm font-extrabold text-slate-300 bg-slate-900 border border-rose-500/30 px-3.5 py-1.5 rounded-full shadow-sm">
          Vision & Receipt Forensics
        </div>
      </div>

      {/* Main Form Card */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6 border border-slate-800 shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* File Drag & Drop Box */}
          <div className="space-y-2">
            <label className="text-xs sm:text-sm font-extrabold text-slate-200 block">
              Upload Payment Receipt Screenshot <span className="text-slate-400 font-normal">(PNG / JPG)</span>
            </label>
            <div className="border-2 border-dashed border-slate-800 hover:border-rose-500/80 p-6 rounded-2xl text-center space-y-3 bg-slate-950/80 transition-all relative cursor-pointer group shadow-inner">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <div className="w-12 h-12 mx-auto bg-slate-900 border border-slate-700 rounded-xl group-hover:border-rose-400 flex items-center justify-center text-rose-400 transition-colors shadow-md">
                <Upload className="w-6 h-6" />
              </div>
              <p className="text-xs sm:text-sm font-bold text-slate-200">
                {imageFileName ? `Selected: ${imageFileName}` : 'Click or Drag Payment Screenshot Here'}
              </p>
              <p className="text-xs text-slate-400 font-semibold">Supports Google Pay, PhonePe, Paytm & Bank screenshots</p>
            </div>
          </div>

          {/* OCR / Text Input Box */}
          <div className="space-y-2">
            <label className="text-xs sm:text-sm font-extrabold text-slate-200 block">
              Extracted Text / Receipt Details
            </label>
            <textarea
              rows={5}
              value={ocrText}
              onChange={(e) => setOcrText(e.target.value)}
              placeholder="e.g. 'Paid to Electronics Hub, Amount: Rs 10,000, UTR: Pending, Status: Successful'"
              className="w-full bg-slate-950/90 border border-slate-800 text-white rounded-2xl p-4 text-base font-bold focus:border-rose-500 focus:ring-2 focus:ring-rose-500/30 focus:outline-none transition-all leading-relaxed shadow-inner placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Futuristic Motion Vision Canvas */}
        {(selectedImageBase64 || isAnalyzing) && (
          <div className="space-y-2">
            <label className="text-xs sm:text-sm font-extrabold text-slate-200 flex items-center justify-between">
              <span>Holographic Laser Motion Inspection</span>
              <span className="text-xs text-emerald-400 font-mono font-black">3D PARALLAX & HEATMAP ON</span>
            </label>
            <FuturisticVisionCanvas
              imageBase64={selectedImageBase64}
              ocrText={ocrText}
              isScanning={isAnalyzing}
            />
          </div>
        )}

        {/* Preset Sample Receipts */}
        <div className="space-y-3 pt-2">
          <div className="text-xs sm:text-sm font-extrabold text-slate-300">Click to try sample payment receipts:</div>
          <div className="flex flex-wrap gap-2.5">
            {SCREENSHOT_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                onClick={() => handleSelectSample(sample)}
                className={`text-xs sm:text-sm font-extrabold px-4 py-2.5 rounded-xl border transition-all text-left shadow-md ${
                  sample.expectedVerdict === 'FRAUD'
                    ? 'bg-rose-950/80 border-rose-500/50 text-rose-200 hover:bg-rose-900/80'
                    : 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200 hover:bg-emerald-900/80'
                }`}
              >
                + {sample.title}
              </button>
            ))}
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-xl bg-rose-950/90 border border-rose-500/50 text-rose-200 text-xs sm:text-sm font-bold flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
            <button onClick={() => setError(null)}><X className="w-4 h-4" /></button>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
          <div className="text-xs sm:text-sm text-slate-400 font-bold">
            Analyzes font alignment, UTR patterns & artifacts
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            {(selectedImageBase64 || ocrText) && (
              <button
                onClick={handleClear}
                className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-bold transition-colors"
              >
                Clear
              </button>
            )}
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || (!selectedImageBase64 && !ocrText.trim())}
              className="w-full sm:w-auto bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-slate-950 font-black disabled:opacity-50 px-8 py-4 rounded-2xl text-sm sm:text-base tracking-wide transition-all flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(244,63,94,0.4)]"
            >
              {isAnalyzing ? (
                <>
                  <span className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                  <span>Scanning Receipt...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Inspect Receipt</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

