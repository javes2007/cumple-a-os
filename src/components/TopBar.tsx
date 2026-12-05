import { useState } from "react";
import { Music, Volume2, VolumeX } from "lucide-react";

interface TopBarProps {
  currentIndex: number;
  totalSections: number;
  musicEnabled: boolean;
  musicVolume: number;
  voiceMuted: boolean;
  onToggleMusic: () => void;
  onChangeMusicVolume: (value: number) => void;
  onToggleVoiceMute: () => void;
}

export function TopBar({
  currentIndex,
  totalSections,
  musicEnabled,
  musicVolume,
  voiceMuted,
  onToggleMusic,
  onChangeMusicVolume,
  onToggleVoiceMute,
}: TopBarProps) {
  const [showVolumePopover, setShowVolumePopover] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 px-4 py-3 sm:px-8 sm:py-4">
      {/* Left: Personal Title & Clean Progress Counter */}
      <div className="flex items-center gap-3 min-w-0">
        <span className="font-display text-lg font-medium tracking-wide text-[#f9f4f8] whitespace-nowrap sm:text-xl">
          Para Yeribeth
        </span>
        <span aria-hidden="true" className="text-white/25">
          ·
        </span>
        <span className="text-xs font-medium tracking-wider text-[#d8c8df] tabular-nums whitespace-nowrap">
          {currentIndex + 1} / {totalSections}
        </span>
      </div>

      {/* Right: Audio & Music Controls */}
      <div className="relative flex items-center gap-2 shrink-0">
        {/* Voice Mute/Unmute */}
        <button
          type="button"
          onClick={onToggleVoiceMute}
          aria-label={voiceMuted ? "Activar voz" : "Silenciar voz"}
          title={voiceMuted ? "Activar voz" : "Silenciar voz"}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors duration-200 whitespace-nowrap ${
            voiceMuted
              ? "border-white/10 bg-[#140e22]/70 text-[#a596b3] hover:text-white"
              : "border-[#f4b8ce]/30 bg-[#1c132d]/80 text-[#f9e3ec] hover:border-[#f4b8ce]/55"
          }`}
        >
          {voiceMuted ? (
            <VolumeX className="h-3.5 w-3.5" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-[#f4b8ce]" />
          )}
          <span>{voiceMuted ? "Voz silenciada" : "Voz"}</span>
        </button>

        {/* Music On/Off */}
        <button
          type="button"
          onClick={onToggleMusic}
          aria-label={musicEnabled ? "Apagar música" : "Encender música"}
          title={musicEnabled ? "Apagar música" : "Encender música"}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors duration-200 whitespace-nowrap ${
            musicEnabled
              ? "border-[#f3c97b]/35 bg-[#1c132d]/80 text-[#fbe5b4] hover:border-[#f3c97b]/60"
              : "border-white/10 bg-[#140e22]/70 text-[#a596b3] hover:text-white"
          }`}
        >
          <Music
            className={`h-3.5 w-3.5 ${
              musicEnabled ? "text-[#f3c97b]" : "text-[#a596b3]"
            }`}
          />
          <span>{musicEnabled ? "Música" : "Sin música"}</span>
        </button>

        {/* Desktop inline volume slider + mobile popover toggle */}
        <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-[#140e22]/75 px-3 py-2 md:flex">
          <label htmlFor="music-volume-desktop" className="sr-only">
            Volumen de la música
          </label>
          <input
            id="music-volume-desktop"
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={musicEnabled ? musicVolume : 0}
            onChange={(e) => onChangeMusicVolume(Number(e.target.value))}
            aria-label="Volumen de la música"
            className="volume-slider w-20"
          />
        </div>

        {/* Mobile Volume Toggle */}
        <div className="relative md:hidden">
          <button
            type="button"
            onClick={() => setShowVolumePopover((v) => !v)}
            aria-label="Ajustar volumen de la música"
            aria-expanded={showVolumePopover}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-white/10 bg-[#140e22]/75 text-xs font-medium text-[#d8c8df] transition-colors hover:border-white/25 hover:text-white"
          >
            <span className="tabular-nums">
              {musicEnabled ? `${Math.round(musicVolume * 100)}%` : "0%"}
            </span>
          </button>

          {showVolumePopover && (
            <div className="absolute right-0 top-12 z-40 w-44 rounded-2xl border border-white/15 bg-[#160f26]/95 p-3 shadow-2xl backdrop-blur-md">
              <div className="mb-2 flex items-center justify-between text-xs text-[#d8c8df]">
                <span>Volumen musical</span>
                <span className="tabular-nums text-[#f3c97b]">
                  {Math.round((musicEnabled ? musicVolume : 0) * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={musicEnabled ? musicVolume : 0}
                onChange={(e) => onChangeMusicVolume(Number(e.target.value))}
                aria-label="Volumen de la música"
                className="volume-slider w-full"
              />
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
