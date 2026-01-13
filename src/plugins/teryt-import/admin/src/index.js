const pluginId = 'teryt-import';

export default {
  register(app) {
    app.registerPlugin({
      id: pluginId,
      name: 'Import TERYT',
    });
  },
  bootstrap() {},
};
