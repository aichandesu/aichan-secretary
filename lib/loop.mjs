// Minimal Anthropic Tool Use loop.
// Reference: https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/overview

import Anthropic from '@anthropic-ai/sdk'
import { TOOL_REGISTRY } from './tools.mjs'

const MAX_ROUNDS = 6
const MODEL = process.env.SECRETARY_MODEL || 'claude-sonnet-4-6'

export async function runConversation({ system, userPrompt, allowedTools }) {
  const client = new Anthropic()
  const tools = allowedTools.map((name) => {
    const reg = TOOL_REGISTRY[name]
    if (!reg) throw new Error(`unknown tool: ${name}`)
    return reg.schema
  })

  const messages = [{ role: 'user', content: userPrompt }]

  for (let round = 0; round < MAX_ROUNDS; round++) {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 2048,
      system,
      tools,
      messages,
    })

    // Gather any tool_use blocks the model produced.
    const toolUses = response.content.filter((c) => c.type === 'tool_use')
    if (toolUses.length === 0 || response.stop_reason === 'end_turn') {
      const text = response.content
        .filter((c) => c.type === 'text')
        .map((c) => c.text)
        .join('\n')
      return { text, rounds: round + 1, lastResponse: response }
    }

    // Append the assistant's reply to the conversation.
    messages.push({ role: 'assistant', content: response.content })

    // Execute every tool the model requested in this turn.
    const toolResults = []
    for (const use of toolUses) {
      const reg = TOOL_REGISTRY[use.name]
      if (!reg) {
        toolResults.push({
          type: 'tool_result',
          tool_use_id: use.id,
          content: JSON.stringify({ error: `unknown tool ${use.name}` }),
          is_error: true,
        })
        continue
      }
      try {
        const result = await reg.handler(use.input)
        toolResults.push({
          type: 'tool_result',
          tool_use_id: use.id,
          content: JSON.stringify(result),
        })
      } catch (e) {
        toolResults.push({
          type: 'tool_result',
          tool_use_id: use.id,
          content: JSON.stringify({ error: e.message }),
          is_error: true,
        })
      }
    }
    messages.push({ role: 'user', content: toolResults })
  }

  throw new Error(`max rounds (${MAX_ROUNDS}) exceeded without resolution`)
}
