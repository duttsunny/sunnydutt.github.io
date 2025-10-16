import React, { useEffect, useRef, useState } from 'react'
import * as speechCommands from '@tensorflow-models/speech-commands'

export default function VoiceListener({ onHelp }) {
  const recognizerRef = useRef(null)
  const [listening, setListening] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function load() {
      try {
        const recognizer = speechCommands.create('BROWSER_FFT')
        await recognizer.ensureModelLoaded()
        if (!isMounted) return
        recognizerRef.current = recognizer
      } catch (e) {
        setError('Voice model failed to load')
      }
    }
    load()

    return () => { isMounted = false; stop() }
  }, [])

  const start = async () => {
    if (!recognizerRef.current) return
    setError('')
    setListening(true)
    await recognizerRef.current.listen(result => {
      const words = recognizerRef.current.wordLabels()
      let maxIndex = -1; let maxScore = -Infinity
      result.scores.forEach((s, i) => { if (s > maxScore) { maxScore = s; maxIndex = i } })
      const detected = words[maxIndex]
      if (detected && detected.toLowerCase().includes('help')) {
        onHelp?.()
      }
    }, { includeSpectrogram: false, probabilityThreshold: 0.75 })
  }

  const stop = async () => {
    if (recognizerRef.current && recognizerRef.current.isListening()) {
      await recognizerRef.current.stopListening()
    }
    setListening(false)
  }

  return (
    <div className="bg-white rounded shadow p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Voice Listener</h3>
        <div className="space-x-2">
          {!listening ? (
            <button onClick={start} className="px-3 py-1 text-sm bg-emerald-600 text-white rounded">Start</button>
          ) : (
            <button onClick={stop} className="px-3 py-1 text-sm bg-gray-600 text-white rounded">Stop</button>
          )}
        </div>
      </div>
      <p className="text-xs text-gray-500 mt-2">Say "help" to trigger SOS</p>
      {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
    </div>
  )
}
