// 后端地址。本地在微信开发者工具里调试时，需要在
// "详情 -> 本地设置" 里勾选 "不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书"
// 发布到真机之前，需要把后端部署到公网 HTTPS 地址，并在小程序后台配置为 request 合法域名。
const BASE_URL = 'http://127.0.0.1:8787';

function request(path, data) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${BASE_URL}${path}`,
      method: 'POST',
      data,
      timeout: 35000,
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300 && res.data) {
          resolve(res.data);
        } else {
          reject(new Error(`请求失败：${res.statusCode}`));
        }
      },
      fail: (err) => {
        reject(new Error(err.errMsg || '网络请求失败，请检查后端服务是否已启动'));
      },
    });
  });
}

function startStory({ theme, level, apiKey }) {
  return request('/api/story/start', { theme, level, api_key: apiKey });
}

function nextStory({ theme, level, historySummary, lastChoiceText, nodeId, choiceId, apiKey }) {
  return request('/api/story/next', {
    theme,
    level,
    history_summary: historySummary,
    last_choice_text: lastChoiceText,
    node_id: nodeId,
    choice_id: choiceId,
    api_key: apiKey,
  });
}

module.exports = { startStory, nextStory };
