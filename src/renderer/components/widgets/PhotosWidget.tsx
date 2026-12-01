import React, { useState, useEffect } from 'react';
import { Image as ImageIcon, Heart, MapPin, Clock } from 'lucide-react';
import { GlassCard } from '../GlassCard';

interface PhotosWidgetProps {
  prefs: any;
}

const MEMORY_PHOTOS = [
  { title: 'Yosemite Valley Trip', location: 'California, USA', date: '3 years ago', background: 'radial-gradient(circle at 30% 20%, #bae6fd99, transparent 38%), linear-gradient(145deg, #1d4ed8, #164e63 55%, #14532d)' },
  { title: 'Tokyo Night Walk', location: 'Tokyo, Japan', date: '1 year ago', background: 'radial-gradient(circle at 72% 24%, #f0abfc99, transparent 24%), linear-gradient(145deg, #312e81, #7c2d12 55%, #111827)' },
  { title: 'Swiss Alps Hiking', location: 'Zermatt, Switzerland', date: '2 years ago', background: 'radial-gradient(circle at 52% 18%, #f8fafcaa, transparent 30%), linear-gradient(145deg, #64748b, #0f766e 58%, #172554)' },
  { title: 'Santorini Sunset', location: 'Santorini, Greece', date: '4 years ago', background: 'radial-gradient(circle at 70% 22%, #fde68aaa, transparent 28%), linear-gradient(145deg, #be123c, #7c3aed 58%, #1e3a8a)' },
];

export function PhotosWidget({ prefs }: PhotosWidgetProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % MEMORY_PHOTOS.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const photo = MEMORY_PHOTOS[currentIndex];

  return (
    <GlassCard prefs={prefs} className="relative h-full rounded-2xl overflow-hidden p-0 group">
      <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-105" style={{ background: photo.background }} />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-6">
        <div className="flex items-center gap-2 text-white/70 text-[10px] font-semibold tracking-wider uppercase mb-2">
          <ImageIcon className="w-3.5 h-3.5" />
          On This Day
        </div>
        <h4 className="text-lg font-semibold text-white mb-1">{photo.title}</h4>
        <div className="flex items-center gap-3 text-[11px] text-white/60">
          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {photo.location}</span>
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {photo.date}</span>
        </div>
      </div>
      <div className="absolute top-4 right-4 flex gap-2">
        <button className="w-8 h-8 rounded-full bg-black/40 backdrop-blur hover:bg-black/60 flex items-center justify-center text-white transition-colors" aria-label="Favorite">
          <Heart className="w-4 h-4" />
        </button>
        <button className="w-8 h-8 rounded-full bg-black/40 backdrop-blur hover:bg-black/60 flex items-center justify-center text-white transition-colors" aria-label="Share">
          <ImageIcon className="w-4 h-4" />
        </button>
      </div>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
        {MEMORY_PHOTOS.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentIndex(i)}
            className={`w-2 h-2 rounded-full transition-all ${
              i === currentIndex ? 'bg-white w-6' : 'bg-white/40 hover:bg-white/60'
            }`}
            aria-label={`Go to photo ${i + 1}`}
          />
        ))}
      </div>
    </GlassCard>
  );
}