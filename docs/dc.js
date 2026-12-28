// Ideal DC networks. An edge is [kind, first terminal, second terminal, value].
// Positive current goes from first to second. A source is positive at its first pin.
globalThis.DC22 = (() => {
  "use strict";
  const pins = [..."ABCDEFGHIJKLMNOPQRST"];
  const kinds = {R:"Resistor", V:"Battery", W:"Wire", S:"Switch"};
  function position(pin) {
    const i = pins.indexOf(pin);
    return [i%5, Math.floor(i/5)];
  }
  function parts(rows) {
    if (!Array.isArray(rows) || rows.length>31) throw Error("Choose a circuit with up to 31 branches.");
    const seq = {R:0,V:0,S:0,W:0}, used = new Set();
    return rows.map((row,i)=>{
      if (!Array.isArray(row) || row.length!==4) throw Error("Invalid branch record.");
      const [kind,a,b,value]=row;
      if (!pins.includes(a) || !pins.includes(b) || typeof kind!=="string" || !Object.hasOwn(kinds,kind))
        throw Error("Choose valid terminals and a component.");
      const [x,y]=position(a), [u,v]=position(b);
      if (Math.abs(x-u)+Math.abs(y-v)!==1) throw Error("Choose two neighboring pins horizontally or vertically.");
      if (used.has(a+b)) throw Error("This space is occupied. Select the existing part to change it.");
      used.add(a+b); used.add(b+a);
      if (!Number.isFinite(value) || !(kind==="R" ? value>=1 && value<=1e6 : kind==="V" ? value>=0.1 && value<=100 :
        kind==="S" ? value===1 || value===0 : value===0)) throw Error("Use 1 to 1,000,000 Ω or 0.1 to 100 V. Check switch and wire values.");
      return {kind,a,b,value,i,name:kind+(++seq[kind]),link:kind==="W" || (kind==="S" && value===1),open:kind==="S" && !value};
    });
  }
  // A wire run creates a junction at every crossed grid point. No hidden crossings.
  function insert(rows,kind,a,b,value) {
    if(!pins.includes(a)||!pins.includes(b)||a===b)throw Error("Choose two different pins.");
    const next=rows.slice();
    if(kind==="W"){
      const [x,y]=position(a),[u,v]=position(b);
      if(x!==u && y!==v) throw Error("Wires run straight. Add one run to the corner, then a second run.");
      const delta=Math.sign(u-x)+5*Math.sign(v-y);
      for(let i=pins.indexOf(a); pins[i]!==b;i+=delta) next.push(["W",pins[i],pins[i+delta],0]);
    } else next.push([kind,a,b,value]);
    parts(next);
    return next;
  }
  function sample(name,...items){
    let rows=[];
    for (const item of items) rows=insert(rows,item[0],item[1],item[2],Number(item.slice(3)));
    return {name,rows};
  }
  const examples = [
    sample("Mixed network","VFK12","WFA","RAB100","WBC","RHM300","WCH","WCD","SDE1","RJO600","WEJ","WOT","WTP","WPK","WMR"),
    sample("Series divider","VFK12","WFA","RAB100","WBD","RDE200","WET","WTP","WPK"),
    sample("Parallel branches","VFK9","WFA","WAE","WCH","RHM300","WMR","WEJ","RJO600","WOT","WTP","WPK"),
    sample("Open switch","VFK6","WFA","RAB150","WBD","SDE0","WET","WTP","WPK"),
    sample("Bridge circuit","VFK10","WFA","WAE","RBG100","RGL200","WLQ","RDI100","RIN300","WNS","RGH50","WHI","WSP","WPK"),
    sample("Opposing batteries","VFK12","WFA","RAB300","WBE","WEJ","VJO3","WOT","WTP","WPK"),
    sample("Blank board")
  ];

  function sets() {
    const parent=Object.fromEntries(pins.map(p=>[p,p]));
    const find=p=>parent[p]===p?p:(parent[p]=find(parent[p]));
    function join(a,b) {
      a=find(a); b=find(b);
      if(a===b)return false;
      parent[b]=a;
      return true;
    }
    return {find,join};
  }
  // Each non-tree branch closes one independent loop.
  function forest(edges) {
    const net=sets(), tree=Object.fromEntries(pins.map(p=>[p,[]])), loops=[];
    function path(a,b,prev){
      if(a===b)return [];
      for(const step of tree[a])if(step.to!==prev){
        const rest=path(step.to,b,a);
        if(rest)return [step,...rest];
      }
    }
    for(const e of edges){
      if(net.join(e.a,e.b)){
        tree[e.a].push({e,to:e.b,sign:1});
        tree[e.b].push({e,to:e.a,sign:-1});
      }else{
        const steps=[{e,to:e.b,sign:1},...path(e.b,e.a)];
        if(!steps.some(t=>t.e.kind==="R")){
          const emf=steps.reduce((sum,t)=>sum+(t.e.kind==="V"?t.sign*t.e.value:0),0);
          const trace=e.a+" → "+steps.map(t=>t.to).join(" → ");
          throw Error((Math.abs(emf)>1e-10 ?
            "Short circuit or conflicting sources. A loop has a net voltage with no resistance. " :
            "Indeterminate current. This loop contains only ideal connections or cancelling batteries. ")+
            trace+". Remove a link or add a series resistor.");
        }
        loops.push({steps,route:[e.a,...steps.map(t=>t.to)]});
      }
    }
    return {net,tree,loops};
  }

  // Scaled partial pivoting. Retain each equivalent equation for the walkthrough.
  function eliminate(matrix) {
    const m=matrix.map(r=>r.slice()), n=m.length, history=[];
    const record=(op,row,by,factor)=>history.push({op,row,by,factor,eq:m[row].slice()});
    for(let k=0;k<n;k++){
      let pivot=-1, top=0;
      for(let r=k;r<n;r++){
        const scale=Math.max(...m[r].slice(k,n).map(Math.abs));
        const score=scale?Math.abs(m[r][k])/scale:0;
        if(score>top){top=score;pivot=r;}
      }
      if(pivot<0||top<1e-13)throw Error("No unique numerical solution. Check sources and connections.");
      if(k!==pivot){[m[k],m[pivot]]=[m[pivot],m[k]];record("swap",k,pivot,1);}
      const div=m[k][k];
      if(div!==1){
        for(let c=k;c<=n;c++)m[k][c]/=div;
        record("scale",k,null,div);
      }
      for(let r=0;r<n;r++)if(r!==k && m[r][k]!==0){
        const factor=m[r][k];
        for(let c=k;c<=n;c++)m[r][c]-=factor*m[k][c];
        m[r][k]=0;
        record("subtract",r,k,factor);
      }
    }
    return {history,solution:m.map(r=>r[n])};
  }

  function solve(rows){
    const edges=parts(rows), links=edges.filter(e=>e.link), nodes=sets();
    const vars=edges.filter(e=>e.kind==="V"||e.kind==="R");
    const sources=vars.filter(e=>e.kind==="V");
    const {net,tree,loops}=forest([...links,...sources,...vars.filter(e=>e.kind==="R")]);
    links.forEach(e=>nodes.join(e.a,e.b));
    const all=pins.filter(p=>edges.some(e=>e.a===p||e.b===p));
    const refs=new Map();
    for(const p of [...sources.map(e=>e.b),...all]) if(!refs.has(net.find(p)))refs.set(net.find(p),p);
    const groups=[...new Set(all.map(nodes.find))].map(root=>{
      const members=all.filter(p=>nodes.find(p)===root);
      const terms=vars.flatMap(e=>[
        ...(members.includes(e.a)?[{e,sign:1}]:[]),
        ...(members.includes(e.b)?[{e,sign:-1}]:[])
      ]);
      return {members,terms,ref:members.includes(refs.get(net.find(root)))};
    });
    const matrix=[];
    for(const g of groups)if(!g.ref){
      g.row=vars.map(e=>Number(g.members.includes(e.a))-Number(g.members.includes(e.b))).concat(0);
      matrix.push(g.row);
    }
    for(const loop of loops){
      const row=Array(vars.length+1).fill(0);
      for(const {e,sign} of loop.steps){
        if(e.kind==="R")row[vars.indexOf(e)]+=sign*e.value;
        if(e.kind==="V")row[vars.length]-=sign*e.value;
      }
      loop.row=row;
      matrix.push(row);
    }
    if(matrix.length!==vars.length)throw Error("Check circuit connectivity.");
    const {history,solution}=eliminate(matrix);
    const balance=Object.fromEntries(all.map(p=>[p,0]));
    vars.forEach((e,i)=>{
      e.current=solution[i];
      e.drop=e.kind==="V"?e.value:e.value*e.current;
      balance[e.a]+=e.current;balance[e.b]-=e.current;
    });
    // On each tree of ideal wires the current into a subtree equals its net demand.
    function distribute(p,prev){
      let out=balance[p];
      for(const {e,to,sign} of tree[p])if(e.link&&to!==prev){
        const demand=distribute(to,p);
        out+=demand;
        e.current=sign*demand;
        e.drop=0;
      }
      return out;
    }
    groups.forEach(g=>distribute(g.members[0]));
    const volts={};
    function visit(p,prev,v){
      volts[p]=v;
      for(const {e,to,sign} of tree[p])if(to!==prev)visit(to,p,v-sign*e.drop);
    }
    for(const p of refs.values())visit(p,null,0);
    const voltage=(a,b)=>all.includes(a)&&all.includes(b)&&net.find(a)===net.find(b)?volts[a]-volts[b]:null;
    edges.forEach(e=>{
      if(e.open){e.current=0;e.drop=voltage(e.a,e.b);}
      e.power=e.drop===null?0:e.current*e.drop;
    });
    const sum=(steps,key)=>steps.reduce((s,t)=>s+t.sign*t.e[key],0);
    for(const g of groups)g.error=sum(g.terms,"current");
    for(const loop of loops)loop.error=sum(loop.steps,"drop");
    const loss=vars.filter(e=>e.kind==="R").reduce((s,e)=>s+e.power,0);
    const powerError=vars.reduce((s,e)=>s+e.power,0);
    if(!Number.isFinite(loss)||loops.some(l=>Math.abs(l.error)>1e-6)||groups.some(g=>Math.abs(g.error)>1e-7))
      throw Error("Precision limit reached. Try less extreme component values.");
    return {edges,vars,groups,loops,matrix,solution,history,volts,voltage,loss,powerError,refs:[...refs.values()]};
  }
  return {pins,position,kinds,parts,insert,examples,solve};
})();
