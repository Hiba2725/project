import Tesseract from 'tesseract.js'

export async function runOCR(dataUrl) {
  try {
    // Create Tesseract worker
    const worker = Tesseract.createWorker({
      logger: m => console.log(`[Tesseract] ${m.status}: ${m.progress}`)
    })

    await worker.load()
    await worker.loadLanguage('eng+urd') // English + Urdu
    await worker.initialize('eng+urd')

    const { data: { text } } = await worker.recognize(dataUrl)
    await worker.terminate()

    // Save temporarily in chrome.storage (will be cleared by popup UI)
    if (chrome?.storage) {
      chrome.storage.local.set({ lastScan: text })
    }

    return text.trim()
  } catch (err) {
    console.error('OCR Error:', err)
    return ''
  }
}
