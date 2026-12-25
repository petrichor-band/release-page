const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");
const read = path => readFileSync(path, "utf8");
const store = new Map();

function visit(id, search, preview = false, app = read("app.js")) {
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
  vm.runInContext(read("release-tracking.js"), context);
  vm.runInContext(app, context);
  listeners.forEach(fn => fn());
  return { events, meta };
}

const campaign = "?utm_source=Meta&utm_campaign=Stay+d%C3%A9cembre+2026&utm_music_part=breakdown&utm_content=studio";
const stay = visit("stay", campaign);
assert.deepEqual(stay.events.map(e => e.type), ["session", "click"]);
const [view, click] = stay.events;
assert.equal(view.session_id, click.session_id);
assert.equal(click.release_id, "stay");
assert.equal(click.utm_source, "meta");
assert.equal(click.utm_medium, "Stay décembre 2026");
assert.equal(click.utm_campaign, "breakdown");
assert.equal(click.utm_content, "studio");
const old = visit("stay", "?utm_source=meta&utm_medium=Stay+décembre+2026&utm_campaign=breakdown&utm_content=studio");
assert.deepEqual(structuredClone(old), structuredClone(stay));
const pixel = stay.meta.find(e => e[1] === "StreamingClick")[2];
assert.equal(pixel.utm_campaign, "Stay décembre 2026");
assert.equal(pixel.utm_music_part, "breakdown");
assert.equal(pixel.utm_content, "studio");
const disabled = read("app.js").replace(/toyk: (null|"[0-9]+")/, "toyk: null");
assert.deepEqual(visit("toyk", campaign, false, disabled).meta, []);
const configured = disabled.replace("toyk: null", 'toyk: "123456789"');
const active = visit("toyk", campaign, false, configured);
assert.deepEqual(active.meta.filter(e => e[0] === "init"), [["init", "123456789"]]);
assert.equal(active.meta.filter(e => e[1] === "StreamingClick").length, 1);
assert.deepEqual(visit("toyk", campaign, true, configured).meta, []);
assert.equal(visit("toyk", campaign).events[1].release_id, "toyk");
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

assert.notEqual(visit("stay", campaign).events[0].session_id,
  visit("stay", campaign.replace("breakdown", "intro")).events[0].session_id);
const partial = visit("stay", "?utm_campaign=Sortie&utm_content=studio").events[0];
assert.equal(partial.utm_medium, "Sortie");
assert.equal(partial.utm_campaign, null);
assert.equal(partial.utm_source, null);
