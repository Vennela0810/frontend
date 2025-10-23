import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { useAccessibleInteractions } from '@/hooks/useAccessibleInteractions';
import { useNavigate, Link } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { useAudio } from '@/contexts/AudioContext';
import AudioToggle from '@/components/AudioToggle';
import ThemeToggle from '@/components/ThemeToggle'; 
import heroBackground from '@/assets/hero-background.jpg';
import { ArrowLeft, Upload as UploadIcon, Home as HomeIcon } from 'lucide-react';
import { useSequentialSpeech } from '@/hooks/useSequentialSpeech';

const AuthPage = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const { signIn, signUp, isLoading } = useAuth();
  const { handleFormFocus, handleFormSubmit, handleError } = useAccessibleInteractions();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // Use audio context hooks for speech and enqueueSpeech
  const { speak, cancelSpeech, isEnabled } = useAudio();
  const { enqueueSpeech, cancelSpeech: cancelQueuedSpeech } = useSequentialSpeech();

  const hoverTimeout = useRef<NodeJS.Timeout | null>(null);

  const narrationMessages = [
    "Welcome to ECHO SAFE.",
    isSignUp ? "You are on the Create Account page." : "You are on the Sign In page.",
    "At the top right corner, you will find navigation buttons for Home, Features, Upload, Audio toggle, and Theme toggle.",
    isSignUp
      ? "Please fill in your Name, Email, Password, and Confirm Password form fields."
      : "Please enter your Email and Password in the form fields.",
    isSignUp
      ? "Once completed, press the Create Account button to set up your account."
      : "Press Sign In button to access your account.",
    "If you make a mistake, such as mismatched passwords, you will hear a warning message.",
    "Use the link below the button to switch between Sign In and Sign Up pages.",
    "If you want to hear this description again, there is a replay button located at the bottom right corner of the screen.",
    "Click that button to listen to the instructions again at any time."
  ];

  // Only speak warning if audio enabled
  const speakWarning = (warningText: string) => {
    if (isEnabled) enqueueSpeech([warningText]);
  };

  // Female voice speaking helper
  const speakWithFemaleVoice = useCallback((text: string) => {
    if (!isEnabled || !text.trim()) return;
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-GB'; 
    const voices = synth.getVoices();
    const femaleVoice = voices.find(v => v.name.includes('Google UK English Female')) || voices.find(v => v.lang.startsWith('en')) || voices[0];
    utterance.voice = femaleVoice;
    utterance.rate = 0.8;
    utterance.pitch = 1.2;
    utterance.volume = 1;
    synth.speak(utterance);
  }, [isEnabled]);
  
  const speechMap = {
    name: 'Enter your name field',
    email: 'Enter your email field',
    password: 'Enter your password field',
    confirmPassword: 'Confirm your password field',
    submitSignIn: 'Sign In button',
    submitSignUp: 'Create Account button',
    toggleToSignIn: 'Switch to sign in form link',
    toggleToSignUp: 'Switch to sign up form link',
    createAccountInfo: 'Create your account to get started',
    signInInfo: 'Sign in to continue your journey',
  };

  const handleSpeakField = (field: keyof typeof speechMap) => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    hoverTimeout.current = setTimeout(() => {
      speakWithFemaleVoice(speechMap[field]);
    }, 300);
  };

  const toggleSpeechText = () => {
    if (isSignUp) {
      speakWithFemaleVoice(speechMap.toggleToSignIn);
    } else {
      speakWithFemaleVoice(speechMap.toggleToSignUp);
    }
  };

  // Replay narration button handler
  const replayDescription = () => {
    if (isEnabled) {
      cancelSpeech();
      cancelQueuedSpeech();
      enqueueSpeech(narrationMessages);
    }
  };

  // Auto narration on mount and when toggling sign-in/sign-up
  useEffect(() => {
    if (isEnabled) {
      enqueueSpeech(narrationMessages);
    }
    return () => {
      cancelQueuedSpeech();
    };
  }, [isSignUp, enqueueSpeech, cancelQueuedSpeech, isEnabled]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    handleFormSubmit(isSignUp ? 'Account creation' : 'Sign in');

    if (isSignUp) {
      if (formData.password !== formData.confirmPassword) {
        const errorMsg = "Warning: Passwords do not match. Please re-enter.";
        handleError(errorMsg);
        toast({
          title: "Error",
          description: errorMsg,
          variant: "destructive",
        });
        speakWarning(errorMsg);
        return;
      }

      const success = await signUp(formData.name, formData.email, formData.password);
      if (success) {
        setIsSignUp(false);
        setFormData({ name: '', email: '', password: '', confirmPassword: '' });
      }
    } else {
      const success = await signIn(formData.email, formData.password);
      if (success) {
        navigate('/home');
      } else {
        const errorMsg = "Warning: Invalid credentials. Please try again.";
        handleError(errorMsg);
        speakWarning(errorMsg);
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  
  

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-gradient-hero relative overflow-hidden"
      style={{
        backgroundImage: `url(${heroBackground})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-background/30 backdrop-blur-sm" />

      {/* Top right navigation + toggles */}
      <div className="absolute top-4 right-4 flex items-center space-x-4 z-20">
        <Button variant="glass" size="sm" asChild aria-label="Go to Home page" title="Home">
          <Link to="/home" className="flex items-center space-x-1">
            <HomeIcon className="h-4 w-4" />
            <span className="sr-only">Home</span>
          </Link>
        </Button>

        <Button variant="glass" size="sm" asChild aria-label="Go to Features page" title="Features">
          <Link to="/features" className="flex items-center space-x-1">
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">Features</span>
          </Link>
        </Button>

        <Button variant="glass" size="sm" asChild aria-label="Go to Upload page" title="Upload">
          <Link to="/upload" className="flex items-center space-x-1">
            <UploadIcon className="h-4 w-4" />
            <span className="sr-only">Upload</span>
          </Link>
        </Button>

        <AudioToggle />
        <ThemeToggle />
      </div>

      {/* Replay description button */}
      <div className="absolute bottom-4 right-4 z-30">
        <Button variant="secondary" onClick={replayDescription} aria-label="Replay page description" title="Replay">
          ♻️ Replay
        </Button>
      </div>

      {/* Main auth card */}
      <motion.div
        className="glass-card p-8 w-full max-w-md mx-4 z-10"
        initial={{ opacity: 0, scale: 0.9, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4">
            ES
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Welcome to ECHO SAFE</h1>
          <p
            className="text-muted-foreground text-sm dark:text-gray-300"
            tabIndex={0}
            onFocus={() => speakWithFemaleVoice(isSignUp ? speechMap.createAccountInfo : speechMap.signInInfo)}
            onMouseEnter={() => speakWithFemaleVoice(isSignUp ? speechMap.createAccountInfo : speechMap.signInInfo)}
          >
            {isSignUp ? speechMap.createAccountInfo : speechMap.signInInfo}
          </p>
        </motion.div>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="space-y-4"
        >
          {isSignUp && (
            <>
              <Label htmlFor="name" className="text-sm font-medium">Name</Label>
              <Input
                id="name"
                name="name"
                type="text"
                placeholder="Enter your name"
                value={formData.name}
                onChange={handleInputChange}
                onFocus={(e) => { handleFormFocus(e.target); handleSpeakField('name'); }}
                onMouseEnter={() => handleSpeakField('name')}
                required
                className="mt-1"
              />
            </>
          )}

          <Label htmlFor="email" className="text-sm font-medium">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleInputChange}
            onFocus={(e) => { handleFormFocus(e.target); handleSpeakField('email'); }}
            onMouseEnter={() => handleSpeakField('email')}
            required
            className="mt-1"
          />

          <Label htmlFor="password" className="text-sm font-medium">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleInputChange}
            onFocus={(e) => { handleFormFocus(e.target); handleSpeakField('password'); }}
            onMouseEnter={() => handleSpeakField('password')}
            required
            className="mt-1"
          />

          {isSignUp && (
            <>
              <Label htmlFor="confirmPassword" className="text-sm font-medium">Confirm Password</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                onFocus={(e) => { handleFormFocus(e.target); handleSpeakField('confirmPassword'); }}
                onMouseEnter={() => handleSpeakField('confirmPassword')}
                required
                className="mt-1"
              />
            </>
          )}

          <Button
            type="submit"
            variant="hero"
            size="lg"
            className="w-full mt-6"
            disabled={isLoading}
            aria-label={isSignUp ? 'Create new account' : 'Sign in to account'}
            onFocus={() => handleSpeakField(isSignUp ? 'submitSignUp' : 'submitSignIn')}
            onMouseEnter={() => handleSpeakField(isSignUp ? 'submitSignUp' : 'submitSignIn')}
          >
            {isLoading ? 'Please wait...' : (isSignUp ? 'Create Account' : 'Sign In')}
          </Button>
        </motion.form>

        <motion.div className="text-center mt-6">
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-sm text-primary hover:text-primary/80 font-mediu dark:text-gray-300"
            aria-label={isSignUp ? speechMap.toggleToSignIn : speechMap.toggleToSignUp}
            onFocus={toggleSpeechText}
            onMouseEnter={toggleSpeechText}
          >
            {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default AuthPage;

