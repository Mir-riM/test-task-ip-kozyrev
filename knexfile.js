// настройки knex под постгрес, из env или дефолты как в задании
/** @type {import('knex').Knex.Config} */
const config = {
  development: {
    client: "pg",
    connection: {
      host: process.env.DB_HOST || "localhost",
      port: Number(process.env.DB_PORT || 5432),
      user: process.env.DB_USER || "postgres",
      password: process.env.DB_PASSWORD || "postgres",
      database: process.env.DB_NAME || "postgres"
    },
    migrations: {
      directory: "./migrations"
    }
  }
};

module.exports = config;

