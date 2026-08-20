const cloud = require('wx-server-sdk');
const { generateScene } = require('./llm');
const { getFallbackScene } = require('./fallback');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

// 一个云函数处理"开始新故事"和"推进故事"两个动作，用 event.action 区分，
// 避免维护两个云函数、重复打包 prompt.js/llm.js/fallback.js 这些共享逻辑。
async function handleStart(event) {
  const theme = event.theme || '一场意外的冒险';
  const level = event.level;

  const llmScene = await generateScene({
    theme,
    level,
    isStart: true,
    userApiKey: event.api_key,
    userBaseUrl: event.api_base_url,
    userModel: event.api_model,
  });
  if (llmScene) {
    return { scene: llmScene, node_id: null, used_fallback: false };
  }

  const { scene, nodeId } = getFallbackScene({ isStart: true, theme, themeId: event.theme_id });
  return { scene, node_id: nodeId, used_fallback: true };
}

async function handleNext(event) {
  const llmScene = await generateScene({
    theme: event.theme || '一场意外的冒险',
    level: event.level,
    isStart: false,
    historySummary: event.history_summary || '（无）',
    lastChoiceText: event.last_choice_text || '',
    userApiKey: event.api_key,
    userBaseUrl: event.api_base_url,
    userModel: event.api_model,
  });
  if (llmScene) {
    return { scene: llmScene, node_id: null, used_fallback: false };
  }

  const { scene, nodeId } = getFallbackScene({
    isStart: false,
    currentNodeId: event.node_id,
    choiceId: event.choice_id,
  });
  return { scene, node_id: nodeId, used_fallback: true };
}

exports.main = async (event) => {
  try {
    if (event.action === 'start') return await handleStart(event);
    if (event.action === 'next') return await handleNext(event);
    return { error: `unknown action: ${event.action}` };
  } catch (err) {
    console.error('story cloud function error:', err);
    return { error: err.message || 'internal error' };
  }
};
