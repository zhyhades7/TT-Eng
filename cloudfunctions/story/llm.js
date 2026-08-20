const fetch = require('node-fetch');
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
// 云函数环境里同样不设服务器自己的共享 key 兜底，跟 server/lib/llm.js 的策略保持一致。
async function generateScene({ theme, level, isStart, historySummary, lastChoiceText, userApiKey, userBaseUrl, userModel }) {
  const apiKey = (userApiKey || '').trim();
  if (!apiKey) return null;

  const baseUrl = (userBaseUrl || '').trim() || 'https://api.deepseek.com/v1';
  const model = (userModel || '').trim() || 'deepseek-chat';

  const systemPrompt = buildSystemPrompt(level);
  const userPrompt = buildUserPrompt({ theme, isStart, historySummary, lastChoiceText });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 18000); // 云函数默认执行时长有上限，超时要留够余量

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
    const content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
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
