require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { generateScene } = require('./lib/llm');
const { getFallbackScene } = require('./lib/fallback');

const app = express();
app.use(cors());
app.use(express.json());

const hasApiKey = !!process.env.DEEPSEEK_API_KEY;
if (!hasApiKey) {
  console.warn(
    '[天天英语] 未检测到 DEEPSEEK_API_KEY，服务将使用内置的离线体验故事。\n' +
      '            在 server/.env 里填入 key 后重启即可开启真实 AI 生成剧情。'
  );
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, mode: hasApiKey ? 'llm' : 'fallback' });
});

app.post('/api/story/start', async (req, res) => {
  const theme = (req.body && req.body.theme) || '一场意外的冒险';
  const level = req.body && req.body.level;
  const userApiKey = req.body && req.body.api_key;

  const llmScene = await generateScene({ theme, level, isStart: true, userApiKey });
  if (llmScene) {
    return res.json({ scene: llmScene, node_id: null, used_fallback: false });
  }

  const { scene, nodeId } = getFallbackScene({ isStart: true, theme });
  return res.json({ scene, node_id: nodeId, used_fallback: true });
});

app.post('/api/story/next', async (req, res) => {
  const {
    theme,
    level,
    history_summary: historySummary,
    last_choice_text: lastChoiceText,
    node_id: nodeId,
    choice_id: choiceId,
    api_key: userApiKey,
  } = req.body || {};

  const llmScene = await generateScene({
    theme: theme || '一场意外的冒险',
    level,
    isStart: false,
    historySummary: historySummary || '（无）',
    lastChoiceText: lastChoiceText || '',
    userApiKey,
  });
  if (llmScene) {
    return res.json({ scene: llmScene, node_id: null, used_fallback: false });
  }

  const { scene, nodeId: nextNodeId } = getFallbackScene({
    isStart: false,
    currentNodeId: nodeId,
    choiceId,
  });
  return res.json({ scene, node_id: nextNodeId, used_fallback: true });
});

const port = process.env.PORT || 8787;
app.listen(port, () => {
  console.log(`[天天英语] server running at http://127.0.0.1:${port} (mode: ${hasApiKey ? 'LLM' : 'fallback demo'})`);
});
