const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const COLLECTION = 'user_data';

// 注意：用户自己填的 API Key（tt_user_api_config）不在同步范围内，
// 那个只存在设备本地，符合设置页里"Key 不会上传到任何第三方"的承诺。
// 这里只同步跟"学习进度"有关的字段。

async function ensureCollection() {
  try {
    await db.createCollection(COLLECTION);
  } catch (err) {
    // 已经存在或者没有创建权限时会报错，忽略即可，后面的读写会暴露真正的问题（如果有的话）。
  }
}

async function handlePull(openid) {
  try {
    const res = await db.collection(COLLECTION).doc(openid).get();
    const record = res.data || {};
    return { data: record.payload || null, updatedAt: record.updatedAt || null };
  } catch (err) {
    // 文档不存在（用户第一次同步）会走到这里，属于正常情况，返回空数据即可。
    return { data: null, updatedAt: null };
  }
}

async function handlePush(openid, payload) {
  await ensureCollection();
  await db
    .collection(COLLECTION)
    .doc(openid)
    .set({ data: { payload, updatedAt: Date.now() } });
  return { ok: true };
}

exports.main = async (event) => {
  try {
    const { OPENID } = cloud.getWXContext();
    if (!OPENID) return { error: 'no openid in cloud context' };

    if (event.action === 'pull') return await handlePull(OPENID);
    if (event.action === 'push') return await handlePush(OPENID, event.payload || {});
    return { error: `unknown action: ${event.action}` };
  } catch (err) {
    console.error('userdata cloud function error:', err);
    return { error: err.message || 'internal error' };
  }
};
