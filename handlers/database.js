const {Client} = require('pg');

const {DATABASE_URL} = process.env;

const conString = DATABASE_URL;

const query = async (qs) => {
    const client = new Client({
        connectionString: conString
    });
    await client.connect();

    const result = await client.query(qs);

    await client.end();

    return result.rows;
}

const normalizeValue = (value) => {
    if (typeof value === 'string') {
        return `'${value}'`;
    }
    if (value === null) {
        value = 0;
    }
    return value;
}
const all = async (table) => {
    return query(`SELECT *
                  FROM ${table}`);
}

const clear = async (table) => {
    return query(`DELETE
                  FROM ${table}`);
}

const insert = async function (table, params) {
    const assigns = Object.keys(params);
    assigns?.forEach(element => {
        params[element] = normalizeValue(params[element]);
    });
    const values = Object.values(params);
    return query(`INSERT INTO ${table} (${assigns})
                  VALUES (${values}) RETURNING *`);
}

const getOn = async function (table, whereConditions) {
    const conditionKeys = Object.keys(whereConditions);
    const conditionValues = conditionKeys.map((key) => `${key}=${normalizeValue(whereConditions[key])}`).join(' AND '); // eslint-disable-line
    return query(`SELECT *
                  FROM ${table}
                  WHERE ${conditionValues}`);
}

module.exports = {
    query,
    normalizeValue,
    all,
    clear,
    insert,
    getOn,
}