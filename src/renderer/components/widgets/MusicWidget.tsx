import React, { useState, useEffect } from 'react';
import { Music, Play, Pause, SkipBack, SkipForward, Volume2, Heart, Repeat, Shuffle, Mic } from 'lucide-react';
import { GlassCard } from '../GlassCard';

interface MusicWidgetProps {
  prefs: any;
}

const MOCK_TRACKS = [
  { title: 'Blinding Lights', artist: 'The Weeknd', album: 'After Hours', cover: 'linear-gradient(145deg, #7c3aed, #111827 64%, #ec4899)', duration: 200 },
  { title: 'Levitating', artist: 'Dua Lipa', album: 'Future Nostalgia', cover: 'linear-gradient(145deg, #f97316, #be185d 58%, #312e81)', duration: 203 },
  { title: 'As It Was', artist: 'Harry Styles', album: 'Harry\'s House', cover: 'linear-gradient(145deg, #0e7490, #164e63 58%, #1e293b)', duration: 168 },
  { title: 'Bad Habits', artist: 'Ed Sheeran', album: '=', cover: 'linear-gradient(145deg, #dc2626, #7f1d1d 58%, #111827)', duration: 231 },
];

export function MusicWidget({ prefs }: MusicWidgetProps) {
  const [trackIndex, setTrackIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [liked, setLiked] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<0 | 1 | 2>(0);

  const track = MOCK_TRACKS[trackIndex];
  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (playing) {
      interval = setInterval(() => {
        setProgress(p => {
          const next = p + 1;
          if (next >= track.duration) {
            setPlaying(false);
            return 0;
          }
          return next;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [playing, track.duration]);

  const togglePlay = () => setPlaying(!playing);
  const nextTrack = () => { setTrackIndex(i => (i + 1) % MOCK_TRACKS.length); setProgress(0); if (playing) setPlaying(true); };
  const prevTrack = () => { setTrackIndex(i => (i - 1 + MOCK_TRACKS.length) % MOCK_TRACKS.length); setProgress(0); if (playing) setPlaying(true); };

  return (
    <GlassCard prefs={prefs} className="p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            role="img"
            aria-label={`${track.title} album artwork`}
            className="w-16 h-16 rounded-xl shadow-xl flex items-center justify-center"
            style={{ background: track.cover }}
          >
            <Music className="w-6 h-6 text-white/75" />
          </div>
          <div className="min-w-0">
            <h4 className="text-white font-semibold truncate">{track.title}</h4>
            <p className="text-xs text-white/60 truncate">{track.artist}</p>
            <p className="text-[10px] text-white/40 truncate">{track.album}</p>
          </div>
        </div>
        <button onClick={() => setLiked(!liked)} className={`p-2 rounded-xl transition-colors ${liked ? 'text-red-400 bg-red-400/10' : 'text-white/40 hover:text-white/60 hover:bg-white/10'}`} aria-label="Like">
          <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="w-full mb-4">
          <div className="flex justify-between text-[10px] text-white/50 mb-1 font-mono">
            <span>{formatTime(progress)}</span>
            <span>{formatTime(track.duration)}</span>
          </div>
          <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden cursor-pointer relative" onClick={e => {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            setProgress(Math.round(percent * track.duration));
          }}>
            <div className="h-full bg-white rounded-full transition-all duration-100" style={{ width: `${(progress / track.duration) * 100}%` }} />
            <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg transform -translate-x-1/2 opacity-0 hover:opacity-100 transition-opacity" style={{ left: `${(progress / track.duration) * 100}%` }} />
          </div>
        </div>

        <div className="flex items-center gap-6 mb-4">
          <button onClick={() => setShuffle(!shuffle)} className={`p-2 rounded-lg transition-colors ${shuffle ? 'text-emerald-400 bg-emerald-400/10' : 'text-white/40 hover:text-white/60 hover:bg-white/10'}`} aria-label="Shuffle">
            <Shuffle className="w-5 h-5" />
          </button>
          <button onClick={prevTrack} className="p-2 text-white/70 hover:text-white transition-colors" aria-label="Previous">
            <SkipBack className="w-6 h-6" />
          </button>
          <button onClick={togglePlay} className="w-14 h-14 rounded-full bg-white text-black flex items-center justify-center shadow-xl hover:scale-105 transition-transform" aria-label={playing ? 'Pause' : 'Play'}>
            {playing ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
          </button>
          <button onClick={nextTrack} className="p-2 text-white/70 hover:text-white transition-colors" aria-label="Next">
            <SkipForward className="w-6 h-6" />
          </button>
          <button onClick={() => setRepeat((value) => ((value + 1) % 3) as 0 | 1 | 2)} className={`p-2 rounded-lg transition-colors ${repeat === 1 ? 'text-emerald-400 bg-emerald-400/10' : repeat === 2 ? 'text-amber-400 bg-amber-400/10' : 'text-white/40 hover:text-white/60 hover:bg-white/10'}`} aria-label="Repeat">
            <Repeat className="w-5 h-5" />
            {repeat === 2 && <span className="absolute -top-1 -right-1 text-[8px]">1</span>}
          </button>
        </div>

        <div className="flex items-center gap-3 w-full max-w-xs">
          <Mic className="w-5 h-5 text-white/40" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={e => setVolume(Number(e.target.value))}
            className="flex-1 h-1.5 bg-white/10 rounded-full appearance-none accent-white cursor-pointer"
            aria-label="Volume"
          />
          <Volume2 className="w-5 h-5 text-white/40" />
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-white/10 text-[10px] text-white/50">
        <span>Playing from Spotify</span>
        <span className="flex items-center gap-1">
          <Music className="w-3 h-3" />
          Connect
        </span>
      </div>
    </GlassCard>
  );
}