// Tool definitions for the secretary.
// Each tool has a JSON schema that the model uses to decide when to call it.
// The actual implementation lives next to the schema as `handler`.

export const draftEmail = {
  name: 'draft_email',
  description:
    '取引先や同僚に向けたメールの下書きを作成する。トーンや要点を引数で指定する。',
  input_schema: {
    type: 'object',
    properties: {
      to: { type: 'string', description: '宛先の表記（例：田中部長）' },
      subject: { type: 'string', description: 'メール件名' },
      bullet_points: {
        type: 'array',
        items: { type: 'string' },
        description: '伝えたい要点のリスト',
      },
      tone: {
        type: 'string',
        enum: ['丁寧', '事務的', '親しみ'],
        description: 'メールの基本トーン',
      },
    },
    required: ['to', 'bullet_points'],
  },
}

export async function handleDraftEmail(input) {
  // 実運用では SMTP / Gmail API を呼ぶ余地があるが、サンプルは「下書きを返すだけ」
  // にしてある。手元のメールクライアントの下書きフォルダにそのまま貼れる形で出力。
  const { to, subject, bullet_points, tone = '丁寧' } = input
  const opener = tone === '親しみ' ? `${to}、お疲れさまです。` : `${to}\nお世話になっております。`
  const body = bullet_points.map((b) => `・${b}`).join('\n')
  const closer = '何卒よろしくお願いいたします。'
  return {
    subject: subject ?? '(件名なし)',
    body: [opener, '', body, '', closer].join('\n'),
    tone,
  }
}

export const summarizeCalendar = {
  name: 'summarize_calendar',
  description:
    '今日 / 今週のカレンダー予定を JSON で受け取り、見通しを 1 段落で要約する。',
  input_schema: {
    type: 'object',
    properties: {
      events: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            start: { type: 'string', description: 'ISO 8601 開始時刻' },
            end: { type: 'string', description: 'ISO 8601 終了時刻' },
            title: { type: 'string' },
            location: { type: 'string' },
          },
          required: ['start', 'title'],
        },
      },
      window: {
        type: 'string',
        enum: ['today', 'week'],
        description: '要約の対象範囲',
      },
    },
    required: ['events'],
  },
}

export async function handleSummarizeCalendar(input) {
  const { events, window = 'today' } = input
  // ここでは「並べ替えた文字列」を返すだけ。Claude 側で要約してもらう前提。
  const sorted = [...events].sort((a, b) => Date.parse(a.start) - Date.parse(b.start))
  return {
    window,
    count: sorted.length,
    items: sorted.map((e) => ({
      time: e.start.slice(11, 16),
      title: e.title,
      location: e.location ?? '',
    })),
  }
}

export const TOOL_REGISTRY = {
  draft_email: { schema: draftEmail, handler: handleDraftEmail },
  summarize_calendar: {
    schema: summarizeCalendar,
    handler: handleSummarizeCalendar,
  },
}
