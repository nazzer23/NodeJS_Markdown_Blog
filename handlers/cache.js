const {createClient} = require("redis");

let client = null;

const connect = async () => {
    client = await createClient()
        .on("error", (err) => console.log("Redis Client Error", err))
        .connect();
};

const setKey = async (key, value) => {
    if (value === null || value === undefined) {
        return;
    }

    await connect();
    await client.set(key, value);
    client.destroy();
};

const getKey = async (key) => {
    await connect();
    let value = await client.get(key);
    client.destroy();
    return value;
};

const clearCache = async () => {
    await connect();
    const beforeKeys = await client.sendCommand(["KEYS", "*"]);
    for (const key of beforeKeys) {
        await client.sendCommand(["DEL", key]);
    }
    const afterKeys = await client.sendCommand(["KEYS", "*"]);
    client.destroy();
    return {
        beforeKeys,
        afterKeys
    }
}

module.exports = {
    clearCache,
    setKey,
    getKey,
};