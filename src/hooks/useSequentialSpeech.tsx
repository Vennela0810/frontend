import { useCallback, useRef } from 'react';

export function useSequentialSpeech() {
  const queue = useRef<string[]>([]);
  const isSpeaking = useRef(false);

  const speakNext = useCallback(() => {
    if (queue.current.length === 0) {
      isSpeaking.current = false;
      return;
    }
    isSpeaking.current = true;
    const text = queue.current.shift()!;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.8;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.lang = 'en-US';
    utterance.onend = () => {
      setTimeout(() => speakNext(), 800); // small pause between messages
    };
    window.speechSynthesis.speak(utterance);
  }, []);

  const enqueueSpeech = useCallback((texts: string[]) => {
    if (!('speechSynthesis' in window)) return;
    queue.current = [...queue.current, ...texts];
    if (!isSpeaking.current) {
      speakNext();
    }
  }, [speakNext]);

  const cancelSpeech = useCallback(() => {
    queue.current = [];
    isSpeaking.current = false;
    window.speechSynthesis.cancel();
  }, []);

  return { enqueueSpeech, cancelSpeech };
}
