import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, FolderOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { GlassCard } from '../GlassCard';

interface PhotosWidgetProps {
  options?: { folder?: string };
  prefs: any;
}

export function PhotosWidget({ options = {}, prefs }: PhotosWidgetProps) {
  const [photos, setPhotos] = useState<Array<{ name: string; url: string }>>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setCurrentIndex(0);
    if (!options.folder) {
      setPhotos([]);
      setError(null);
      return () => { active = false; };
    }

    setLoading(true);
    window.api?.getDashboardPhotos().then((items) => {
      if (!active) return;
      setPhotos(items);
      setError(null);
    }).catch((loadError: unknown) => {
      if (!active) return;
      console.error('Local photo folder could not be read:', loadError);
      setPhotos([]);
      setError('This folder could not be read. Choose another folder in widget settings.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [options.folder]);

  useEffect(() => {
    if (photos.length < 2) return;
    const interval = setInterval(() => {
      setCurrentIndex((index) => (index + 1) % photos.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [photos.length]);

  const chooseFolder = async () => {
    try {
      await window.api?.choosePhotoFolder();
    } catch (chooseError) {
      console.error('Photo folder could not be selected:', chooseError);
      setError('The photo folder could not be selected.');
    }
  };

  const photo = photos[currentIndex];

  return (
    <GlassCard prefs={prefs} className="relative h-full rounded-2xl overflow-hidden p-0 group">
      {photo ? (
        <>
          <img src={photo.url} alt={photo.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
            <div className="flex items-center gap-2 text-white/70 text-[10px] font-semibold tracking-wider uppercase">
              <ImageIcon className="w-3.5 h-3.5" />
              Local photos
            </div>
            <h4 className="mt-1 truncate text-sm font-semibold">{photo.name}</h4>
            {photos.length > 1 && (
              <div className="mt-3 flex items-center justify-between">
                <button onClick={() => setCurrentIndex((currentIndex - 1 + photos.length) % photos.length)} className="rounded-full bg-black/40 p-1.5 hover:bg-black/60" aria-label="Previous photo">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs text-white/70">{currentIndex + 1} / {photos.length}</span>
                <button onClick={() => setCurrentIndex((currentIndex + 1) % photos.length)} className="rounded-full bg-black/40 p-1.5 hover:bg-black/60" aria-label="Next photo">
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-white">
          <FolderOpen className="h-10 w-10 text-white/50" />
          <div>
            <h3 className="font-semibold">Photo Highlights</h3>
            <p className="mt-1 text-xs text-white/60">
              {error || (loading ? 'Loading local photos…' : options.folder ? 'No supported images found in this folder.' : 'Choose a local folder to get started.')}
            </p>
          </div>
          <button onClick={chooseFolder} className="rounded-xl bg-white/15 px-3 py-2 text-xs font-medium hover:bg-white/25">
            Choose photo folder
          </button>
        </div>
      )}
    </GlassCard>
  );
}
