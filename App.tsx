
import React, { useState, useRef } from 'react';
import { analyzeReferenceImage, generateMasterContactSheet } from './geminiService';
import { DirectorVision } from './types';

const App: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [vision, setVision] = useState<DirectorVision | null>(null);
  const [contactSheet, setContactSheet] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async () => {
    if (!image) return;
    setLoading(true);
    setStatus("Analyzing scene geometry and subjects...");
    try {
      const result = await analyzeReferenceImage(image);
      setVision(result);
      
      setStatus("Directing cinematic sequence & generating master contact sheet...");
      const sheet = await generateMasterContactSheet(result, image);
      setContactSheet(sheet);
    } catch (error) {
      console.error(error);
      alert("Error processing image. Check your API key or connection.");
    } finally {
      setLoading(false);
      setStatus("");
    }
  };

  const reset = () => {
    setImage(null);
    setVision(null);
    setContactSheet(null);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-200">
      {/* Header */}
      <header className="border-b border-zinc-800 p-6 flex justify-between items-center sticky top-0 bg-[#0a0a0a]/90 backdrop-blur-md z-50">
        <div>
          <h1 className="text-xl font-bold tracking-tighter text-white flex items-center gap-2">
            <span className="bg-red-600 w-2 h-6 rounded-full inline-block"></span>
            CINEFRAME DIRECTOR <span className="text-[10px] font-mono px-1 border border-zinc-700 rounded text-zinc-500">PRO</span>
          </h1>
          <p className="text-xs text-zinc-500 uppercase tracking-widest mt-1">AI Storyboard & Sequence Generator</p>
        </div>
        {(vision || image) && (
          <button 
            onClick={reset}
            className="text-xs font-mono uppercase tracking-widest text-zinc-500 hover:text-white transition-colors"
          >
            [ Reset Session ]
          </button>
        )}
      </header>

      <main className="max-w-7xl mx-auto p-6 md:p-12">
        {!vision && !loading ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="w-full max-w-xl aspect-video border-2 border-dashed border-zinc-800 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-red-600 hover:bg-zinc-900 transition-all group"
            >
              {image ? (
                <img src={image} className="w-full h-full object-cover rounded-xl" alt="Preview" />
              ) : (
                <>
                  <div className="bg-zinc-800 p-4 rounded-full mb-4 group-hover:bg-red-600 transition-colors">
                    <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <p className="text-lg font-medium text-white">Upload Reference Image</p>
                  <p className="text-sm text-zinc-500 mt-2">RAW, JPEG, or PNG supported</p>
                </>
              )}
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileChange} 
            />
            {image && (
              <button 
                onClick={processImage}
                className="mt-8 bg-white text-black font-bold py-3 px-8 rounded-full hover:bg-red-600 hover:text-white transition-all transform hover:scale-105"
              >
                INITIALIZE PRODUCTION
              </button>
            )}
          </div>
        ) : loading ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="relative w-24 h-24 mb-8">
              <div className="absolute inset-0 border-4 border-zinc-800 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-red-600 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <p className="text-xl font-mono tracking-widest text-white uppercase">{status}</p>
            <p className="text-zinc-500 mt-4 animate-pulse">Consulting with the director's vision...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Sidebar: Details */}
            <div className="lg:col-span-4 space-y-8">
              <section className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
                <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-red-500 mb-6">Step 1: Scene Breakdown</h2>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-white font-semibold mb-2">Subjects</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">{vision?.breakdown.subjects}</p>
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-2">Environment & Light</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">{vision?.breakdown.environment}</p>
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-2">Visual Anchors</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">{vision?.breakdown.anchors}</p>
                  </div>
                </div>
              </section>

              <section className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
                <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-red-500 mb-6">Step 2: Theme & Story</h2>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-white font-semibold mb-2">Theme</h3>
                    <p className="text-sm italic text-zinc-300">"{vision?.themeStory.theme}"</p>
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-2">Logline</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed font-serif">"{vision?.themeStory.logline}"</p>
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-2">Emotional Arc</h3>
                    <ol className="space-y-3 mt-4">
                      {vision?.themeStory.arc.map((node, i) => (
                        <li key={i} className="flex gap-4 text-sm">
                          <span className="font-mono text-zinc-600">0{i+1}</span>
                          <span className="text-zinc-400">{node}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </section>

              <section className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
                <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-red-500 mb-6">Step 3: Cinematic Approach</h2>
                <div className="space-y-6 text-sm">
                  <p className="text-zinc-400"><strong className="text-white">Progression:</strong> {vision?.approach.progression}</p>
                  <p className="text-zinc-400"><strong className="text-white">Movement:</strong> {vision?.approach.movement}</p>
                  <p className="text-zinc-400"><strong className="text-white">Lens/Exp:</strong> {vision?.approach.lensExposure}</p>
                  <p className="text-zinc-400"><strong className="text-white">Color:</strong> {vision?.approach.lightColor}</p>
                </div>
              </section>
            </div>

            {/* Main Content: Storyboard */}
            <div className="lg:col-span-8 space-y-12">
              <section>
                <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-red-500 mb-6 flex items-center gap-4">
                  Step 5: Master Contact Sheet
                  <span className="h-px bg-zinc-800 flex-1"></span>
                </h2>
                <div className="bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl">
                  {contactSheet ? (
                    <img src={contactSheet} className="w-full h-auto" alt="Master Storyboard Grid" />
                  ) : (
                    <div className="aspect-[16/9] flex items-center justify-center text-zinc-600 italic">
                      Generating high-resolution storyboard...
                    </div>
                  )}
                  <div className="p-4 bg-zinc-950 border-t border-zinc-800 flex justify-between text-[10px] font-mono uppercase text-zinc-500">
                    <span>Aspect Ratio: 16:9</span>
                    <span>Resolution: 2K UHD</span>
                    <span>Style ID: CINE-PRO-001</span>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-red-500 mb-8 flex items-center gap-4">
                  Step 4: Keyframe List
                  <span className="h-px bg-zinc-800 flex-1"></span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {vision?.keyframes.map((kf, idx) => (
                    <div key={idx} className="bg-zinc-900/80 p-6 rounded-2xl border border-zinc-800 hover:border-zinc-600 transition-all group">
                      <div className="flex justify-between items-start mb-6">
                        <div className="flex flex-col">
                          <span className="text-xs font-mono text-zinc-600 mb-1">KEYFRAME</span>
                          <span className="text-2xl font-bold text-white">0{idx + 1}</span>
                        </div>
                        <div className="bg-zinc-800 px-3 py-1 rounded-md text-[10px] font-mono text-zinc-400 uppercase">
                          {kf.duration}s | {kf.type}
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <p className="text-[10px] font-mono text-zinc-500 uppercase mb-1">Composition</p>
                          <p className="text-xs text-zinc-300 leading-relaxed">{kf.composition}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-mono text-zinc-500 uppercase mb-1">Action / Beat</p>
                          <p className="text-xs text-red-400 leading-relaxed font-medium">{kf.action}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-800">
                          <div>
                            <p className="text-[10px] font-mono text-zinc-500 uppercase mb-1">Camera</p>
                            <p className="text-[11px] text-zinc-400">{kf.camera}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-mono text-zinc-500 uppercase mb-1">Lens</p>
                            <p className="text-[11px] text-zinc-400">{kf.lens}</p>
                          </div>
                        </div>
                        <div className="pt-2">
                          <p className="text-[10px] font-mono text-zinc-500 uppercase mb-1">Grade</p>
                          <p className="text-[11px] text-zinc-400">{kf.lighting}</p>
                        </div>
                        {kf.sound && (
                           <div className="bg-zinc-950 p-3 rounded-lg flex items-center gap-3">
                             <div className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse"></div>
                             <p className="text-[10px] italic text-zinc-500">{kf.sound}</p>
                           </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800 p-8 mt-24 text-center">
        <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-zinc-600">
          Powered by Gemini 3.0 Pro & Flash Vision
        </p>
      </footer>
    </div>
  );
};

export default App;
