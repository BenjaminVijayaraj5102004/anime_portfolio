import { useCallback, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { TIMELINE } from './data/narration';
import { useHeroAudio } from './hooks/useHeroAudio';
import { LoadingIntroScreen } from './components/LoadingIntroScreen';
import { CrowScrollSwarm } from './components/CrowScrollSwarm';
import { Village3DStage } from './components/Village3DStage';
import { ThemeAudioHeaderControl, ThemeMusicSection } from './components/ThemeAudioSection';
import { ProjectShowcase } from './components/ProjectShowcase';
import { SkillsMatrix } from './components/SkillsMatrix';
import { CertificatesVault } from './components/CertificatesVault';
import { ContactSection } from './components/ContactSection';

export function App() {
  const [introVisible, setIntroVisible] = useState(true);
  const [minimalMode, setMinimalMode] = useState(false);

  const {
    themeEnabled,
    isPlaying,
    enableAndPlay,
    setThemeOn,
    setThemeOff,
  } = useHeroAudio(TIMELINE.themeAudioSrc, !introVisible);

  const handleIntroComplete = useCallback(
    (withAudio = true) => {
      setIntroVisible(false);
      if (withAudio) {
        void enableAndPlay();
      }
    },
    [enableAndPlay]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#050507] text-white">
        <AnimatePresence>
          {introVisible && (
            <LoadingIntroScreen
              key="local-loading-intro"
              onComplete={handleIntroComplete}
            />
          )}
        </AnimatePresence>

        {/* Post-Load Realistic Itachi Uchiha Crimson Rim-Glow Backdrop */}
        {!introVisible && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050507]"
          >
            <img
              src="/media/site-backdrop.webp"
              alt=""
              className="h-full w-full scale-[1.03] object-cover object-[76%_center] opacity-60 brightness-[0.82] contrast-[1.34]"
            />

            <div
              className="absolute inset-0 mix-blend-multiply"
              style={{
                background:
                  'radial-gradient(ellipse 44% 58% at 75.5% 36%, rgba(255, 42, 68, 1) 0%, rgba(220, 20, 60, 0.95) 34%, rgba(36, 5, 11, 0.94) 68%, #050507 100%)',
              }}
            />

            <motion.div
              animate={{ opacity: [0.65, 1, 0.65], scale: [1, 1.04, 1] }}
              transition={{ repeat: Infinity, duration: 4.2, ease: 'easeInOut' }}
              className="absolute inset-0 mix-blend-screen"
              style={{
                background:
                  'radial-gradient(ellipse 20% 30% at 75.5% 34%, rgba(255, 45, 78, 0.5) 0%, rgba(220, 20, 60, 0.22) 45%, transparent 74%), radial-gradient(ellipse 38% 50% at 74% 38%, rgba(220, 20, 60, 0.24) 0%, transparent 72%)',
              }}
            />

            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(5,5,7,0.45) 0%, rgba(5,5,7,0.12) 46%, rgba(5,5,7,0.68) 100%), radial-gradient(circle at 75% 38%, transparent 22%, rgba(5,5,7,0.65) 68%, #050507 100%)',
              }}
            />
          </motion.div>
        )}

        <CrowScrollSwarm active={!introVisible} />

        <main className="relative z-10">
          {!introVisible && (
            <ThemeAudioHeaderControl
              themeEnabled={themeEnabled}
              isPlaying={isPlaying}
              minimalMode={minimalMode}
              onThemeOn={() => void setThemeOn()}
              onThemeOff={setThemeOff}
              onToggleMinimal={() => setMinimalMode((p) => !p)}
            />
          )}
          <Village3DStage minimalMode={minimalMode} />
          <ThemeMusicSection
            themeEnabled={themeEnabled}
            isPlaying={isPlaying}
            onThemeOn={() => void setThemeOn()}
            onThemeOff={setThemeOff}
          />
          <ProjectShowcase />
          <SkillsMatrix minimalMode={minimalMode} />
          <CertificatesVault />
        </main>

        <ContactSection />
      </div>
    </MotionConfig>
  );
}

export default App;
