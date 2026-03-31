import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export function FrequencyVisualizer() {
  const [bars, setBars] = useState<number[]>([]);

  useEffect(() => {
    const barCount = 20;
    const newBars = Array.from({ length: barCount }, () => Math.random());
    setBars(newBars);

    const interval = setInterval(() => {
      setBars(prev => prev.map(() => Math.random()));
    }, 100);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-[2px] h-[30px]">
      {bars.map((height, i) => (
        <motion.div
          key={i}
          className="w-[6px] bg-mgs-green"
          animate={{ height: `${height * 100}%` }}
          transition={{ duration: 0.2, ease: "linear" }}
          style={{ minHeight: '10%' }}
        />
      ))}
    </div>
  );
}
