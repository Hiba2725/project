// Optional AI call (OpenAI) or local fallback

export async function callAIOptional({ text, mode='qa', target='roman-ur', useAPI=false, apiKey='' }) {
  // If API key provided & enabled
  if (useAPI && apiKey) {
    try {
      const prompt = buildPrompt({ text, mode, target })
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 800
        })
      })
      const j = await res.json()
      return j.choices?.[0]?.message?.content ?? JSON.stringify(j)
    } catch (err) {
      console.error('API Error:', err)
      return 'Error calling API: ' + err.message
    }
  }

  // Local fallback for MCQs or simple explanation
  if (mode === 'qa') return localAnswer(text)
  return ''
}

function buildPrompt({ text, mode, target }) {
  if (mode === 'qa') {
    return `You are a helpful teacher. Answer the question concisely, then provide a step-by-step explanation. Also provide a one-line summary in ${target}.\n\nQuestion:\n${text}`
  }
  return text
}

// Very simple local heuristic MCQ answerer
function localAnswer(text) {
  const mcqMatch = text.match(/\b[A-D][)\.]\s*(.+)/g)
  if (mcqMatch) {
    const choices = mcqMatch.map(m => {
      const ch = m[0]
      const val = m.slice(2).trim()
      return { ch, val }
    })
    choices.sort((a,b) => b.val.length - a.val.length)
    const pick = choices[0]
    return `Answer: ${pick.ch}\nExplanation: (Local heuristic) picked the most descriptive option.\nSummary: ${pick.val}`
  }

  // fallback: just return text with note
  return `LocalAnswer: Could not run AI. Here's scanned text:\n\n${text}\n\n(Enable API for precise answers)`
}
