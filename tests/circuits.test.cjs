const test=require("node:test");
const assert=require("node:assert/strict");
require("../docs/dc.js");
require("../docs/circuit-lab.js");
const {solve,insert,parts,examples,pins}=DC22;
const near=(a,b,eps=1e-9)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<eps,"Expected "+a+" ≈ "+b);
const sample=i=>solve(examples[i].rows);
function verify(d){
  assert.equal(d.vars.length,d.matrix.length);
  assert.ok(d.loops.every(l=>Math.abs(l.error)<1e-7));
  near(d.powerError,0,1e-7);
  // Check currents on every individual pin, including points between wire segments.
  for(const pin of pins)near(d.edges.reduce((s,e)=>s+(e.a===pin?1:e.b===pin?-1:0)*e.current,0),0,1e-8);
  for(const e of d.edges){
    if(!e.open)near(d.voltage(e.a,e.b),e.drop,1e-7);
    if(e.kind==="R")near(e.drop/e.value,e.current);
  }
  for(const row of d.matrix)near(row.slice(0,-1).reduce((s,x,k)=>s+x*d.solution[k],0),row.at(-1),1e-7);
}
for(const [i,ex] of examples.entries())test(ex.name+" obeys the branch, node, loop and power equations",()=>{
  const d=sample(i);
  verify(d);
  assert.doesNotMatch(CircuitLab.board(d.edges,{solution:d,showV:true}),/NaN|undefined|Infinity/);
});
test("Mixed circuit matches a hand reduction, also with the switch open",()=>{
  const d=sample(0);
  near(d.voltage("A","B"),4); near(d.voltage("M","H"),-8);
  near(d.vars[0].current,-.04);
  near(d.vars[2].current,8/300);near(d.vars[3].current,8/600);
  near(d.loss,.48);assert.equal(d.loops.length,2);
  const open=solve(examples[0].rows.map(r=>r[0]==="S"?["S","D","E",0]:r));
  near(open.vars[0].current,-.03);near(open.vars[3].current,0);
  near(open.voltage("D","E"),9);
});
test("Independent textbook series, parallel, bridge and opposing-source answers",()=>{
  near(sample(1).voltage("B","K"),8);
  near(sample(2).vars[0].current,-.045);
  near(sample(3).voltage("D","E"),6);
  near(sample(4).vars[5].current,-1/230);
  near(sample(5).vars[1].current,.03);
  near(sample(5).vars[2].power,.09);
});
test("A hand-wired loop and a polarity reversal",()=>{
  let rows=[];
  for(const [k,a,b,value] of [["V","F","K",12],["R","A","B",300],["W","F","A"],["W","B","L"],["W","L","K"]])
    rows=insert(rows,k,a,b,value);
  const d=solve(rows);verify(d);near(d.vars[1].current,.04);
  rows[0]=["V","K","F",12];
  near(solve(rows).vars[1].current,-.04);
});
test("Floating subcircuits do not invent meter readings",()=>{
  const d=solve([["S","A","B",0],["V","A","F",6],["R","B","C",33]]);
  assert.equal(d.voltage("A","C"),null);assert.equal(d.voltage("K","A"),null);
  near(d.voltage("F","A"),-6);near(d.edges[0].current,0);assert.equal(d.edges[0].drop,null);
});
test("Reject shorts and ideal paths with no unique current",()=>{
  const path=[["W","B","G",0],["S","G","F",1],["W","F","A",0]];
  assert.throws(()=>solve([...path,["V","A","B",5]]),/Short/);
  assert.throws(()=>solve([...path,["W","A","B",0]]),/Indeterminate/);
});
test("Input constraints and atomic wire placement",()=>{
  const circuit=[["R","B","C",22]];
  assert.throws(()=>insert(circuit,"W","A","E"),/occupied/);assert.equal(circuit.length,1);
  for(const r of [["R","A","B",0],["R","A","C",12],["S","A","B",2],["V","B","A",NaN],["W","E","F",0],["x","A","B",0],["R","B","C","100"]])
    assert.throws(()=>parts([r]));
});
test("Elimination log can reconstruct every solution",()=>{
  for(const {rows} of examples){
    const d=solve(rows),m=d.matrix.map(r=>r.slice());
    for(const s of d.history){
      if(s.op==="swap")[m[s.row],m[s.by]]=[m[s.by],m[s.row]];
      else m[s.row]=m[s.row].map((n,i)=>s.op==="scale"?n/s.factor:n-s.factor*m[s.by][i]);
      m[s.row].forEach((n,i)=>near(n,s.eq[i],1e-8));
    }
    m.forEach((row,i)=>near(row.at(-1),d.solution[i]));
  }
});
test("Varied meshes and bridges pass conservation at every pin",()=>{
  let seed=53;
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2**32;}
  for(let k=0;k<120;k++){
    const rows=[["V","A","F",9]];
    for(let i=0;i<20;i++)for(let step of [1,5]){
      if(i+step>=20||step===1&&i%5===4||i===0&&step===5||random()<.25)continue;
      rows.push(["R",pins[i],pins[i+step],1+Math.floor(9999*random())]);
    }
    verify(solve(rows));
  }
});
