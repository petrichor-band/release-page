const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");
const read = path => readFileSync(path, "utf8");
const store = new Map();

function visit(id, search, preview = false) {
  const events = [], meta = [], listeners = [];
  const link = { dataset: { platform: "spotify" }, addEventListener(type, fn) {
    assert.equal(type, "click");
    listeners.push(fn);
  }};
  const context = vm.createContext({
    crypto, URLSearchParams, console, location: { search },
    document: {
      documentElement: { dataset: { releaseId: id } },
      querySelectorAll(selector) {
        assert.match(selector, /href/);
        return preview ? [] : [link];
      },
      getElementById: () => ({ textContent: id })
    },
    localStorage: {
      getItem: key => store.get(key) || null,
      setItem: (key, value) => store.set(key, value)
    },
    fetch(url, options) {
      events.push(JSON.parse(options.body));
      return { ok: true };
    },
    fbq: (...args) => meta.push(args)
  });
  context.window = context;
  for (const script of ["release-tracking.js", "app.js"]) vm.runInContext(read(script), context);
  listeners.forEach(fn => fn());
  return { events, meta };
}

const campaign = "?utm_source=Meta&utm_medium=paid&utm_campaign=Sortie+1&utm_content=Clip+2";
const stay = visit("stay", campaign);
assert.deepEqual(stay.events.map(e => e.type), ["session", "click"]);
const [view, click] = stay.events;
assert.equal(view.session_id, click.session_id);
assert.equal(click.release_id, "stay");
assert.equal(click.utm_source, "meta");
assert.equal(click.utm_campaign, "Sortie 1");
assert.equal(click.utm_content, "Clip 2");
assert.ok(!("utm_medium" in click));
assert.equal(click.platform, "spotify");
assert.equal(stay.meta.filter(e => e[1] === "StreamingClick").length, 1);
assert.deepEqual(visit("toyk", campaign, true), { events: [], meta: [] });
assert.equal(visit("stay", campaign).events[0].session_id, view.session_id);
assert.notEqual(visit("toyk", campaign).events[0].session_id, view.session_id);
assert.notEqual(visit("stay", campaign + "b").events[0].session_id, view.session_id);
assert.equal(visit("stay", "?utm_source=Unknown").events[0].utm_source, null);
assert.equal(visit("stay", "?utm_source=meta").events[0].utm_content, null);
const root = read("index.html").match(/<script>([^<]+)<\/script>/)[1];
vm.runInNewContext(root, { location: { search: campaign, hash: "#x",
  replace: url => assert.equal(url, "./stay/" + campaign + "#x") } });
