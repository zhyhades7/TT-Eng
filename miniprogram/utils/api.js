// 走微信云开发的云函数，不再请求 Railway 上的公网地址。
// 好处：小程序里不用配置服务器域名白名单，调用走微信自己的内网通道。
// 云函数本身（cloudfunctions/story）逻辑跟以前 Railway 上的 server/ 完全一致，只是运行的位置换了。

function callStoryFunction(action, data) {
  return new Promise((resolve, reject) => {
    wx.cloud.callFunction({
      name: 'story',
      data: { action, ...data },
      success: (res) => {
        if (res.result && res.result.error) {
          reject(new Error(res.result.error));
        } else {
          resolve(res.result);
        }
      },
      fail: (err) => {
        reject(new Error(err.errMsg || '云函数调用失败，请检查云开发环境是否正常'));
      },
    });
  });
}

function startStory({ theme, themeId, level, apiKey, apiBaseUrl, apiModel }) {
  return callStoryFunction('start', {
    theme,
    theme_id: themeId,
    level,
    api_key: apiKey,
    api_base_url: apiBaseUrl,
    api_model: apiModel,
  });
}

function nextStory({ theme, level, historySummary, lastChoiceText, nodeId, choiceId, apiKey, apiBaseUrl, apiModel }) {
  return callStoryFunction('next', {
    theme,
    level,
    history_summary: historySummary,
    last_choice_text: lastChoiceText,
    node_id: nodeId,
    choice_id: choiceId,
    api_key: apiKey,
    api_base_url: apiBaseUrl,
    api_model: apiModel,
  });
}

module.exports = { startStory, nextStory };
