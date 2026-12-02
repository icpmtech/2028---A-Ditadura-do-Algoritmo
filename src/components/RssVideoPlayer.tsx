import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize2, X, Film, Radio, Sparkles } from 'lucide-react';
import { NewsItem } from '../types';

interface RssVideoPlayerProps {
  item: NewsItem;
  onClose?: () => void;
  compact?: boolean;
}

function getEmbedUrl(url: string): string | null {
  try {
    const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/);
    if (ytMatch) {
      return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`;
    }
    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`;
    }
  } catch {
    return null;
  }
  return null;
}

function isDirectVideoFile(url: string): boolean {
  return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);
}

export const RssVideoPlayer: React.FC<RssVideoPlayerProps> = ({ item, onClose, compact = false }) => {
  const videoUrl = item.videoUrl || '';
  const embedUrl = getEmbedUrl(videoUrl);
  const directVideo = isDirectVideoFile(videoUrl);

  // Interactive Documentary Briefing State (for briefing:// URLs or fallback)
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const timerRef = useRef<number | null>(null);

  const briefingScenes = [
    { time: 0, label: 'DOSSIÊ RSS • INVESTIGAÇÃO EM CURSO', text: item.title },
    { time: 25, label: `FONTE: ${item.source.toUpperCase()}`, text: item.summary },
    { time: 65, label: 'ANÁLISE CRÍTICA • 2028 - A DITADURA DO ALGORITMO', text: item.aiAnalysis },
    { time: 90, label: 'CONCLUSÃO DO CADERNO', text: `Categoria: ${item.category} • Relevância ${item.importanceScore}/5 — Dr. Pedro Martins` }
  ];

  useEffect(() => {
    if (embedUrl || directVideo) return;
    if (!isPlaying) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      return;
    }

    timerRef.current = window.setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          setIsPlaying(false);
          return 100;
        }
        return prev + 0.5;
      });
    }, 100);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [isPlaying, embedUrl, directVideo]);

  const activeScene = [...briefingScenes].reverse().find(s => progress >= s.time) || briefingScenes[0];

  const renderPlayerBody = () => {
    if (embedUrl) {
      return (
        <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden border border-slate-700">
          <iframe
            src={embedUrl}
            title={item.videoTitle || item.title}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      );
    }

    if (directVideo) {
      return (
        <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden border border-slate-700">
          <video
            src={videoUrl}
            controls
            autoPlay
            className="w-full h-full object-contain"
          />
        </div>
      );
    }

    // Interactive Documentary RSS Briefing Video Player
    return (
      <div className="relative w-full aspect-video bg-[#07090e] rounded-xl overflow-hidden border border-amber-500/30 shadow-2xl select-none group">
        {/* Background visual with subtle Ken Burns pan/zoom */}
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover opacity-45 transition-transform duration-[12000ms] ease-linear ${
              isPlaying ? 'scale-110' : 'scale-100'
            }`}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-900 via-[#1a1310] to-black opacity-80" />
        )}

        {/* Dark film scanline & vignette overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/60 pointer-events-none" />
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.08) 2px, rgba(255,255,255,0.08) 4px)'
          }}
        />

        {/* Top broadcast bar */}
        <div className="absolute top-3 left-4 right-4 flex items-center justify-between text-[10px] font-mono tracking-widest uppercase">
          <div className="flex items-center space-x-2 bg-black/70 px-2.5 py-1 rounded border border-red-500/40 text-red-400">
            <span className={`w-2 h-2 rounded-full bg-red-500 ${isPlaying ? 'animate-pulse' : ''}`} />
            <span>RSS VÍDEO REPORTAGEM</span>
          </div>
          <div className="bg-black/70 px-2.5 py-1 rounded border border-amber-500/30 text-amber-300">
            {item.videoDuration || '02:30'} • {item.category}
          </div>
        </div>

        {/* Center Narrative Caption / Subtitle */}
        <div className="absolute inset-x-6 bottom-16 sm:bottom-20 space-y-2">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-mono uppercase tracking-wider">
            <Radio className="w-3 h-3" />
            <span>{activeScene.label}</span>
          </div>
          <p className="font-serif-book text-lg sm:text-2xl font-bold text-white leading-snug drop-shadow-lg">
            {activeScene.text}
          </p>
        </div>

        {/* Bottom Video Controls */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/95 to-transparent p-3 sm:p-4 space-y-2">
          {/* Scrubber */}
          <div
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
              setProgress(pct);
            }}
            className="w-full h-1.5 bg-slate-700/80 rounded-full cursor-pointer overflow-hidden"
          >
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-red-500 transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-slate-300">
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => {
                  if (progress >= 100) setProgress(0);
                  setIsPlaying(!isPlaying);
                }}
                className="p-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 transition-colors"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setIsMuted(!isMuted)}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 transition-colors"
                title={isMuted ? 'Ativar som' : 'Silenciar'}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <span className="font-mono text-[11px] text-slate-400">
                {Math.round(progress)}% • {item.videoTitle || item.title}
              </span>
            </div>

            <span className="text-[10px] font-mono text-amber-400/80 hidden sm:inline">
              2028 — DR. PEDRO MARTINS
            </span>
          </div>
        </div>
      </div>
    );
  };

  if (compact) {
    return renderPlayerBody();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="bg-[#111520] border border-amber-500/30 rounded-2xl max-w-4xl w-full p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-amber-400 uppercase tracking-wider mb-1">
              <Film className="w-4 h-4" />
              <span>Reprodutor Audiovisual RSS • {item.source}</span>
            </div>
            <h3 className="font-serif-book text-xl sm:text-2xl font-bold text-slate-100">
              {item.videoTitle || item.title}
            </h3>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {renderPlayerBody()}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400 pt-1">
          <p className="italic">{item.aiAnalysis}</p>
          <span className="font-mono text-amber-400 shrink-0">{item.date}</span>
        </div>
      </div>
    </div>
  );
};
