globalThis.MV20 = (() => {
  const { dept, labs, byId } = Engineering;
  const $ = (id) => document.getElementById(id),
    fmt = (x) => (Math.abs(x) < 1e-12 ? "0" : String(+x.toPrecision(6))),
    esc = (x) => A.esc(x),
    labNow = () => byId[A.state().key];
  let A,
    locale = 0,
    selection = -1,
    current,
    values,
    cam,
    quiz,
    tick,
    grades = {},
    plan;
  const translations = {
    "Engineering labs": ["انجینئرنگ لیبز", "Laboratorios", "مختبرات الهندسة"],
    Departments: ["شعبہ جات", "Departamentos", "الأقسام"],
    "Learning path": ["تعلیمی راستہ", "Plan de estudio", "مسار التعلم"],
    "Formula sheets": ["فارمولا شیٹس", "Formularios", "أوراق الصيغ"],
    "My learning": ["میری تعلیم", "Mi progreso", "تقدمي"],
    "Graph studio": ["گراف اسٹوڈیو", "Gráficas", "الرسوم البيانية"],
    "Step solver": ["مرحلہ وار حل", "Solución paso a paso", "الحل بالخطوات"],
    Calculator: ["کیلکولیٹر", "Calculadora", "الحاسبة"],
    Classroom: ["کلاس روم", "Aula", "الفصل"],
    "Account & backups": ["اکاؤنٹ اور بیک اپ", "Cuenta y copias", "الحساب والنسخ"],
    Notebook: ["نوٹ بک", "Cuaderno", "دفتر الملاحظات"],
    "Practice & exams": ["مشق اور امتحان", "Prácticas y exámenes", "التدريب والاختبارات"],
    "Saved work": ["محفوظ کام", "Trabajo guardado", "العمل المحفوظ"],
    Courses: ["کورسز", "Cursos", "الدورات"],
    "Study tools": ["تعلیمی اوزار", "Herramientas", "أدوات التعلم"],
    "Send feedback": ["رائے دیں", "Comentarios", "إرسال تعليق"],
    Settings: ["ترتیبات", "Ajustes", "الإعدادات"],
    "Study tutor": ["استاد", "Tutor", "المعلم"],
    "Find a lab": ["لیب تلاش کریں", "Buscar laboratorio", "ابحث عن مختبر"],
    "Open lab": ["لیب کھولیں", "Abrir laboratorio", "افتح المختبر"],
    "Run experiment": ["تجربہ کریں", "Experimentar", "ابدأ التجربة"],
    "All departments": ["تمام شعبے", "Todos los departamentos", "كل الأقسام"],
    Controls: ["کنٹرول", "Controles", "أدوات التحكم"],
    Parameters: ["متغیرات", "Parámetros", "المتغيرات"],
    Reset: ["دوبارہ", "Reiniciar", "إعادة ضبط"],
    Learn: ["سیکھیں", "Aprender", "تعلم"],
    Play: ["شروع", "Iniciar", "تشغيل"],
    Pause: ["رکیں", "Pausa", "توقف"],
    "Lab report": ["لیب رپورٹ", "Informe", "تقرير المختبر"],
    "Check answer": ["جواب چیک کریں", "Comprobar", "تحقق"],
    Beginner: ["ابتدائی", "Básico", "مبتدئ"],
    Intermediate: ["درمیانی", "Intermedio", "متوسط"],
    Advanced: ["اعلیٰ", "Avanzado", "متقدم"],
    Physics: ["طبیعیات", "Física", "الفيزياء"],
    "Computer science": ["کمپیوٹر سائنس", "Informática", "علوم الحاسوب"],
    "Machine learning": ["مشین لرننگ", "Aprendizaje automático", "تعلم الآلة"],
    Algorithms: ["الگورتھم", "Algoritmos", "الخوارزميات"],
    "Check your input": ["اپنا اندراج چیک کریں", "Revisa los datos", "تحقق من الإدخال"],
    Close: ["بند کریں", "Cerrar", "إغلاق"],
    Calculate: ["حساب کریں", "Calcular", "احسب"],
    Clear: ["صاف کریں", "Borrar", "مسح"],
    Solve: ["حل", "Resolver", "حل"],
    "Math keyboard": ["ریاضی کی بورڈ", "Teclado matemático", "لوحة الرياضيات"],
    Workspace: ["کام کی جگہ", "Espacio de trabajo", "مساحة العمل"],
    Search: ["تلاش", "Buscar", "بحث"],
    "Lab guide": ["لیب گائیڈ", "Guía", "دليل المختبر"],
  };
  dept.forEach(([name, , col, ...t]) => (translations[name] = t));
  let translationPending = false;
  function localized(x) {
    return translations[x]?.[locale - 1] || x;
  }
  function translate() {
    if (!locale) return;
    const rtl = locale === 1 || locale === 3;
    for (let elem of document.querySelectorAll("#rail,#top,#popup,#stage20,#calc20,#controls14,.mcard")) {
      const w = document.createTreeWalker(elem, NodeFilter.SHOW_TEXT);
      let t;
      while ((t = w.nextNode())) {
        if (t.parentElement.closest("svg,textarea,option,math,code,pre")) continue;
        const s = t.data.trim(),
          newText = localized(s);
        if (s && s !== newText) {
          t.data = t.data.replace(s, newText);
          t.parentElement.dir = rtl ? "rtl" : "ltr";
          t.parentElement.lang = ["en", "ur", "es", "ar"][locale];
        }
      }
      for (const e of elem.querySelectorAll("[title],[aria-label]"))
        for (let a of ["title", "aria-label"])
          if (e.hasAttribute(a)) e.setAttribute(a, localized(e.getAttribute(a)));
    }
  }
  const b = (id, label, cls = "", title = "") =>
    '<button type="button" data-op="' +
    esc(id) +
    '" class="mvb ' +
    cls +
    '" ' +
    (title ? 'title="' + esc(title) + '" aria-label="' + esc(title) + '"' : "") +
    ">" +
    label +
    "</button>";
  const link = (id, label, cls = "") => A.btn("go:" + id, label, "", cls);
  const navLink = (id, title, icon) => A.btn("go:" + id, title, icon, A.state().key === id ? "selected" : "");
  const header = (eyebrow, title, sub = "") =>
    '<div class="section20"><div><div class="over20">' +
    eyebrow +
    "</div><h1>" +
    title +
    "</h1><p>" +
    sub +
    "</p></div></div>";
  const model = (l, view = {}, mini = true) => Scene20(l, l.defaults, view, mini);
  function attach(api) {
    A = api;
    locale = +A.read("locale", 0);
    if (![1, 2, 3].includes(locale)) locale = 0;
    grades = A.read("mastery20", {});
    plan = +A.read("plan20", 7);
    if (!dept[plan]) plan = 7;
    const register = (key, name, guide, priv = true) => {
      A.reg(
        key,
        name,
        A.graphGroup,
        () => {},
        guide,
        "نتیجہ دیکھنے کے لیے ایک وقت میں صرف ایک قدر تبدیل کریں۔",
      );
      Object.assign(A.labs[key], { modern: true, private: priv });
    };
    register("departments", "Engineering labs", "Choose a discipline, then open an experiment.");
    register("roadmap", "Learning path", "Choose a department and solve a new question at each level.");
    register("sheets", "Formula sheets", "Download the equations and the units for an entire department.");
    register("classroom", "Classroom", "Share a lab challenge and review submitted work.");
    register("account", "Account & backups", "Back up your work before switching browsers.");
    for (const l of labs) {
      register(l.id, l.title, l.note, false);
      A.labs[l.id].tags = [...dept[l.d], l.formula, l.prior, l.note].join(" ");
    }
    Calc20.setup(A);
    Campus20.init(A, { draw: show, link, labNow, context });
    if (locale) {
      if (locale === 1 || locale === 3) $("rail").dir = "rtl";
      new MutationObserver(() => {
        if (!translationPending) {
          translationPending = true;
          requestAnimationFrame(() => {
            translate();
            translationPending = false;
          });
        }
      }).observe($("shell"), { subtree: true, childList: true });
    }
    $("work").addEventListener("click", (e) => {
      const op = e.target.closest("[data-op]")?.dataset.op;
      if (op) operate(op);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") exitFocus();
      if (e.altKey && e.key.toLowerCase() === "c") {
        e.preventDefault();
        Calc20.open();
      }
    });
  }
  function nav() {
    return (
      navLink("departments", "Engineering labs", "cube") +
      A.btn("calc20", "Calculator", "solve") +
      navLink("roadmap", "Learning path", "bars") +
      navLink("sheets", "Formula sheets", "book") +
      navLink("classroom", "Classroom", "quiz")
    );
  }
  function bottom() {
    return A.btn("tutor20", "Study tutor", "book") + navLink("account", "Account & backups", "dash");
  }
  function tools() {
    return (
      A.btn("calc20", "<span>Calculator</span>", "solve", "calcTop", "Calculator") +
      A.tool("tutor20", "chat", "Study tutor")
    );
  }
  function command(cmd) {
    if (cmd === "calc20") {
      document.body.classList.remove("drawer");
      Calc20.open();
      return true;
    }
    if (cmd === "tutor20") {
      document.body.classList.remove("drawer");
      Campus20.tutor();
      return true;
    }
    if (cmd === "save" && A.state().lab.private) {
      A.go("account");
      return true;
    }
    if (cmd === "export" && labNow()) {
      report();
      return true;
    }
    if (cmd === "lang" && A.state().lab.modern) {
      A.go("account");
      return true;
    }
    return false;
  }
  function before() {
    if (A.state().key === "departments") {
      const val = new URLSearchParams(location.hash.split("?")[1] || "").get("d");
      selection = val !== null && dept[+val] ? +val : -1;
    }
    stop();
    exitFocus();
    Calc20.close();
    current = null;
    quiz = null;
    $("work").classList.remove("platform20");
    $("work").removeAttribute("data-key");
  }
  function after() {
    const st = A.state();
    if (st.lab.private)
      for (let type of ["share", "save", "export"])
        $("top").querySelector("[data-do=" + type + "]").hidden = true;
    if (st.lab.modern) {
      const lang = $("top").querySelector("[data-do=lang]");
      lang.title = "Language & account";
      lang.setAttribute("aria-label", lang.title);
    }
    if (!st.lab.modern && st.key === "home") {
      const extra = document.createElement("div");
      extra.className = "mcard";
      extra.innerHTML =
        "<h3>Engineering progress</h3><p>" +
        labs.reduce((n, l) => n + level(l), 0) +
        " of 96 level checks completed</p>" +
        link("roadmap", "Learning path", "primary") +
        link("classroom", "Classroom");
      $("canvas14")?.prepend(extra);
    }
    const title = $("rail").querySelector(".mbrand");
    if (!title.querySelector("small")) title.insertAdjacentHTML("beforeend", "<small>20</small>");
    translate();
  }
  function show() {
    const root = $("work"),
      { key } = A.state();
    root.className = "wide platform20";
    root.innerHTML = '<div id="stage20"></div>';
    root.scrollTop = 0;
    if (key === "departments") catalog();
    else if (key === "roadmap") roadmap();
    else if (key === "sheets") sheets();
    else if (labNow()) labpage(labNow());
    else Campus20.display(key);
  }
  function choices(value) {
    return (
      '<div class="tabs20">' +
      [-1, 0, 1, 2, 3, 4, 5, 6, 7]
        .map((i) => b("choose/" + i, i < 0 ? "All departments" : dept[i][1], i === value ? "picked20" : ""))
        .join("") +
      "</div>"
    );
  }
  function catalog() {
    const stage = $("stage20");
    stage.innerHTML =
      header(
        "MathVerse  /  Lab library",
        "Engineering labs",
        "8 departments &nbsp;·&nbsp; 32 interactive experiments",
      ) +
      (selection < 0
        ? '<section class="hero20"><div class="heroCopy"><div class="over20"><i></i> Featured experiment &nbsp; / &nbsp; Robotics</div><h2>Robotic arm</h2><p>Set the joint angles and predict where the gripper will land. Compare your answer with the live 3D model.</p><div>' +
          link("arm", "Open lab " + A.ic("next"), "primary") +
          link("roadmap", "Learning path") +
          '</div></div><div id="hero20" aria-label="Robotic arm. Drag to rotate or use arrow keys." tabindex="0" role="group"></div><span class="orbitHint">↔ &nbsp; Drag to orbit</span></section>'
        : "") +
      '<div class="section20"><h2>' +
      (selection < 0 ? "Departments" : localized(dept[selection][0])) +
      "</h2>" +
      (selection < 0 ? b("browse", "All 32 labs " + A.ic("next")) : b("choose/-1", "All departments")) +
      "</div>" +
      (selection < 0
        ? '<div class="deptGrid">' +
          dept
            .map(([name, label, color], d) => {
              const list = labs.filter((l) => l.d === d);
              let l = list[0],
                n = list.filter((l) => grades[l.id]?.length).length;
              return (
                '<button data-op="choose/' +
                d +
                '" class="dept20" style="--color20:' +
                color +
                '"><div class="thumb20">' +
                model(l, { zoom: 0.99 }) +
                "<span>0" +
                (d + 1) +
                '</span></div><div class="deptLabel"><strong>' +
                localized(name) +
                "</strong><div><small>4 labs" +
                (n ? " · " + n + " started" : "") +
                "</small>" +
                A.ic("next") +
                "</div></div></button>"
              );
            })
            .join("") +
          "</div>"
        : choices(selection) + cards(labs.filter((l) => l.d === selection))) +
      '<section id="all20" class="section20"><h2>' +
      (selection < 0 ? "All experiments" : "Continue learning") +
      "</h2>" +
      link("sheets", "Formula sheets") +
      "</section>" +
      (selection < 0 ? cards(labs) : cards(labs.filter((l) => l.d === (selection + 1) % 8)));
    if ($("hero20")) {
      const arm = byId.arm,
        view = { yaw: -0.59, pitch: 0.36, zoom: 1.14 };
      const paint = () => {
        $("hero20").innerHTML = model(arm, view, false);
      };
      paint();
      wireOrbit($("hero20"), view, paint);
    }
  }
  function cards(items) {
    return (
      '<div class="catalogList">' +
      items
        .map(
          (l) =>
            '<button data-do="go:' +
            l.id +
            '" class="listing20" style="--color20:' +
            dept[l.d][2] +
            '"><span>' +
            dept[l.d][1] +
            "</span><strong>" +
            l.title +
            "</strong><small>" +
            l.prior +
            "</small>" +
            A.ic("next") +
            "</button>",
        )
        .join("") +
      "</div>"
    );
  }
  function wireOrbit(el, view, paint) {
    const active = new Map();
    let dist = 0,
      frame = 0;
    const refresh = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          if (el.isConnected) paint();
        });
    };
    const zoom = (f) => (view.zoom = Math.max(0.28, Math.min(3.5, view.zoom * f)));
    const rot = (x, y) => {
      view.yaw += x;
      view.pitch = Math.max(-1.43, Math.min(1.43, view.pitch + y));
    };
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId);
      active.set(e.pointerId, [e.clientX, e.clientY]);
      dist = 0;
    };
    el.onpointermove = (e) => {
      let q = active.get(e.pointerId);
      if (!q) return;
      active.set(e.pointerId, [e.clientX, e.clientY]);
      if (active.size > 1) {
        const [a, b] = [...active.values()],
          d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (dist) zoom(d / dist);
        dist = d;
      } else rot((e.clientX - q[0]) * 0.011, (e.clientY - q[1]) * 0.011);
      refresh();
    };
    el.onpointerup = el.onpointercancel = (e) => {
      active.delete(e.pointerId);
      dist = 0;
    };
    el.onkeydown = (e) => {
      const key = e.key;
      if (!["ArrowUp", "ArrowDown", "ArrowRight", "ArrowLeft", "+", "=", "-"].includes(key)) return;
      e.preventDefault();
      rot(
        key === "ArrowLeft" ? -0.16 : key === "ArrowRight" ? 0.16 : 0,
        key === "ArrowDown" ? 0.16 : key === "ArrowUp" ? -0.16 : 0,
      );
      if (key.length === 1) zoom(key === "-" ? 0.89 : 1.12);
      refresh();
    };
    if (el.id === "scene20")
      el.onwheel = (e) => {
        e.preventDefault();
        zoom(Math.exp(-e.deltaY * 0.001));
        refresh();
      };
  }
  function level(l) {
    return grades[l.id]?.length || 0;
  }
  const levels = ["Beginner", "Intermediate", "Advanced"];
  function roadmap() {
    const list = labs.filter((l) => l.d === plan),
      done = list.reduce((t, l) => t + level(l), 0);
    let next = list.find((l) => level(l) < 3);
    $("stage20").innerHTML =
      header(
        "Personal study plan",
        "Learning path",
        "Select your department. New problems adapt to your completed challenges.",
      ) +
      choices(plan).replace(/<button[^>]*choose\/-1[^>]*>.*?<\/button>/, "") +
      '<section class="panel20"><div class="over20">' +
      localized(dept[plan][0]) +
      "</div><h2>" +
      done +
      ' of 12 challenges completed</h2><progress value="' +
      done +
      '" max="12"></progress><p>' +
      (next
        ? "Next up · " + next.title + " / " + levels[level(next)]
        : "Path completed. Revisit any lab for a new problem.") +
      "</p>" +
      link(next?.id || list[0].id, next ? "Continue" : "Review", "primary") +
      " " +
      link("sheets", "Formula sheets") +
      " " +
      link("exam", "Foundation exams") +
      "</section>" +
      list
        .map(
          (l, i) =>
            '<div class="path20"><span>0' +
            (i + 1) +
            "</span><div><h2>" +
            l.title +
            "</h2><p>Prerequisite · " +
            l.prior +
            "</p><small>" +
            levels.map((s, i) => (grades[l.id]?.includes(i) ? "✓ " : "○ ") + localized(s)).join(" &nbsp; ") +
            "</small></div>" +
            link(l.id, "Open lab") +
            "</div>",
        )
        .join("");
  }
  function sheets() {
    let list = selection < 0 ? labs : labs.filter((l) => l.d === selection);
    $("stage20").innerHTML =
      header(
        "Reference library",
        "Formula sheets",
        "Equations, assumptions and input units for the department experiments.",
      ) +
      choices(selection) +
      '<div class="row20">' +
      b("formulas", "Download sheet", "primary") +
      b("print", "Print / PDF") +
      '</div><div class="split20">' +
      list
        .map(
          (l) =>
            '<section class="panel20"><small>' +
            localized(dept[l.d][0]) +
            "</small><h2>" +
            l.title +
            '</h2><div class="formula20">' +
            l.formula +
            "</div><p>" +
            l.inputs.map(([name, u]) => name + (u ? " (" + u + ")" : "")).join(" · ") +
            "</p><p>" +
            l.note +
            "</p>" +
            link(l.id, "Open lab") +
            "</section>",
        )
        .join("") +
      "</div>";
  }
  function labpage(l) {
    stop();
    current = l;
    const { v } = A.state();
    plan = l.d;
    A.write("plan20", plan);
    values = l.inputs.map(([name, u, init, min, max, step], i) =>
      typeof v["p" + i] === "number" && v["p" + i] >= min && v["p" + i] <= max
        ? +(min + Math.round((v["p" + i] - min) / step) * step).toFixed(8)
        : init,
    );
    cam = {
      yaw: Number.isFinite(v.yaw) ? v.yaw : -0.53,
      pitch: Number.isFinite(v.pitch) ? v.pitch : 0.36,
      zoom: Math.min(3, Math.max(0.3, +v.zoom || 1)),
    };
    const list = labs.filter((t) => t.d === l.d);
    const next = list[(list.indexOf(l) + 1) % list.length];
    $("stage20").innerHTML =
      '<div class="row20">' +
      b("choose/" + l.d, "‹ &nbsp; " + localized(dept[l.d][0])) +
      link("roadmap", "Learning path") +
      b("report", "Lab report " + A.ic("download")) +
      "</div>" +
      '<div class="labgrid20"><div class="labmain20"><section class="labview20"><div class="viewcap20"><i></i> <strong>' +
      l.title +
      '</strong><small>3D model</small></div><div id="scene20" role="group" tabindex="0" aria-label="Drag or use arrow keys to orbit the 3D model. Plus and minus zoom."></div><div class="viewfoot20"><small>Drag to orbit · Pinch to zoom</small>' +
      b("out", "−", "", "Zoom out") +
      b("in", "+", "", "Zoom in") +
      b("camera", A.ic("reset"), "", "Reset camera") +
      b("focus", A.ic("focus"), "", "Full screen") +
      '</div></section><div id="meters20" class="metrics14"></div></div>' +
      '<section class="panel20 control20"><div class="section20"><h2>Parameters</h2>' +
      b("reset", "Reset") +
      "</div>" +
      l.inputs
        .map(
          ([n, u, d, min, max, step], i) =>
            '<div class="param20"><label for="pn' +
            i +
            '">' +
            n +
            " <small>" +
            u +
            '</small></label><input type="number" min="' +
            min +
            '" max="' +
            max +
            '" step="' +
            step +
            '" id="pn' +
            i +
            '"><input aria-label="' +
            n +
            ' slider" type="range" id="pr' +
            i +
            '" min="' +
            min +
            '" max="' +
            max +
            '" step="' +
            step +
            '"></div>',
        )
        .join("") +
      '<div class="row20">' +
      b("sweep", A.ic("play") + " Play", "primary") +
      b("record", "Record trial") +
      "</div><p>Play sweeps " +
      l.inputs[0][0].toLowerCase() +
      ". Geometry is illustrative. Use the readings for measurements.</p>" +
      b("send", "Send result to calculator") +
      "</section></div>" +
      '<div class="split20"><section class="panel20"><h2>Lab guide</h2><div class="formula20">' +
      l.formula +
      "</div><p>" +
      l.note +
      "</p><p><b>Experiment</b> Predict the change in " +
      l.outputs[0][0].toLowerCase() +
      " when " +
      l.inputs[0][0].toLowerCase() +
      " increases. Record two trials and explain the difference.</p>" +
      b("tutor", "Study tutor") +
      " " +
      link("sheets", "Formula sheets") +
      "</section>" +
      '<section class="panel20"><h2>' +
      l.outputs[0][0] +
      " vs " +
      l.inputs[0][0].toLowerCase() +
      '</h2><div id="chart20"></div><details><summary>View sample table</summary><div id="data20"></div></details></section></div>' +
      '<section class="panel20"><h2>Observations</h2><div id="record20"></div><label>Prediction and conclusion<textarea rows="3" id="reflection20" maxlength="1600">' +
      esc(A.read("reflections20", {})[l.id] || "") +
      '</textarea></label><div class="row20">' +
      b("report", "Download lab report") +
      b("clearRecords", "Clear trials") +
      "</div></section>" +
      '<section class="panel20" id="quiz20"></section><div class="row20">' +
      link(next.id, "Next lab · " + next.title, "primary") +
      link("classroom", "Classroom") +
      "</div>";
    for (let i = 0; i < 3; i++) {
      const f = $("pn" + i),
        r = $("pr" + i);
      f.onchange = () => {
        stop();
        if (!f.checkValidity() || f.value === "") {
          f.value = values[i];
          A.toast("Choose " + f.min + " to " + f.max + " in steps of " + f.step);
          return;
        }
        values[i] = +f.value;
        update();
      };
      f.onkeydown = (e) => {
        if (e.key === "Enter") f.blur();
      };
      r.oninput = () => {
        stop();
        values[i] = +r.value;
        update();
      };
    }
    $("reflection20").oninput = (e) =>
      A.write("reflections20", { ...A.read("reflections20", {}), [l.id]: e.target.value });
    wireOrbit($("scene20"), cam, paint);
    update();
    records();
    challenge(
      Math.max(
        0,
        levels.findIndex((_, i) => !grades[l.id]?.includes(i)),
      ),
    );
  }
  function paint() {
    Object.assign(A.state().v, cam);
    $("scene20").innerHTML = Scene20(current, values, cam, A.state().lite);
  }
  function measurements(l, params) {
    const m = l.run(...params);
    return l.outputs.map(([name, u], i) => [name, fmt(m[i]) + " " + u]);
  }
  function context() {
    const st = A.state(),
      l = labNow();
    return l
      ? [
          l.title,
          l.formula,
          l.inputs.map(([n, u], i) => n + " = " + values[i] + " " + u).join(", "),
          ...measurements(l, values).map((q) => q.join(" = ")),
          l.note,
        ].join("\n")
      : st.lab.title + "\n" + st.lab.guide + (st.key === "studio" ? "\n" + $("expr14").value : "");
  }
  function update() {
    const l = current;
    values.forEach((v, i) => {
      $("pr" + i).value = $("pn" + i).value = v;
      A.state().v["p" + i] = v;
    });
    paint();
    $("meters20").innerHTML = measurements(l, values)
      .map(([label, q]) => "<div><small>" + label + "</small><strong>" + q + "</strong></div>")
      .join("");
    const [label, u, , lo, hi, step] = l.inputs[0];
    const count = Math.min(240, Math.round((hi - lo) / step)),
      xs = Array.from({ length: count + 1 }, (_, i) => lo + ((hi - lo) * i) / count),
      ys = xs.map((x) => l.run(x, values[1], values[2])[0]),
      a = Math.min(...ys),
      b = Math.max(...ys);
    const x = (v) => 62 + (398 * (v - lo)) / (hi - lo),
      y = (v) => (b === a ? 88 : 153 - (130 * (v - a)) / (b - a));
    const points = ys.map((v, i) => x(xs[i]) + "," + y(v)).join(" ");
    $("chart20").innerHTML =
      '<svg role="img" aria-label="Sweep from ' +
      lo +
      " to " +
      hi +
      " " +
      u +
      '" viewBox="0 0 480 200"><g stroke="currentColor" opacity=".19">' +
      [23, 55.5, 88, 120.5, 153].map((y) => '<path d="M62 ' + y + 'h398"/>').join("") +
      '</g><polyline fill="none" stroke="var(--accent)" stroke-width="2.5" points="' +
      points +
      '"/><circle cx="' +
      x(values[0]) +
      '" cy="' +
      y(l.run(...values)[0]) +
      '" r="5" fill="#ffa450"/><g font-size="12" fill="currentColor"><text x="1" y="26">' +
      fmt(b) +
      '</text><text x="1" y="156">' +
      fmt(a) +
      '</text><text x="62" y="178">' +
      lo +
      '</text><text x="460" text-anchor="end" y="178">' +
      hi +
      '</text><text x="260" y="191" text-anchor="middle">' +
      label +
      " " +
      u +
      "</text></g></svg>";
    $("data20").innerHTML = table(
      [label + " " + u, l.outputs[0].join(" ")],
      xs.map((n, i) => [fmt(n), fmt(ys[i])]).filter((_, i) => i === count || i % Math.ceil(count / 10) === 0),
    );
  }
  const table = (labels, rows) =>
    '<div class="table20"><table><thead><tr>' +
    labels.map((n) => "<th>" + esc(n) + "</th>").join("") +
    "</tr></thead><tbody>" +
    rows.map((row) => "<tr>" + row.map((q) => "<td>" + esc(q) + "</td>").join("") + "</tr>").join("") +
    "</tbody></table></div>";
  function records() {
    let samples = A.read("records20", {})[current.id] || [];
    $("record20").innerHTML = samples.length
      ? table(
          [...current.inputs, ...current.outputs].map(([n, u]) => n + " " + u),
          samples.map((row) => [...row, ...current.run(...row)].map(fmt)),
        )
      : "<p>Record up to 12 settings to compare measurements here.</p>";
  }
  function report() {
    const l = current;
    const title = "MathVerse 20 · " + l.title;
    const html =
      '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
      title +
      "</title><style>body{max-width:800px;margin:auto;padding:24px;font:15px/1.6 system-ui;color:#123}svg{width:48%;vertical-align:middle;--accent:#008578}svg:first-of-type{background:#102035}pre{white-space:pre-wrap;font:inherit}table{width:100%;border-collapse:collapse;font-size:12px}th,td{text-align:left;padding:5px;border-bottom:1px solid #cad7df}.table20{overflow:auto}h1{letter-spacing:-1px}h2{color:#006963} @media print{button{display:none}*{print-color-adjust:exact}}</style><body><b>MATHVERSE 20 / " +
      dept[l.d][0].toUpperCase() +
      "</b><h1>" +
      l.title +
      "</h1>" +
      new Date().toLocaleDateString() +
      " · Save as PDF with the Print command<h2>Model and sweep</h2>" +
      $("scene20").innerHTML +
      $("chart20").innerHTML +
      "<h2>Inputs and calculations</h2><pre>" +
      esc(context()) +
      "</pre><h2>Recorded trials</h2>" +
      $("record20").innerHTML +
      "<h2>Observation and conclusion</h2><pre>" +
      esc($("reflection20").value || "No observation recorded.") +
      "</pre><h2>Advanced exercise reflection</h2><pre>" +
      esc(A.read("explanations20", {})[l.id] || "No explanation recorded.") +
      "</pre><small>Idealized teaching model. Geometry is illustrative.</small></body></html>";
    A.download(l.id + "-lab-report.html", html, "text/html");
  }
  function challenge(d) {
    const l = current;
    let params = l.defaults.slice();
    for (let i = 0; i <= d; i++) {
      let [, , init, min, max, step] = l.inputs[i],
        n = Math.round((max - min) / step);
      params[i] = +(min + Math.floor(Math.random() * (n + 1)) * step).toFixed(8);
    }
    let idx = d === 0 ? 0 : d === 1 ? 1 : 2;
    const result = l.run(...params);
    quiz = { d, params, idx, result };
    const labels = l.outputs[idx];
    $("quiz20").innerHTML =
      '<div class="over20">Practice / ' +
      level(l) +
      ' of 3 levels</div><h2>Check your understanding</h2><div class="tabs20">' +
      levels.map((t, i) => b("level/" + i, t, i === d ? "picked20" : "")).join("") +
      "</div><p>" +
      params.map((v, i) => l.inputs[i][0] + " = " + v + " " + l.inputs[i][1]).join(" · ") +
      "</p><label>Find " +
      labels[0].toLowerCase() +
      " " +
      (labels[1] ? "(" + labels[1] + ")" : "") +
      '<input id="guess20" placeholder="Number in the requested unit" inputmode="decimal"></label>' +
      (d === 2 ? '<label>Explain your approach<textarea rows="2" id="explain20"></textarea></label>' : "") +
      '<div class="row20">' +
      b("check", "Check answer", "primary") +
      b("hint", "Hint") +
      b("fresh", "New question") +
      '</div><div id="feedback20" role="status"></div>';
    $("guess20").onkeydown = (e) => {
      if (e.key === "Enter") operate("check");
    };
  }
  function check() {
    const l = current,
      { params, d, idx, result } = quiz,
      expected = result[idx],
      input = $("guess20").value.trim().replace(",", "."),
      el = $("feedback20");
    if (d === 2 && $("explain20").value.trim().length < 8) {
      el.textContent = "Include a short explanation for your own review. Only the number is graded.";
      return;
    }
    const raw = input.match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(.*)$/i);
    if (!raw) {
      el.textContent = "Enter a number. You may include its unit.";
      return;
    }
    let n = +raw[1],
      u = l.outputs[idx][1];
    if (raw[2] && raw[2] !== u) {
      try {
        n = math.unit(n, Calc20.clean(raw[2])).toNumber(Calc20.clean(u));
      } catch {
        el.textContent = "Check the requested unit: " + u;
        return;
      }
    }
    if (Math.abs(n - expected) <= Math.max(1e-7, 0.005 * Math.abs(expected))) {
      grades[l.id] = [...new Set([...(grades[l.id] || []), d])];
      A.write("mastery20", grades);
      $("quiz20").querySelector(".over20").textContent = "Practice / " + level(l) + " of 3 levels";
      if (d === 2)
        A.write("explanations20", {
          ...A.read("explanations20", {}),
          [l.id]: $("explain20").value.slice(0, 1200),
        });
      el.innerHTML =
        "<p>Correct · " +
        fmt(expected) +
        " " +
        u +
        "</p>" +
        b("level/" + ((d + 1) % 3), d === 2 ? "Practice again" : "Next level") +
        link("roadmap", "View progress");
    } else
      el.innerHTML =
        "<p>Check the units and rounding. Use at least three significant figures.</p>" +
        b("load", "Load these values in the model");
  }
  function stop() {
    clearInterval(tick);
    tick = 0;
    const btn = document.querySelector('[data-op="sweep"]');
    if (btn) btn.textContent = "Play";
  }
  function exitFocus() {
    document.body.classList.remove("focus20");
    if (document.fullscreenElement?.id === "stage20") document.exitFullscreen?.().catch(() => {});
  }
  function operate(op) {
    const [name, arg] = op.split("/"),
      key = A.state().key;
    if (name === "choose") {
      if (key === "roadmap") {
        plan = +arg;
        A.write("plan20", plan);
        show();
        return;
      }
      selection = +arg;
      if (key !== "sheets") A.go("departments" + (selection < 0 ? "" : "?d=" + selection));
      else show();
      return;
    }
    if (name === "browse") {
      $("all20").scrollIntoView();
      return;
    }
    if (name === "formulas") {
      A.download(
        "MathVerse-formulas.txt",
        labs
          .filter((l) => selection < 0 || l.d === selection)
          .map((l) =>
            [
              dept[l.d][0] + " / " + l.title,
              l.formula,
              l.inputs.map(([n, u]) => n + " " + u).join(" · "),
              l.note,
            ].join("\n"),
          )
          .join("\n\n"),
      );
      return;
    }
    if (name === "print") {
      window.print();
      return;
    }
    const l = current;
    if (!l) return;
    switch (name) {
      case "in":
      case "out":
        cam.zoom = Math.max(0.28, Math.min(3.5, cam.zoom * (name === "in" ? 1.17 : 0.85)));
        paint();
        break;
      case "camera":
        Object.assign(cam, { yaw: -0.53, pitch: 0.36, zoom: 1 });
        paint();
        break;
      case "focus":
        if (document.body.classList.contains("focus20")) exitFocus();
        else {
          document.body.classList.add("focus20");
          $("stage20")
            .requestFullscreen?.()
            .catch(() => {});
        }
        break;
      case "send": {
        const unit = l.outputs[0][1],
          value = fmt(l.run(...values)[0]);
        let text = value;
        if (unit) {
          try {
            Calc20.safe(value + " " + unit);
            text += " " + unit;
          } catch {}
        }
        Calc20.open(false, text, "Basic");
        break;
      }
      case "tutor":
        Campus20.tutor();
        break;
      case "report":
        report();
        break;
      case "reset":
        stop();
        values = l.defaults.slice();
        operate("camera");
        update();
        break;
      case "record":
      case "clearRecords": {
        const d = A.read("records20", {});
        if (name === "clearRecords" && !confirm("Clear the recorded trials for this lab?")) return;
        d[l.id] = name === "record" ? [...(d[l.id] || []), values.slice()].slice(-12) : [];
        if (A.write("records20", d)) {
          records();
          A.toast(name === "record" ? "Trial recorded" : "Trials cleared");
        }
        break;
      }
      case "sweep":
        if (tick) {
          stop();
          return;
        }
        document.querySelector('[data-op="sweep"]').textContent = "Pause";
        tick = setInterval(() => {
          let [, , , lo, hi, step] = l.inputs[0];
          values[0] =
            values[0] >= hi
              ? lo
              : Math.min(hi, +(values[0] + step * Math.max(1, Math.round((hi - lo) / step / 80))).toFixed(9));
          update();
        }, 110);
        break;
      case "level":
        challenge(+arg);
        break;
      case "fresh":
        challenge(quiz.d);
        break;
      case "hint":
        $("feedback20").textContent = l.formula + " · " + l.note;
        break;
      case "load":
        stop();
        values = quiz.params.slice();
        update();
        $("scene20").scrollIntoView({ block: "center" });
        break;
      case "check":
        check();
        break;
    }
  }
  return {
    attach,
    before,
    after,
    nav,
    bottom,
    tools,
    command,
    show,
    localized,
    keyboard: () => Calc20.open(true),
  };
})();
