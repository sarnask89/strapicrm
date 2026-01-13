import path from 'path';

export default ({ env }) => {
  return {
    connection: {
      client: 'sqlite',
      connection: {
        filename: path.join(process.cwd(), env('DATABASE_FILENAME', '.tmp/data.db')),
      },
      useNullAsDefault: true,
      acquireConnectionTimeout: env.int('DATABASE_CONNECTION_TIMEOUT', 60000),
    },
  };
};
