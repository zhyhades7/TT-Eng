require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { generateScene } = require('./lib/llm');
const { getFallbackScene } = require('./lib/fallback');

const app = express();
app.use(cors());
app.use(express.json());

// 注意：不再有"服务器自己配 key 兜底所有用户"这回事。DEEPSEEK_BASE_URL/DEEPSEEK_MODEL
// 只是没人指定服务商时的默认接口地址，不是凭证；真正生成 AI 剧情必须由请求自带用户自己的 api_key。
console.log('[纸上冒险] 服务启动：AI 剧情生成完全依赖请求里带的用户自己的 API Key，没带就用离线体验故事。');

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.post('/api/story/start', async (req, res) => {
  const theme = (req.body && req.body.theme) || '一场意外的冒险';
  const themeId = req.body && req.body.theme_id;
  const level = req.body && req.body.level;
  const userApiKey = req.body && req.body.api_key;
  const userBaseUrl = req.body && req.body.api_base_url;
  const userModel = req.body && req.body.api_model;

  const llmScene = await generateScene({ theme, level, isStart: true, userApiKey, userBaseUrl, userModel });
  if (llmScene) {
    return res.json({ scene: llmScene, node_id: null, used_fallback: false });
  }

  const { scene, nodeId } = getFallbackScene({ isStart: true, theme, themeId });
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
    api_base_url: userBaseUrl,
    api_model: userModel,
  } = req.body || {};

  const llmScene = await generateScene({
    theme: theme || '一场意外的冒险',
    level,
    isStart: false,
    historySummary: historySummary || '（无）',
    lastChoiceText: lastChoiceText || '',
    userApiKey,
    userBaseUrl,
    userModel,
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
  console.log(`[纸上冒险] server running at http://127.0.0.1:${port}`);
});
