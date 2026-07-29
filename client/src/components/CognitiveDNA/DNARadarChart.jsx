import React, { useEffect, useState } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

export const DNARadarChart = ({ fingerprint }) => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  if (!fingerprint) return null;

  const data = [
    { subject: 'Focus', A: fingerprint.focus, fullMark: 100 },
    { subject: 'Consistency', A: fingerprint.consistency, fullMark: 100 },
    { subject: 'Calibration', A: fingerprint.confidenceCalibration, fullMark: 100 },
    { subject: 'Conceptual', A: fingerprint.conceptualThinking, fullMark: 100 },
    { subject: 'Retention', A: fingerprint.retention, fullMark: 100 },
    { subject: 'Analytical', A: fingerprint.analyticalBehavior, fullMark: 100 },
  ];

  const animationProps = prefersReducedMotion ? {} : {
    initial: { opacity: 0, scale: 0.8 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.6 }
  };

  return (
    <motion.div className="flex flex-col items-center w-full" {...animationProps}>
      <ResponsiveContainer width="100%" height={340}>
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
          <Radar name="Cognitive DNA" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.6} />
        </RadarChart>
      </ResponsiveContainer>
      <div className="mt-4 text-center">
        <h2 className="text-2xl font-bold text-gray-900">{fingerprint.dominantTrait}</h2>
        <p className="text-sm font-mono text-gray-500 mt-1">{fingerprint.fingerprintId}</p>
      </div>
    </motion.div>
  );
};
