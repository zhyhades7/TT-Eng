// 账号数据云同步：换设备/清缓存之后能把生词本、勋章、连续签到、皮肤、故事存档、收藏找回来。
// 不同步 tt_user_api_config（用户自己的 API Key），那个只留在本机，跟设置页的隐私承诺对应。
const SYNCED_KEYS = [
  'tt_vocab_notebook',
  'tt_stats',
  'tt_level',
  'tt_badge_unlocks',
  'tt_latest_unlock',
  'tt_owned_skins',
  'tt_equipped_skin',
  'tt_story_save',
  'tt_favorites',
];

function collectLocalPayload() {
  const payload = {};
  SYNCED_KEYS.forEach((key) => {
    const value = wx.getStorageSync(key);
    if (value !== '' && value !== undefined && value !== null) {
      payload[key] = value;
    }
  });
  return payload;
}

function applyPayload(payload) {
  if (!payload) return;
  SYNCED_KEYS.forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(payload, key)) {
      wx.setStorageSync(key, payload[key]);
    }
  });
}

// 每次打开小程序调用一次：把云端最新数据拉下来盖在本地上（云端没有数据时不会动本地任何东西，
// 保证老用户本地已经攒的进度不会被"空数据"冲掉）。
function pullFromCloud() {
  if (!wx.cloud) return Promise.resolve();
  return wx.cloud
    .callFunction({ name: 'userdata', data: { action: 'pull' } })
    .then((res) => {
      const payload = res.result && res.result.data;
      applyPayload(payload);
    })
    .catch((err) => {
      console.error('[sync] pullFromCloud failed:', err);
    });
}

// App 切到后台时调用一次：把本地这份最新状态整体推上云端。
function pushToCloud() {
  if (!wx.cloud) return Promise.resolve();
  const payload = collectLocalPayload();
  return wx.cloud
    .callFunction({ name: 'userdata', data: { action: 'push', payload } })
    .catch((err) => {
      console.error('[sync] pushToCloud failed:', err);
    });
}

module.exports = { pullFromCloud, pushToCloud };
