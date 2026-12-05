import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { STORY_SECTIONS } from "./data/storyContent";
import { musicEngine } from "./audio/musicEngine";
import { voiceEngine, type VoiceStatus } from "./audio/voiceEngine";
import {
  compressImageFile,
  loadCustomPhotos,
  saveCustomPhotos,
  type CustomPhotoMap,
} from "./utils/photoStorage";
import { AmbientCanvas } from "./components/AmbientCanvas";
import { IntroView } from "./components/IntroView";
import { TopBar } from "./components/TopBar";
import { StoryStage } from "./components/StoryStage";
import { NavigationDock } from "./components/NavigationDock";
import type { TravelPhase } from "./components/JourneyMap";

export default function App() {
  const [hasStarted, setHasStarted] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const [musicEnabled, setMusicEnabled] = useState(true);
  const [musicVolume, setMusicVolume] = useState(0.42);
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>("idle");
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [travelPhase, setTravelPhase] = useState<TravelPhase>("resting");
  const [modalOpen, setModalOpen] = useState(false);

  const [burstTrigger, setBurstTrigger] = useState(0);
  const [customPhotos, setCustomPhotos] = useState<CustomPhotoMap>(() =>
    loadCustomPhotos()
  );

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const currentSection = STORY_SECTIONS[currentIndex];
  const isLastSection = currentIndex >= STORY_SECTIONS.length - 1;

  // Subscribe to voice engine status & duck background piano when narrating
  useEffect(() => {
    const unsubscribe = voiceEngine.subscribe((nextStatus) => {
      setVoiceStatus(nextStatus);
      musicEngine.setDucked(nextStatus === "playing");
    });
    return () => {
      unsubscribe();
      voiceEngine.stop();
      musicEngine.destroy();
    };
  }, []);

  // Trigger narration whenever active section changes
  useEffect(() => {
    if (!hasStarted) return;

    setTravelPhase("resting");
    const section = STORY_SECTIONS[currentIndex];
    musicEngine.setCelebrationMode(Boolean(section.isCelebration));

    if (section.isCelebration) {
      setBurstTrigger((c) => c + 1);
    }

    void voiceEngine.playSection(section.id, section.narration);
  }, [hasStarted, currentIndex]);

  // Automatic sequence with little runner: resting -> fetching (runs to next) -> pulling (brings next) -> advance
  useEffect(() => {
    if (!hasStarted || !autoAdvance || isLastSection || modalOpen) {
      setTravelPhase("resting");
      return;
    }

    const startFetchAndPull = () => {
      setTravelPhase("fetching");
      const pullTimer = window.setTimeout(() => {
        setTravelPhase("pulling");
      }, 1050);
      const advanceTimer = window.setTimeout(() => {
        setTravelPhase("resting");
        setDirection(1);
        setCurrentIndex((prev) =>
          prev < STORY_SECTIONS.length - 1 ? prev + 1 : prev
        );
      }, 2150);

      return () => {
        clearTimeout(pullTimer);
        clearTimeout(advanceTimer);
      };
    };

    if (voiceStatus === "ended") {
      const cleanup = startFetchAndPull();
      return () => {
        cleanup();
        setTravelPhase("resting");
      };
    }

    // Fallback when voice is muted in browser SpeechSynthesis mode
    if (voiceMuted && voiceStatus === "paused") {
      let cleanupRun: (() => void) | undefined;
      const readWaitTimer = window.setTimeout(() => {
        cleanupRun = startFetchAndPull();
      }, 6500);

      return () => {
        clearTimeout(readWaitTimer);
        cleanupRun?.();
        setTravelPhase("resting");
      };
    }
  }, [hasStarted, autoAdvance, isLastSection, modalOpen, voiceStatus, voiceMuted]);

  const handleRevealSurprise = useCallback(() => {
    if (revealing || hasStarted) return;
    setRevealing(true);
    setBurstTrigger((c) => c + 1);

    // Start emotional piano music strictly on user gesture
    musicEngine.setVolume(musicVolume);
    musicEngine.setEnabled(musicEnabled);
    if (musicEnabled) {
      void musicEngine.start();
    }

    window.setTimeout(() => {
      setCurrentIndex(0);
      setDirection(1);
      setHasStarted(true);
      setRevealing(false);
    }, 520);
  }, [revealing, hasStarted, musicEnabled, musicVolume]);

  const goToSection = useCallback(
    (nextIdx: number) => {
      if (
        nextIdx < 0 ||
        nextIdx >= STORY_SECTIONS.length ||
        nextIdx === currentIndex
      ) {
        return;
      }
      setTravelPhase("resting");
      setDirection(nextIdx > currentIndex ? 1 : -1);
      setCurrentIndex(nextIdx);
    },
    [currentIndex]
  );

  const handlePrev = useCallback(() => {
    goToSection(currentIndex - 1);
  }, [currentIndex, goToSection]);

  const handleNext = useCallback(() => {
    goToSection(currentIndex + 1);
  }, [currentIndex, goToSection]);

  const handleRestartStory = useCallback(() => {
    setTravelPhase("resting");
    voiceEngine.stop();
    musicEngine.setCelebrationMode(false);
    setDirection(-1);
    setCurrentIndex(0);
  }, []);

  const handleToggleMusic = useCallback(() => {
    setMusicEnabled((prev) => {
      const next = !prev;
      musicEngine.setEnabled(next);
      return next;
    });
  }, []);

  const handleChangeMusicVolume = useCallback((val: number) => {
    setMusicVolume(val);
    musicEngine.setVolume(val);
    if (val > 0 && !musicEngine.getEnabled()) {
      setMusicEnabled(true);
      musicEngine.setEnabled(true);
    } else if (val === 0 && musicEngine.getEnabled()) {
      setMusicEnabled(false);
      musicEngine.setEnabled(false);
    }
  }, []);

  const handleToggleVoiceMute = useCallback(() => {
    setVoiceMuted((prev) => {
      const next = !prev;
      voiceEngine.setMuted(next);
      return next;
    });
  }, []);

  const handleUploadPhoto = useCallback(
    async (sectionId: string, file: File) => {
      const dataUrl = await compressImageFile(file);
      setCustomPhotos((prev) => {
        const next = { ...prev, [sectionId]: dataUrl };
        saveCustomPhotos(next);
        return next;
      });
    },
    []
  );

  const handleResetPhoto = useCallback((sectionId: string) => {
    setCustomPhotos((prev) => {
      const next = { ...prev };
      delete next[sectionId];
      saveCustomPhotos(next);
      return next;
    });
  }, []);

  // Keyboard Arrow navigation
  useEffect(() => {
    if (!hasStarted) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        handleNext();
      } else if (e.key === "ArrowLeft") {
        handlePrev();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hasStarted, handleNext, handlePrev]);

  // Mobile horizontal swipe gestures
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!hasStarted || modalOpen || e.touches.length !== 1) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (
      !hasStarted ||
      modalOpen ||
      touchStartX.current === null ||
      touchStartY.current === null
    ) {
      return;
    }
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  const canvasMode = !hasStarted
    ? "intro"
    : currentSection.isCelebration
    ? "celebration"
    : "story";

  return (
    <main
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative min-h-[100dvh] w-full overflow-hidden bg-[#090611] text-[#f7f1f6]"
    >
      {/* Background atmospheric canvas: stars, golden particles, petals, hearts & confetti */}
      <AmbientCanvas mode={canvasMode} burstTrigger={burstTrigger} />

      {/* Luminous transition flash during surprise reveal */}
      <AnimatePresence>
        {revealing && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
            className="pointer-events-none fixed inset-0 z-40"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(243, 201, 123, 0.55) 0%, rgba(229, 143, 179, 0.25) 45%, rgba(9, 6, 17, 0) 80%)",
            }}
          />
        )}
      </AnimatePresence>

      {/* Top Audio & Progress Header (shown once surprise begins) */}
      {hasStarted && (
        <TopBar
          currentIndex={currentIndex}
          totalSections={STORY_SECTIONS.length}
          musicEnabled={musicEnabled}
          musicVolume={musicVolume}
          voiceMuted={voiceMuted}
          onToggleMusic={handleToggleMusic}
          onChangeMusicVolume={handleChangeMusicVolume}
          onToggleVoiceMute={handleToggleVoiceMute}
        />
      )}

      {/* Main Content Stage */}
      <AnimatePresence mode="wait">
        {!hasStarted ? (
          <IntroView onReveal={handleRevealSurprise} />
        ) : (
          <StoryStage
            sections={STORY_SECTIONS}
            currentIndex={currentIndex}
            section={currentSection}
            direction={direction}
            voiceStatus={voiceStatus}
            travelPhase={travelPhase}
            customPhotos={customPhotos}
            onSelectSection={goToSection}
            onUploadPhoto={handleUploadPhoto}
            onResetPhoto={handleResetPhoto}
            onCelebrateBurst={() => setBurstTrigger((c) => c + 1)}
            onModalOpenChange={setModalOpen}
          />
        )}
      </AnimatePresence>

      {/* Bottom Navigation & Voice Dock (shown once surprise begins) */}
      {hasStarted && (
        <NavigationDock
          sections={STORY_SECTIONS}
          currentIndex={currentIndex}
          voiceStatus={voiceStatus}
          autoAdvance={autoAdvance}
          travelPhase={travelPhase}
          onPrev={handlePrev}
          onNext={handleNext}
          onSelectSection={goToSection}
          onTogglePlayPause={() => void voiceEngine.togglePlayPause()}
          onReplayVoice={() => void voiceEngine.replay()}
          onToggleAutoAdvance={() => setAutoAdvance((v) => !v)}
          onRestartStory={handleRestartStory}
        />
      )}
    </main>
  );
}
