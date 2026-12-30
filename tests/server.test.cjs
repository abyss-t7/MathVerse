const test = require("node:test"),
  assert = require("node:assert/strict"),
  create = require("../server.cjs");
test("Accounts, classes, backups, sync conflicts and offline AI state", async (t) => {
  const srv = create(":memory:");
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  t.after(() => srv.close());
  const url = "http://127.0.0.1:" + srv.address().port;
  const client = () => {
    let cookie = "";
    return async (op, data = {}, status = 200) => {
      const r = await fetch(url + "/api/" + op, {
        method: "POST",
        headers: { cookie, "X-MathVerse": "20", "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      cookie = r.headers.get("set-cookie")?.split(";")[0] || cookie;
      let obj = await r.json();
      assert.equal(r.status, status, op + " " + JSON.stringify(obj));
      return obj;
    };
  };
  const teacher = client(),
    student = client();
  const cred = { name: "teacher", password: "local-test-only" };
  await teacher("register", cred);
  await student("register", { ...cred, name: "student" });
  let backup = { version: 20, data: { notes: "test" } };
  await teacher("push", { user: "teacher", version: 0, backup });
  await teacher("push", { user: "teacher", version: 0, backup }, 409);
  assert.equal((await student("pull")).backup, null);
  assert.equal((await teacher("pull")).backup.data.notes, "test");
  const { code } = await teacher("create", {
    title: "Beam check",
    lab: "beam",
    params: [4, 1000, 200],
    field: 0,
  });
  assert.equal((await student("task", { code })).title, "Beam check");
  assert.equal((await student("submit", { code, notes: "Half load", answer: 500 })).ok, false);
  assert.equal((await student("submit", { code, notes: "PL / 4", answer: 1000 })).ok, true);
  const dashboard = await teacher("dashboard");
  assert.equal(dashboard.tasks[0].grades[0].ok, 1);
  assert.equal((await student("dashboard")).tasks.length, 0);
  for(const [lab,params,answer] of [["circuit-lab",[9,100,300],22.5],["subnets",[26,30,1],4]]){
    const activity=await teacher("create",{title:"Practice",lab,params,field:0});
    assert.equal((await student("task",activity)).lab,lab);
    assert.equal((await student("submit",{...activity,notes:"Worked example",answer})).ok,true);
  }
  if (!process.env.OPENAI_API_KEY) await teacher("ask", {}, 503);
  await teacher("logout");
  await teacher("pull", {}, 401);
  await teacher("login", cred);
  assert.equal((await teacher("status")).version, 1);
  assert.equal((await fetch(url + "/")).status, 200);
});
test("Tutor passes the selected study context through the private proxy using a simulated provider", async (t) => {
  const previous = process.env.OPENAI_API_KEY,
    original = global.fetch;
  process.env.OPENAI_API_KEY = "simulated-test-token";
  const srv = create(":memory:");
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  t.after(() => {
    srv.close();
    global.fetch = original;
    if (previous === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = previous;
  });
  const base = "http://127.0.0.1:" + srv.address().port + "/api/";
  const headers = { "X-MathVerse": "20", "Content-Type": "application/json" };
  const auth = await original(base + "register", {
    method: "POST",
    headers,
    body: JSON.stringify({ name: "test_tutor", password: "test-pass-20" }),
  });
  headers.cookie = auth.headers.get("set-cookie").split(";")[0];
  global.fetch = async (url, req) => {
    assert.equal(url, "https://api.openai.com/v1/responses");
    assert.equal(req.headers.Authorization, "Bearer simulated-test-token");
    const body = JSON.parse(req.body);
    assert.equal(body.store, false);
    assert.match(body.input, /Beam bending/);
    assert.match(body.input, /Why/);
    return Response.json({
      output: [{ content: [{ type: "output_text", text: "Check the two reactions." }] }],
    });
  };
  const r = await original(base + "ask", {
    method: "POST",
    headers,
    body: JSON.stringify({ context: "Beam bending", question: "Why is it symmetric?" }),
  });
  assert.deepEqual(await r.json(), { answer: "Check the two reactions." });
});
