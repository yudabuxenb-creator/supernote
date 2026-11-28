import { useEffect, useState } from 'react';
import { MapPin, Sparkles } from 'lucide-react';

interface SplashScreenProps {
  onDone: () => void;
}

export function SplashScreen({ onDone }: SplashScreenProps) {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadeOut(true), 2200);
    const doneTimer = setTimeout(() => onDone(), 2700);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-brand-600 via-brand-500 to-brand-700 ${
        fadeOut ? 'animate-fade-out' : 'animate-fade-in'
      }`}
    >
      {/* Decorative circles */}
      <div className="absolute top-10 right-10 w-32 h-32 rounded-full bg-white/10 blur-xl" />
      <div className="absolute bottom-20 left-10 w-40 h-40 rounded-full bg-brand-300/20 blur-2xl" />
      <div className="absolute top-1/3 left-1/4 w-20 h-20 rounded-full bg-accent-400/10 blur-lg" />

      {/* Logo */}
      <div className="relative flex flex-col items-center gap-4">
        <div className="relative">
          <div className="absolute inset-0 rounded-3xl bg-white/30 blur-lg scale-110" />
          <div className="relative w-72 h-40 sm:w-80 sm:h-44 rounded-3xl bg-white shadow-2xl flex items-center justify-center overflow-hidden">
            <img
              src="/icon-192.png"
              alt="לוגו אושר עד"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="absolute -top-2 -right-2 w-10 h-10 rounded-full bg-accent-500 flex items-center justify-center shadow-lg animate-bounce-in">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
        </div>

        <div className="text-center mt-2">
          <h1 className="text-5xl font-black text-white tracking-tight drop-shadow-lg">
            אושר עד
          </h1>
          <p className="text-brand-100 text-lg font-light mt-2 tracking-wide">
            קניות חכמות לסופרמרקט
          </p>
        </div>

        <div className="flex items-center gap-2 mt-4 text-brand-100">
          <MapPin className="w-4 h-4" />
          <span className="text-sm">ניווט חכם · סריקת ברקוד · מבצעים</span>
        </div>
      </div>

      {/* Loading bar */}
      <div className="absolute bottom-16 w-48 h-1.5 bg-white/20 rounded-full overflow-hidden">
        <div
          className="h-full bg-white rounded-full"
          style={{ animation: 'progress-fill 2.2s ease-out forwards' }}
        />
      </div>
    </div>
  );
}
