import OpenAI from 'openai'

let openai

function getClient() {
  if (!openai) {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    })
  }
  return openai
}

export async function extractProducts(query) {
  const prompt = `
Extract grocery products from the user query.
Return ONLY valid JSON array.
Example:
[
  {
    "name": "Coke Zero",
    "quantity": "2L"
  }
]

User query:
${query}
`

  const response = await getClient().chat.completions.create({
    model: 'gpt-4o-mini',
    max_tokens: 300,
    messages: [
      {
        role: 'user',
        content: prompt
      }
    ]
  })

  return JSON.parse(response.choices[0].message.content)
}
