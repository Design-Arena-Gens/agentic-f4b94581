'use client'

import { motion } from 'framer-motion'

interface WaveformProps {
  audioData: number[]
  isRecording: boolean
}

export default function Waveform({ audioData, isRecording }: WaveformProps) {
  const bars = audioData.length > 0 ? audioData : Array(64).fill(0.1)

  return (
    <div className="h-32 flex items-center justify-center gap-1">
      {bars.map((value, index) => {
        const height = isRecording ? Math.max(value * 100, 5) : 5
        const delay = index * 0.01

        return (
          <motion.div
            key={index}
            className="w-1 rounded-full"
            style={{
              background: isRecording
                ? `linear-gradient(to top, #84CC16, #a3e635)`
                : '#374151',
            }}
            initial={{ height: 5 }}
            animate={{
              height: `${height}%`,
              opacity: isRecording ? 1 : 0.3,
            }}
            transition={{
              duration: 0.1,
              delay: delay,
            }}
          />
        )
      })}
    </div>
  )
}
