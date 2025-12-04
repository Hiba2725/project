import React, { useState, useEffect, useRef } from 'react'
import { runOCR } from "../utils/ocr.js"
import { toRomanUrdu } from "../utils/romanize.js"
import { callAIOptional } from "../utils/ai.js"

export default function PopupUI() {
  const [text, setText] = useState('')
  const [status, setStatus] = useState('idle')
  const [target, setTarget] = useState('roman-ur')
  const [useAPI, setUseAPI] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const fileRef = useRef()

  useEffect(() => {
    if (chrome?.storage) {
      chrome.storage.local.get(['useAPI','apiKey'], res => {
        if (res?.useAPI) setUseAPI(res.useAPI)
        if (res?.apiKey) setApiKey(res.apiKey)
      })
    }
  }, [])

  function saveSettings() {
    if (chrome?.storage) chrome.storage.local.set({ useAPI, apiKey })
    alert('Settings saved locally')
  }

  async function handleFile(e) {
    const f = e.target.files?.[0]
    if (!f) return
    setStatus('ocr')
    const dataUrl = await new Promise(res => {
      const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(f)
    })
    const t = await runOCR(dataUrl)
    setText(t)
    setStatus('done')
  }

  async function askAI() {
    if (!text) return alert('No scanned text')
    setStatus('thinking')
    const res = await callAIOptional({ text, mode: 'qa', target, useAPI, apiKey })
    setText(res || 'No response')
    setStatus('done')
    setTimeout(() => {
      setText('')
      if (chrome?.storage) chrome.storage.local.remove(['lastScan'])
    }, 12000)
  }

  function playAudio() {
    if (!text) return
    const utter = new SpeechSynthesisUtterance(text)
    const v = speechSynthesis.getVoices().find(v => v.lang.startsWith('ur')) || speechSynthesis.getVoices()[0]
    if (v) utter.voice = v
    speechSynthesis.speak(utter)
  }

  return (
    <div>
      <h2 className="text-lg font-semibold mb-2">Scan & Explain (Hybrid)</h2>

      <div className="mb-2">
        <select value={target} onChange={e => setTarget(e.target.value)} className="w-full p-2 border rounded">
          <option value="en">English</option>
          <option value="roman-ur">Roman Urdu</option>
          <option value="ur">Urdu (Arabic)</option>
        </select>
      </div>

      <div className="flex gap-2 mb-2">
        <button className="flex-1 p-2 border rounded" onClick={() => fileRef.current.click()}>Upload Image</button>
        <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
      </div>

      <textarea value={text} onChange={e=>setText(e.target.value)} placeholder="Scanned text appears here" className="w-full h-28 p-2 border rounded mb-2" />

      <div className="flex gap-2 mb-2">
        <button className="flex-1 p-2 bg-blue-600 text-white rounded" onClick={askAI}>Ask (Answer & Explain)</button>
        <button className="p-2 border rounded" onClick={() => {
          if (!text) return alert('No text to translate')
          if (target === 'roman-ur') setText(toRomanUrdu(text))
          else alert('Local translation limited; enable API')
        }}>Translate</button>
      </div>

      <div className="flex gap-2 mb-2">
        <button className="flex-1 p-2 border rounded" onClick={playAudio}>Play Audio</button>
        <button className="p-2 border rounded" onClick={() => { setText(''); if (chrome?.storage) chrome.storage.local.remove(['lastScan']) }}>Clear</button>
      </div>

      <div className="mt-3 p-2 border rounded bg-gray-50">
        <label className="flex items-center gap-2"><input type="checkbox" checked={useAPI} onChange={e=>setUseAPI(e.target.checked)} /> Enable direct API</label>
        <input value={apiKey} onChange={e=>setApiKey(e.target.value)} placeholder="Paste OpenAI key" className="w-full p-2 border rounded mt-2" />
        <div className="flex gap-2 mt-2">
          <button className="p-2 border rounded" onClick={saveSettings}>Save</button>
          <button className="p-2 border rounded" onClick={() => { setApiKey(''); setUseAPI(false); chrome.storage.local.remove(['apiKey','useAPI']) }}>Reset</button>
        </div>
      </div>
    </div>
  )
}
