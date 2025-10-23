import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import { ArrowLeft, ArrowRight, Mic, Shield, RefreshCcw } from 'lucide-react';
import sceneOverview from '@/assets/scene-overview.jpg';
import objectDetection from '@/assets/object-detection.jpg';
import navigationGuidance from '@/assets/navigation-guidance.jpg';
import { useAudio } from '@/contexts/AudioContext';
import { useSequentialSpeech } from '@/hooks/useSequentialSpeech';

const FeaturesPage = () => {
  const [selectedImage, setSelectedImage] = useState<number | null>(null);
  const { cancelSpeech ,isEnabled} = useAudio();
  const { enqueueSpeech, cancelSpeech: cancelQueuedSpeech } = useSequentialSpeech();

  // Full, polite, and friendly narration for this page
  const narrationMessages = [
    
    "Now your on the Features page of Echo Safe.",
    "Here, you’ll learn how Echo Safe supports independence with smart AI.",
    "'Our Vision' explains Echo Safe’s goal: making accessibility simple through intelligent, user-friendly AI.",
    "Our mission is to turn what the camera sees into spoken descriptions, giving you real-time awareness of your surroundings.",
    "Privacy comes first. All uploads are encrypted, never stored, and always under your control.",
    "Below, you’ll see three highlights: Scene Overview, Object Detection, and Navigation Guidance.",
    "Scene Overview gives a quick summary of your space.",
    "Object Detection identifies important items like phones, laptops, and personal belongings.",
    "Navigation Guidance offers spoken directions to help you move safely and confidently.",
    "To hear this guide again, press the replay button at the bottom right.",
    "To return home, use the bottom left button. To upload a video, use the bottom right button.",
    "Explore each feature card for more details—Echo Safe is here to guide and empower you."
  ];
  const replayDescription = useCallback(() => {
    cancelSpeech();
    cancelQueuedSpeech();
    enqueueSpeech(narrationMessages);
  }, [cancelSpeech, cancelQueuedSpeech, enqueueSpeech, narrationMessages]);
  
  
  useEffect(() => {
    if (!isEnabled) return; // Only if audio feedback is enabled
    enqueueSpeech(narrationMessages);
  
    return () => {
      cancelQueuedSpeech();
      cancelSpeech();
    };
  }, [enqueueSpeech, cancelQueuedSpeech, cancelSpeech, narrationMessages, isEnabled]);
  const features = [
    {
      icon: <Mic className="h-6 w-6" />,
      title: "Mission",
      description:
        "Real-time narration using lightweight AI that transforms visual content into comprehensive, natural-sounding descriptions. Our technology bridges the gap between visual information and audio accessibility.",
      points: [
        "Instant video processing",
        "Natural language descriptions",
        "Contextual scene analysis",
      ],
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: "Privacy-first",
      description:
        "Secure uploads with complete user data ownership. Your content remains private and under your control, with enterprise-grade security measures protecting your information at every step.",
      points: [
        "End-to-end encryption",
        "No data retention policy",
        "User-controlled processing"
      ],
    },
  ];

  const galleryImages = [
    {
      src: sceneOverview,
      title: "Scene Overview",
      caption:
        "Comprehensive room analysis with furniture, lighting, and spatial relationships identified for complete environmental understanding.",
    },
    {
      src: objectDetection,
      title: "Object Detection",
      caption:
        "Precise identification of everyday items, technology, and personal objects to help users locate and interact with their environment.",
    },
    {
      src: navigationGuidance,
      title: "Navigation Guidance",
      caption:
        "Clear directional assistance with obstacle detection and path optimization for safe, independent movement through spaces.",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navigation />

      <div className="pt-32 pb-16 relative">
        {/* Replay Button, bottom right and subtle */}
        <div className="fixed bottom-5 right-5 z-30">
          <Button
            variant="ghost"
            className="text-gray-500 hover:text-gray-700 border border-gray-200"
            onClick={replayDescription}
            aria-label="Replay feature page narration"
            title="Replay feature page narration"
          >
            <RefreshCcw className="mr-2 h-5 w-5" />
            Replay
          </Button>
        </div>

        {/* Home Button, bottom left, subtle */}
        <div className="fixed bottom-5 left-5 z-30">
          <Button
            variant="glass"
            asChild
            className="text-gray-500"
            aria-label="Go back to Home Page"
            title="Go back to Home Page"
          >
            <Link to="/home">
              <ArrowLeft className="mr-2 h-5 w-5" /> Home
            </Link>
          </Button>
        </div>

        {/* Main Content */}
        <div className="container mx-auto px-6">
          {/* Header */}
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              <span className="text-foreground">Our </span>
              <span className="bg-gradient-primary bg-clip-text text-transparent">Vision</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Discover how ECHO SAFE revolutionizes accessibility through cutting-edge AI technology
              and user-centric design.
            </p>
          </motion.div>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-20">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                className="glass-card p-8 hover-scale cursor-pointer"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2, duration: 0.6 }}
                
                
              >
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center text-white mr-4">
                    {feature.icon}
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">{feature.title}</h2>
                </div>

                <p className="text-muted-foreground mb-6 leading-relaxed">{feature.description}</p>

                <ul className="space-y-3">
                  {feature.points.map((point, pointIndex) => (
                    <li key={pointIndex} className="flex items-center text-sm">
                      <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                      <span className="text-foreground">{point}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>

          {/* Technology Gallery */}
          <motion.div
            className="mb-16"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            <h2 className="text-3xl font-bold text-center mb-12">
              <span className="text-foreground">Experience Our </span>
              <span className="text-primary">Technology</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {galleryImages.map((image, index) => (
                <motion.div
                  key={index}
                  className="glass-card overflow-hidden hover-scale cursor-pointer"
                  whileHover={{ y: -5 }}
                  onClick={() => setSelectedImage(selectedImage === index ? null : index)}
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <img
                      src={image.src}
                      alt={image.title}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-semibold mb-2">{image.title}</h3>
                    <motion.div
                      initial={false}
                      animate={{
                        height: selectedImage === index ? "auto" : 0,
                        opacity: selectedImage === index ? 1 : 0,
                      }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <p className="text-sm text-muted-foreground leading-relaxed pt-2 border-t">
                        {image.caption}
                      </p>
                    </motion.div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Upload Button, bottom right, subtle */}
          <div className="fixed bottom-5 right-40 z-30">
            <Button
              variant="hero"
              asChild
              className="hover-glow"
              aria-label="Proceed to Upload page"
              title="Upload page"
            >
              <Link to="/upload">
                Upload <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeaturesPage;
