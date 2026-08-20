const sync = require('./utils/sync');

App({
  onLaunch() {
    if (wx.cloud) {
      wx.cloud.init({
        env: 'cloudbase-d6gniumfz9d76753e',
        traceUser: true,
      });

      // 把云端存的进度拉下来盖在本地上，再让当前页面重新读一次数据刷新界面
      // （拉取是异步的，首页第一帧可能已经用本地数据渲染过了）。
      sync.pullFromCloud().then(() => {
        const pages = getCurrentPages();
        const current = pages[pages.length - 1];
        if (current && typeof current.onShow === 'function') {
          current.onShow();
        }
      });
    }
  },

  onHide() {
    sync.pushToCloud();
  },
});
