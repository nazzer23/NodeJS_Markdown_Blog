const {getKey, setKey} = require("./cache.js");
const {getOn, all} = require("./database.js");

const md = require('markdown-it')({
    html: true,
});

const cachePrefix = `POST_`;

const postWebHandler = async (req, res) => {
    const {post_name} = req.params;
    const redisPostKey = `${cachePrefix}${post_name.toLowerCase().trim()}`;

    let pageData = await getKey(redisPostKey);
    if (!pageData) {
        // Does Post exist
        pageData = await getPageData(post_name);
        if(typeof pageData === 'object') {
            pageData = JSON.stringify(pageData);
        }
        await setKey(redisPostKey, pageData);
    }

    // If there is no page data - trigger a 404
    if (!pageData) {
        return res.json({
            success: false,
        });
    }

    pageData = JSON.parse(pageData);

    const {
        post_content,
        date_created,
        post_title,
    } = pageData;

    const parsedPageData = md.render(post_content);

    return res.json({
        success: true,
        raw: post_content,
        parsed:parsedPageData,
        date_created: date_created,
        post_title,
        post_name
    });
};

const getPostsWebHandler = async (req, res) => {
    const posts = [];

    const postValues = await all("posts");
    for await (const post of postValues) {
        posts.push(post?.post_name);
    }

    return res.json({
        posts,
    })
};

const getPost = async (post_name) => {
    return await getOn('posts', {
        post_name: post_name,
    });
}

const postExists = async (post_name) => {
    const postQuery = await getPost(post_name);

    // Check to see if postQuery is an array and if so - return length > 0
    if (typeof postQuery === 'object' && Array.isArray(postQuery)) {
        return postQuery.length > 0;
    }

    return false;
}

const getPageData = async (post_name) => {
    if (!post_name) {
        return null;
    }

    const doesPostExist = await postExists(post_name);
    if (!doesPostExist) {
        return null;
    }

    // Get Post Markdown
    const postQuery = await getPost(post_name);
    if (!(typeof postQuery === 'object' && Array.isArray(postQuery))) {
        return null;
    }

    if (postQuery.length <= 0) {
        return null;
    }

    // Get the first object
    const pageObject = postQuery[0];

    return pageObject;
}

module.exports = {
    getPostsWebHandler,
    postWebHandler,
}