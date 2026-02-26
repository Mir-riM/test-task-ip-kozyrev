// таблица под тарифы на день: дата, тип короба, склад, коэф, сырой ответ вб в jsonb

/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function up(knex) {
  await knex.schema.createTable("tariffs_daily", table => {
    table.increments("id").primary();
    table.date("date").notNullable().index();
    table.string("box_type").notNullable();
    table.string("warehouse").notNullable();
    table.decimal("coef", 10, 4).notNullable();
    table.jsonb("raw").notNullable();
    table
      .timestamp("updated_at")
      .notNullable()
      .defaultTo(knex.fn.now());

    table.unique(["date", "box_type", "warehouse"]);
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists("tariffs_daily");
};

