import { useEffect, useState } from 'react';

interface DialogueBoxProps {
  text: string;
  speed?: number;
  onComplete?: () => void;
}

export function DialogueBox({ text, speed = 30, onComplete }: DialogueBoxProps) {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    setDisplayedText('');
    setIsTyping(true);
    let i = 0;
    
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayedText((prev) => prev + text.charAt(i));
        i++;
      } else {
        clearInterval(interval);
        setIsTyping(false);
        if (onComplete) onComplete();
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed, onComplete]);

  return (
    <div className="font-mono text-[13px] sm:text-sm md:text-base leading-relaxed sm:leading-loose min-h-[36px] sm:min-h-[50px] whitespace-pre-wrap break-words text-mgs-green normal-case">
      <span className="inline">{displayedText}</span>
      {isTyping && <span className="animate-pulse text-mgs-green ml-0.5">_</span>}
    </div>
  );
}
