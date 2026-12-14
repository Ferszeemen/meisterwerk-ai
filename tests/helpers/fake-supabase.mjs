export function fakeSupabase({ tables = {}, rpcs = {}, buckets = {} } = {}) {
  const queries = [];
  const rpcCalls = [];
  const storageCalls = [];

  function table(name) {
    const query = { table: name, action: "read", filters: [] };
    queries.push(query);
    const builder = {
      select(columns) { query.select = columns; return this; },
      eq(column, value) { query.filters.push(["eq", column, value]); return this; },
      gt(column, value) { query.filters.push(["gt", column, value]); return this; },
      lte(column, value) { query.filters.push(["lte", column, value]); return this; },
      order(column, options) { query.order = [column, options]; return this; },
      limit(value) { query.limit = value; return this; },
      update(value) { query.action = "update"; query.value = value; return this; },
      delete() { query.action = "delete"; return this; },
      insert(value) { query.action = "insert"; query.value = value; return this; },
      upsert(value, options) { query.action = "upsert"; query.value = value; query.options = options; return this; },
      single() { return Promise.resolve(result()); },
      maybeSingle() { return Promise.resolve(result()); },
      then(resolve, reject) { return Promise.resolve(result()).then(resolve, reject); },
    };
    function result() {
      const handler = tables[name];
      return typeof handler === "function"
        ? handler(query)
        : (handler ?? { data: null, error: null });
    }
    return builder;
  }

  const client = {
    from: table,
    rpc(name, params) {
      rpcCalls.push({ name, params });
      const handler = rpcs[name];
      return Promise.resolve(typeof handler === "function"
        ? handler(params)
        : (handler ?? { data: null, error: null }));
    },
    storage: {
      from(bucket) {
        const wrap = (action) => (...args) => {
          storageCalls.push({ bucket, action, args });
          const handler = buckets[bucket]?.[action];
          return Promise.resolve(typeof handler === "function"
            ? handler(...args)
            : (handler ?? { data: null, error: null }));
        };
        return {
          info: wrap("info"),
          list: wrap("list"),
          remove: wrap("remove"),
          createSignedUploadUrl: wrap("createSignedUploadUrl"),
        };
      },
    },
  };

  return { client, queries, rpcCalls, storageCalls };
}
