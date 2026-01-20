export async function callOpenRouter(messages: any[]) {
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'meta-llama/llama-3.1-8b-instruct:free',
      messages,
      temperature: 0.7
    })
  });

  if (!res.ok) {
    throw new Error('Resposta inválida da IA');
  }

  return res.json();
}

export async function generateJSON<T>(prompt: string): Promise<T> {
  const data = await callOpenRouter([
    { role: 'system', content: 'Responda apenas com JSON válido.' },
    { role: 'user', content: prompt }
  ]);

  const content = data.choices?.[0]?.message?.content;
  return JSON.parse(content);
}
