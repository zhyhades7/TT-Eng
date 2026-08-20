App({
  onLaunch() {
    if (wx.cloud) {
      wx.cloud.init({
        env: 'cloudbase-d6gniumfz9d76753e',
        traceUser: true,
      });
    }
  },
});
