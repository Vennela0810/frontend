import React from 'react';
import { Button } from '@/components/ui/button';
import { Volume2, VolumeX } from 'lucide-react';
import { useAudio } from '@/contexts/AudioContext';
import { cn } from '@/lib/utils';

const AudioToggle: React.FC = () => {
  const { isEnabled, toggleAudio } = useAudio();

  const handleToggle = () => {
    toggleAudio();
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleToggle}
      className={cn(
        "flex items-center gap-2 transition-colors",
        isEnabled ? "text-primary hover:text-primary/80" : "text-muted-foreground hover:text-foreground"
      )}
      aria-label={`Audio feedback ${isEnabled ? 'enabled' : 'disabled'}. Click to ${isEnabled ? 'disable' : 'enable'}`}
      title={`Audio feedback ${isEnabled ? 'on' : 'off'}`}
    >
      {isEnabled ? (
        <Volume2 className="h-4 w-4" />
      ) : (
        <VolumeX className="h-4 w-4" />
      )}
      <span className="text-sm">Audio</span>
    </Button>
  );
};

export default AudioToggle;
