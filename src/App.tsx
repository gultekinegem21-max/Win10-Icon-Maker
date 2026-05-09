/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback, useRef } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { Upload, Download, RefreshCw, Image as ImageIcon, X } from 'lucide-react';
import { getCroppedImg, IconStyle } from './lib/canvas-utils';
import { createIcoFromCanvas } from './lib/ico-encoder';
import { motion } from 'motion/react';

export default function App() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [iconStyle, setIconStyle] = useState<IconStyle>('square');
  const [isGenerating, setIsGenerating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onCropComplete = useCallback((croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        setImageSrc(reader.result?.toString() || null);
      });
      reader.readAsDataURL(file);
    }
  };

  const handleClear = () => {
    setImageSrc(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
  };

  const handleDownload = async () => {
    if (!imageSrc || !croppedAreaPixels) return;
    setIsGenerating(true);
    try {
      const canvas = await getCroppedImg(imageSrc, croppedAreaPixels, iconStyle);
      const icoBlob = await createIcoFromCanvas(canvas);
      
      const url = URL.createObjectURL(icoBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'MyIcon.ico';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Error generating ICO:', e);
      alert('Failed to generate icon. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-blue-500/30">
      <header className="w-full border-b border-zinc-800/50 bg-zinc-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
              <ImageIcon className="w-4 h-4" />
            </div>
            <h1 className="font-semibold text-lg tracking-tight">Icon Maker</h1>
          </div>
          {imageSrc && (
            <button
              onClick={handleClear}
              className="text-sm font-medium text-zinc-400 hover:text-white transition-colors flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Start Over
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 flex flex-col max-w-5xl w-full mx-auto p-6 md:p-8 lg:p-12">
        {!imageSrc ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 flex flex-col items-center justify-center p-8 outline-dashed outline-2 outline-zinc-800 rounded-3xl bg-zinc-900/20 hover:bg-zinc-900/40 transition-colors duration-300 group cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-16 h-16 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <Upload className="w-6 h-6 text-zinc-400 group-hover:text-amber-400 transition-colors" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight mb-2">Upload a Photo</h2>
            <p className="text-zinc-500 text-center max-w-md">
              Choose an image to convert into a native Windows 10 <code className="text-zinc-400 bg-zinc-800/50 px-1.5 py-0.5 rounded text-sm">.ico</code> file. Perfect for customizing folders and shortcuts.
            </p>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileChange}
            />
            <button className="mt-8 px-6 py-3 rounded-full bg-zinc-100 text-zinc-900 font-medium hover:bg-white transition-colors shadow-[0_0_20px_rgba(255,255,255,0.1)]">
              Browse Files
            </button>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full flex-1 flex flex-col lg:flex-row gap-8 lg:gap-12"
          >
            {/* Cropper Area */}
            <div className="flex-1 rounded-3xl overflow-hidden bg-zinc-900 border border-zinc-800 relative min-h-[400px] lg:min-h-0 shadow-2xl">
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onCropComplete={onCropComplete}
                onZoomChange={setZoom}
                objectFit="contain"
                cropShape={iconStyle === 'circle' ? 'round' : 'rect'}
                showGrid={false}
                style={{
                  containerStyle: { background: '#09090b' },
                  cropAreaStyle: { 
                    border: '2px solid rgba(255, 255, 255, 0.4)',
                    boxShadow: '0 0 0 9999em rgba(0, 0, 0, 0.7)',
                    ...(iconStyle === 'rounded' && { borderRadius: '18%' })
                  }
                }}
              />
              <div className="absolute bottom-6 left-6 right-6 bg-zinc-950/80 backdrop-blur-md p-4 rounded-full border border-zinc-800/50 flex items-center gap-4">
                <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Zoom</span>
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={3}
                  step={0.1}
                  aria-labelledby="Zoom"
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-white"
                />
              </div>
            </div>

            {/* Sidebar Controls */}
            <div className="w-full lg:w-80 flex flex-col gap-8 shrink-0">
              <div>
                <h3 className="font-medium text-sm text-zinc-400 uppercase tracking-wider mb-4">Icon Shape</h3>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => setIconStyle('square')}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all ${iconStyle === 'square' ? 'bg-zinc-800 border-zinc-600 text-white shadow-lg' : 'bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'}`}
                  >
                    <div className="w-8 h-8 border-[3px] border-current mb-2" />
                    <span className="text-xs font-medium">Square</span>
                  </button>
                  <button
                    onClick={() => setIconStyle('rounded')}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all ${iconStyle === 'rounded' ? 'bg-zinc-800 border-zinc-600 text-white shadow-lg' : 'bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'}`}
                  >
                    <div className="w-8 h-8 rounded-xl border-[3px] border-current mb-2" />
                    <span className="text-xs font-medium">Rounded</span>
                  </button>
                  <button
                    onClick={() => setIconStyle('circle')}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all ${iconStyle === 'circle' ? 'bg-zinc-800 border-zinc-600 text-white shadow-lg' : 'bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'}`}
                  >
                    <div className="w-8 h-8 rounded-full border-[3px] border-current mb-2" />
                    <span className="text-xs font-medium">Circle</span>
                  </button>
                </div>
              </div>

              <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
                <h3 className="font-medium text-sm text-zinc-400 uppercase tracking-wider mb-4">Export Settings</h3>
                <div className="space-y-3 mb-8">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-zinc-400">Format</span>
                    <span className="font-mono text-zinc-200 bg-zinc-800 px-2 py-0.5 rounded">.ico</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-zinc-400">Resolution</span>
                    <span className="font-mono text-zinc-200 bg-zinc-800 px-2 py-0.5 rounded">256×256</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-zinc-400">OS Target</span>
                    <span className="text-zinc-200">Windos 10 / 11</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-800">
                  <button
                    onClick={handleDownload}
                    disabled={isGenerating}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl py-3.5 font-medium transition-all shadow-[0_0_15px_rgba(37,99,235,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isGenerating ? (
                      <RefreshCw className="w-5 h-5 animate-spin" />
                    ) : (
                      <Download className="w-5 h-5" />
                    )}
                    {isGenerating ? 'Converting...' : 'Download Icon'}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}

