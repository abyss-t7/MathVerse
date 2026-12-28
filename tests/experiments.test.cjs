const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
require("../docs/engineering.js");
require("../docs/experiments.js");
require("../docs/subnets.js");
const {series,solve,measure,explain,parseNumber}=Experiments;
const {ip,dotted,block,plan}=Subnets;
const {byId,labs,validParams,correct}=Engineering;
const {beam,arm,adder,scope}=byId;

test("All worked steps label the right results at defaults and both boundaries",()=>{
  for(const lab of labs){
    for(const inputs of [lab.defaults,...[3,4].map(k=>lab.inputs.map(item=>item[k]))]){
      const {question,answer,steps}=explain(lab,inputs);
      assert.ok(question.endsWith("?")&&answer.length>30,lab.id);
      assert.equal(steps.length,3);
      for(const [k,[title,u]] of lab.outputs.entries()) {
        const step=steps.find(s=>s.title===title);
        assert.ok(step,lab.id);
        assert.doesNotMatch(step.equation,/@|#|NaN|undefined|Infinity/);
        assert.equal(step.result,(Experiments.fmt(lab.run(...inputs)[k])+" "+u).trim());
      }
    }
  }
});
test("All 288 axis pairs include valid endpoints and can recover an attainable result",()=>{
  let pairs=0;
  for(const lab of labs)for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const s=series(lab,lab.defaults,i,j), xs=s.rows.map(r=>r[0]);
    const [, ,d,lo,hi,step]=lab.inputs[i];
    assert.equal(xs[0],lo);
    assert.equal(xs.at(-1),hi);
    assert.ok(xs.includes(d));
    assert.equal(xs.length,1+Math.round((hi-lo)/step));
    for(const [x,y] of s.rows){
      const p=lab.defaults.slice(); p[i]=x;
      assert.ok(validParams(lab,p)&&Number.isFinite(y),lab.id);
      assert.equal(y,lab.run(...p)[j]);
    }
    const target=s.rows[Math.floor(xs.length*.63)][1], r=solve(s,target,d);
    assert.ok(r.exact,lab.id);
    pairs++;
  }
  assert.equal(pairs,288);
});
test("Span and stiffness produce different deflection curves",()=>{
  assert.equal(solve(series(beam,beam.defaults,0,2),22.5,4).x,6);
  assert.equal(solve(series(beam,beam.defaults,2,2),10/3,200).x,400);
  assert.ok(series(beam,beam.defaults,2,0).flat);
  assert.ok(series(arm,arm.defaults,0,2).flat);
});
test("Unreachable, halfway and non-monotonic targets select a valid nearest setting",()=>{
  const s=series(beam,beam.defaults,0,0);
  assert.equal(solve(s,1e55,3).x,10);
  assert.equal(solve(s,1,4).outside,true);
  assert.equal(solve(s,1031.25,6).x,4.25);
  const wave=series(scope,scope.defaults,0,0);
  assert.equal(solve(wave,0,7.4).x,5);
  assert.equal(solve(wave,0,12.7).count,5);
  assert.equal(solve(wave,5,11).x,12.5);
  assert.throws(()=>solve(s,NaN,4));
});
test("Whole counts stay discrete and physically continuous readings can be off-grid",()=>{
  assert.equal(series(adder,adder.defaults,0,0).rows.length,2);
  assert.throws(()=>measure(adder,adder.defaults,0,0,"0.5,0"),/whole/);
  assert.equal(measure(beam,beam.defaults,0,0,"4.1,1025").mae,0);
});
test("Pasted readings support decimal commas, tabs, exponents and signed residuals",()=>{
  const stats=measure(beam,beam.defaults,0,0,"4,0;1003,0\n6\t1496");
  assert.equal(stats.mae,3.5);
  assert.equal(stats.bias,-.5);
  assert.equal(stats.rmse,Math.sqrt(12.5));
  assert.equal(parseNumber("−1,5e-2"),-.015);
  for(const v of ["","NaN","2m","1,2,3","Infinity","1e309","0x7"])assert.ok(Number.isNaN(parseNumber(v)));
  for(const rows of ["","12,2","2,x","2,3,4","5,5\nbad","4,1\n".repeat(201)])
    assert.throws(()=>measure(beam,beam.defaults,0,0,rows));
});
test("Small positive losses are graded separately from zero",()=>{
  const loss=byId.training.run(25,.11,2)[0];
  assert.ok(loss>0 && loss<1e-30);
  assert.ok(!correct(0,loss));
  assert.ok(correct(+loss.toPrecision(4),loss));
  assert.ok(correct(0,byId.vector.run(90,5,2)[0]));
  assert.ok(!correct(NaN,42));
  assert.ok(!validParams(beam,[4.111,1000,200]));
  assert.ok(!validParams(beam,[4,1000,0]));
  assert.ok(!validParams(byId.training,[1e10,.1,5]));
});
test("CIDR arithmetic handles all 33 prefixes even above signed int32",()=>{
  for(let p=0;p<=32;p++)for(const n of [0,1,ip("192.168.1.130"),4294967295]){
    const b=block(n,p);
    assert.equal(ip(dotted(n)),n);
    assert.equal((n&b.mask)>>>0,b.base);
    assert.equal(b.end-b.base+1,2**(32-p));
    assert.ok(b.base<=n && n<=b.end);
    assert.equal(b.last-b.first+1,b.capacity);
  }
  const b=block(ip("10.0.0.130"),25);
  assert.equal(dotted(b.base),"10.0.0.128");
  assert.equal(dotted(b.broadcast),"10.0.0.255");
  assert.equal(b.capacity,126);
  assert.equal(block(0,31).capacity,2);
  assert.equal(block(4,32).broadcast,null);
  for(const s of ["10.0.0","01.2.3.4","256.0.0.1","0.0.0.a","1.2..4"])assert.throws(()=>ip(s));
  for(const n of [33,35,-2,NaN,16.5])assert.throws(()=>block(0,n));
});
test("VLSM keeps group labels, sorts descending and never wraps at 2^32",()=>{
  const parent=block(ip("10.0.0.130"),25),parts=plan(parent,"25,10,50");
  assert.deepEqual(parts.map(r=>r.id),[3,1,2]);
  assert.deepEqual(parts.map(r=>r.p),[26,27,28]);
  assert.equal(dotted(parts[2].end),"10.0.0.239");
  assert.equal(plan(block(4294967295,0),"4294967294")[0].end,4294967295);
  assert.equal(plan(block(4294967295,24),"100,70")[1].end,4294967295);
  for(const s of ["70,70","1,0","2.1","-3","100,",""])assert.throws(()=>plan(parent,s));
});
test("Static app caches its complete script set and all runtime files exist",()=>{
  const docs=path.join(__dirname,"../docs"), read=file=>fs.readFileSync(path.join(docs,file),"utf8");
  const cache=require("node:vm").runInNewContext(read("sw.js").split('self.addEventListener')[0]+"files",{self:{registration:{scope:"https://test.invalid/"}}});
  for(const file of cache)assert.ok(fs.existsSync(path.join(docs,file)),file);
  for(const [,file] of read("index.html").matchAll(/(?:src|href)="([^"]+)"/g))assert.ok(cache.includes(file),file);
});
