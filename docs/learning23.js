// Pure question generation and scheduling shared by Node tests and the offline UI.
globalThis.Learning23 = (() => {
  const { labs, correct } = Engineering;
  const circuit = {
    id:"circuit-lab",title:"Circuit laboratory · mixed network, S1 open",
    inputs:[["Battery","V",12,1,48,1],["R1, series","Ω",100,10,1000,10],["R2, remaining branch","Ω",300,10,1000,10]],
    outputs:[["R1 current","mA"],["R2 voltage","V"],["Battery power","W"]],
    run:(v,r,s)=>[1000*v/(r+s),v*s/(r+s),v*v/(r+s)]
  };
  const subnet = {
    id:"subnets",title:"IPv4 · split 192.0.2.0/24 into equal LANs",
    inputs:[["New prefix","bits",26,24,30,1],["Requested devices per LAN","hosts",30,1,254,1],["Reserved per LAN","hosts",1,0,20,1]],
    outputs:[["Number of LANs",""],["Usable addresses per LAN",""],["Spare per LAN (negative means short)",""]],
    run:(p,d,r)=>[2**(p-24),2**(32-p)-2,2**(32-p)-2-d-r]
  };
  const tasks = [...labs,circuit,subnet], byId=Object.fromEntries(tasks.map(l=>[l.id,l]));
  function taskLink(lab,params) {
    const state=lab==="circuit-lab" ? {circuit:JSON.stringify(DC22.examples[0].rows.map(([k,a,b,v])=>
      [k,a,b,k==="V"?params[0]:k==="S"?0:k==="R"&&a==="A"?params[1]:k==="R"&&a==="H"?params[2]:v]))}
      : lab==="subnets" ? {prefix:params[0]} : Object.fromEntries(params.map((x,i)=>["p"+i,x]));
    return lab+"?state="+encodeURIComponent(JSON.stringify(state));
  }
  function variant(l,d,previous,random=Math.random) {
    // The RMS task depends on peak voltage, irrespective of time or frequency.
    let q;
    for(let count=0;count<60;count++) {
      const params=l.inputs.map(([, ,init,min,max,step],i)=>{
        if(i>d && !(l.id==="scope"&&d===1&&i===2))return init;
        return +(min+Math.floor(random()*(1+Math.round((max-min)/step)))*step).toFixed(8);
      });
      const result=l.run(...params);
      q={d,idx:d,params,result,help:false,tries:0};
      if(!correct(previous,result[d]))break;
    }
    return q;
  }
  const intervals = [1,3,7,14,30];
  function schedule(old={},mode,now=Date.now()){
    const passed=mode==="independent", level=passed ? Math.min(5,(old.level||0)+1) : 0;
    return {mode,level,attempts:(old.attempts||0)+1,updated:now,
      due:now+(passed?intervals[level-1]*86400000:0)};
  }
  function hint(l,quiz,value) {
    const target=quiz.result[quiz.idx], unit=l.outputs[quiz.idx][1];
    if(target&&Math.sign(value)!==Math.sign(target)&&value!==0)return "Check the sign. Which direction or reference is positive?";
    if(target&&value&&[1e-6,.001,1000,1e6].some(x=>correct(value/target,x)))
      return "Check metric prefixes. Convert the result to "+unit+" before entering it.";
    if(l.id==="scope"&&quiz.idx===1)return "RMS depends on the peak. Divide peak voltage by the square root of two.";
    if(l.id==="beam"&&quiz.idx===0)return "Start with half the load at each support. How far is the midpoint from one support?";
    return "Your result is "+(value<target?"low":"high")+". Check "+l.inputs[0][0].toLowerCase()+" and the requested units. "+l.formula;
  }
  return {tasks,byId,variant,schedule,hint,taskLink};
})();
