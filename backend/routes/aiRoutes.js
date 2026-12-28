const express = require('express')
const router = express.Router()

router.post('/chat', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY
  const messages = Array.isArray(req.body.messages) ? req.body.messages : []

  if (!apiKey) {
    return res.status(500).json({ message: 'Gemini API key is not configured on the server.' })
  }

  const contents = messages
    .filter((message) => ['user', 'model'].includes(message.role) && typeof message.text === 'string')
    .slice(-12)
    .map((message) => ({ role: message.role, parts: [{ text: message.text.slice(0, 4000) }] }))

  if (!contents.length || contents[contents.length - 1].role !== 'user') {
    return res.status(400).json({ message: 'Please enter a message first.' })
  }

  try {
    const models = ['gemini-3.8-flash', 'gemini-3.5-flash-lite']
    let response
    let data

    for (const [index, model] of models.entries()) {
      try {
        response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: 'POST',
            signal: AbortSignal.timeout(8000),
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey,
            },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: 'You are Travora’s friendly travel assistant. Stay within Travora travel topics: Munnar, Alleppey, Wayanad, Kerala trip planning, attractions, and how hotel booking requests work. If asked about unrelated subjects, politely say you can help with Travora travel planning and ask which destination they want to explore. Be concise, practical, and welcoming. Never claim live hotel availability, verified prices, current opening hours, or a confirmed booking. Hotel records in this student project are sample listings, not confirmed real inventory.' }],
              },
              contents,
              generationConfig: { temperature: 0.7, maxOutputTokens: 700 },
            }),
          },
        )
        data = await response.json()
      } catch (error) {
        const timedOut = error.name === 'TimeoutError' || error.name === 'AbortError'
        if (timedOut && index < models.length - 1) {
          console.warn(`Gemini model ${model} timed out; trying ${models[index + 1]}.`)
          continue
        }
        throw error
      }

      if (response.ok) break

      if ((response.status === 503 || response.status === 429) && index < models.length - 1) {
        console.warn(`Gemini model ${model} returned ${response.status}; trying ${models[index + 1]}.`)
        continue
      }

      console.error('Gemini API request failed:', response.status, data.error?.message || 'Unknown API error')
      return res.status(502).json({ message: 'The travel assistant is busy right now. Please try again in a moment.' })
    }

    const reply = data.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim()
    if (!reply) {
      return res.status(502).json({ message: 'The travel assistant returned an empty reply. Please try again.' })
    }

    return res.json({ reply })
  } catch (error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError') {
      console.error('Both Gemini models timed out after 8 seconds each.')
      return res.status(504).json({ message: 'Both assistant options are taking too long right now. Please try again shortly.' })
    }
    console.error('Gemini API connection failed:', error.message)
    return res.status(502).json({ message: 'Could not reach the travel assistant. Please try again.' })
  }
})

module.exports = router
