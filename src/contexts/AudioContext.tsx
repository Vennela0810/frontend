import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

interface AudioContextType {
  isEnabled: boolean;
  toggleAudio: () => void;
  speak: (text: string, priority?: 'low' | 'high') => void;
  enqueueSpeech: (texts: string | string[], priority?: 'low' | 'high') => void;
  cancelSpeech: () => void;
  userName?: string;
  setUserName: (name: string) => void;
  isReady: boolean;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isEnabled, setIsEnabled] = useState(() => localStorage.getItem('audioEnabled') === 'true');
  const [userName, setUserNameState] = useState(() => localStorage.getItem('audioUserName') || '');
  const [isReady, setIsReady] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const queue = useRef<Array<{ text: string; priority: 'low' | 'high' }>>([]);
  const isSpeaking = useRef(false);
  const retryTimeout = useRef<NodeJS.Timeout | null>(null);

  const initVoices = useCallback(() => {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) setIsReady(true);
  }, []);

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    initVoices();

    const onVoicesChanged = () => {
      initVoices();
    };
    window.speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);

    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', onVoicesChanged);
    };
  }, [initVoices]);

  // Prime speech on first interaction to avoid restrictions
  const primeSpeech = useCallback(() => {
    if (hasInteracted) return;
    setHasInteracted(true);
    try {
      const utterance = new SpeechSynthesisUtterance(' ');
      utterance.volume = 0;
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
      window.speechSynthesis.cancel();
    } catch {
      // ignore errors
    }
  }, [hasInteracted]);

  useEffect(() => {
    const onInteraction = () => {
      primeSpeech();
    };
    window.addEventListener('click', onInteraction, { once: true });
    window.addEventListener('keydown', onInteraction, { once: true });
    window.addEventListener('touchstart', onInteraction, { once: true });

    return () => {
      window.removeEventListener('click', onInteraction);
      window.removeEventListener('keydown', onInteraction);
      window.removeEventListener('touchstart', onInteraction);
    };
  }, [primeSpeech]);

  const processQueue = useCallback(() => {
    if (isSpeaking.current) return;
    if (queue.current.length === 0) return;

    isSpeaking.current = true;

    const { text, priority } = queue.current.shift()!;

    if (!text.trim()) {
      isSpeaking.current = false;
      setTimeout(processQueue, 100);
      return;
    }

    try {
      if (priority === 'high') {
        window.speechSynthesis.cancel();
      } else {
        window.speechSynthesis.cancel();
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 0.8;

      const voices = window.speechSynthesis.getVoices();
      utterance.voice = voices.find(v => v.lang.startsWith('en')) || voices[0];

      utterance.onend = () => {
        isSpeaking.current = false;
        if (retryTimeout.current) {
          clearTimeout(retryTimeout.current);
          retryTimeout.current = null;
        }
        setTimeout(processQueue, 100);
      };

      utterance.onerror = (event) => {
        const error = (event as SpeechSynthesisErrorEvent).error;
        if (error !== 'canceled' && error !== 'interrupted') {
          retryTimeout.current = setTimeout(() => {
            processQueue();
          }, 500);
        }
        isSpeaking.current = false;
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      isSpeaking.current = false;
      setTimeout(processQueue, 100);
    }
  }, []);

  const speak = useCallback(
    (text: string, priority: 'low' | 'high' = 'low') => {
      if (!isEnabled || !isReady) return;

      if (!hasInteracted) {
        primeSpeech();
      }

      let message = text;
      if (userName) {
        if (text.includes('Welcome') || text.includes('successfully') || text.includes('complete')) {
          message = text.replace(/\.$/, `, ${userName}.`);
        }
      }

      if (!message.trim()) return;

      queue.current.push({ text: message, priority });
      processQueue();
    },
    [isEnabled, isReady, hasInteracted, processQueue, primeSpeech, userName]
  );

  const enqueueSpeech = useCallback(
    (texts: string | string[], priority: 'low' | 'high' = 'low') => {
      const arr = Array.isArray(texts) ? texts : [texts];

      if (!isEnabled || !isReady) return;

      if (!hasInteracted) {
        primeSpeech();
      }

      queue.current.push(...arr.map(t => ({ text: t, priority })));
      processQueue();
    },
    [isEnabled, isReady, hasInteracted, processQueue, primeSpeech]
  );

  const cancelSpeech = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      queue.current = [];
      isSpeaking.current = false;
      if (retryTimeout.current) {
        clearTimeout(retryTimeout.current);
        retryTimeout.current = null;
      }
    }
  }, []);

  const toggleAudio = useCallback(() => {
    setIsEnabled(enabled => {
      const newEnabled = !enabled;
      localStorage.setItem('audioEnabled', newEnabled.toString());
      if (newEnabled) {
        primeSpeech();
        setTimeout(() => speak('Audio enabled'), 100);
      } else {
        cancelSpeech();
      }
      return newEnabled;
    });
  }, [primeSpeech, speak, cancelSpeech]);

  const setUserName = useCallback((name: string) => {
    setUserNameState(name);
    localStorage.setItem('audioUserName', name);
  }, []);

  return (
    <AudioContext.Provider
      value={{
        isEnabled,
        toggleAudio,
        speak,
        enqueueSpeech,
        cancelSpeech,
        userName,
        setUserName,
        isReady,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) throw new Error('useAudio must be used within AudioProvider');
  return context;
};
