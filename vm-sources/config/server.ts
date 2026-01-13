import cronTasks from './cron';

export default ({ env }) => ({
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1337),
  app: {
    keys: env.array('APP_KEYS', [
      'dev-app-key-1',
      'dev-app-key-2',
    ]),
  },
  cron: {
    enabled: true,
    tasks: cronTasks,
  },
});
