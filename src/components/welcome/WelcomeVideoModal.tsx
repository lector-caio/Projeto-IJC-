import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Sparkles,
  ArrowRight,
  X,
  CheckCircle2,
} from 'lucide-react';

import { getStoredUserName } from '../../lib/userProfile';

interface WelcomeVideoModalProps {
  isOpen: boolean;
  userName?: string;
  onClose: () => void;
  onProceed: () => void;
}

export const WelcomeVideoModal: React.FC<WelcomeVideoModalProps> = ({
  isOpen,
  userName,
  onClose,
  onProceed,
}) => {
  const resolvedName = userName && userName.trim() ? userName : getStoredUserName();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [hasEnded, setHasEnded] = useState(false);
  const controlsTimeoutRef = useRef<any>(null);

  useEffect(() => {
    if (isOpen) {
      setIsPlaying(true);
      setIsMuted(true);
      setProgress(0);
      setHasEnded(false);
      // Small timeout to allow element to mount before playing
      const t = setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.currentTime = 0;
          videoRef.current.play().catch(() => setIsPlaying(false));
        }
      }, 300);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const cur = videoRef.current.currentTime;
    const dur = videoRef.current.duration || 1;
    setCurrentTime(cur);
    setDuration(dur);
    setProgress((cur / dur) * 100);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!videoRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    videoRef.current.currentTime = pos * (videoRef.current.duration || 0);
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
    setHasEnded(true);
  };

  const toggleFullscreen = () => {
    if (!videoRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      videoRef.current.requestFullscreen().catch(() => {});
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[999999] flex items-center justify-center p-3 sm:p-6 md:p-8 bg-black/60 backdrop-blur-[3px] overflow-y-auto"
          onMouseMove={handleMouseMove}
        >
          {/* Ambient Glows */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#F2722B]/15 rounded-full blur-3xl pointer-events-none animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#217293]/20 rounded-full blur-3xl pointer-events-none" />

          {/* Main Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="relative w-full max-w-5xl bg-gradient-to-b from-[#0B2546] to-[#04142B] rounded-3xl border border-white/15 shadow-[0_25px_80px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col my-auto"
          >
            {/* Header: Personalized Welcome */}
            <div className="px-6 py-5 sm:px-8 sm:py-6 border-b border-white/10 flex items-center justify-between bg-white/[0.03]">
              <div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
                  Olá, seja muito bem-vindo,{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF8833] via-[#FFAE70] to-[#FFFFFF]">
                    {resolvedName}!
                  </span>{' '}
                  👋
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
                  Assista ao vídeo e descubra tudo o que a plataforma Lector preparou para o seu desenvolvimento.
                </p>
              </div>

              {/* Close / Skip button */}
              <button
                onClick={onProceed}
                aria-label="Fechar vídeo e acessar plataforma"
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-all duration-150 self-start sm:self-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Player Container */}
            <div className="relative aspect-video bg-black/60 overflow-hidden group">
              <video
                ref={videoRef}
                src="/lector-completo.mp4"
                playsInline
                autoPlay
                muted={isMuted}
                onTimeUpdate={handleTimeUpdate}
                onEnded={handleVideoEnded}
                onClick={togglePlay}
                className="w-full h-full object-contain cursor-pointer"
              />

              {/* Mute banner if currently muted */}
              {isMuted && isPlaying && (
                <button
                  onClick={toggleMute}
                  className="absolute top-4 right-4 z-20 flex items-center gap-2 px-4 py-2 rounded-full bg-black/70 hover:bg-black/90 text-white text-xs font-medium backdrop-blur-md border border-white/20 shadow-lg transition-all animate-bounce"
                >
                  <VolumeX className="w-4 h-4 text-[#F2722B]" />
                  Clique para ativar o som
                </button>
              )}

              {/* Center Play/Pause Indicator (on pause) */}
              {!isPlaying && !hasEnded && (
                <div
                  onClick={togglePlay}
                  className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-[2px] cursor-pointer"
                >
                  <div className="w-20 h-20 rounded-full bg-[#F2722B] text-white flex items-center justify-center shadow-2xl hover:scale-110 transition-transform">
                    <Play className="w-8 h-8 ml-1 fill-white" />
                  </div>
                </div>
              )}

              {/* Video Overlay on Completion */}
              {hasEnded && (
                <div className="absolute inset-0 bg-[#04142B]/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">
                    Pronto para começar sua jornada, {resolvedName}?
                  </h3>
                  <p className="text-slate-300 text-sm max-w-md mb-6">
                    Acesse seus treinamentos, trilhas de conhecimento e explore todos os recursos integrados.
                  </p>
                  <button
                    onClick={onProceed}
                    className="px-8 py-3.5 rounded-full bg-gradient-to-r from-[#F2722B] to-[#E65C14] text-white font-bold text-sm shadow-xl hover:shadow-[#F2722B]/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                  >
                    <span>Entrar na Plataforma Agora</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Bottom Custom Controls Bar */}
              <div
                className={`absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent transition-opacity duration-300 ${
                  showControls || !isPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                {/* Progress bar */}
                <div
                  onClick={handleSeek}
                  className="w-full h-1.5 hover:h-2.5 bg-white/20 rounded-full cursor-pointer overflow-hidden transition-all mb-3 relative group/progress"
                >
                  <div
                    className="h-full bg-gradient-to-r from-[#F2722B] to-[#FF9E58] rounded-full relative"
                    style={{ width: `${progress}%` }}
                  >
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow opacity-0 group-hover/progress:opacity-100 transition-opacity" />
                  </div>
                </div>

                <div className="flex items-center justify-between text-white text-xs">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={togglePlay}
                      className="p-1 hover:text-[#F2722B] transition-colors"
                      title={isPlaying ? 'Pausar' : 'Reproduzir'}
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
                    </button>

                    <button
                      onClick={toggleMute}
                      className="p-1 hover:text-[#F2722B] transition-colors"
                      title={isMuted ? 'Ativar som' : 'Silenciar'}
                    >
                      {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                    </button>

                    <span className="text-white/70 font-mono text-[11px]">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={toggleFullscreen}
                      className="p-1 hover:text-[#F2722B] transition-colors"
                      title="Tela cheia"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="px-6 py-4 sm:px-8 sm:py-5 border-t border-white/10 bg-white/[0.02] flex items-center justify-end gap-4">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  onClick={onProceed}
                  className="w-full sm:w-auto px-6 py-3 rounded-full bg-gradient-to-r from-[#F2722B] to-[#E65C14] hover:brightness-110 active:scale-[0.98] text-white font-bold text-sm shadow-lg shadow-[#F2722B]/20 transition-all flex items-center justify-center gap-2"
                >
                  <span>Acessar a Plataforma</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default WelcomeVideoModal;
