import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
// @ts-ignore
import goldeneye from '@assets/Goldeneye_64_-_Watch_[Pause_Music]_-_UNCOMPRESSED_(Remake_777P_1765142183688.mp3';
// @ts-ignore
import lilypad from '@assets/Lilypad_Lounge_1764825993559.mp3';

const playlist = [
  { src: goldeneye, name: 'GOLDENEYE' },
  { src: lilypad, name: 'LILYPAD' },
];

export function AudioPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [currentTrack, setCurrentTrack] = useState(0);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.loop = false;
      
      // Aggressive auto-play: try immediately and on any user interaction
      const attemptAutoPlay = () => {
        if (audioRef.current && !isPlaying) {
          const playPromise = audioRef.current.play();
          if (playPromise !== undefined) {
            playPromise
              .then(() => setIsPlaying(true))
              .catch(() => {
                // Browser blocked auto-play, will play on user interaction
              });
          }
        }
      };
      
      // Try immediately
      attemptAutoPlay();
      
      // Also try on first user interaction
      const handleFirstInteraction = () => {
        attemptAutoPlay();
        document.removeEventListener('click', handleFirstInteraction);
        document.removeEventListener('keydown', handleFirstInteraction);
        document.removeEventListener('touchstart', handleFirstInteraction);
      };
      
      document.addEventListener('click', handleFirstInteraction);
      document.addEventListener('keydown', handleFirstInteraction);
      document.addEventListener('touchstart', handleFirstInteraction);
      
      return () => {
        document.removeEventListener('click', handleFirstInteraction);
        document.removeEventListener('keydown', handleFirstInteraction);
        document.removeEventListener('touchstart', handleFirstInteraction);
      };
    }
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.src = playlist[currentTrack].src;
      if (isPlaying) {
        audioRef.current.play().catch(() => {});
      }
    }
  }, [currentTrack]);

  const handleTrackEnd = () => {
    const nextTrack = (currentTrack + 1) % playlist.length;
    setCurrentTrack(nextTrack);
  };

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0];
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const prevTrack = () => {
    const prev = currentTrack === 0 ? playlist.length - 1 : currentTrack - 1;
    setCurrentTrack(prev);
  };

  const nextTrack = () => {
    const next = (currentTrack + 1) % playlist.length;
    setCurrentTrack(next);
  };

  const restartTrack = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      if (!isPlaying) {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  return (
    <div className="fixed bottom-3 sm:bottom-4 right-2 sm:right-4 z-50 flex items-center gap-2 sm:gap-2 bg-black/95 border border-mgs-green p-2 sm:p-3 shadow-[0_0_15px_rgba(37,226,205,0.2)] backdrop-blur-sm rounded-sm">
      <audio
        ref={audioRef}
        src={playlist[currentTrack].src}
        onEnded={handleTrackEnd}
      />

      <button
        onClick={prevTrack}
        className="text-mgs-green hover:text-white transition-colors focus:outline-none p-1.5 sm:p-1 min-w-[32px] min-h-[32px] sm:min-w-0 sm:min-h-0 flex items-center justify-center active:scale-90"
        title="Previous Track"
        data-testid="button-prev-track"
      >
        <SkipBack size={18} className="sm:w-4 sm:h-4" />
      </button>

      <button
        onClick={togglePlay}
        className="text-mgs-green hover:text-white transition-colors focus:outline-none p-1.5 sm:p-1 min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 flex items-center justify-center active:scale-90 bg-mgs-green/10 rounded-sm"
        title={isPlaying ? "Pause" : "Play"}
        data-testid="button-play-pause"
      >
        {isPlaying ? <Pause size={22} className="sm:w-5 sm:h-5" /> : <Play size={22} className="sm:w-5 sm:h-5" />}
      </button>

      <button
        onClick={nextTrack}
        className="text-mgs-green hover:text-white transition-colors focus:outline-none p-1.5 sm:p-1 min-w-[32px] min-h-[32px] sm:min-w-0 sm:min-h-0 flex items-center justify-center active:scale-90"
        title="Next Track"
        data-testid="button-next-track"
      >
        <SkipForward size={18} className="sm:w-4 sm:h-4" />
      </button>

      <button
        onClick={() => {
          if (isMuted) {
            toggleMute();
          } else {
            const newVol = volume <= 0.33 ? 0.66 : volume <= 0.66 ? 1 : 0.33;
            handleVolumeChange([newVol]);
          }
        }}
        onDoubleClick={toggleMute}
        className="text-mgs-green hover:text-white transition-colors focus:outline-none p-1.5 min-w-[44px] min-h-[44px] flex flex-col items-center justify-center active:scale-90 sm:hidden relative"
        title={isMuted ? "Unmute (double-tap)" : `Volume ${Math.round(volume * 100)}% (tap to cycle, double-tap to mute)`}
        data-testid="button-volume-mobile"
      >
        {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        <span className="text-[7px] font-mono mt-0.5">{isMuted ? 'OFF' : `${Math.round(volume * 100)}%`}</span>
      </button>

      <button
        onClick={toggleMute}
        className="text-mgs-green hover:text-white transition-colors focus:outline-none p-1 min-w-[32px] min-h-[32px] hidden sm:flex items-center justify-center active:scale-90"
        title={isMuted ? "Unmute" : "Mute"}
        data-testid="button-mute"
      >
        {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
      </button>

      <div className="w-16 sm:w-20 hidden sm:block">
        <Slider
          value={[volume]}
          max={1}
          step={0.01}
          onValueChange={handleVolumeChange}
          className="[&_[role=slider]]:bg-mgs-green [&_[role=slider]]:border-mgs-green [&_.bg-primary]:bg-mgs-green/50"
        />
      </div>
      <span className="text-mgs-green text-[8px] sm:text-[9px] font-mono w-6 text-right hidden sm:block">
        {Math.round(volume * 100)}%
      </span>
      
      <div className="text-mgs-green text-[7px] sm:text-[8px] font-mono border-l border-mgs-dim pl-2 ml-1 max-w-[60px] sm:max-w-none truncate">
        <div className="animate-pulse">{playlist[currentTrack].name}</div>
      </div>
    </div>
  );
}
