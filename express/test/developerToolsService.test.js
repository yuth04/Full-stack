"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { clearApplicationCache } = require("../src/services/developer/developerToolsService");

test("cache clearing scans only approved namespaces", async () => {
    const patterns = [];
    const deletedKeys = [];
    const client = {
        isReady: true,
        async *scanIterator({ MATCH }) {
            patterns.push(MATCH);
            yield MATCH.replace("*", "sample");
        },
        async del(keys) {
            deletedKeys.push(...keys);
            return keys.length;
        },
    };

    const result = await clearApplicationCache(client);

    assert.deepEqual(patterns, [
        "products:*",
        "categories:*",
        "brands:*",
        "brands.all",
        "productVariants:*",
        "staffs:*",
        "laptopSpecifications.all",
    ]);
    assert.equal(result.deletedKeys, patterns.length);
    assert.equal(deletedKeys.some((key) => key.startsWith("auth:revoked:")), false);
    assert.equal(result.tokenRevocationRecordsExcluded, true);
});

test("cache clearing reports unavailable Redis explicitly", async () => {
    await assert.rejects(
        clearApplicationCache({ isReady: false }),
        /CACHE_UNAVAILABLE/,
    );
});
