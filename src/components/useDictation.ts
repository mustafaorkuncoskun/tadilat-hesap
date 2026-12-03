import { useEffect, useRef, useState } from 'react'

interface RecognitionResult {
  isFinal: boolean
  0: { transcript: string }
}

interface Recognition {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: (event: { resultIndex: number; results: ArrayLike<RecognitionResult> }) => void
  onend: () => void
  onerror: (event: { error: string }) => void
  start: () => void
  stop: () => void
}

type RecognitionConstructor = new () => Recognition

function recognitionClass(): RecognitionConstructor | undefined {
  const w = window as unknown as { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

export function useDictation(onText: (text: string) => void) {
  const [listening, setListening] = useState(false)
  const [interim, setInterim] = useState('')
  const [error, setError] = useState('')
  const recognition = useRef<Recognition | null>(null)
  const callback = useRef(onText)
  callback.current = onText

  useEffect(() => () => recognition.current?.stop(), [])

  const supported = recognitionClass() !== undefined

  function start() {
    const Klass = recognitionClass()
    if (!Klass) return
    const r = new Klass()
    r.lang = 'tr-TR'
    r.continuous = true
    r.interimResults = true
    r.onresult = (event) => {
      let pending = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) callback.current(result[0].transcript.trim())
        else pending += result[0].transcript
      }
      setInterim(pending)
    }
    r.onerror = (event) => {
      setError(event.error === 'not-allowed' ? 'Mikrofon izni verilmedi.' : 'Ses tanıma durdu, tekrar dene.')
    }
    r.onend = () => {
      setListening(false)
      setInterim('')
    }
    recognition.current = r
    setError('')
    r.start()
    setListening(true)
  }

  function stop() {
    recognition.current?.stop()
  }

  return { supported, listening, interim, error, start, stop }
}
