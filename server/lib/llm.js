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

// 调用 OpenAI 兼容的 chat/completions 接口。
// 必须是调用方（小程序用户）自己的 key，没有就直接返回 null 走离线兜底——
// 不会用服务器自己配置的 DEEPSEEK_API_KEY 兜底，避免公开上线后被陌生人白嫖开发者自己的额度。
// baseUrl/model 由调用方指定（对应用户在设置页选的服务商），没指定就退回服务器配置的默认端点
// （这两个只是接口地址，不是需要保护的密钥，退回默认没有安全问题）。
async function generateScene({ theme, level, isStart, historySummary, lastChoiceText, userApiKey, userBaseUrl, userModel }) {
  const apiKey = (userApiKey || '').trim();
  if (!apiKey) return null;

  const baseUrl = (userBaseUrl || '').trim() || process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1';
  const model = (userModel || '').trim() || process.env.DEEPSEEK_MODEL || 'deepseek-chat';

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
