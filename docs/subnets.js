// Local IPv4 arithmetic only. No network access or interface discovery.
globalThis.Subnets = (() => {
  "use strict";
  const octets=n=>[24,16,8,0].map(shift=>(n>>>shift)&255);
  const dotted=n=>octets(n).join(".");
  const count=n=>n.toLocaleString("en-US");
  function ip(text) {
    const fields=text.trim().split(".");
    if(fields.length!==4 || fields.some(s=>!/^(0|[1-9]\d{0,2})$/.test(s)||Number(s)>255))
      throw Error("Enter four decimal numbers from 0 to 255 without leading zeros. Try 10.0.0.130.");
    return fields.reduce((n,s)=>n*256+Number(s),0);
  }
  function block(n,p) {
    if(!Number.isSafeInteger(n)||n<0||n>=2**32)throw Error("Address outside IPv4.");
    if(!Number.isInteger(p)||p<0||p>32)throw Error("IPv4 has 32 bits. Use /0 through /32.");
    const h=32-p,size=2**h,base=Math.floor(n/size)*size,end=base+size-1,ordinary=p<=30;
    return {n,p,h,size,base,end,mask:2**32-size,broadcast:ordinary?end:null,
      first:ordinary?base+1:base,last:ordinary?end-1:end,capacity:ordinary?size-2:size};
  }
  // Allocate largest first. Power-of-two blocks align automatically in a CIDR parent.
  function plan(parent,text) {
    const fields=text.split(/[,;\n]/).map(x=>x.trim());
    if(fields.length>40||fields.some(x=>!/^[1-9]\d{0,9}$/.test(x)||+x>4294967294))
      throw Error("Use 1 to 40 positive whole host counts, separated by commas.");
    let cursor=parent.base;
    const requests=fields.map((s,k)=>({id:k+1,need:+s})).sort((a,b)=>b.need-a.need);
    return requests.map(({id,need})=>{
      const bits=Math.max(2,Math.ceil(Math.log2(need+2)));
      if(cursor+2**bits>parent.end+1)throw Error("Group "+id+" needs a /"+(32-bits)+
        " block. Only "+count(parent.end+1-cursor)+" addresses remain. Try a shorter parent prefix or smaller groups.");
      const part=block(cursor,32-bits);
      cursor+=part.size;
      return {...part,id,need};
    });
  }
  function open({A,header,table}) {
    const $=id=>document.getElementById(id);
    const btn=(id,text,cls="")=>`<button type="button" id="${id}" class="mvb ${cls}">${text}</button>`;
    const range=b=>dotted(b.first)+(b.first===b.last?"":" – "+dotted(b.last));
    const network=b=>dotted(b.base)+"/"+b.p;
    $("stage20").innerHTML=header("Computer engineering  /  Networking","IPv4 subnetting",
      "Move the prefix boundary and see what happens to the address range.")+`
      <div id="ip21">
        <section class="panel20">
          <div class="ipEntry21">
            <label>IPv4 address<input id="ipAddress21" autocomplete="off" maxlength="24" inputmode="text" spellcheck="false" value="10.0.0.130"></label>
            <label>Prefix<input type="number" id="prefix21" min="0" max="32" value="25" step="1"></label>
            <label>Network bits<input type="range" id="maskRange21" min="0" max="32" step="1" value="25"></label>
          </div>
          <div class="row20" id="presets21">${[0,16,24,25,26,30,31,32].map(p=>btn("mask"+p,"/"+p)).join("")}</div>
          <div id="ipIssue21" role="alert"></div>
          <div id="ipBits21"></div>
        </section>
        <div class="split20" id="ipDetails21">
          <section class="panel20"><h2>Read the subnet</h2><div id="ipRows21"></div>
            <label>Is a second address in this block?<input id="peer21" value="10.0.0.45" maxlength="15" spellcheck="false"></label>
            <div id="peerResult21" class="reading21" role="status"></div>
          </section>
          <section class="panel20"><h2>How to solve it on paper</h2><ol class="steps21" id="reason21"></ol>
            <details class="prompt21"><summary>What changes from /24 to /25?</summary>
              <p>One host bit becomes a network bit. A 256-address block splits into two blocks of 128. The last octet of 10.0.0.130 starts with a 1 in binary, so it belongs to the upper half, from .128 to .255.</p>
            </details>
          </section>
        </div>
        <section class="panel20" id="plan21">
          <div class="over20">Design exercise</div><h2>Plan a network for several groups</h2>
          <p>Variable-length subnet masking (VLSM) gives each group a block that fits. Start with the largest group. Include any gateway in its host count. This exercise reserves a network and a broadcast address for every LAN.</p>
          <label><span id="parent21"></span><input id="needs21" value="50, 25, 10" maxlength="480" spellcheck="false"></label>
          <div id="planIssue21" role="status"></div><div id="alloc21"></div>${btn("planCSV21","Download plan CSV")}
        </section>
        <section class="panel20">
          <div class="over20">Practice</div><h2 id="exercise21"></h2>
          <div class="pair21"><label>Network address<input id="answerNet21" autocomplete="off" maxlength="15" placeholder="Four octets"></label>
          <label>Usable hosts<input id="answerHosts21" type="number" min="0" step="1"></label></div>
          ${btn("checkNet21","Check answer","primary")}${btn("hintNet21","Hint")}${btn("nextNet21","Next question")}
          <div id="checkMsg21" role="status"></div>
        </section>
        <p>Counts describe address blocks. Special-use addresses and local reservations can reduce availability. For more detail, see RFC 4632 on CIDR and RFC 3021 on point-to-point /31 links.</p>
      </div>`;
    let current, rows;
    function peer(){
      const box=$("peerResult21");
      try {
        const other=block(ip($("peer21").value),current.p);
        box.textContent=(current.base===other.base?"Same block. ":"Different block. ")+
          "The second address belongs to "+network(other)+".";
      }catch(e){box.textContent=e.message;}
    }
    const cols=["Group","Needed","Subnet","Mask","First host","Last host","Broadcast","Spare hosts"];
    function allocate() {
      $("planCSV21").hidden=true;
      $("alloc21").textContent="";
      $("parent21").textContent="Host counts in "+network(current);
      try {
        const parts=plan(current,$("needs21").value);
        rows=parts.map(b=>[b.id,b.need,network(b),dotted(b.mask),dotted(b.first),dotted(b.last),dotted(b.end),b.capacity-b.need]);
        $("alloc21").innerHTML=table(cols,rows);
        const remaining=current.end-parts.at(-1).end;
        $("planIssue21").textContent=count(remaining)+" unallocated addresses"+(remaining?" starting at "+dotted(current.end-remaining+1):"")+".";
        $("planCSV21").hidden=false;
      }catch(e){$("planIssue21").textContent=e.message;}
    }
    $("planCSV21").onclick=()=>A.download("subnet-plan.csv",[cols,...rows].map(row=>row.join(",")).join("\r\n"),"text/csv;charset=utf-8");
    function update() {
      let b;
      try {
        const raw=$("ipAddress21").value.trim(), cidr=raw.match(/^([\d.]+)\/(\d{1,2})$/);
        if(cidr) $("prefix21").value=cidr[2];
        b=block(ip(cidr?cidr[1]:raw),$("prefix21").valueAsNumber);
      }catch(e) {
        $("ipIssue21").textContent=e.message;
        for (const id of ["ipBits21","ipDetails21","plan21"])$(id).hidden=true;
        return;
      }
      current=b;
      $("maskRange21").value=b.p;
      for (const id of ["ipBits21","ipDetails21","plan21"])$(id).hidden=false;
      for (const button of $("presets21").children)button.setAttribute("aria-pressed",String(button.id==="mask"+b.p));
      $("ipIssue21").textContent="";
      const bits=octets(b.n).map((byte,k)=>{
        const bin=byte.toString(2).padStart(8,"0"),m=octets(b.mask)[k],r=octets(b.base)[k];
        return `<div><strong>${byte}</strong><div class="binary21">${[...bin].map((bit,i)=>`<span class="${k*8+i<b.p?"net21":"host21"}">${bit}</span>`).join("")}</div>
          <small>${byte} AND ${m} = ${r}</small></div>`;
      }).join("");
      $("ipBits21").innerHTML=`<div class="bitKey21"><b class="net21">${b.p} network bits</b><b class="host21">${b.h} host bits</b></div>
         <div class="octets21" dir="ltr" role="img" aria-label="${dotted(b.n)} in binary, ${b.n.toString(2).padStart(32,"0")}. First ${b.p} network bits.">${bits}</div>`;
      const kind=b.p===32?"Single host route":b.p===31?"Point-to-point link":b.n===b.base?"Network address":b.n===b.end?"Broadcast address":"Host address";
      $("ipRows21").innerHTML=table(["Property","Value"],[
        ["Network",network(b)],["Subnet mask",dotted(b.mask)],["Wildcard mask",dotted(b.size-1)],["Address count",count(b.size)],
        [b.p>=31?"Endpoints":"Usable hosts",count(b.capacity)],["Range in use",range(b)],["Broadcast",b.broadcast===null?"None":dotted(b.end)],["Your input",kind]
      ]);
      const index=Math.floor(b.p/8);
      const grouping=b.p===32?"Every bit is fixed. The network is the address itself.":
        `In octet ${index+1} the block size is 256 − ${octets(b.mask)[index]} = ${256-octets(b.mask)[index]}. Round ${octets(b.n)[index]} down to a multiple of that size to get ${octets(b.base)[index]}. Set any later octets to zero.`;
      const steps=[
        ["Count the host bits",`32 − ${b.p} = ${b.h}. A mask starts with ${b.p} ones followed by ${b.h} zeros, giving ${dotted(b.mask)}.`],
        ["Find the first address",grouping],
        ["Find the last address",`2^${b.h} = ${count(b.size)} addresses. Add ${count(b.size-1)} to ${dotted(b.base)} to reach ${dotted(b.end)}.`],
        ["Count usable addresses",b.p===32?"A /32 identifies a single address.":b.p===31?"On a /31 point-to-point link both addresses are endpoints. There is no directed broadcast.":`Reserve the first and last addresses. ${count(b.size)} − 2 = ${count(b.capacity)} potential hosts.`]
      ];
      $("reason21").innerHTML=steps.map(([a,c])=>`<li><b>${a}</b><div>${c}</div></li>`).join("");
      peer(); allocate();
    }
    for(const button of $("presets21").children)button.onclick=()=>{$("prefix21").value=button.id.slice(4);update();};
    $("ipAddress21").oninput=update;
    $("ipAddress21").onchange=e=>{
      // Do not remove the slash while a user is still typing a two-digit prefix.
      const m=e.target.value.trim().match(/^([\d.]+)\/(\d{1,2})$/);
      if(m){e.target.value=m[1]; $("prefix21").value=m[2];}
      update();
    };
    $("prefix21").oninput=update;
    $("maskRange21").oninput=e=>{$("prefix21").value=e.target.value;update();};
    $("peer21").oninput=peer;
    $("needs21").oninput=allocate;
    let challenge,round=0;
    function question(){
      const p=[26,27,20,29,23,28,18,30][round++%8];
      challenge=block(ip("10.0.0.0")+Math.floor(Math.random()*2**24),p);
      $("exercise21").textContent="Find the network and usable hosts for "+dotted(challenge.n)+"/"+p;
      $("answerHosts21").value=$("answerNet21").value=$("checkMsg21").textContent="";
    }
    $("nextNet21").onclick=question;
    $("hintNet21").onclick=()=>$("checkMsg21").textContent="Keep the first "+challenge.p+" bits. Zero out the last "+challenge.h+" bits. Subtract two from 2^"+challenge.h+" for the host count.";
    $("checkNet21").onclick=()=>{
      try {
        const net=ip($("answerNet21").value), n=$("answerHosts21").valueAsNumber;
        if(!Number.isInteger(n)||n<0)throw Error("Enter the host count as a whole number.");
        $("checkMsg21").textContent=(net===challenge.base?"Correct network. ":"Check the network boundary with mask "+dotted(challenge.mask)+". ")+
          (n===challenge.capacity?"Correct host count.":"Check the number of host bits and reserve two addresses.");
      }catch(e){$("checkMsg21").textContent=e.message;}
    };
    const prefix=A.state().v.prefix;
    if(Number.isInteger(prefix)&&prefix>=24&&prefix<=30){
      $("ipAddress21").value="192.0.2.0";$("prefix21").value=prefix;
    }
    update();question();
  }
  return {ip,dotted,block,plan,open};
})();
