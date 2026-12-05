import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Camera, Expand, Map, MapPin, RotateCcw, X } from "lucide-react";
import type { StorySection } from "../data/storyContent";
import type { VoiceStatus } from "../audio/voiceEngine";
import type { CustomPhotoMap } from "../utils/photoStorage";
import { BirthdayCake } from "./BirthdayCake";
import { JourneyMap, type TravelPhase } from "./JourneyMap";
import { MapCharacter } from "./MapCharacter";

interface StoryStageProps {
  sections: StorySection[];
  currentIndex: number;
  section: StorySection;
  direction: number;
  voiceStatus: VoiceStatus;
  travelPhase: TravelPhase;
  customPhotos: CustomPhotoMap;
  onSelectSection: (index: number) => void;
  onUploadPhoto: (sectionId: string, file: File) => Promise<void>;
  onResetPhoto: (sectionId: string) => void;
  onCelebrateBurst: () => void;
  onModalOpenChange?: (isOpen: boolean) => void;
}

const HALO_STYLES: Record<StorySection["accentHue"], string> = {
  plum: "radial-gradient(ellipse 65% 55% at 50% 45%, rgba(142, 68, 173, 0.24) 0%, rgba(9, 6, 17, 0) 75%)",
  rose: "radial-gradient(ellipse 65% 55% at 50% 45%, rgba(219, 112, 147, 0.22) 0%, rgba(124, 58, 152, 0.12) 45%, rgba(9, 6, 17, 0) 75%)",
  gold: "radial-gradient(ellipse 65% 55% at 50% 45%, rgba(243, 201, 123, 0.2) 0%, rgba(196, 87, 138, 0.12) 48%, rgba(9, 6, 17, 0) 76%)",
  violet:
    "radial-gradient(ellipse 65% 55% at 50% 45%, rgba(167, 139, 250, 0.22) 0%, rgba(219, 112, 147, 0.12) 45%, rgba(9, 6, 17, 0) 76%)",
  celebration:
    "radial-gradient(ellipse 75% 60% at 50% 42%, rgba(243, 201, 123, 0.22) 0%, rgba(229, 143, 179, 0.18) 42%, rgba(139, 69, 173, 0.12) 64%, rgba(9, 6, 17, 0) 80%)",
};

export function StoryStage({
  sections,
  currentIndex,
  section,
  direction,
  voiceStatus,
  travelPhase,
  customPhotos,
  onSelectSection,
  onUploadPhoto,
  onResetPhoto,
  onCelebrateBurst,
  onModalOpenChange,
}: StoryStageProps) {
  const [showMobileMapModal, setShowMobileMapModal] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isSpeaking = voiceStatus === "playing";
  const activePhoto = customPhotos[section.id] || section.defaultPhoto;
  const hasCustomPhoto = Boolean(customPhotos[section.id]);
  const nextSection =
    currentIndex < sections.length - 1 ? sections[currentIndex + 1] : null;

  useEffect(() => {
    onModalOpenChange?.(showMobileMapModal || lightboxOpen);
  }, [showMobileMapModal, lightboxOpen, onModalOpenChange]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      await onUploadPhoto(section.id, file);
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center px-4 pb-32 pt-16 sm:px-8 sm:pb-36 sm:pt-20">
      {/* Atmospheric section-specific radial light */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-700"
        style={{ background: HALO_STYLES[section.accentHue] }}
      />

      {/* Hidden file input for personalizing stop photo */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Seleccionar fotografía para esta parada"
      />

      {/* Mobile Interactive Mini-Map Bar + Full Map Button */}
      <div className="relative z-20 mb-2 flex w-full max-w-xl items-center justify-between gap-2 rounded-2xl border border-[#f3c97b]/22 bg-[#140e22]/85 px-3 py-2 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-1 overflow-x-auto">
          {sections.map((s, idx) => {
            const active = idx === currentIndex;
            const visited = idx < currentIndex;
            return (
              <div key={s.id} className="flex items-center">
                <button
                  type="button"
                  onClick={() => onSelectSection(idx)}
                  aria-label={`Ir a ${s.chapterLabel}`}
                  className={`relative flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-semibold transition-all ${
                    active
                      ? "border-[#f3c97b] bg-[#f3c97b] text-[#170b24] shadow-[0_0_12px_rgba(243,201,123,0.75)]"
                      : visited
                      ? "border-[#f4b8ce]/60 bg-[#351c45] text-[#fde7f0]"
                      : "border-white/20 bg-[#1a102b] text-[#b9a8c9]"
                  }`}
                >
                  {s.pinSymbol}
                </button>
                {idx < sections.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`mx-1 h-px w-3 border-t border-dashed ${
                      visited ? "border-[#f3c97b]/70" : "border-white/25"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowMobileMapModal(true)}
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border border-[#f3c97b]/40 bg-[#231538]/90 px-3 py-1 text-xs font-medium text-[#fbe5b4] transition-colors hover:border-[#f3c97b]/75"
        >
          <Map className="h-3.5 w-3.5 text-[#f3c97b]" />
          <span>Explorar mapa</span>
        </button>
      </div>

      {/* Main Split Layout: Desktop Map Left + Active Stop Card Right */}
      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10">
        {/* Left Column (Desktop): Sweeping Interactive Map */}
        <div className="hidden lg:col-span-6 lg:block">
          <JourneyMap
            sections={sections}
            currentIndex={currentIndex}
            travelPhase={travelPhase}
            customPhotos={customPhotos}
            onSelectSection={onSelectSection}
            onSparkleBurst={onCelebrateBurst}
            variant="desktop"
          />
        </div>

        {/* Right Column (All viewports): Active Map Stop Story + Running Companion */}
        <div className="lg:col-span-6">
          {/* Interactive Companion Runner Strip right above/beside the active card (visible on Android & Desktop) */}
          <div className="relative mx-auto mb-1 flex h-14 w-full max-w-xl items-center justify-center overflow-visible">
            <motion.div
              animate={
                travelPhase === "fetching"
                  ? { x: [0, 120] }
                  : travelPhase === "pulling"
                  ? { x: [120, 10] }
                  : { x: 0 }
              }
              transition={{
                duration: travelPhase === "resting" ? 0.5 : 0.95,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative flex items-center"
            >
              <MapCharacter
                mood={
                  travelPhase === "fetching"
                    ? "running"
                    : travelPhase === "pulling"
                    ? "pulling"
                    : section.isCelebration
                    ? "celebrating"
                    : "listening"
                }
                facing="right"
                size="md"
                caption={
                  travelPhase === "fetching"
                    ? "¡Voy por la siguiente!"
                    : travelPhase === "pulling"
                    ? "¡Aquí la traigo!"
                    : undefined
                }
              />

              {/* Visual golden rope + incoming mini stop badge being pulled in */}
              <AnimatePresence>
                {travelPhase === "pulling" && nextSection && (
                  <motion.div
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center"
                  >
                    <span
                      aria-hidden="true"
                      className="h-0.5 w-10 border-t-2 border-dashed border-[#f3c97b] shadow-[0_0_8px_rgba(243,201,123,0.8)] sm:w-14"
                    />
                    <span className="rounded-full border border-[#f3c97b]/65 bg-[#241538] px-2.5 py-1 text-[11px] font-semibold text-[#fbe5b4] shadow-[0_0_16px_rgba(243,201,123,0.35)] whitespace-nowrap">
                      {nextSection.chapterLabel}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={section.id}
              initial={{
                opacity: 0,
                x: direction >= 0 ? 55 : -55,
                scale: 0.97,
              }}
              animate={{
                opacity: travelPhase === "pulling" ? 0.45 : 1,
                x: travelPhase === "pulling" ? -18 : 0,
                scale: travelPhase === "pulling" ? 0.96 : 1,
              }}
              exit={{
                opacity: 0,
                x: direction >= 0 ? -55 : 55,
                scale: 0.97,
              }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto flex w-full max-w-xl flex-col items-center text-center"
            >
              {section.isCelebration ? (
                <>
                  {/* Destination Coordinate Label */}
                  <div className="mb-1.5 flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-[#f3c97b] uppercase">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{section.chapterLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px] text-[#d6c2dd]">
                      {section.coordinates}
                    </span>
                  </div>

                  {/* Celebration Title */}
                  <h1 className="font-display text-balance bg-gradient-to-r from-[#fde6b1] via-[#f9c6d7] to-[#f3c97b] bg-clip-text text-3xl leading-[1.12] font-semibold tracking-wide text-transparent drop-shadow-[0_4px_24px_rgba(243,201,123,0.22)] sm:text-4xl xl:text-5xl">
                    {section.title}
                  </h1>

                  {/* Animated Birthday Cake */}
                  <div className="my-3 sm:my-4">
                    <BirthdayCake onBlowCandles={onCelebrateBurst} />
                  </div>

                  {/* Optional Celebration Keepsake Photo if added by user */}
                  {activePhoto && (
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      className="mb-3 w-40 cursor-pointer overflow-hidden rounded-2xl border border-[#f3c97b]/35 bg-[#1b1128] p-1.5 shadow-xl transition-transform hover:scale-105"
                    >
                      <img
                        src={activePhoto}
                        alt="Recuerdo de cumpleaños"
                        referrerPolicy="no-referrer"
                        className="aspect-[4/3] w-full rounded-xl object-cover"
                      />
                    </button>
                  )}

                  {/* Closing Narrative */}
                  <div className="w-full space-y-2.5 rounded-3xl border border-white/10 bg-[#140e22]/75 px-5 py-4 backdrop-blur-md sm:px-7 sm:py-5">
                    {section.lines.map((line, i) => (
                      <motion.p
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.7,
                          delay: 0.4 + i * 0.4,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="text-sm leading-relaxed text-[#f2e8f0] sm:text-base sm:leading-relaxed"
                      >
                        {line}
                      </motion.p>
                    ))}

                    <div className="flex items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-[#e8dce6] transition-colors hover:border-[#f3c97b]/50 hover:text-white"
                      >
                        <Camera className="h-3 w-3 text-[#f3c97b]" />
                        <span>
                          {hasCustomPhoto ? "Cambiar foto" : "Agregar foto"}
                        </span>
                      </button>
                      {hasCustomPhoto && (
                        <button
                          type="button"
                          onClick={() => onResetPhoto(section.id)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-[#b9a8c9] hover:text-white"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Quitar</span>
                        </button>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Stop Coordinate Header */}
                  <div className="mb-2 flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-[#f3c97b] uppercase">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{section.chapterLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px] text-[#cbb9d8]">
                      {section.coordinates}
                    </span>
                  </div>

                  {/* Stop Title */}
                  <h1 className="font-display text-balance text-3xl leading-[1.15] font-medium tracking-wide text-[#faf4f8] sm:text-4xl">
                    {section.title}
                  </h1>

                  {/* Pinned Map Keepsake Photo Frame */}
                  {activePhoto && (
                    <motion.div
                      initial={{
                        opacity: 0,
                        y: 12,
                        rotate: (section.tiltDeg ?? 0) * 1.4,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        rotate: section.tiltDeg ?? 0,
                      }}
                      transition={{
                        duration: 0.7,
                        delay: 0.15,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="relative my-4 w-full max-w-[300px] rounded-2xl border border-[#f3c97b]/30 bg-[#1a112a]/95 p-2 shadow-[0_18px_40px_rgba(0,0,0,0.55)] sm:max-w-[330px]"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-[#fff4d4] bg-[#e58fb3] shadow-[0_2px_10px_rgba(243,201,123,0.8)]"
                      />

                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#0d0717]">
                        <button
                          type="button"
                          onClick={() => setLightboxOpen(true)}
                          aria-label="Ampliar fotografía"
                          className="group relative block h-full w-full cursor-zoom-in"
                        >
                          <img
                            src={activePhoto}
                            alt={section.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <span className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#0d0717]/65 text-white/80 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                            <Expand className="h-3.5 w-3.5" />
                          </span>
                        </button>

                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090611]/45 via-transparent to-transparent" />

                        <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
                          {hasCustomPhoto && (
                            <button
                              type="button"
                              onClick={() => onResetPhoto(section.id)}
                              title="Restaurar imagen original"
                              className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-white/20 bg-[#0d0717]/80 px-2.5 py-1 text-[11px] font-medium text-[#e8dce6] backdrop-blur-sm transition-colors hover:bg-[#1a102b]"
                            >
                              <RotateCcw className="h-3 w-3" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading}
                            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-[#f3c97b]/40 bg-[#0d0717]/80 px-2.5 py-1 text-[11px] font-medium text-[#fbe5b4] backdrop-blur-sm transition-colors hover:border-[#f3c97b] hover:bg-[#1c112f]"
                          >
                            <Camera className="h-3 w-3 text-[#f3c97b]" />
                            <span>
                              {uploading ? "Cargando..." : "Cambiar foto"}
                            </span>
                          </button>
                        </div>
                      </div>

                      {section.photoCaption && (
                        <p className="mt-1.5 text-center font-display text-sm italic text-[#e5d5e6]">
                          {section.photoCaption}
                        </p>
                      )}
                    </motion.div>
                  )}

                  {/* Narrative Prose Card */}
                  <div className="w-full space-y-3 rounded-3xl border border-white/10 bg-[#140e22]/72 px-5 py-5 shadow-[0_18px_46px_rgba(0,0,0,0.42)] backdrop-blur-md sm:px-8 sm:py-6">
                    {section.lines.map((line, i) => (
                      <motion.p
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.75,
                          delay: 0.35 + i * 0.45,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="font-display text-lg leading-[1.52] font-normal tracking-wide text-[#f6edf5] sm:text-xl sm:leading-[1.55]"
                      >
                        {line}
                      </motion.p>
                    ))}

                    <div className="flex min-h-[16px] items-center justify-center pt-1">
                      {isSpeaking && (
                        <div
                          aria-label="Narración en curso"
                          className="flex items-end gap-1"
                        >
                          {[0, 1, 2, 3, 4].map((bar) => (
                            <motion.span
                              key={bar}
                              animate={{
                                scaleY: [0.35, 1, 0.45, 0.85, 0.35],
                              }}
                              transition={{
                                duration: 1.1,
                                repeat: Infinity,
                                delay: bar * 0.14,
                                ease: "easeInOut",
                              }}
                              className="h-3 w-0.5 origin-bottom rounded-full bg-[#f3c97b]/80"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile Full Map Modal */}
      <AnimatePresence>
        {showMobileMapModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#07040e]/85 p-4 backdrop-blur-md lg:hidden"
          >
            <div className="relative max-h-[88dvh] w-full max-w-md overflow-y-auto">
              <button
                type="button"
                onClick={() => setShowMobileMapModal(false)}
                aria-label="Cerrar mapa"
                className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#1b112c] text-[#f7f1f6] hover:border-[#f3c97b]"
              >
                <X className="h-4 w-4" />
              </button>

              <JourneyMap
                sections={sections}
                currentIndex={currentIndex}
                travelPhase={travelPhase}
                customPhotos={customPhotos}
                onSelectSection={(idx) => {
                  onSelectSection(idx);
                  setShowMobileMapModal(false);
                }}
                onSparkleBurst={onCelebrateBurst}
                variant="mobile-full"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enlarged Photo Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#06030c]/90 p-5 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl rounded-3xl border border-[#f3c97b]/35 bg-[#150d24] p-3 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Cerrar fotografía"
                className="absolute right-5 top-5 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#0d0717]/85 text-white hover:border-[#f3c97b]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="overflow-hidden rounded-2xl bg-[#090611]">
                <img
                  src={activePhoto}
                  alt={section.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[70dvh] w-full object-contain"
                />
              </div>

              <div className="mt-3 flex items-center justify-between px-2 pb-1">
                <div className="text-left">
                  <p className="text-[11px] font-medium tracking-wider text-[#f3c97b] uppercase">
                    {section.chapterLabel} · {section.coordinates}
                  </p>
                  <p className="font-display text-lg text-[#faf4f8]">
                    {section.photoCaption || section.title}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#f3c97b]/40 bg-[#231538] px-3.5 py-1.5 text-xs font-medium text-[#fbe5b4] hover:border-[#f3c97b]"
                >
                  <Camera className="h-3.5 w-3.5 text-[#f3c97b]" />
                  <span>Cambiar foto</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
