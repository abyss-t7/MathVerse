// Lab workspace. Only model inputs and selected axes go in the shared URL.
// Persist graph-specific readings separately from model trials.
globalThis.Workbench = (() => {
  "use strict";
  const {label,fmt,explain,series,solve,measure,parseNumber,near} = Experiments;
  const $ = id => document.getElementById(id);
  // Keep unsaved drafts across in-app navigation when storage is full.
  const temporary = new Map();
  function mount({lab,A,get,set,stop,table}) {
    const {inputs,outputs} = lab, state = A.state().v, esc=A.esc;
    const validAxis = v => [0,1,2].includes(v) ? v : 0;
    let i = validAxis(state.axisX), j = validAxis(state.axisY);
    let pin = null, data = null, cacheKey = "", sweep, candidate, sourceTag = "";
    const saved=temporary.get(lab.id)||A.read("drafts23",{})[lab.id];
    const drafts=new Map(Object.entries(saved?.items||{}));
    if(saved){
      pin=saved.pin;
      if(state.axisX==null && state.axisY==null){i=saved.x;j=saved.y;}
    }
    function save(){
      const current={items:Object.fromEntries(drafts),pin,x:i,y:j};
      const ok=A.write("drafts23",{...A.read("drafts23",{}),[lab.id]:current});
      if(ok)temporary.delete(lab.id);else temporary.set(lab.id,current);
      $("draftStatus23").textContent=ok?(StudyStore.shared()?"Saved in this disposable session":"Draft saved on this device"):"Storage unavailable. Export your readings before leaving.";
    }
    const unit = () => outputs[j][1].trim();
    const reading = n => fmt(n)+" "+unit();
    const options = items => items.map((item,n)=>`<option value="${n}">${esc(label(item))}</option>`).join("");
    const action = (id,text,cls="")=>`<button type="button" class="mvb ${cls}" id="${id}">${text}</button>`;
    const lesson = explain(lab,get());
    const views = [["steps","Worked steps"],["goal","Find a target"],["compare","Compare"],["measure","Measurements"]];
    $("bench21").innerHTML=`
      <section class="panel20 graph21">
        <div class="over20">Live experiment</div>
        <h2 id="chartTitle21"></h2>
        <div class="pair21">
          <label>Change<select id="input21">${options(inputs)}</select></label>
          <label>Observe<select id="output21">${options(outputs)}</select></label>
        </div>
        <div id="chart20"></div>
        <input type="range" id="cursor21" aria-label="Move along the graph">
        <div class="reading21" id="reading21"></div>
        <p id="trend21"></p>
        <div class="row20">${action("pin21","Pin current trial")}${action("csv21","Export sweep CSV")}</div>
        <small id="draftStatus23" role="status">${temporary.has(lab.id)?"Temporary draft only. Export before reloading.":saved?"Saved work restored":"Pin a trial or enter readings to save a draft."}</small><details><summary>View sample table</summary><div id="data20"></div></details>
      </section>
      <section class="panel20 analysis21">
        <div class="tools21" role="group" aria-label="Experiment tools">${views.map(([id,name])=>`<button type="button" data-view="${id}" aria-controls="${id}21">${name}</button>`).join("")}</div>
        <section id="steps21">
          <h2>How the results are calculated</h2>
          <ol class="steps21" id="substitution21"></ol>
          <small>Values are rounded for display. Calculations use full precision.</small>
          <section id="prediction21">
            <div class="over20">Make a prediction</div>
            <p id="whatIf21"></p>
            <div class="choices21">
              ${action("up21","Higher")}${action("same21","Unchanged")}${action("down21","Lower")}
            </div>
            <p id="verdict21" role="status"></p>
            ${action("try21","Test this change","primary")}
          </section>
          <details class="prompt21"><summary>${esc(lesson.question)}</summary><p>${esc(lesson.answer)}</p></details>
        </section>
        <section id="goal21" hidden>
          <h2>Work backwards from a result</h2>
          <p id="domain21"></p>
          <label><span id="goalLabel21"></span><input id="wanted21" type="text" maxlength="35" autocomplete="off" placeholder="Enter a target"></label>
          <div id="solution21" role="status"></div>
          ${action("apply21","Apply setting","primary")}
          <p>Every slider setting is checked. When several match, the closest to your current input wins.</p>
        </section>
        <section id="compare21" hidden>
          <h2>Before and after</h2>
          <p>Pin a trial, then change any parameter. The difference is the current value minus the pinned value.</p>
          <div id="comparison21"></div>
          ${action("restore21","Restore pinned trial")}${action("remove21","Remove pin")}
        </section>
        <section id="measure21" hidden>
          <h2>Test the model with your readings</h2>
          <p>Paste two columns without headings, up to 200 rows. Use commas or tabs. For decimal commas, separate columns with a semicolon.</p>
          <label><span id="measureLabel21"></span><textarea id="paste21" maxlength="16000" rows="4" spellcheck="false"></textarea></label>
          ${action("sample21","Try sample data")}${action("erase21","Clear")}
          <div id="fit21" role="status"></div>
          ${action("results21","Export residuals CSV")}
          <p>Residual = reading − model. RMSE gives more weight to larger misses. MAE is the mean absolute error. Bias is the mean signed error.</p>
          <small>Readings are saved by graph and included in study backups, never in share links. Export the active graph with your report.</small>
        </section>
      </section>`;
    function select(view) {
      for(const [id] of views) {
        $(id+"21").hidden = id!==view;
        document.querySelector('[data-view="'+id+'"]').setAttribute("aria-pressed", String(id===view));
      }
      if(view==="goal") target();
    }
    for(const button of $("bench21").querySelectorAll("[data-view]"))
      button.onclick = ()=> {stop(); select(button.dataset.view);};
    $("input21").value=i;
    $("output21").value=j;
    function axes() {
      i=+ $("input21").value;
      j=+ $("output21").value;
      state.axisX=i;
      state.axisY=j;
      const [name,u,,min,max,step] = inputs[i];
      const draft=drafts.get(i+"-"+j);
      $("paste21").value=draft?.text||"";
      sourceTag=draft?.tag||"";
      $("wanted21").value="";
      $("goalLabel21").textContent="Target · "+label(outputs[j]);
      $("measureLabel21").textContent=label(inputs[i])+"  →  "+label(outputs[j]);
      $("sweepLabel21").textContent="Play changes "+name.toLowerCase()+". Select another input on the graph.";
      $("chartTitle21").textContent=outputs[j][0]+" vs "+name.toLowerCase();
      Object.assign($("cursor21"),{min,max,step});
      $("cursor21").setAttribute("aria-label","Graph control for "+label(inputs[i]));
      update();
    }
    $("input21").onchange=$("output21").onchange=()=>{stop();axes();save();};
    function change(x) {
      const values = [...get()];
      values[i]=x;
      set(values);
    }
    $("cursor21").oninput=e=>change(+e.target.value);
    $("chart20").onclick=e=>{
      const svg=$("chart20").querySelector("svg");
      if(!svg)return;
      const pos = new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      const k=Math.round((pos.x-84)/424*(sweep.rows.length-1));
      if(sweep.rows[k])change(sweep.rows[k][0]);
    };
    // A prediction uses a real slider stop and keeps the other two inputs fixed.
    let prediction;
    function ask() {
      const [,u,,lo,,step] = inputs[i];
      const current=get()[i], at=Math.round((current-lo)/step), last=sweep.rows.length-1;
      const shift=Math.max(1,Math.round(last/4));
      const k=at+shift<=last ? at+shift : at-shift;
      const [next,future]=sweep.rows[k], now=sweep.rows[at][1];
      const direction = near(now,future) || fmt(now)===fmt(future) ? 0 : Math.sign(future-now);
      prediction={next,future,now,direction};
      $("whatIf21").textContent=`${inputs[i][0]} changes from ${current} to ${next} ${u}. What happens to ${outputs[j][0].toLowerCase()} at the displayed precision?`;
      $("verdict21").textContent="";
      $("try21").hidden=true;
      for(const id of ["up21","same21","down21"]) $(id).setAttribute("aria-pressed","false");
    }
    for(const [id,choice] of [["up21",1],["same21",0],["down21",-1]]) {
      $(id).onclick=()=>{
        stop();
        const {now,future,direction}=prediction;
        const change=direction===0?"stays the same":direction===1?"increases":"decreases";
        $("verdict21").textContent=(choice===direction?"Correct. ":"Check the two readings. ")+
          outputs[j][0]+" "+change+" · "+reading(now)+" → "+reading(future)+".";
        $("try21").hidden=false;
        for(const key of ["up21","same21","down21"])$(key).setAttribute("aria-pressed",String(key===id));
      };
    }
    $("try21").onclick=()=>{
      if(!pin){pin=[...get()];save();}
      change(prediction.next);
      $("cursor21").focus({preventScroll:true});
      $("reading21").scrollIntoView({block:"nearest"});
    };
    function compare() {
      $("restore21").hidden=$("remove21").hidden=!pin;
      $("pin21").textContent=pin ? "Replace pin" : "Pin current trial";
      if(!pin){$("comparison21").innerHTML="<p>No trial pinned. Use the pin button below the graph.</p>";return;}
      const a=[...pin,...lab.run(...pin)], b=[...get(),...lab.run(...get())];
      $("comparison21").innerHTML=table(["Quantity","Pinned","Now","Change","% change"],[...inputs,...outputs].map((item,k)=>{
        const delta=near(a[k],b[k]) ? 0 : b[k]-a[k];
        return [label(item),fmt(a[k]),fmt(b[k]),fmt(delta),a[k]===0?"—":fmt(100*delta/Math.abs(a[k]))+"%"];
      }))+"<p>Percent change uses the magnitude of the pinned value. A dash means the baseline was zero.</p>";
    }
    $("pin21").onclick=()=>{stop();pin=[...get()];select("compare");compare();save();};
    $("restore21").onclick=()=>{if(pin)set([...pin]);};
    $("remove21").onclick=()=>{pin=null;compare();save();};
    function target() {
      const field=$("wanted21"), goal=parseNumber(field.value);
      const [name,u]=inputs[i];
      const apply=$("apply21"), out=$("solution21");
      apply.disabled=true;
      candidate=null;
      $("domain21").textContent=`Changing ${name.toLowerCase()} gives ${fmt(sweep.low)} to ${reading(sweep.high)} with the other inputs fixed.`;
      if(sweep.flat) {
        out.textContent="This output stays at "+reading(sweep.low)+". Change the input or output selected on the graph.";
        return;
      }
      if(!Number.isFinite(goal)) {
        out.textContent=field.value.trim()?"Use a number in the displayed unit. Example — 2.5 or 2,5.":"";
        return;
      }
      const m=solve(sweep,goal,get()[i]);
      candidate=m.x;
      const kind=m.exact?"Match":m.outside?"Outside the range · closest setting":"Closest slider setting";
      out.innerHTML=`<strong>${kind}</strong><p>${esc(name)} = ${fmt(m.x)} ${esc(u)} gives ${reading(m.y)}. ${m.exact?"":"Difference from target = "+reading(m.error)+"."} ${m.count>1?m.count+" settings tie.":""}</p>`;
      apply.disabled=m.x===get()[i];
    }
    $("wanted21").oninput=target;
    $("apply21").onclick=()=>{if(candidate!==null)change(candidate);};
    function csv(suffix,head,rows){
      // Only static labels and computed numbers are exported, never pasted strings.
      const header=head.map(c=>'"'+c.replaceAll('"','""')+'"').join(",");
      const body=rows.map(row=>row.join(",")).join("\r\n");
      A.download(lab.id+"-"+suffix+".csv","\uFEFF"+header+"\r\n"+body+"\r\n","text/csv;charset=utf-8");
    }
    const allLabels=[...inputs,...outputs].map(label);
    $("csv21").onclick=()=>{
      const v=[...get()];
      csv("sweep",allLabels,sweep.rows.map(([x])=>{
        v[i]=x;
        return [...v,...lab.run(...v)];
      }));
    };
    const headers=()=>[label(inputs[i]),"Observed "+label(outputs[j]),"Model","Residual"];
    $("results21").onclick=()=>{
      if(data)csv(sourceTag?"sample-residuals":"residuals",[...headers(),...inputs.filter((_,k)=>k!==i).map(label)],
        data.rows.map(row=>[...row,...get().filter((_,k)=>k!==i)]));
    };
    function fit() {
      data=null;
      $("results21").hidden=true;
      const area=$("paste21"), box=$("fit21");
      box.textContent="";
      area.removeAttribute("aria-invalid");
      if(!area.value.trim())return;
      try {
        data=measure(lab,get(),i,j,area.value);
        const {rmse,mae,bias,rows}=data;
        box.innerHTML=`<p>${sourceTag}${rows.length} readings · ${esc(label(outputs[j]))}</p><div class="reading21">RMSE ${fmt(rmse)} · MAE ${fmt(mae)} · Bias ${fmt(bias)}</div>`+
          table(headers(),rows.map(r=>r.map(fmt)));
        $("results21").hidden=false;
      } catch(error) {
        area.setAttribute("aria-invalid","true");
        box.textContent=error.message;
      }
    }
    function edit(tag="") {
      sourceTag=tag;
      drafts.set(i+"-"+j,{text:$("paste21").value,tag});
      save();fit();graph();
    }
    $("paste21").oninput=()=>edit(sourceTag && $("paste21").value.trim() ? "Edited sample · " : "");
    $("erase21").onclick=()=>{$("paste21").value="";edit();};
    $("sample21").onclick=()=>{
      if($("paste21").value.trim()&&!confirm("Replace the current readings with a simulated dataset?"))return;
      const n=Math.min(6,sweep.rows.length);
      $("paste21").value=Array.from({length:n},(_,k)=>{
        const [x,y]=sweep.rows[Math.round(k*(sweep.rows.length-1)/(n-1))];
        const measured=lab.id==="adder"? y : y+(.02*(sweep.high-sweep.low || Math.abs(y)))*Math.sin(k*4+1);
        return x+","+fmt(measured);
      }).join("\n");
      edit("Simulated sample · ");
    };
    function graph() {
      const {rows,low,high,flat}=sweep, samples=data?.rows||[];
      const [,u,,min,max]=inputs[i];
      const a=Math.min(low,...samples.map(r=>r[1])), b=Math.max(high,...samples.map(r=>r[1]));
      const x=n=>84+424*(n-min)/(max-min), y=n=>near(a,b)?106:185-158*(n-a)/(b-a);
      const abs=get()[i], val=lab.run(...get())[j];
      const short=n=>String(+n.toPrecision(4)), pt=n=>n.toFixed(2);
      const title=esc($("chartTitle21").textContent);
      const ticks=[0,.25,.5,.75,1];
      const current=`${abs} ${u}  →  ${reading(val)}`;
      const discrete=["step","count","bit","turns","teeth","bytes"].includes(inputs[i][1]);
      const curve=discrete ? rows.map(([v,w])=>`<circle cx="${pt(x(v))}" cy="${pt(y(w))}" r="${rows.length>45?1.9:3.2}" fill="var(--accent)"/>`).join("") :
        `<polyline points="${rows.map(([v,w])=>pt(x(v))+","+pt(y(w))).join(" ")}" stroke="var(--accent)" stroke-width="2.5" fill="none" stroke-linejoin="round"/>`;
      $("chart20").innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 530 228" role="img" aria-label="${title}. ${esc(current)}">
        <g fill="currentColor" font-size="13" font-family="Arial, sans-serif">
        ${(near(a,b)?[.5]:ticks).map(t=>`<path d="M84 ${185-158*t}h424" stroke="currentColor" opacity=".2"/><text x="76" text-anchor="end" y="${190-158*t}">${short(a+t*(b-a))}</text>`).join("")}
        ${(discrete && (rows.length%2===0) ? [0,1] : [0,.5,1]).map(t=>`<text x="${84+424*t}" y="209" text-anchor="middle">${short(min+t*(max-min))}</text>`).join("")}
        </g>${curve}
        <path d="M${x(abs)} 20V185" stroke="currentColor" stroke-dasharray="4 4"/>
        <circle cx="${x(abs)}" cy="${y(val)}" r="6" stroke="var(--base)" fill="#ffab51" stroke-width="2"/>
        ${samples.map(([v,w,m])=>`<path d="M${x(v)} ${y(w)}V${y(m)}" stroke="#c47dca"/><path transform="translate(${x(v)} ${y(w)})" d="M-4 -4L4 4M-4 4L4 -4" stroke="var(--mark21)" stroke-width="2.5"/>`).join("")}</svg>`;
      $("cursor21").value=abs;
      $("cursor21").setAttribute("aria-valuetext",current);
      $("reading21").textContent=current;
      $("trend21").textContent=(flat ? "This output stays constant for the selected input. " : "Tap the graph or move its slider to inspect a setting. ")+
        (data ? "Crosses show "+(sourceTag?"sample":"observed")+" readings. " : "")+
        rows.length+" settings · "+inputs.map(([n,u],k)=>k===i?"":n+" "+get()[k]+" "+u).filter(Boolean).join(" · ");
    }
    function update() {
      // Moving along a curve changes the cursor, not the sweep or measurement fit.
      const key = [i,j,...get().filter((_,k)=>k!==i)].join(",");
      if(cacheKey!==key) {
        cacheKey=key;
        sweep=series(lab,get(),i,j);
        const {rows}=sweep;
        $("data20").innerHTML=table([label(inputs[i]),label(outputs[j])],
          rows.filter((_,k)=>k===rows.length-1||k%Math.ceil(rows.length/10)===0).map(r=>r.map(fmt)));
        fit();
      }
      const steps=explain(lab,get()).steps;
      $("substitution21").innerHTML=steps.map(s=>`<li><b>${esc(s.title)}</b><div>${esc(s.equation)} ≈ <strong>${esc(s.result)}</strong></div></li>`).join("");
      graph();compare();target();ask();
    }
    function report() {
      return `<h2>${esc($("chartTitle21").textContent)}</h2>${$("chart20").innerHTML}<p>${esc(label(inputs[i]))} → ${esc(label(outputs[j]))} · ${esc($("reading21").textContent)}</p>
        <h2>Worked calculations</h2><ol>${$("substitution21").innerHTML}</ol>
        ${candidate!==null?"<h2>Design target</h2><p>"+esc(label(outputs[j]))+" · "+fmt(parseNumber($("wanted21").value))+"</p>"+$("solution21").innerHTML:""}
        ${$("verdict21").textContent?"<h2>Prediction</h2><p>"+esc($("whatIf21").textContent)+"</p><p>"+esc($("verdict21").textContent)+"</p>":""}
        ${pin?"<h2>Pinned comparison</h2>"+$("comparison21").innerHTML:""}
        ${data?"<h2>Readings and residuals</h2>"+$("fit21").innerHTML:""}`;
    }
    select("steps");
    axes();
    return {update,report,x:()=>i,y:()=>j,pinned:()=>pin};
  }
  globalThis.addEventListener?.("beforeunload",e=>{
    if(temporary.size){e.preventDefault();e.returnValue=true;}
  });
  return {mount};
})();
