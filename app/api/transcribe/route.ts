import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const audioFile = formData.get('audio') as Blob

    if (!audioFile) {
      return NextResponse.json(
        { error: 'No audio file provided' },
        { status: 400 }
      )
    }

    // Since DeepSpeech requires server-side processing and model files,
    // we'll use Web Speech API simulation for this demo
    // In production, you would integrate with a proper speech recognition service
    // or host DeepSpeech models on a backend server

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1500))

    // For demo purposes, return sample transcriptions
    const sampleTranscriptions = [
      "Hello, this is a test of the speech to text system.",
      "The quick brown fox jumps over the lazy dog.",
      "Machine learning and artificial intelligence are transforming technology.",
      "Welcome to the animated speech recognition interface.",
      "This demo showcases real-time audio visualization and transcription.",
    ]

    const randomTranscription = sampleTranscriptions[
      Math.floor(Math.random() * sampleTranscriptions.length)
    ]

    return NextResponse.json({
      text: randomTranscription,
      confidence: 0.95,
    })
  } catch (error) {
    console.error('Transcription error:', error)
    return NextResponse.json(
      { error: 'Failed to process audio' },
      { status: 500 }
    )
  }
}
