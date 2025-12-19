/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useRef } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { Play, Activity, Cpu, BarChart2, Scissors, Layers, Smartphone, Zap, MessageCircle, MousePointer2, Move, BoxSelect, Crop, Eraser, Type, PenTool, Hand, Search, Brush, Stamp, Pipette, Wand, Image, Settings, Eye, EyeOff, Lock } from 'lucide-react';

// --- VIDEO EDITING TIMELINE DIAGRAM ---
export const VideoTimelineDiagram: React.FC = () => {
  const [playing, setPlaying] = useState(false);
  const [playhead, setPlayhead] = useState(30);
  const [draggingId, setDraggingId] = useState<number | 'playhead' | null>(null);

  // Tracks state
  const [tracks, setTracks] = useState([
    { id: 1, name: 'neVideo', color: 'bg-blue-400', width: 80, left: 0 },
    { id: 2, name: 'neCut', color: 'bg-blue-300', width: 40, left: 30 },
    { id: 3, name: 'Overlay', color: 'bg-purple-400', width: 20, left: 60 },
    { id: 4, name: 'neAudio', color: 'bg-green-400', width: 90, left: 0 },
    { id: 5, name: 'SFX', color: 'bg-green-300', width: 15, left: 45 },
  ]);

  // Refs for Drag & Drop logic
  const containerRef = React.useRef<HTMLDivElement>(null);
  const draggingRef = React.useRef<{
    type: 'playhead' | 'track';
    id?: number;
    startX: number;
    initialLeft: number;
  } | null>(null);

  // Smooth playback using requestAnimationFrame
  useEffect(() => {
    let animationFrame: number;
    let lastTime = performance.now();

    const animate = (time: number) => {
      if (!playing) return;
      
      const deltaTime = time - lastTime;
      // Speed: 15% per second
      const speed = 15 / 1000; 
      
      if (deltaTime > 16) { // Cap at ~60fps updates
        setPlayhead(prev => {
            if (draggingRef.current?.type === 'playhead') return prev;
            return (prev + speed * deltaTime) % 100;
        });
        lastTime = time;
      }
      
      animationFrame = requestAnimationFrame(animate);
    };

    if (playing) {
        lastTime = performance.now();
        animationFrame = requestAnimationFrame(animate);
    }

    return () => cancelAnimationFrame(animationFrame);
  }, [playing]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!draggingRef.current || !containerRef.current) return;
      
      const containerRect = containerRef.current.getBoundingClientRect();
      const containerWidth = containerRect.width;
      const deltaX = e.clientX - draggingRef.current.startX;
      const deltaPercent = (deltaX / containerWidth) * 100;
      
      let newLeft = draggingRef.current.initialLeft + deltaPercent;
      
      // Constrain to 0-100%
      newLeft = Math.max(0, Math.min(100, newLeft));

      if (draggingRef.current.type === 'playhead') {
        setPlayhead(newLeft);
      } else if (draggingRef.current.type === 'track' && draggingRef.current.id !== undefined) {
        const trackId = draggingRef.current.id;
        setTracks(prev => prev.map(t => {
            if (t.id !== trackId) return t;
            let trackLeft = Math.max(0, Math.min(100 - t.width, newLeft)); 
            return { ...t, left: trackLeft };
        }));
      }
    };

    const handleMouseUp = () => {
      draggingRef.current = null;
      setDraggingId(null);
      document.body.style.cursor = 'default';
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const startDrag = (e: React.MouseEvent, type: 'playhead' | 'track', id?: number, currentLeft?: number) => {
    e.preventDefault();
    e.stopPropagation();
    setPlaying(false);
    
    setDraggingId(id ?? 'playhead');
    
    draggingRef.current = {
        type,
        id,
        startX: e.clientX,
        initialLeft: currentLeft ?? 0
    };
    document.body.style.cursor = type === 'playhead' ? 'ew-resize' : 'grabbing';
  };

  const togglePlay = () => setPlaying(!playing);

  return (
    <div className="flex flex-col items-center p-8 bg-white rounded-xl shadow-sm border border-stone-200 my-8 w-full max-w-xl select-none">
      <div className="flex items-center justify-between w-full mb-6">
          <div>
             <h3 className="font-serif text-xl text-stone-800">не Монтаж</h3>
             <p className="text-xs text-stone-500 uppercase tracking-widest">neWorkflow</p>
          </div>
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={togglePlay} 
            className={`p-3 rounded-full transition-colors ${playing ? 'bg-nobel-gold text-white' : 'bg-stone-100 text-stone-800 hover:bg-stone-200'}`}
          >
             <Play size={16} fill={playing ? "currentColor" : "none"} />
          </motion.button>
      </div>
      
      <div className="w-full bg-[#F5F4F0] rounded-lg border border-stone-200 p-3 overflow-hidden flex gap-3">
        
        {/* LEFT COLUMN: Track Names */}
        <div className="flex flex-col gap-2 pt-6 w-12 flex-shrink-0 z-10">
            {tracks.map((track) => (
                <div key={track.id} className="h-8 flex items-center justify-end pr-1">
                     <div className="text-[8px] text-stone-400 font-bold uppercase text-right leading-tight">{track.name}</div>
                </div>
            ))}
        </div>

        {/* RIGHT COLUMN: Timeline Area */}
        <div 
            ref={containerRef}
            className="relative flex-1 flex flex-col gap-2 cursor-default"
        >
         {/* Time Ruler */}
         <div className="h-4 w-full flex justify-between px-1 text-[8px] text-stone-400 font-mono border-b border-stone-300 mb-1 pointer-events-none select-none">
            <span>00:00</span><span>00:15</span><span>00:30</span><span>00:45</span><span>01:00</span>
         </div>

         {/* Tracks Strips */}
         {tracks.map((track) => (
             <div key={track.id} className="h-8 w-full bg-white rounded border border-stone-200 relative overflow-hidden">
                 {/* Grid lines background */}
                 <div className="absolute inset-0 flex justify-between px-1 opacity-10 pointer-events-none">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="w-[1px] bg-stone-900 h-full"></div>
                    ))}
                 </div>

                 <motion.div 
                    className={`absolute h-[80%] top-[10%] rounded-sm ${track.color} opacity-80 cursor-grab active:cursor-grabbing shadow-sm z-10`}
                    style={{ left: `${track.left}%`, width: `${track.width}%` }}
                    transition={draggingId === track.id ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 30 }}
                    layout
                    whileHover={{ scaleY: 1.1, scaleX: 1.01, zIndex: 20, opacity: 1 }}
                    whileTap={{ scale: 0.98 }}
                    onMouseDown={(e) => startDrag(e, 'track', track.id, track.left)}
                 >
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-30 transition-opacity">
                        <div className="w-4 h-1 bg-black/20 rounded-full"></div>
                    </div>
                 </motion.div>
             </div>
         ))}

         {/* Playhead */}
         <div 
            className={`absolute top-0 bottom-0 w-[2px] bg-red-500 z-20 shadow-[0_0_4px_rgba(239,68,68,0.5)] cursor-ew-resize group ${draggingId === 'playhead' ? '' : 'transition-[left] duration-75 ease-linear'}`}
            style={{ left: `${playhead}%` }}
            onMouseDown={(e) => startDrag(e, 'playhead', undefined, playhead)}
         >
            <motion.div 
                whileHover={{ scale: 1.3 }}
                whileTap={{ scale: 0.9 }}
                className="w-3 h-3 bg-red-500 -ml-[5px] transform rotate-45 mt-0 flex items-center justify-center shadow-sm cursor-grab active:cursor-grabbing"
            >
                <div className="w-1 h-1 bg-white rounded-full opacity-50"></div>
            </motion.div>
            <div className="absolute top-0 bottom-0 -left-2 -right-2 bg-transparent cursor-ew-resize"></div>
         </div>
      </div>
      </div>

      <div className="mt-6 flex gap-4 justify-center text-xs text-stone-500">
          <div className="flex items-center gap-2"><Scissors size={12}/> Cuts</div>
          <div className="flex items-center gap-2"><Layers size={12}/> Composition</div>
          <div className="flex items-center gap-2"><Activity size={12}/> Color Grading</div>
      </div>
    </div>
  );
};

// --- DEV WORKFLOW DIAGRAM ---
export const DevWorkflowDiagram: React.FC = () => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
        setStep(s => (s + 1) % 4);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center p-8 bg-[#F5F4F0] rounded-xl border border-stone-200 my-8 w-full">
      <h3 className="font-serif text-xl mb-4 text-stone-900">neBot Architecture</h3>
      <p className="text-sm text-stone-600 mb-8 text-center max-w-md">
        От "не хочу" до "готово": цикл разработки.
      </p>

      <div className="relative w-full max-w-lg h-64 bg-white rounded-lg shadow-inner overflow-hidden mb-6 border border-stone-200 flex items-center justify-center gap-4 md:gap-8 p-4">
        
        {/* Input Stage */}
        <div className="flex flex-col items-center gap-3 z-10">
            <div className={`w-16 h-16 rounded-2xl border-2 flex flex-col items-center justify-center transition-all duration-500 ${step === 0 ? 'border-blue-500 bg-blue-50 scale-110 shadow-lg' : 'border-stone-200 bg-stone-50'}`}>
                <Smartphone size={24} className={step === 0 ? 'text-blue-500' : 'text-stone-300'} />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-stone-500 text-center">User<br/>Action</span>
        </div>

        {/* Arrow */}
        <div className="h-[2px] w-8 bg-stone-200 relative overflow-hidden">
            {step === 0 && <motion.div layoutId="flow" className="absolute top-0 left-0 h-full w-1/2 bg-blue-400" initial={{x:'-100%'}} animate={{x:'200%'}} transition={{duration: 1, repeat: Infinity}} />}
        </div>

        {/* Logic Stage */}
        <div className="flex flex-col items-center gap-3 z-10">
             <div className={`w-20 h-20 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all duration-500 relative overflow-hidden ${step === 1 || step === 2 ? 'border-stone-800 bg-stone-900 text-white scale-110 shadow-xl' : 'border-stone-200 bg-stone-50'}`}>
                <Cpu size={28} className={step === 1 || step === 2 ? 'text-nobel-gold animate-pulse' : 'text-stone-300'} />
                <div className="text-[8px] font-mono opacity-60">neBACKEND</div>
             </div>
             <span className="text-[10px] uppercase font-bold tracking-wider text-stone-500 text-center">Logic &<br/>Database</span>
        </div>

         {/* Arrow */}
         <div className="h-[2px] w-8 bg-stone-200 relative overflow-hidden">
            {step >= 2 && <motion.div className="absolute top-0 left-0 h-full w-1/2 bg-nobel-gold" initial={{x:'-100%'}} animate={{x:'200%'}} transition={{duration: 1, repeat: Infinity}} />}
        </div>

        {/* Output Stage */}
        <div className="flex flex-col items-center gap-3 z-10">
            <div className={`w-16 h-16 rounded-2xl border-2 flex flex-col items-center justify-center transition-all duration-500 ${step === 3 ? 'border-green-500 bg-green-50 scale-110 shadow-lg' : 'border-stone-200 bg-stone-50'}`}>
                <MessageCircle size={24} className={step === 3 ? 'text-green-600' : 'text-stone-300'} />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-stone-500 text-center">Bot<br/>Response</span>
        </div>

      </div>
      
      {/* Connection lines background aesthetic */}
      <div className="w-full max-w-lg flex justify-between px-8 -mt-4 opacity-20">
         <div className="w-[1px] h-8 bg-stone-400"></div>
         <div className="w-[1px] h-8 bg-stone-400"></div>
         <div className="w-[1px] h-8 bg-stone-400"></div>
      </div>

    </div>
  );
};

// --- DESIGN IMPACT CHART ---
export const DesignImpactChart: React.FC<{ onHover?: (val: boolean) => void }> = ({ onHover }) => {
    const [view, setView] = useState<'ctr' | 'sales'>('ctr');
    
    // Data simulation
    const data = {
        ctr: { standard: 1.2, premium: 5.8, label: 'CTR (%)' },
        sales: { standard: 12, premium: 45, label: 'Sales Growth (%)' }
    };

    const currentData = data[view];
    const maxVal = currentData.premium * 1.2;
    
    return (
        <div 
            onMouseEnter={() => onHover?.(true)}
            onMouseLeave={() => onHover?.(false)}
            className="flex flex-col md:flex-row gap-8 items-center p-8 bg-stone-900 text-stone-100 rounded-xl my-8 border border-stone-800 shadow-lg w-full transition-transform duration-500 hover:scale-[1.02]"
        >
            <div className="flex-1 min-w-[240px]">
                <h3 className="font-serif text-xl mb-2 text-nobel-gold">Сила neДизайна</h3>
                <p className="text-stone-400 text-sm mb-4 leading-relaxed">
                    Влияние моего "не дизайна" на реальные метрики.
                </p>
                <div className="flex gap-2 mt-6">
                    <button 
                        onClick={() => setView('ctr')} 
                        className={`px-4 py-2 rounded text-xs font-bold tracking-widest uppercase transition-all duration-200 border ${view === 'ctr' ? 'bg-nobel-gold text-stone-900 border-nobel-gold' : 'bg-transparent text-stone-400 border-stone-700 hover:border-stone-500'}`}
                    >
                        CTR
                    </button>
                    <button 
                        onClick={() => setView('sales')} 
                        className={`px-4 py-2 rounded text-xs font-bold tracking-widest uppercase transition-all duration-200 border ${view === 'sales' ? 'bg-nobel-gold text-stone-900 border-nobel-gold' : 'bg-transparent text-stone-400 border-stone-700 hover:border-stone-500'}`}
                    >
                        Продажи
                    </button>
                </div>
                <div className="mt-6 font-mono text-xs text-stone-500 flex items-center gap-2">
                    <BarChart2 size={14} className="text-nobel-gold" /> 
                    <span>neIMPACT</span>
                </div>
            </div>
            
            <div className="relative w-64 h-72 bg-stone-800/50 rounded-xl border border-stone-700/50 p-6 flex justify-around items-end">
                {/* Background Grid Lines */}
                <div className="absolute inset-0 p-6 flex flex-col justify-between pointer-events-none opacity-10">
                   <div className="w-full h-[1px] bg-stone-400"></div>
                   <div className="w-full h-[1px] bg-stone-400"></div>
                   <div className="w-full h-[1px] bg-stone-400"></div>
                   <div className="w-full h-[1px] bg-stone-400"></div>
                </div>

                {/* Standard Bar */}
                <div className="w-20 flex flex-col justify-end items-center h-full z-10">
                    <div className="flex-1 w-full flex items-end justify-center relative mb-3">
                        <div className="absolute -top-6 w-full text-center text-xs font-mono text-stone-400 font-bold bg-stone-900/90 py-1 rounded backdrop-blur-sm border border-stone-700/50">{currentData.standard}%</div>
                        <motion.div 
                            className="w-full bg-stone-600 rounded-t-md border-t border-x border-stone-500/30"
                            initial={{ height: 0 }}
                            animate={{ height: `${(currentData.standard / maxVal) * 100}%` }}
                            transition={{ type: "spring", stiffness: 80, damping: 15 }}
                        />
                    </div>
                    <div className="h-6 flex items-center text-[10px] font-bold text-stone-500 uppercase tracking-wider text-center">Обычный</div>
                </div>

                {/* Premium Bar */}
                <div className="w-20 flex flex-col justify-end items-center h-full z-10">
                     <div className="flex-1 w-full flex items-end justify-center relative mb-3">
                        <div className="absolute -top-8 w-full text-center text-sm font-mono text-nobel-gold font-bold bg-stone-900/90 py-1 px-1 rounded backdrop-blur-sm border border-nobel-gold/30 shadow-sm">{currentData.premium}%</div>
                         {/* Zap Icon floating */}
                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: -45 }}
                            transition={{ delay: 0.5 }}
                            className="absolute top-0 text-nobel-gold z-20"
                        >
                            <Zap size={16} fill="currentColor"/>
                        </motion.div>
                        <motion.div 
                            className="w-full bg-nobel-gold rounded-t-md shadow-[0_0_20px_rgba(197,160,89,0.25)] relative overflow-hidden"
                            initial={{ height: 0 }}
                            animate={{ height: Math.max(1, (currentData.premium / maxVal) * 100) + '%' }}
                            transition={{ type: "spring", stiffness: 80, damping: 15, delay: 0.1 }}
                        >
                           <div className="absolute inset-0 bg-gradient-to-tr from-transparent to-white/20"></div>
                        </motion.div>
                    </div>
                     <div className="h-6 flex items-center text-[10px] font-bold text-nobel-gold uppercase tracking-wider text-center">neTelman</div>
                </div>
            </div>
        </div>
    );
};

// --- BACKGROUND TIMELINE DECORATION ---
export const BackgroundTimeline = () => {
    const [activeClip, setActiveClip] = useState<string | null>(null);
    const cursorControls = useAnimation();
    const containerRef = useRef<HTMLDivElement>(null);
    const clipRefs = useRef<{[key: string]: HTMLDivElement | null}>({});

    // Correct NLE Order: Text > GFX > B-Roll > Main > Audio
    const tracks = [
        { name: "TEXT", color: "bg-purple-300", clips: [{ l: 15, w: 5 }, { l: 35, w: 5 }, { l: 55, w: 5 }, { l: 75, w: 5 }] },
        { name: "GFX", color: "bg-purple-500", clips: [{ l: 5, w: 10 }, { l: 25, w: 5 }, { l: 50, w: 15, active: 2 }, { l: 80, w: 10 }] }, // Active 2 (Index 1)
        { name: "B-ROLL", color: "bg-blue-300", clips: [{ l: 10, w: 5 }, { l: 30, w: 8, active: 1 }, { l: 70, w: 12 }, { l: 85, w: 10 }] }, // Active 1 (Index 2)
        { name: "MAIN CAM", color: "bg-blue-500", clips: [{ l: 0, w: 25 }, { l: 26, w: 15 }, { l: 42, w: 20 }, { l: 63, w: 35 }] },
        { name: "VOICE", color: "bg-green-500", clips: [{ l: 0, w: 40 }, { l: 41, w: 50, active: 3 }] }, // Active 3 (Index 4)
        { name: "SFX", color: "bg-green-300", clips: [{ l: 12, w: 2 }, { l: 22, w: 2 }, { l: 32, w: 2 }, { l: 52, w: 2 }, { l: 62, w: 2 }, { l: 72, w: 2 }] },
        { name: "MUSIC", color: "bg-green-200", clips: [{ l: 0, w: 100 }] },
    ];

    return (
        <div className="w-full h-full flex items-center justify-center opacity-30 pointer-events-none select-none overflow-hidden bg-[#F5F4F0]">
            <div ref={containerRef} className="w-full h-full relative flex flex-col justify-center gap-3 px-4 py-8">
                {/* Time Ruler */}
                <div className="h-6 w-full flex justify-between px-[2%] text-[9px] text-stone-400 font-mono border-b border-stone-300">
                    <span>00:00</span><span>00:15</span><span>00:30</span><span>00:45</span><span>01:00</span>
                </div>

                {tracks.map((track, i) => (
                    <div key={i} className="h-10 w-full relative flex items-center">
                        <div className="w-[70px] text-[9px] font-bold text-stone-400 uppercase tracking-wider text-right pr-3 truncate">{track.name}</div>
                        <div className="flex-1 h-full bg-white rounded border border-stone-200 relative overflow-hidden shadow-sm">
                            {/* Clips */}
                            {track.clips.map((clip, j) => {
                                const key = `${i}-${j}`;
                                // Define animation for active clips
                                let animateProps = {};
                                let transitionProps = {};
                                
                                if (clip.active === 2) { // GFX (Active 2) -> FIRST TARGET
                                    animateProps = { scale: [1, 1, 0.95, 1, 1], borderColor: ["transparent", "transparent", "#fff", "#fff", "transparent"], borderWidth: [0, 0, 2, 2, 0] };
                                    transitionProps = { duration: 9, repeat: Infinity, times: [0, 0.22, 0.25, 0.33, 0.35] };
                                } else if (clip.active === 1) { // B-ROLL (Active 1) -> SECOND TARGET
                                    animateProps = { scale: [1, 1, 0.95, 1, 1], borderColor: ["transparent", "transparent", "#fff", "#fff", "transparent"], borderWidth: [0, 0, 2, 2, 0] };
                                    transitionProps = { duration: 9, repeat: Infinity, times: [0, 0.55, 0.58, 0.66, 0.68] };
                                } else if (clip.active === 3) { // VOICE (Active 3) -> THIRD TARGET
                                    animateProps = { scale: [1, 1, 0.95, 1, 1], borderColor: ["transparent", "transparent", "#fff", "#fff", "transparent"], borderWidth: [0, 0, 2, 2, 0] };
                                    transitionProps = { duration: 9, repeat: Infinity, times: [0, 0.88, 0.91, 0.99, 1] };
                                }
                                
                                return (
                                    <motion.div 
                                        key={j}
                                        ref={el => { clipRefs.current[key] = el; }}
                                        className={`absolute top-1 bottom-1 ${track.color}/80 rounded-sm border-r border-white/20 box-border`}
                                        style={{ left: `${clip.l}%`, width: `${clip.w}%` }}
                                        animate={clip.active ? animateProps : {}}
                                        transition={clip.active ? transitionProps : {}}
                                    >
                                         {clip.active && <div className="absolute inset-0 bg-white/20 opacity-0" style={{ opacity: 0 }} />}
                                    </motion.div>
                                )
                            })}
                        </div>
                    </div>
                ))}

                {/* Playhead */}
                <motion.div 
                    className="absolute top-0 bottom-0 w-[2px] bg-red-500 z-20"
                    style={{ left: "20%" }}
                    animate={{ left: ["0%", "100%"] }}
                    transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                >
                    <div className="absolute -top-1 -left-[5px] w-3 h-3 bg-red-500 transform rotate-45 flex items-center justify-center">
                        <div className="w-1 h-1 bg-white rounded-full" />
                    </div>
                </motion.div>

                {/* Ghost Cursor */}
                <motion.div
                    className="absolute z-30 drop-shadow-xl origin-top-left"
                    animate={{
                        // Order: GFX (Index 1) -> B-ROLL (Index 2) -> VOICE (Index 4)
                        // Track 1 (GFX) Center Y: ~36%
                        // Track 2 (B-ROLL) Center Y: ~52%
                        // Track 4 (VOICE) Center Y: ~82%
                        
                        // GFX Clip Center X: 57% (left 50 + w 15 / 2)
                        // B-ROLL Clip Center X: 34% (left 30 + w 8 / 2)
                        // VOICE Clip Center X: 66% (left 41 + w 50 / 2)

                        top:  ["36%", "36%", "36%",  "52%", "52%", "52%",  "82%", "82%", "82%",  "36%"],
                        left: ["10%", "57%", "57%",  "34%", "34%", "34%",  "66%", "66%", "66%",  "10%"],
                        scale: [1,     1,    0.8,    1,     1,    0.8,    1,     1,    0.8,     1]
                    }}
                    transition={{ 
                        duration: 9, 
                        repeat: Infinity, 
                        ease: "easeInOut",
                        times: [0, 0.2, 0.25, 0.33, 0.53, 0.58, 0.66, 0.86, 0.91, 1]
                    }}
                >
                    <MousePointer2 size={28} fill="black" stroke="white" strokeWidth={1} />
                </motion.div>
            </div>
        </div>
    );
};

// --- CODE BACKGROUND DECORATION ---
export const CodeBackground = () => {
    const symbols = ["{ }", "< >", "//", "=>", "();", "[]", "ne", "&&", "||", "$", "return", "import"];
    const colors = ["text-blue-500", "text-purple-500", "text-green-600", "text-orange-500", "text-pink-500", "text-yellow-600"];
    
    // Generate random positions for floating elements
    const [particles, setParticles] = useState<{x: number, y: number, text: string, color: string, scale: number, duration: number, delay: number}[]>([]);

    useEffect(() => {
        const newParticles = Array.from({ length: 20 }).map((_, i) => {
            const duration = (Math.random() * 10 + 10) * 0.8; // 8-16s
            return {
                x: Math.random() * 100,
                y: Math.random() * 100,
                text: symbols[Math.floor(Math.random() * symbols.length)],
                color: colors[Math.floor(Math.random() * colors.length)],
                scale: Math.random() * 0.5 + 0.5, // 0.5 - 1.0
                duration: duration,
                delay: -Math.random() * duration // Start mid-animation
            };
        });
        setParticles(newParticles);
    }, []);

    return (
        <div className="w-full h-full overflow-hidden bg-[#F5F4F0] relative pointer-events-none select-none flex items-center justify-center opacity-30">
            {/* Grid Pattern */}
            <div className="absolute inset-0" 
                 style={{ 
                     backgroundImage: 'radial-gradient(#a8a29e 1px, transparent 1px)', 
                     backgroundSize: '40px 40px',
                     opacity: 0.3
                 }} 
            />

            {particles.map((p, i) => (
                <motion.div
                    key={i}
                    className={`absolute font-mono font-bold opacity-60 ${p.color}`}
                    style={{ 
                        left: `${p.x}%`, 
                        fontSize: `${p.scale * 2}rem` 
                    }}
                    initial={{ top: "110%", opacity: 0 }}
                    animate={{ 
                        top: "-10%", 
                        opacity: [0, 0.8, 0.8, 0],
                        rotate: [0, Math.random() * 20 - 10, 0]
                    }}
                    transition={{ 
                        duration: p.duration, 
                        repeat: Infinity, 
                        delay: p.delay, 
                        ease: "linear",
                        times: [0, 0.1, 0.9, 1]
                    }}
                >
                    {p.text}
                </motion.div>
            ))}
            
            {/* Central typing effect (optional or subtle) */}
            <div className="absolute inset-0 flex items-center justify-center opacity-10">
                 <motion.div 
                    className="font-mono text-9xl font-bold text-stone-900"
                    animate={{ opacity: [0.2, 0.5, 0.2] }}
                    transition={{ duration: 4, repeat: Infinity }}
                 >
                    &lt;/&gt;
                 </motion.div>
            </div>
        </div>
    );
};

// --- DESIGN BACKGROUND DECORATION (Light Photoshop UI) ---
export const DesignBackground = () => {
    // Animation Controls
    const cursorControls = useAnimation();
    const layerEyeControls = useAnimation();
    const canvasObjControls = useAnimation();

    // State for UI highlights
    const [activeTool, setActiveTool] = useState('move');
    const [layerVisible, setLayerVisible] = useState(true);
    const [typedText, setTypedText] = useState("");
    const [textLayerCreated, setTextLayerCreated] = useState(false);

    // Animation Loop
    useEffect(() => {
        let isMounted = true;
        const sequence = async () => {
            await new Promise(r => setTimeout(r, 500)); // Initial delay

            while(isMounted) {
                // Reset for loop
                setTextLayerCreated(false);
                setTypedText("");
                // Remove center transform, use top-left positioning
                canvasObjControls.set({ top: "20%", left: "15%" }); 

                // 1. Move to Layers Panel (Toggle Eye)
                await cursorControls.start({ top: "155px", left: "calc(100% - 205px)", transition: { duration: 1.5, ease: "easeInOut" } });
                await cursorControls.start({ scale: 0.8, transition: { duration: 0.15 } });
                setLayerVisible(false);
                await cursorControls.start({ scale: 1, transition: { duration: 0.15 } });
                await new Promise(r => setTimeout(r, 300));
                
                await cursorControls.start({ scale: 0.8, transition: { duration: 0.15 } });
                setLayerVisible(true);
                await cursorControls.start({ scale: 1, transition: { duration: 0.15 } });
                
                // 2. Move to Toolbar (Select Type Tool)
                await cursorControls.start({ top: "300px", left: "20px", transition: { duration: 1.5, ease: "easeInOut" } });
                await cursorControls.start({ scale: 0.8, transition: { duration: 0.15 } });
                setActiveTool('type');
                await cursorControls.start({ scale: 1, transition: { duration: 0.15 } });

                // 3. Move to Canvas Top-Left (Text Start Position)
                await cursorControls.start({ top: "20%", left: "15%", transition: { duration: 1, ease: "easeOut" } });
                await cursorControls.start({ scale: 0.8, transition: { duration: 0.15 } });
                await cursorControls.start({ scale: 1, transition: { duration: 0.15 } });

                // 4. Type "neTelman"
                const text = "neTelman";
                for (let i = 0; i <= text.length; i++) {
                    if (!isMounted) break;
                    setTypedText(text.slice(0, i));
                    await new Promise(r => setTimeout(r, 100)); // Typing speed
                }
                if (!isMounted) break;
                setTextLayerCreated(true); // Create layer after typing
                await new Promise(r => setTimeout(r, 500));

                // 5. Move to Toolbar (Select Move)
                await cursorControls.start({ top: "76px", left: "20px", transition: { duration: 1, ease: "easeInOut" } });
                await cursorControls.start({ scale: 0.8, transition: { duration: 0.15 } });
                setActiveTool('move');
                await cursorControls.start({ scale: 1, transition: { duration: 0.15 } });

                // 6. Move Object on Canvas
                // Start drag at the text position
                await cursorControls.start({ top: "20%", left: "15%", transition: { duration: 1, ease: "easeOut" } });
                const dragTransition = { duration: 1.5, ease: "easeInOut" } as const;
                
                // Drag to new position
                cursorControls.start({ top: "25%", left: "20%", transition: dragTransition });
                // Object moves relative to its top-left
                await canvasObjControls.start({ top: "25%", left: "20%", transition: dragTransition });
                
                await new Promise(r => setTimeout(r, 800));

                // 7. Clean up / Reset Loop Seamlessly
                // Move cursor back to Layers Panel (Start position of next loop)
                cursorControls.start({ top: "155px", left: "calc(100% - 205px)", transition: { duration: 1.5, ease: "easeInOut" } });
                
                // Fade out/Remove text layer while cursor moves
                await new Promise(r => setTimeout(r, 500));
                setTextLayerCreated(false); // Layer disappears
                setTypedText("");
                canvasObjControls.set({ top: "20%", left: "15%" });
                
                await new Promise(r => setTimeout(r, 1000)); // Wait for cursor to arrive
                
                if (!isMounted) break;
            }
        };
        sequence();
        return () => { isMounted = false; };
    }, []);

    const tools = [
        { icon: Move, id: 'move' }, { icon: BoxSelect, id: 'marquee' },
        { icon: Wand, id: 'magic' }, { icon: Crop, id: 'crop' },
        { icon: Pipette, id: 'eyedropper' }, { icon: Brush, id: 'brush' },
        { icon: Stamp, id: 'clone' }, { icon: Eraser, id: 'eraser' },
        { icon: Type, id: 'type' }, { icon: PenTool, id: 'pen' },
        { icon: Hand, id: 'hand' }, { icon: Search, id: 'zoom' }
    ];

    return (
        <div className="w-full h-full bg-[#f3f3f3] relative flex opacity-50 pointer-events-none select-none overflow-hidden font-sans text-[10px] text-[#555]">
            
            {/* Top Menu Bar */}
            <div className="absolute top-0 left-0 right-0 h-6 bg-[#e5e5e5] border-b border-[#d4d4d4] flex items-center px-2 gap-3 z-20">
                <div className="w-4 h-4 bg-[#001e36] text-[#31a8ff] font-bold flex items-center justify-center rounded-sm text-[9px]">Ps</div>
                <div className="flex gap-3 opacity-70 font-medium">
                    <span>File</span><span>Edit</span><span>Image</span><span>Layer</span><span>Type</span><span>Select</span><span>Filter</span>
                </div>
            </div>

            {/* Options Bar */}
            <div className="absolute top-6 left-0 right-0 h-8 bg-[#f0f0f0] border-b border-[#d4d4d4] flex items-center px-2 gap-4 z-10">
                <div className="flex gap-2 items-center opacity-50">
                    <div className="w-20 h-4 bg-white rounded border border-[#d4d4d4]"></div>
                    <div className="w-12 h-4 bg-white rounded border border-[#d4d4d4]"></div>
                    <div className="w-8 h-4 bg-white rounded border border-[#d4d4d4]"></div>
                </div>
            </div>

            {/* Left Toolbar */}
            <div className="absolute top-14 left-0 bottom-0 w-10 bg-[#e5e5e5] border-r border-[#d4d4d4] flex flex-col items-center py-2 gap-1 z-10">
                {tools.map((t, i) => (
                    <div key={i} className={`w-6 h-6 rounded-sm flex items-center justify-center transition-colors ${activeTool === t.id ? 'bg-[#d4d4d4] text-stone-900 shadow-inner' : 'text-stone-500'}`}>
                        <t.icon size={14} strokeWidth={1.5} />
                    </div>
                ))}
                <div className="mt-auto mb-2 w-6 h-12 flex flex-col gap-1 opacity-70">
                    <div className="w-5 h-5 bg-black border border-stone-400 z-10"></div>
                    <div className="w-5 h-5 bg-white border border-stone-400 -mt-3 ml-2"></div>
                </div>
            </div>

            {/* Right Panels */}
            <div className="absolute top-14 right-0 bottom-0 w-56 bg-[#e5e5e5] border-l border-[#d4d4d4] flex flex-col z-10">
                {/* Panel Header */}
                <div className="h-8 bg-[#f0f0f0] flex items-center px-3 justify-between border-b border-[#d4d4d4] font-medium">
                    <span>Layers</span>
                    <div className="flex gap-1 opacity-50">
                        <Settings size={12} />
                    </div>
                </div>
                
                {/* Layers List */}
                <div className="flex-1 overflow-hidden p-1 flex flex-col gap-1">
                    {[...Array(6)].map((_, i) => {
                        const isTextLayer = textLayerCreated && i === 0;
                        const isActive = isTextLayer || (!textLayerCreated && i === 1);
                        
                        return (
                            <div key={i} className={`h-10 w-full flex items-center gap-2 px-2 rounded-sm ${isActive ? 'bg-[#d4d4d4]' : 'bg-[#f9f9f9] border border-stone-200'}`}>
                                {/* Eye Icon */}
                                <div className="w-4 h-4 flex items-center justify-center text-stone-500">
                                    {i === 1 && !textLayerCreated ? (
                                        <motion.div animate={layerEyeControls} style={{ opacity: layerVisible ? 1 : 0.3 }}>
                                            <Eye size={12} />
                                        </motion.div>
                                    ) : <Eye size={12} />}
                                </div>
                                {/* Thumbnail */}
                                <div className="w-8 h-8 bg-white border border-stone-300 flex items-center justify-center overflow-hidden">
                                    {isTextLayer ? (
                                        <div className="w-full h-full flex items-center justify-center bg-white text-stone-800 font-serif font-bold text-[10px]">T</div>
                                    ) : (
                                        isActive ? <div className="w-4 h-4 rounded-full bg-nobel-gold/50"></div> : <Image size={12} className="opacity-30"/>
                                    )}
                                </div>
                                <div className="flex-1 text-xs font-medium text-stone-600 truncate">
                                    {isTextLayer ? "neTelman" : `Layer ${6-i}`}
                                </div>
                                {i === 0 && !textLayerCreated && <Lock size={10} className="opacity-40" />}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Main Canvas Area */}
            <div className="absolute top-14 left-10 right-56 bottom-0 bg-[#dcdcdc] flex items-center justify-center p-8">
                {/* Canvas */}
                <div className="bg-white shadow-lg relative overflow-hidden w-[80%] h-[80%] flex items-center justify-center">
                    
                    {/* Typed Text Object */}
                    <motion.div 
                        className="absolute z-10 text-4xl font-serif font-bold text-stone-800 whitespace-nowrap cursor-default select-none"
                        style={{ top: "20%", left: "15%" }} // Start position (Top-Left aligned)
                        animate={canvasObjControls}
                    >
                        {typedText}
                        {/* Blinking cursor while typing */}
                        {typedText.length > 0 && typedText.length < 8 && (
                            <span className="animate-pulse border-r-2 border-stone-800 ml-1 h-8 inline-block align-middle"></span>
                        )}
                        
                        {/* Selection Box when moving (activeTool === 'move') */}
                        {activeTool === 'move' && typedText.length > 0 && (
                            <div className="absolute -inset-2 border border-nobel-gold/50 pointer-events-none">
                                <div className="w-1.5 h-1.5 bg-white border border-nobel-gold absolute -top-1 -left-1"></div>
                                <div className="w-1.5 h-1.5 bg-white border border-nobel-gold absolute -top-1 -right-1"></div>
                                <div className="w-1.5 h-1.5 bg-white border border-nobel-gold absolute -bottom-1 -left-1"></div>
                                <div className="w-1.5 h-1.5 bg-white border border-nobel-gold absolute -bottom-1 -right-1"></div>
                            </div>
                        )}
                    </motion.div>
                </div>
            </div>

            {/* Animated Cursor */}
            <motion.div 
                className="absolute z-50 pointer-events-none drop-shadow-xl text-black"
                initial={{ top: "50%", left: "50%" }}
                animate={cursorControls}
            >
                <MousePointer2 size={24} fill="black" stroke="white" strokeWidth={1} />
            </motion.div>

        </div>
    );
};