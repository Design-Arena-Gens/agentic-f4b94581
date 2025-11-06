'use client'

import { motion } from 'framer-motion'

interface MicrophoneButtonProps {
  status: string
  onClick: () => void
  hasError: boolean
}

export default function MicrophoneButton({ status, onClick, hasError }: MicrophoneButtonProps) {
  const isRecording = status === 'recording'
  const isProcessing = status === 'processing'
  const isDisabled = isProcessing

  return (
    <motion.button
      onClick={onClick}
      disabled={isDisabled}
      className="relative"
      animate={hasError ? { x: [0, -10, 10, -10, 10, 0] } : {}}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-all ${
          isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
        }`}
        style={{
          background: isRecording
            ? 'linear-gradient(135deg, #84CC16, #65a30d)'
            : 'linear-gradient(135deg, #374151, #1f2937)',
        }}
        whileHover={!isDisabled ? { scale: 1.05 } : {}}
        whileTap={!isDisabled ? { scale: 0.95 } : {}}
      >
        {isRecording && (
          <>
            <motion.div
              className="absolute inset-0 rounded-full bg-primary"
              animate={{
                scale: [1, 1.3, 1],
                opacity: [0.5, 0, 0.5],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
            <motion.div
              className="absolute inset-0 rounded-full bg-primary"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.3, 0, 0.3],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: 0.5,
              }}
            />
          </>
        )}

        {hasError && (
          <motion.div
            className="absolute inset-0 rounded-full bg-red-500"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 0, 0.5],
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        )}

        <svg
          className="w-10 h-10 relative z-10"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          {isRecording ? (
            <motion.rect
              x="9"
              y="9"
              width="6"
              height="6"
              rx="1"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="fill-current"
            />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
            />
          )}
        </svg>
      </motion.div>
    </motion.button>
  )
}
