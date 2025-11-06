'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Waveform from './components/Waveform'
import TranscriptDisplay from './components/TranscriptDisplay'
import MicrophoneButton from './components/MicrophoneButton'
import ProgressIndicator from './components/ProgressIndicator'

type Status = 'idle' | 'recording' | 'processing' | 'complete' | 'error'

export default function Home() {
  const [status, setStatus] = useState<Status>('idle')
  const [transcript, setTranscript] = useState('')
  const [audioData, setAudioData] = useState<number[]>([])
  const [error, setError] = useState('')
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const animationFrameRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [])

  const analyzeAudio = () => {
    if (!analyserRef.current) return

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
    analyserRef.current.getByteFrequencyData(dataArray)

    const normalizedData = Array.from(dataArray.slice(0, 64)).map(value => value / 255)
    setAudioData(normalizedData)

    animationFrameRef.current = requestAnimationFrame(analyzeAudio)
  }

  const startRecording = async () => {
    try {
      setError('')
      setTranscript('')
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })

      audioContextRef.current = new AudioContext()
      const source = audioContextRef.current.createMediaStreamSource(stream)
      analyserRef.current = audioContextRef.current.createAnalyser()
      analyserRef.current.fftSize = 256
      source.connect(analyserRef.current)

      analyzeAudio()

      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      const chunks: Blob[] = []

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data)
        }
      }

      mediaRecorder.onstop = async () => {
        setStatus('processing')
        setAudioData([])

        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current)
        }

        const audioBlob = new Blob(chunks, { type: 'audio/webm' })

        try {
          const formData = new FormData()
          formData.append('audio', audioBlob)

          const response = await fetch('/api/transcribe', {
            method: 'POST',
            body: formData,
          })

          const data = await response.json()

          if (response.ok && data.text) {
            setTranscript(data.text)
            setStatus('complete')
            setTimeout(() => setStatus('idle'), 3000)
          } else {
            throw new Error(data.error || 'Transcription failed')
          }
        } catch (err) {
          setError('Failed to transcribe audio. Please try again.')
          setStatus('error')
          setTimeout(() => setStatus('idle'), 3000)
        }

        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorder.start()
      setStatus('recording')
    } catch (err) {
      setError('Microphone access denied')
      setStatus('error')
      setTimeout(() => setStatus('idle'), 3000)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && status === 'recording') {
      mediaRecorderRef.current.stop()
    }
  }

  const handleMicClick = () => {
    if (status === 'idle') {
      startRecording()
    } else if (status === 'recording') {
      stopRecording()
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-green-400 bg-clip-text text-transparent">
            Speech to Text
          </h1>
          <p className="text-gray-400 text-lg">
            Click the microphone to start recording
          </p>
        </motion.div>

        <div className="bg-gray-800/50 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-gray-700">
          <div className="mb-8">
            <Waveform audioData={audioData} isRecording={status === 'recording'} />
          </div>

          <div className="mb-8">
            <TranscriptDisplay text={transcript} status={status} />
          </div>

          <div className="flex flex-col items-center gap-6">
            <MicrophoneButton
              status={status}
              onClick={handleMicClick}
              hasError={status === 'error'}
            />

            <ProgressIndicator status={status} />
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-6 p-4 bg-red-500/20 border border-red-500 rounded-lg text-center"
              >
                <p className="text-red-300">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-6 text-center text-sm text-gray-500">
            {status === 'idle' && 'Ready to record'}
            {status === 'recording' && 'Listening...'}
            {status === 'processing' && 'Processing audio...'}
            {status === 'complete' && 'Transcription complete!'}
            {status === 'error' && 'An error occurred'}
          </div>
        </div>
      </div>
    </main>
  )
}
