import { useEffect } from "react";
import { useAudio } from "@/contexts/AudioContext";

interface HoverAnnouncerProps {
  selector?: string;
}

const HoverAnnouncer: React.FC<HoverAnnouncerProps> = ({
  selector = "button, a, [aria-label], [title], input, textarea, [data-audio-text]",
}) => {
  const { speak, isEnabled, cancelSpeech } = useAudio();

  useEffect(() => {
    if (!isEnabled) return;

    let currentTarget: HTMLElement | null = null;

    const handleMouseEnter = (e: MouseEvent) => {
      const el = e.target;
      if (!(el instanceof Element)) return; // ✅ Fix for Chrome
      if (!el.matches(selector)) return;

      if (currentTarget !== el) {
        currentTarget = el as HTMLElement;
        cancelSpeech();

        const text =
          el.getAttribute("data-audio-text") ||
          el.getAttribute("aria-label") ||
          el.getAttribute("title") ||
          el.textContent?.trim() ||
          "Item";

        if (text) speak(text, "high");
        console.log("🔊 HoverAnnouncer speaking:", text);
      }
    };

    const handleMouseLeave = () => {
      cancelSpeech();
      currentTarget = null;
    };

    document.addEventListener("mouseenter", handleMouseEnter, { capture: true });
    document.addEventListener("mouseleave", handleMouseLeave, { capture: true });

    return () => {
      document.removeEventListener("mouseenter", handleMouseEnter, { capture: true });
      document.removeEventListener("mouseleave", handleMouseLeave, { capture: true });
    };
  }, [isEnabled, speak, cancelSpeech, selector]);

  return null;
};

export default HoverAnnouncer;
