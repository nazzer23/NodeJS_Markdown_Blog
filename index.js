require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const app = express();
app.use(bodyParser.json());

const {EXPRESS_PORT} = process.env;
const expressPort = EXPRESS_PORT ?? 8080;

const {postWebHandler, getPostsWebHandler} = require("./handlers/post");
const {clearCache} = require("./handlers/cache");

app.get("/posts", getPostsWebHandler);
app.get("/post/:post_name", postWebHandler);

app.get("/clear", async function (req, res) {
    const {beforeKeys, afterKeys} = await clearCache();
    res.json({
        beforeKeys, afterKeys
    });
});

app.listen(expressPort, () => console.log(`Server running on port ${expressPort}`));