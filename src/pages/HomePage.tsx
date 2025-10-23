import { useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import HoverAnnouncer from '@/components/HoverAnnouncer';
import { ArrowRight, Play } from 'lucide-react';
import heroBackground from '@/assets/hero-background.jpg';
import { useAccessibleInteractions } from '@/hooks/useAccessibleInteractions';
import { useAudio } from '@/contexts/AudioContext';
import { useSequentialSpeech } from '@/hooks/useSequentialSpeech';

const HomePage = () => {
  const { handleNavigation } = useAccessibleInteractions();
  const { userName, speak, cancelSpeech ,isEnabled } = useAudio();
  const { enqueueSpeech, cancelSpeech: cancelQueuedSpeech } = useSequentialSpeech();

  const narrationMessages = [
    userName ? `Welcome back, ${userName}.` : "Welcome! You are signed in.",
    "Now you are on the homepage of ECHO SAFE, your AI companion for visually impaired users.",
    "ECHO SAFE transforms videos into intelligent spoken descriptions, providing AI-powered assistance for you to navigate and understand your environment with independence.",
    "At the very top of the page, you'll find navigation links for Home, Features, and Upload.",
    "In the center, there are two options to choose from.",
    "The first option is Explore Features. Click this to learn about what Echo Safe can do for you.",
    "The second option is Upload Video, which lets you send a video for processing and audio description.",
    "Lower down, you can read details about real-time analysis, privacy first, and voice narration. Each section tells us how Echo Safe helps.",
    "If you want to listen to this introduction again, there is a replay button at the bottom left corner of your screen.",
    "Just click that button at any time and you will hear this description again."
  ];

  const replayDescription = useCallback(() => {
    if (!isEnabled) return;   // Only speak if audio enabled
    cancelSpeech();
    cancelQueuedSpeech();
    enqueueSpeech(narrationMessages);
  }, [cancelSpeech, cancelQueuedSpeech, enqueueSpeech, narrationMessages, isEnabled]);
  
  useEffect(() => {
    if (!isEnabled) return; // Only speak if audio enabled
    enqueueSpeech(narrationMessages);
  
    return () => {
      cancelQueuedSpeech();
      cancelSpeech();
    };
  }, [narrationMessages, enqueueSpeech, cancelQueuedSpeech, cancelSpeech, isEnabled]);
  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navigation />
      <HoverAnnouncer />
      <section
        className="relative min-h-screen flex flex-col justify-center overflow-hidden"
        style={{
          backgroundImage: `url(${heroBackground})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-background/40 backdrop-blur-[2px]" />

        {/* Floating Elements */}
        <motion.div
          className="absolute top-32 left-10 w-48 h-48 bg-primary/8 rounded-full blur-3xl z-0"
          animate={{ x: [0, 20, 0], y: [0, -15, 0] }}
          transition={{ duration: 8, repeat: Infinity, repeatType: "reverse" }}
        />
        <motion.div
          className="absolute top-20 right-10 w-56 h-56 bg-primary-glow/8 rounded-full blur-3xl z-0"
          animate={{ x: [0, -15, 0], y: [0, 20, 0] }}
          transition={{ duration: 10, repeat: Infinity, repeatType: "reverse" }}
        />

        <div className="container mx-auto px-6 text-center z-20 relative flex-1 flex flex-col justify-center py-20">
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="w-24 h-24 bg-gradient-primary rounded-3xl flex items-center justify-center text-white font-bold text-3xl mx-auto mb-4 shadow-glow">
              ES
            </div>
          </motion.div>

          <motion.div
            className="mb-12"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
          >
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6">
              <span className="bg-gradient-text-fade-foreground bg-clip-text text-transparent">Empowering</span>
              <br />
              <span className="bg-gradient-text-fade bg-clip-text text-transparent">Independent</span>
              <br />
              <span className="bg-gradient-text-fade-foreground bg-clip-text text-transparent">Navigation</span>
            </h1>
          </motion.div>

          <motion.div
            className="mb-12"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            
          >
            <p className="text-lg md:text-xl lg:text-2xl text-muted-foreground max-w-4xl mx-auto leading-relaxed">
              ECHO SAFE transforms videos into intelligent spoken descriptions, 
              providing AI-powered visual assistance for enhanced accessibility and independence.
            </p>
          </motion.div>

          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.8 }}
          >
            <Button
              variant="hero"
              size="lg"
              asChild
              className="px-8 py-6 text-lg hover-glow"
            >
              <Link 
                to="/features"
                data-audio-text="Explore the Features page"
              >
                Explore Features
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            
            <Button
              variant="glass"
              size="lg"
              asChild
              className="px-8 py-6 text-lg hover-scale"
            >
              <Link 
                to="/upload"
                data-audio-text="Go to Upload Video page"
              >
                <Play className="mr-2 h-5 w-5" />
                Upload Video
              </Link>
            </Button>
          </motion.div>
        </div>

        {/* Replay Description Button */}
        <div className="absolute bottom-4 right-4 z-30">
          <Button
            variant="ghost"
            className="text-gray-500 hover:text-gray-700 focus:ring-0 focus:outline-2"
            onClick={replayDescription}
            aria-label="Replay homepage"
            title="Replay description"
          >
            ♻️ Replay 
          </Button>
        </div>
      </section>
      {/* Feature Preview Section */}
      <section className="relative py-16 bg-gradient-to-b from-background/50 to-background">
        <div className="container mx-auto px-6">
          <motion.div
            className="max-w-6xl mx-auto mb-12"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.8 }}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {['Real-time Analysis', 'Privacy First', 'Voice Narration'].map((title, idx) => (
                <motion.div
                  key={idx}
                  className="glass-card p-6 text-center hover-scale"
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center text-white font-semibold mx-auto mb-4">
                    {idx === 0 ? '🎯' : idx === 1 ? '🔒' : '🎙️'}
                  </div>
                  <h3 className="font-semibold text-lg mb-2 bg-gradient-text-fade-foreground bg-clip-text text-transparent">{title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {idx === 0 
                      ? 'Instant video processing with lightweight AI technology'
                      : idx === 1
                      ? 'Secure uploads with complete user data ownership'
                      : 'Natural speech output for comprehensive scene descriptions'}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
          <motion.div
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.8 }}
          >
            <div className="glass-card px-6 py-3 inline-block" data-audio-text="AI companion for visually impaired — video-aware narration">
              <p className="text-sm text-muted-foreground italic">
                "AI companion for visually impaired — video-aware narration"
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
