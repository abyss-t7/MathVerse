const test=require("node:test"),assert=require("node:assert/strict");
for(const lib of ["engineering","experiments","dc","learning23","experience23","subnets"])require("../docs/"+lib+".js");
test("All 96 question families vary their answer and respect parameter ranges",()=>{
  let seed=42;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(const l of Engineering.labs)for(let d=0;d<3;d++){
    let last=l.run(...l.defaults)[d],values=new Set();
    for(let n=0;n<32;n++){
      const q=Learning23.variant(l,d,last,random);
      assert.ok(Engineering.validParams(l,q.params),l.id);
      assert.ok(q.result.every(Number.isFinite));
      last=q.result[d];values.add(last);
    }
    assert.ok(values.size>1,l.id+" level "+d);
  }
});
test("Review intervals advance only on unassisted checks",()=>{
  let r;
  for(const days of [1,3,7,14,30,30]){
    r=Learning23.schedule(r,"independent",0);assert.equal(r.due,days*86400000);
  }
  assert.equal(Learning23.schedule(r,"guided",987).due,987);
  assert.equal(Learning23.schedule(r,"retry",987).level,0);
});
test("Each department brief has a feasible solution and a failing initial design",()=>{
  for(const [id,,,pass,,p] of Experience23.tests){
    const l=Engineering.byId[id];
    assert.ok(Engineering.validParams(l,p));
    assert.ok(pass(p,l.run(...p)),id);
    assert.ok(!pass(l.defaults,l.run(...l.defaults)),id);
  }
});
test("Both new assignment formats agree with the interactive models",()=>{
  for(const p of [[12,100,300],[9,100,300],[6,100,300],[20,110,280]]){
    const url=Learning23.taskLink("circuit-lab",p);
    const state=JSON.parse(new URLSearchParams(url.split("?")[1]).get("state"));
    const sol=DC22.solve(JSON.parse(state.circuit));
    const results=Learning23.byId["circuit-lab"].run(...p);
    [sol.vars[1].current*1000,sol.voltage("H","M"),sol.loss].forEach((x,i)=>assert.ok(Math.abs(x-results[i])<1e-7));
  }
  for(let prefix=24;prefix<=30;prefix++){
    const [count,capacity,left]=Learning23.byId.subnets.run(prefix,3,1);
    assert.equal(capacity,Subnets.block(Subnets.ip("192.0.2.0"),prefix).capacity);
    assert.equal(left,capacity-4);assert.equal(count*(capacity+2),256);
  }
});
test("Local draft and study data validation",()=>{
  const d={beam:{x:0,y:2,pin:[4,1000,200],items:{"0-2":{text:"4,6",tag:""}}}};
  assert.ok(Experience23.validate("drafts23",d));
  d.beam.items["0-2"].tag="foreign";assert.ok(!Experience23.validate("drafts23",d));
  assert.ok(!Experience23.validate("mastery23",{beam:[0,0]}));
  assert.ok(!Experience23.validate("reviews23",{"unknown/0":{}}));
});
