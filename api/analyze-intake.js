// Vercel serverless function.
// Deployed at /api/analyze-intake — called from IntakeSummary.jsx.
// Requires the ANTHROPIC_API_KEY environment variable to be set in Vercel
// (Project Settings → Environment Variables). Never expose this key to the
// browser — that's why this call happens server-side, not in React.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const { vehicle, problem_description } = req.body || {}

  if (!problem_description) {
    res.status(400).json({ error: 'Missing problem_description' })
    return
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 300,
        messages: [
          {
            role: 'user',
            content:
              `You are a triage assistant for a phone-only auto repair shop. ` +
              `A customer submitted this request:\n\n` +
              `Vehicle: ${vehicle || 'not specified'}\n` +
              `Problem: ${problem_description}\n\n` +
              `Write a short (2-4 sentence) summary for the mechanic: likely ` +
              `cause(s), urgency level (routine / soon / urgent), and one ` +
              `clarifying question to ask the customer by phone if needed. ` +
              `Plain text only, no markdown, no headers.`,
          },
        ],
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      console.error('Anthropic API error:', errText)
      res.status(502).json({ error: 'AI summary service failed' })
      return
    }

    const data = await response.json()
    const summary = data.content
      ?.filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n')
      .trim()

    res.status(200).json({ summary: summary || 'No summary generated.' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Unexpected server error' })
  }
}
