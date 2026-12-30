// Student tools share the lab models. Recorded values are recomputed from inputs.
globalThis.Experience23=(()=>{
  const $=id=>document.getElementById(id);
  const {byId,dept,validParams}=Engineering;
  const {fmt}=Experiments;
  const go=(A,id,label,cls="")=>A.btn("go:"+id,label,"",cls);
  const nav=(lab,state)=>lab+"?state="+encodeURIComponent(JSON.stringify(state));
  const button=(id,text,cls="")=>`<button class="mvb ${cls}" id="${id}">${text}</button>`;
  const object=v=>v&&typeof v==="object"&&!Array.isArray(v);
  const isLab=k=>Object.hasOwn(byId,k);
  const entries=(v,test)=>!!object(v)&&Object.entries(v).every(([k,x])=>test(k,x));
  const tests=[
    ["scope","Sensor power","Set the peak so a sine wave delivers 7–7.2 V RMS.",([,,a],[,x])=>x>=7&&x<=7.2,"RMS equals peak divided by √2.",[2,100,10]],
    ["gears","Conveyor gearbox","Keep the motor at 600 rpm. Get 200 rpm at the belt.",([n],[x])=>n===600&&Math.abs(x-200)<.01,"Aim for three times as many teeth on the driven gear.",[600,16,48]],
    ["beam","Footbridge stiffness","Hold 1,000 N over 4 m and limit deflection to 4 mm.",([s,p],[,,x])=>s===4&&p===1000&&x<=4,"A larger bending rigidity reduces deflection.",[4,1000,400]],
    ["cache","Low-latency processor","With a 2 ns hit and 80 ns miss penalty, reach 4 ns average or less.",([,t,p],[x])=>t===2&&p===80&&x<=4,"Raise the hit rate to reduce the penalty term.",[98,2,80]],
    ["lift","Wing sizing","Support 4,000 kg at 65 m/s with a lift coefficient of 0.8. Change the area.",([v,,c],[,,m])=>v===65&&c===.8&&m>=4000,"At fixed speed and coefficient, lift scales with wing area.",[65,20,.8]],
    ["surface","Saddle survey","Keep a = 1. Find a point with height 0 and positive x slope.",([,,a],[z,x])=>a===1&&Math.abs(z)<1e-8&&x>0,"Compare the magnitudes of x and y.",[1,1,1]],
    ["precision","Quality inspection","Keep 80 true positives and 20 misses. Raise precision to at least 95%.",([t,,n],[x])=>t===80&&n===20&&x>=95,"Keep true positives fixed and reduce false alarms.",[80,4,20]],
    ["arm","Robotic pick and place","Use 32 cm links. Lift the tool to at least 45 cm while reaching at least 30 cm horizontally.",([,,l],[h,x])=>l===32&&h>=45&&x>=30,"Try aligning the links near 45 degrees.",[45,0,32]]
  ];
  function validate(k,v){
    if(k==="portfolio23")return Array.isArray(v)&&v.length<=80&&v.every(x=>object(x)&&isLab(x.id)&&validParams(byId[x.id],x.values)&&Number.isFinite(x.date)&&typeof x.text==="string"&&x.text.length<=1600);
    if(k==="reviews23")return entries(v,(key,r)=>{const [id,d]=key.split("/");return isLab(id)&&/^[012]$/.test(d)&&object(r)&&Number.isFinite(r.due)&&Number.isFinite(r.updated)&&Number.isInteger(r.level)&&r.level>=0&&r.level<=5&&Number.isInteger(r.attempts)&&["guided","retry","independent"].includes(r.mode)});
    if(k==="drafts23")return entries(v,(id,r)=>isLab(id)&&object(r)&&[r.x,r.y].every(i=>[0,1,2].includes(i))&&
      (!r.pin||validParams(byId[id],r.pin))&&entries(r.items,(key,x)=>/^[012]-[012]$/.test(key)&&object(x)&&typeof x.text==="string"&&x.text.length<=16000&&["","Edited sample · ","Simulated sample · "].includes(x.tag)));
    if(k==="mastery23")return entries(v,(id,x)=>isLab(id)&&Array.isArray(x)&&new Set(x).size===x.length&&x.every(n=>[0,1,2].includes(n)));
    if(k==="mission23")return entries(v,(id,x)=>isLab(id)&&validParams(byId[id],x));
    if(k==="lesson23")return object(v)&&[6,9,12].includes(v.volts)&&typeof v.answer==="string"&&v.answer.length<=500;
    return false;
  }
  function pending(A){
    return Object.entries(A.read("reviews23",{})).filter(([k,r])=>r.due<=Date.now()).sort((a,b)=>a[1].due-b[1].due);
  }
  function home(A){
    const count=pending(A).length, cards=A.read("portfolio23",[]).length;
    const progress=Object.values(A.read("mastery23",{})).flat().length;
    const row=(id,label,value,glyph)=>A.btn("go:"+id,`<span><b>${label}</b><small>${value}</small></span>`,glyph,"quick23");
    $("featured22").insertAdjacentHTML("afterend",`<div class="dash23">${row("missions","Field challenges",Object.keys(A.read("mission23",{})).length+" of 8 designs tested","bolt")}${row("roadmap","Learning path",count?count+" ready to review":progress+" of 96 independent checks","bars")}${row("portfolio","Portfolio",cards?cards+" saved experiments":"Save your first experiment","book")}</div>`);
  }
  function reviews(A){
    const items=Object.entries(A.read("reviews23",{})).sort((a,b)=>a[1].due-b[1].due);
    const old=Object.values(A.read("mastery20",{})).flat().length;
    $("stage20").firstElementChild.insertAdjacentHTML("afterend",`<section class="panel20"><div class="over20">Spaced practice</div>
    <h2>${pending(A).length} ready to review</h2><p>Start with missed or guided questions. Pass without help to return in 1, 3, 7, 14 and then 30 days.</p>
    ${old?"<p>"+old+" earlier practice completions retained separately. V23 tracks independent attempts from now on.</p>":""}
    <div class="review23">${items.map(([k,r])=>{
      const [id,d]=k.split("/");
      return go(A,nav(id,{practice:+d}),A.esc(byId[id].title)+" · "+["Beginner","Intermediate","Advanced"][d]+"<small>"+r.mode+" / "+(r.due<=Date.now()?"Review now":new Date(r.due).toLocaleDateString())+"</small>");
    }).join("")}</div></section>`);
  }
  function missions(A){
    const done=A.read("mission23",{});
    $("stage20").innerHTML=`<div class="over20">Design studio &nbsp; / &nbsp; ${Object.keys(done).length} of 8</div><h1>Field challenges</h1>
    <p>Change the model to meet a design brief. Check the result, then describe your reasoning and save it to your portfolio.</p>
    <div class="missionGrid23">${tests.map(([id,name,brief],i)=>{
      const l=byId[id],v=done[id]||l.defaults;
      return `<article class="panel20"><div class="model23">${Scene20(l,v,{},true)}</div><div class="over20" style="color:var(--accent)">0${i+1} / ${dept[i][1]}</div><h2>${name}</h2><p>${brief}</p>
      ${go(A,nav(id,{mission:true,p0:v[0],p1:v[1],p2:v[2]}),done[id]?"✓ Revisit design":"Start challenge","primary")}</article>`;
    }).join("")}</div>`;
  }
  function lab(A,l,get,camera,pinned){
    const mission=tests.find(t=>t[0]===l.id);
    const stage=$("stage20");
    const show=A.state().v.mission===true;
    if(mission){
      const [id,title,brief,pass,hint]=mission;
      stage.querySelector(".labgrid20").insertAdjacentHTML("beforebegin",`<details class="brief23" ${show?"open":""}><summary>Design brief &nbsp; / &nbsp; ${title}</summary><p>${brief}</p>${button("checkDesign23","Check design","primary")} ${go(A,"missions","All challenges")} <span role="status" id="result23"></span></details>`);
      $("checkDesign23").onclick=()=>{
        const v=get(),success=pass(v,l.run(...v));
        const saved=success&&A.write("mission23",{...A.read("mission23",{}),[id]:v});
        $("result23").textContent=success?(saved?"✓ Design passed and saved. Add it to your portfolio.":"Design passed. Storage unavailable."):"Try again. "+hint;
      };
    }
    $("meters20").insertAdjacentHTML("afterend",`<details class="brief23" id="twins23"><summary>3D comparison · rotate both models together</summary>
    <div class="twin23"><div><small id="baseTitle23"></small><div id="baseline23"></div></div><div><small>Live model</small><div id="live23"></div></div></div><p id="delta23"></p></details>`);
    Experience23.refresh=()=>{
      if(!$("twins23")?.open)return;
      const v=get(), ref=pinned()||l.defaults, x=l.run(...ref),y=l.run(...v);
      $("baseTitle23").textContent=pinned()?"Pinned trial":"Default model";
      $("baseline23").innerHTML=Scene20(l,ref,camera(),true);
      $("live23").innerHTML=Scene20(l,v,camera(),true);
      $("delta23").textContent=l.outputs.map(([n,u],i)=>"Δ "+n+" "+fmt(y[i]-x[i])+" "+u).join(" · ");
    };
    $("twins23").ontoggle=Experience23.refresh;
    for(const id of ["pin21","remove21","try21"])$(id).addEventListener("click",Experience23.refresh);
    $("reflection20").parentElement.insertAdjacentHTML("afterend",`<div class="row20">${button("journal23","Save to portfolio","primary")}${go(A,"portfolio","View portfolio")}</div>`);
    $("journal23").onclick=()=>{
      const items=A.read("portfolio23",[]);
      if(items.length>=80)return A.toast("Portfolio full. Export it and remove an entry first.");
      if(A.write("portfolio23",[{id:l.id,date:Date.now(),values:[...get()],text:$("reflection20").value},...items]))A.toast("Experiment saved to portfolio");
    };
    if([0,1,2].includes(A.state().v.practice))requestAnimationFrame(()=>$("quiz20")?.scrollIntoView({block:"center"}));
  }
  function portfolio(A){
    const items=A.read("portfolio23",[]), root=$("stage20");
    function entry(x,i,print){
      const l=byId[x.id], out=l.run(...x.values);
      const fields=(fields,values)=>fields.map(([n,u],j)=>n+" = "+fmt(values[j])+" "+u).join(" · ");
      return `<article class="panel20"><div class="over20">${new Date(x.date).toLocaleString()}</div><h2>${l.title}</h2><div class="model23">${Scene20(l,x.values,{},true)}</div>
      <p>${fields(l.inputs,x.values)}</p><strong>${fields(l.outputs,out)}</strong><p style="white-space:pre-wrap">${A.esc(x.text||"No reflection added")}</p>
      ${print?"":go(A,Learning23.taskLink(l.id,x.values),"Reopen model","primary")+' <button class="mvb" data-remove23="'+i+'">Remove</button>'}</article>`;
    }
    root.innerHTML=`<div class="over20">Personal journal &nbsp; / &nbsp; ${items.length} of 80</div><h1>Portfolio</h1>
    <p>Each entry preserves a model, its readings and your reflection. Check for private information before sharing.</p>
    ${items.length?button("export23","Export portfolio","primary"):'<section class="panel20"><h2>Start with one experiment</h2><p>Open a lab, change a parameter and write a conclusion under Observations. Select Save to portfolio.</p>'+go(A,"missions","Choose a challenge","primary")+"</section>"}
    <div class="missionGrid23">${items.map((x,i)=>entry(x,i,false)).join("")}</div>`;
    if(items.length)$("export23").onclick=()=>A.download("MathVerse-23-portfolio.html",
      '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>MathVerse portfolio</title><style>body{font:16px/1.6 system-ui;max-width:780px;margin:auto;padding:20px;color:#173349}article{break-inside:avoid;border-top:2px solid #198477;padding:22px 0;overflow-wrap:anywhere}svg{max-width:100%;height:220px;background:#102031;border-radius:14px}</style><h1>MathVerse · Experiment portfolio</h1>'+items.map((x,i)=>entry(x,i,true)).join(""),"text/html");
    root.querySelectorAll("[data-remove23]").forEach(b=>b.onclick=()=>{
      if(confirm("Remove this entry from your portfolio?")&&A.write("portfolio23",items.filter((_,i)=>i!==+b.dataset.remove23)))portfolio(A);
    });
  }
  // Each row contains the complete guided exercise, including feedback and report labels.
  const copy=[
    ["Five-minute lab · Where does the current go?","Use the mixed network. A 100 Ω resistor feeds two parallel paths of 300 Ω and 600 Ω. S1 removes the 600 Ω path. Predict R1 current before and after opening S1.","Source","Closed · mA","Open · mA","Why does the current change?","Check prediction","Enter both currents in milliamps.","Correct measurements.","Try again. Add the equivalent parallel resistance to the series resistor.","Opening S1 raises total resistance from 300 Ω to 400 Ω. R1 current falls. The remaining path still conducts.","Open this circuit","Export lesson","Hint","Compute the parallel resistance first, then use I = V/R.","Answer key","Your prediction","Change the voltage for another attempt."],
    ["پانچ منٹ کا تجربہ · رو کہاں جاتی ہے؟","سو اوہم کی مزاحمت کے بعد تین سو اور چھ سو اوہم کی دو متوازی شاخیں ہیں۔ سوئچ کھولنے سے چھ سو اوہم والی شاخ الگ ہو جاتی ہے۔ دونوں حالتوں میں پہلی مزاحمت کی رو کا اندازہ لگائیں۔","وولٹیج","بند · ملی ایمپیئر","کھلا · ملی ایمپیئر","رو کیوں بدلتی ہے؟","جواب جانچیں","دونوں قدریں ملی ایمپیئر میں لکھیں۔","دونوں جواب درست ہیں۔","دوبارہ کوشش کریں۔ متوازی مزاحمت کو پہلی مزاحمت میں جمع کریں۔","سوئچ کھولنے سے کل مزاحمت تین سو سے چار سو اوہم ہو جاتی ہے۔ رو کم ہوتی ہے مگر دوسری شاخ سے گزرتی رہتی ہے۔","سرکٹ کھولیں","رپورٹ حاصل کریں","اشارہ","پہلے متوازی مزاحمت نکالیں، پھر وولٹیج کو کل مزاحمت سے تقسیم کریں۔","درست جواب","آپ کا اندازہ","دوبارہ مشق کے لیے وولٹیج بدلیں۔"],
    ["Laboratorio de cinco minutos · ¿Adónde va la corriente?","Una resistencia de 100 Ω alimenta dos ramas en paralelo de 300 Ω y 600 Ω. S1 desconecta la de 600 Ω. Calcula la corriente en R1 antes y después de abrir S1.","Fuente","Cerrado · mA","Abierto · mA","¿Por qué cambia la corriente?","Comprobar","Escribe ambas corrientes en miliamperios.","Mediciones correctas.","Inténtalo otra vez. Suma la resistencia equivalente en paralelo y la resistencia en serie.","Al abrir S1 la resistencia total sube de 300 Ω a 400 Ω. La corriente en R1 baja y la otra rama sigue conduciendo.","Abrir circuito","Exportar informe","Pista","Calcula la resistencia en paralelo. Luego usa I = V/R.","Solución","Tu predicción","Cambia el voltaje para volver a intentarlo."],
    ["تجربة في خمس دقائق · أين يمر التيار؟","تغذي مقاومة 100 أوم فرعين متوازيين بمقاومة 300 و600 أوم. يفصل المفتاح فرع 600 أوم. توقّع التيار في المقاومة الأولى قبل فتح المفتاح وبعده.","الجهد","مغلق · ملي أمبير","مفتوح · ملي أمبير","لماذا يتغير التيار؟","تحقق","أدخل التيارين بالملي أمبير.","القياسات صحيحة.","حاول مجدداً. اجمع المقاومة المكافئة للتوازي مع مقاومة التوالي.","ترتفع المقاومة الكلية من 300 إلى 400 أوم عند فتح المفتاح. ينخفض التيار ويستمر في الفرع المتبقي.","افتح الدائرة","تنزيل التقرير","تلميح","احسب المقاومة المكافئة للتوازي ثم اقسم الجهد على المقاومة الكلية.","الإجابة","توقعك","غيّر الجهد لمحاولة أخرى."]
  ];
  function lesson(A){
    const index=+A.read("locale",0)||0, t=copy[index]||copy[0], rtl=index===1||index===3;
    const saved=A.read("lesson23",{volts:12,answer:""});
    $("dc22").querySelector(".dcTitle").insertAdjacentHTML("afterend",`<details class="brief23" id="lesson23" lang="${["en","ur","es","ar"][index]}" dir="${rtl?"rtl":"ltr"}" ${A.state().v.lesson?"open":""}>
    <summary>${t[0]}</summary><p>${t[1]}</p><div class="answers23">
    <label>${t[2]}<select dir="ltr" id="source23">${[12,9,6].map(v=>'<option value="'+v+'">'+v+' V</option>').join("")}</select></label>
    <label>${t[3]}<input inputmode="decimal" dir="ltr" id="closed23"></label>
    <label>${t[4]}<input inputmode="decimal" dir="ltr" id="open23"></label></div>
    <label>${t[5]}<textarea maxlength="500" id="why23">${A.esc(saved.answer)}</textarea></label>
    <div class="row20">${button("verify23",t[6],"primary")}${button("clue23",t[13])}${button("build23",t[11])}${button("printLesson23",t[12])}</div><p role="status" id="feedback23"></p></details>`);
    const v=()=>+$("source23").value;
    $("source23").value=saved.volts;
    const store=()=>A.write("lesson23",{volts:v(),answer:$("why23").value});
    $("why23").oninput=store;
    $("source23").onchange=()=>{$("feedback23").textContent=$("closed23").value=$("open23").value="";store();};
    $("clue23").onclick=()=>$("feedback23").textContent=t[14];
    $("build23").onclick=()=>{
      store();
      A.go(nav("circuit-lab",{circuit:JSON.stringify(DC22.examples[0].rows.map(r=>r[0]==="V"?[...r.slice(0,3),v()]:r))}));
    };
    function check(report){
      const entered=["closed23","open23"].map(k=>Experiments.parseNumber($(k).value.replace(/[٠-٩۰-۹]/g,n=>String(n.charCodeAt(0)&15)).replace("٫",".")));
      if(!entered.every(Number.isFinite))return $("feedback23").textContent=t[7];
      const expected=[1000*v()/300,1000*v()/400];
      const pass=expected.every((n,i)=>Engineering.correct(entered[i],n));
      $("feedback23").textContent=pass?t[8]+" "+t[10]+" "+t[17]:t[9];
      store();
      if(report)A.download("MathVerse-circuit.txt",[t[0],t[1],t[2]+" "+v()+" V",t[16],t[3]+" "+entered[0],t[4]+" "+entered[1],t[5],$("why23").value,t[15],t[3]+" "+fmt(expected[0]),t[4]+" "+fmt(expected[1]),t[10]].join("\n"));
    }
    $("verify23").onclick=()=>check(false);
    $("printLesson23").onclick=()=>check(true);
  }
  function tutor(A,l){
    if(!l)return "";
    const v=l.inputs.map((x,i)=>Number($("pn"+i)?.value??x[2]));
    const {steps,question,answer}=Experiments.explain(l,v);
    const last=Object.entries(A.read("reviews23",{})).filter(([k])=>k.startsWith(l.id+"/")).sort((a,b)=>b[1].updated-a[1].updated)[0];
    return `<div class="coach23"><strong>Offline coach</strong><p>${last&&last[1].mode!=="independent"?"Revisit "+l.outputs[+last[0].split("/")[1]][0]+". ":""}${A.esc(question)}</p>
    <details><summary>Hint · identify the relationship</summary><p>${A.esc(l.formula)}</p></details>
    <details><summary>Explain with these model inputs</summary><p>${A.esc(answer)}</p>${steps.map(s=>"<p>"+A.esc(s.title+" · "+s.equation+" = "+s.result)+"</p>").join("")}</details></div>`;
  }
  return {home,missions,portfolio,lab,lesson,reviews,validate,tests,tutor,refresh:null};
})();
