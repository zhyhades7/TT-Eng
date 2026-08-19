const { buildSystemPrompt, buildUserPrompt } = require('./prompt');

const REQUIRED_FIELDS = ['text_en', 'hint_zh', 'vocab', 'choices', 'is_ending', 'mood'];

function isValidScene(scene) {
  if (!scene || typeof scene !== 'object') return false;
  for (const field of REQUIRED_FIELDS) {
    if (!(field in scene)) return false;
  }
  if (typeof scene.text_en !== 'string' || scene.text_en.length < 20) return false;
  if (!Array.isArray(scene.vocab) || !Array.isArray(scene.choices)) return false;
  return true;
}

// 调用 OpenAI 兼容的 chat/completions 接口（默认指向 DeepSeek）。
// userApiKey 优先：小程序端如果带了用户自己的 key 就用它（BYOK，每个人用自己的额度）；
// 没带就退回服务器自己配置的 DEEPSEEK_API_KEY（如果有的话）。
// 两个都没有，或者调用失败，返回 null，由调用方决定是否使用离线兜底内容。
async function generateScene({ theme, level, isStart, historySummary, lastChoiceText, userApiKey }) {
  const apiKey = (userApiKey || '').trim() || process.env.DEEPSEEK_API_KEY;
  if (!apiKey) return null;

  const baseUrl = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1';
  const model = process.env.DEEPSEEK_MODEL || 'deepseek-chat';

  const systemPrompt = buildSystemPrompt(level);
  const userPrompt = buildUserPrompt({ theme, isStart, historySummary, lastChoiceText });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const resp = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.85,
        max_tokens: 1200,
        response_format: { type: 'json_object' },
      }),
      signal: controller.signal,
    });

    if (!resp.ok) {
      console.error('LLM request failed:', resp.status, await resp.text().catch(() => ''));
      return null;
    }

    const data = await resp.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) return null;

    const scene = JSON.parse(content);
    if (!isValidScene(scene)) {
      console.error('LLM returned malformed scene:', content);
      return null;
    }
    return scene;
  } catch (err) {
    console.error('LLM call error:', err.message);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = { generateScene };
