'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'

interface TranscriptDisplayProps {
  text: string
  status: string
}

export default function TranscriptDisplay({ text, status }: TranscriptDisplayProps) {
  const [displayedText, setDisplayedText] = useState('')
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    if (status === 'complete' && text) {
      setDisplayedText('')
      setCurrentIndex(0)
    }
  }, [text, status])

  useEffect(() => {
    if (status === 'complete' && currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText(text.slice(0, currentIndex + 1))
        setCurrentIndex(currentIndex + 1)
      }, 30)

      return () => clearTimeout(timeout)
    }
  }, [currentIndex, text, status])

  return (
    <div className="min-h-[120px] bg-gray-900/50 rounded-xl p-6 border border-gray-700">
      <AnimatePresence mode="wait">
        {!text && status !== 'processing' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-gray-500 text-center italic"
          >
            Your transcribed text will appear here...
          </motion.div>
        )}

        {status === 'processing' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-gray-400 text-center flex items-center justify-center gap-2"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full"
            />
            Processing your speech...
          </motion.div>
        )}

        {displayedText && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-white text-lg leading-relaxed"
          >
            {displayedText.split('').map((char, index) => (
              <motion.span
                key={index}
                initial={{ opacity: 0, color: '#84CC16' }}
                animate={{ opacity: 1, color: '#ffffff' }}
                transition={{ duration: 0.5, delay: index * 0.03 }}
              >
                {char}
              </motion.span>
            ))}
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity }}
              className="inline-block w-0.5 h-5 bg-primary ml-1"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
