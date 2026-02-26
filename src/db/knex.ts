// коннект к постгрису через knex, конфиг тянем из knexfile
import knexLib, { Knex } from "knex";

// eslint-disable-next-line @typescript-eslint/no-var-requires
const knexConfig = require("../../knexfile.js");

export const knex: Knex = knexLib(knexConfig.development);

