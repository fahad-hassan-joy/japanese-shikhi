(function () {
  var $ = function (s) { return document.querySelector(s); };
  var D = window.JAPANESE_SHIKHI_DATA;
  if (!D) {
    $("#out").innerHTML = '<div class="nt">ডেটা লোড হয়নি। <code>js/data-n5.js</code> ফাইলটি যাচাই করুন।</div>';
    return;
  }

  var out = $("#out"), ST = D.N5, ct, cur = 0, run = 0;
  var S = { rd: {}, kn: {}, bs: {}, k2: {}, b2: {}, ch: {}, mk: {} };
  try { S = Object.assign(S, JSON.parse(localStorage.getItem("ns") || "{}")); } catch (e) {}
  function save() { try { localStorage.setItem("ns", JSON.stringify(S)); } catch (e) {} }
  function shuf(a) { return a.slice().sort(function () { return Math.random() - .5; }); }
  function say(t, cb) {
    try {
      if (!cb) run++;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(t);
      u.lang = "ja-JP";
      u.rate = .8;
      if (cb) u.onend = cb;
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  function kc(i) { var n = 0; ST[i].v.forEach(function (x, k) { if (S.kn[i + "-" + k]) n++; }); return n; }

  function home() {
    run++;
    try { speechSynthesis.cancel(); } catch (e) {}
    setTab("home");
    var rd = 0, kn = 0;
    ST.forEach(function (s, i) { if (S.rd[i]) rd++; kn += kc(i); });
    var tv = ST.length * 8;
    out.innerHTML =
      '<div class="lv"><button class="chip on">N5</button><button class="chip" disabled>N4 · শীঘ্রই</button><button class="chip" disabled>N3 · শীঘ্রই</button><button class="chip" disabled>N2 · শীঘ্রই</button><button class="chip" disabled>N1 · শীঘ্রই</button></div>' +
      '<div class="pg"><b>' + rd + ' / ' + ST.length + '</b> গল্প পড়া হয়েছে · <b>' + kn + ' / ' + tv + '</b> শব্দ জানা<div class="trk"><i style="width:' + (rd + kn / 8) / (ST.length * 2) * 100 + '%"></i></div></div>' +
      '<div class="cards">' + ST.map(function (s, i) {
        return '<button class="st" data-i="' + i + '"><span class="no">0' + (i + 1) + '</span><span class="jt">' + s.t + '</span><span class="bt">' + s.b + '</span><small>' + s.r + '</small><span class="tg"><span class="' + (S.rd[i] ? "y" : "") + '">' + (S.rd[i] ? "✓ পড়া" : "নতুন") + '</span><span>শব্দ ' + kc(i) + '/8</span>' + (S.bs[i] != null ? '<span>কুইজ ' + S.bs[i] + '%</span>' : "") + '</span></button>';
      }).join("") + '</div>';
    out.querySelectorAll(".st").forEach(function (b) { b.onclick = function () { story(+b.dataset.i, "read"); scrollTo(0, 0); }; });
  }

  function story(i, t) {
    run++;
    try { speechSynthesis.cancel(); } catch (e) {}
    cur = i;
    var s = ST[i];
    out.innerHTML =
      '<button class="back" id="bk">← সব গল্প</button><div class="hd"><span class="jt">' + s.t + '</span><span class="bt">' + s.b + '</span><small>' + s.r + '</small></div>' +
      '<nav class="sub">' + [["read", "পড়ো"], ["vocab", "শব্দ"], ["gram", "ব্যাকরণ"], ["quiz", "কুইজ"]].map(function (x) {
        return '<button data-t="' + x[0] + '" class="' + (x[0] === t ? "on" : "") + '">' + x[1] + '</button>';
      }).join("") + '</nav><div id="ct"></div>';
    ct = $("#ct");
    $("#bk").onclick = home;
    out.querySelectorAll(".sub button").forEach(function (b) { b.onclick = function () { story(i, b.dataset.t); }; });
    ({ read: read, vocab: vocab, gram: gram, quiz: quiz })[t](i, s);
  }

  function hl(t, v) {
    var m = [];
    v.forEach(function (w, k) {
      var c = [w[0]];
      if (/ます$/.test(w[0]) && w[0].length > 3) c.push(w[0].slice(0, -2));
      c.forEach(function (f) {
        var p = t.indexOf(f);
        if (p >= 0 && !m.some(function (z) { return p < z[1] && p + f.length > z[0]; })) m.push([p, p + f.length, k]);
      });
    });
    m.sort(function (a, b) { return a[0] - b[0]; });
    var r = "", c = 0;
    m.forEach(function (z) {
      r += t.slice(c, z[0]) + '<span class="w" data-k="' + z[2] + '">' + t.slice(z[0], z[1]) + '</span>';
      c = z[1];
    });
    return r + t.slice(c);
  }

  function read(i, s) {
    ct.innerHTML =
      '<div class="ctl"><label><input type="checkbox" id="cr" checked> রোমাজি</label><label><input type="checkbox" id="cb" checked> বাংলা</label><button class="btn g" id="pa">▶ সব শোনো</button></div>' +
      '<p class="hint">বাক্যে ট্যাপ করলে উচ্চারণ শোনা যাবে। দাগ দেওয়া শব্দে ট্যাপ করলে অর্থ দেখা যাবে।</p>' +
      '<div id="sl">' + s.s.map(function (x, j) {
        return '<div class="sn" id="sn' + j + '"><div class="jp">' + hl(x[0], s.v) + '</div><div class="ro">' + x[1] + '</div><div class="bn">' + x[2] + '</div><div class="wd"></div></div>';
      }).join("") + '</div>' +
      '<p style="margin-top:20px"><button class="btn" id="dn">' + (S.rd[i] ? "✓ পড়া হয়েছে" : "পড়া শেষ করলাম") + '</button></p>';
    var sl = $("#sl");
    $("#cr").onchange = function () { sl.classList.toggle("nor", !this.checked); };
    $("#cb").onchange = function () { sl.classList.toggle("nob", !this.checked); };
    sl.onclick = function (e) {
      var sn = e.target.closest(".sn");
      if (!sn) return;
      var w = e.target.closest(".w");
      if (w) {
        var v = s.v[w.dataset.k], wd = sn.querySelector(".wd");
        wd.innerHTML = '<b>' + v[0] + '</b> · ' + v[1] + ' · ' + v[2];
        wd.style.display = "block";
        say(v[0]);
      } else say(s.s[+sn.id.slice(2)][0]);
    };
    $("#pa").onclick = function () {
      var my = ++run;
      speechSynthesis.cancel();
      (function step(k) {
        sl.querySelectorAll(".sn").forEach(function (x, j) { x.classList.toggle("on", j === k); });
        if (my !== run || k >= s.s.length) return;
        $("#sn" + k).scrollIntoView({ block: "center", behavior: "smooth" });
        say(s.s[k][0], function () { if (my === run) step(k + 1); });
      })(0);
    };
    $("#dn").onclick = function () { S.rd[i] = 1; save(); this.textContent = "✓ পড়া হয়েছে"; };
  }

  function vocab(i, s) {
    var dk = shuf(s.v.map(function (x, k) { return k; })).sort(function (a, b) { return !!S.kn[i + "-" + a] - !!S.kn[i + "-" + b]; }), di = 0;
    (function show() {
      if (di >= dk.length) {
        ct.innerHTML = '<p><b>এই গল্পের শব্দ শেষ।</b> ' + kc(i) + ' / 8 টি জানা আছে।</p><button class="btn" id="re">আবার শুরু</button>';
        $("#re").onclick = function () { vocab(i, s); };
        return;
      }
      var k = dk[di], x = s.v[k];
      ct.innerHTML =
        '<p class="hint">' + (di + 1) + ' / ' + dk.length + '</p>' +
        '<div class="fc" id="fc"><div class="in"><div class="face"><span class="big">' + x[0] + '</span><small class="hint">উল্টে অর্থ দেখতে ট্যাপ করো</small></div><div class="face b"><span class="ans">' + x[2] + '</span><span class="ro">' + x[1] + '</span></div></div></div>' +
        '<div class="row"><button class="btn g" id="sp">🔊 শোনো</button><button class="btn g" id="ag">আবার দেখাও</button><button class="btn" id="ok">জানি ✓</button></div>';
      $("#fc").onclick = function () { this.classList.toggle("flip"); };
      say(x[0]);
      $("#sp").onclick = function () { say(x[0]); };
      $("#ag").onclick = function () { dk.push(k); di++; show(); };
      $("#ok").onclick = function () { S.kn[i + "-" + k] = 1; save(); di++; show(); };
    })();
  }

  function gram(i, s) { ct.innerHTML = s.g.map(function (g) { return '<div class="gc"><b>' + g[0] + '</b>' + g[1] + '</div>'; }).join(""); }

  function quiz(i, s) {
    var av = [], aa = [];
    ST.forEach(function (t) { t.v.forEach(function (x) { av.push(x[2]); }); t.q.forEach(function (x) { aa.push(x[2]); }); });
    var qs = s.q.map(function (x) { return { p: '<div class="jp">' + x[0] + '</div><div class="bn">' + x[1] + '</div>', a: x[2], pool: aa }; })
      .concat(shuf(s.v).slice(0, 5).map(function (x) { return { p: '<div class="jp">' + x[0] + '</div><div class="ro">' + x[1] + '</div>', a: x[2], pool: av }; }));
    qs = shuf(qs);
    var qi = 0, sc = 0, c0 = ct;
    (function qn() {
      if (!c0.isConnected) return;
      if (qi >= qs.length) {
        var pc = Math.round(sc / qs.length * 100);
        if (S.bs[i] == null || pc > S.bs[i]) S.bs[i] = pc;
        save();
        ct.innerHTML = '<div class="qb"><div class="score">' + sc + '<small>/' + qs.length + '</small></div><p>' + (pc >= 80 ? "দারুণ হয়েছে!" : pc >= 50 ? "ভালো। আরেকবার চেষ্টা করো।" : "গল্প ও শব্দ আবার দেখে এসে চেষ্টা করো।") + '</p><button class="btn" id="re">আবার</button></div>';
        $("#re").onclick = function () { quiz(i, s); };
        return;
      }
      var q = qs[qi], ds = shuf(q.pool.filter(function (v, j, ar) { return v !== q.a && ar.indexOf(v) === j; })).slice(0, 3), op = shuf(ds.concat(q.a));
      ct.innerHTML = '<p class="hint">প্রশ্ন ' + (qi + 1) + ' / ' + qs.length + '</p><div class="qb">' + q.p + '</div><div class="opts">' + op.map(function (o) { return '<button class="o">' + o + '</button>'; }).join("") + '</div>';
      var bs = ct.querySelectorAll(".o");
      bs.forEach(function (b) {
        b.onclick = function () {
          var r = b.textContent === q.a;
          bs.forEach(function (z) { z.disabled = true; if (z.textContent === q.a) z.classList.add("ok"); });
          if (r) sc++; else b.classList.add("no2");
          setTimeout(function () { qi++; qn(); }, r ? 700 : 1500);
        };
      });
    })();
  }

  function stop() { run++; try { speechSynthesis.cancel(); } catch (e) {} }
  function setTab(v) { document.querySelectorAll("#tabs button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === v); }); }
  function pr(s) { return s.split(",").map(function (x) { x = x.split(" "); return { q: x[0], a: x[1] }; }); }
  function kt(s) { return s.replace(/[ぁ-ゖ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 96); }); }

  var HB = pr("あ a,い i,う u,え e,お o,か ka,き ki,く ku,け ke,こ ko,さ sa,し shi,す su,せ se,そ so,た ta,ち chi,つ tsu,て te,と to,な na,に ni,ぬ nu,ね ne,の no,は ha,ひ hi,ふ fu,へ he,ほ ho,ま ma,み mi,む mu,め me,も mo,や ya,ゆ yu,よ yo,ら ra,り ri,る ru,れ re,ろ ro,わ wa,を wo,ん n"),
    DK = pr("が ga,ぎ gi,ぐ gu,げ ge,ご go,ざ za,じ ji,ず zu,ぜ ze,ぞ zo,だ da,ぢ ji,づ zu,で de,ど do,ば ba,び bi,ぶ bu,べ be,ぼ bo,ぱ pa,ぴ pi,ぷ pu,ぺ pe,ぽ po"),
    YO = pr("きゃ kya,きゅ kyu,きょ kyo,しゃ sha,しゅ shu,しょ sho,ちゃ cha,ちゅ chu,ちょ cho,にゃ nya,にゅ nyu,にょ nyo,ひゃ hya,ひゅ hyu,ひょ hyo,みゃ mya,みゅ myu,みょ myo,りゃ rya,りゅ ryu,りょ ryo,ぎゃ gya,ぎゅ gyu,ぎょ gyo,じゃ ja,じゅ ju,じょ jo,びゃ bya,びゅ byu,びょ byo,ぴゃ pya,ぴゅ pyu,ぴょ pyo"),
    D2 = DK.concat(YO);
  function kk(a) { return a.map(function (x) { return { q: kt(x.q), a: x.a }; }); }
  var KD = { hira: HB, kata: kk(HB), hira2: D2, kata2: kk(D2) };
  var NT = {
    hira: "জাপানিজে তিন লিপি: <b>হিরাগানা</b> (দেশজ শব্দ, particle, বাক্যের শেষাংশ), <b>কাতাকানা</b> (বিদেশি শব্দ ও নাম), <b>কানজি</b> (অর্থবাহী চীনা উৎসের অক্ষর)। উচ্চারণ টিপ: ん = n; し = shi; ち = chi; つ = tsu; ふ = fu; আর を particle হিসেবে সাধারণত “o” উচ্চারিত হয়।",
    kata: "Katakana দেখতে সাধারণত বেশি কোণাকৃতি। বিদেশি শব্দ ও নামে সবচেয়ে বেশি দেখবেন: テレビ (terebi), スマホ (sumaho), コンビニ (konbini)। লম্বা স্বর বোঝাতে ー চিহ্ন ব্যবহার হয়: コーヒー (koohii)।",
    hira2: "か→が (ka→ga), さ→ざ, た→だ, は→ば, は→ぱ: ছোট দুটি দাগ (゛) বা বৃত্ত (゜) যোগ হলে ধ্বনি বদলায়। きゃ, しゅ, ちょ-এর মতো মিলিত ধ্বনিতে ছোট ゃ ゅ ょ বসে। ছোট <b>っ</b> পরের consonant দ্বিগুণ করে: きって (kitte) = ডাকটিকিট, がっこう (gakkou) = স্কুল। লম্বা স্বর অর্থ বদলে দেয়, তাই নিচের জোড়াগুলো শুনে দেখুন।",
    kata2: "Katakana-তেও একই নিয়ম: カ→ガ, ハ→バ/パ, আর キャ, シュ, チョ। ছোট ッ পরের consonant দ্বিগুণ করে (যেমন ベッド beddo), আর ー লম্বা স্বর বোঝায় (コーヒー koohii)। নিচে লম্বা স্বরের জোড়া শুনে দেখুন।"
  };
  var PAIRS = [["ここ", "koko", "এখানে"], ["こうこう", "koukou", "উচ্চ বিদ্যালয়"], ["おばさん", "obasan", "খালা/মধ্যবয়সী নারী"], ["おばあさん", "obaasan", "দাদি/নানি"], ["きて", "kite", "এসো/পরে"], ["きって", "kitte", "ডাকটিকিট"]];
  var NMI = [["০", "ゼロ / れい", "zero / rei"], ["১", "いち", "ichi"], ["২", "に", "ni"], ["৩", "さん", "san"], ["৪", "よん / し", "yon / shi"], ["৫", "ご", "go"], ["৬", "ろく", "roku"], ["৭", "なな / しち", "nana / shichi"], ["৮", "はち", "hachi"], ["৯", "きゅう / く", "kyuu / ku"], ["১০", "じゅう", "juu"], ["১০০", "ひゃく", "hyaku"], ["১০০০", "せん", "sen"], ["১০,০০০", "いちまん", "ichiman"]].map(function (x) { return { q: x[1], a: x[0], s: x[2], sp: x[1].split(" / ")[0] }; });
  var TMI = [["৭:০০", "しちじ", "৭টা"], ["৭:৩০", "しちじはん", "সাড়ে ৭টা"], ["৯:১০", "くじじゅっぷん", "৯টা ১০"], ["১২:০০", "じゅうにじ", "১২টা"], ["AM", "ごぜん", "পূর্বাহ্ন"], ["PM", "ごご", "অপরাহ্ন"]].map(function (x) { return { q: x[1], a: x[0], s: x[2], sp: x[1] }; });
  var IN = [["わたしはラヒムです。", "Watashi wa Rahimu desu.", "আমি রহিম।"], ["バングラデシュじんです。", "Banguradeshu jin desu.", "আমি বাংলাদেশি।"], ["がくせいです。", "Gakusei desu.", "আমি শিক্ষার্থী।"], ["にほんごをべんきょうします。", "Nihongo o benkyou shimasu.", "আমি জাপানিজ পড়ি।"], ["どうぞよろしくおねがいします。", "Douzo yoroshiku onegaishimasu.", "পরিচিত হয়ে ভালো লাগল / আপনার সহায়তা কামনা করি।"]];
  var CH = [["১", "あ-そ + ア-ソ", "লেখা না দেখে ৩০টি পড়ুন"], ["২", "た-ほ + タ-ホ", "২ মিনিটে ২৫টি পড়ুন"], ["৩", "ま-ん + マ-ン", "পুরো চার্ট ১ বার লিখুন"], ["৪", "゛゜ + きゃ/しゅ/ちょ", "২০টি শব্দ পড়ুন"], ["৫", "ছোট っ + লম্বা স্বর", "১০ জোড়া শব্দ বলুন"], ["৬", "শুভেচ্ছা + সংখ্যা", "নিজের পরিচয় দিন"], ["৭", "পুরো revision", "রোমাজি ছাড়া ১ পৃষ্ঠা পড়ুন"]];

  function rows(a) { return a.map(function (x) { return '<div class="ph" data-s="' + x[0] + '"><div><div class="jp">' + x[0] + '</div><div class="ro">' + x[1] + '</div><div class="bn">' + x[2] + '</div></div><span>🔊</span></div>'; }).join(""); }
  function bindRows(el) { el.querySelectorAll(".ph").forEach(function (r) { r.onclick = function () { say(r.dataset.s); }; }); }
  function chart(el, it, key, cls, hint) {
    el.innerHTML = (hint ? '<p class="hint">' + hint + '</p>' : "") + '<div class="grid ' + (cls || (it[0].s ? "g1" : "g0")) + '">' + it.map(function (x, i) { return '<button class="c' + (S.k2[x.id || key + "-" + i] ? " k" : "") + '" data-i="' + i + '"><span class="q">' + x.q + '</span><span class="a">' + x.a + '</span>' + (x.s ? '<span class="s">' + x.s + '</span>' : "") + '</button>'; }).join("") + '</div>';
    el.querySelectorAll(".c").forEach(function (b) { b.onclick = function () { var x = it[b.dataset.i]; say(x.sp || x.q); }; });
  }
  function fcards(el, it, key) {
    var dk = shuf(it.map(function (x, i) { return i; })).sort(function (a, b) { return !!S.k2[it[a].id || key + "-" + a] - !!S.k2[it[b].id || key + "-" + b]; }), di = 0;
    (function show() {
      if (di >= dk.length) {
        var n = 0;
        it.forEach(function (x, i) { if (S.k2[x.id || key + "-" + i]) n++; });
        el.innerHTML = '<p><b>ডেক শেষ।</b> ' + it.length + ' টির মধ্যে ' + n + ' টি জানা আছে।</p><button class="btn" id="re">আবার শুরু</button>';
        $("#re").onclick = function () { fcards(el, it, key); };
        return;
      }
      var k = dk[di], x = it[k];
      el.innerHTML = '<p class="hint">' + (di + 1) + ' / ' + dk.length + '</p><div class="fc" id="fc"><div class="in"><div class="face"><span class="big">' + x.q + '</span><small class="hint">উল্টে উত্তর দেখতে ট্যাপ করো</small></div><div class="face b"><span class="ans">' + x.a + '</span>' + (x.s ? '<span class="ro">' + x.s + '</span>' : "") + '</div></div></div><div class="row"><button class="btn g" id="sp">🔊 শোনো</button><button class="btn g" id="ag">আবার দেখাও</button><button class="btn" id="ok">জানি ✓</button></div>';
      $("#fc").onclick = function () { this.classList.toggle("flip"); };
      say(x.sp || x.q);
      $("#sp").onclick = function () { say(x.sp || x.q); };
      $("#ag").onclick = function () { dk.push(k); di++; show(); };
      $("#ok").onclick = function () { S.k2[x.id || key + "-" + k] = 1; save(); di++; show(); };
    })();
  }
  function mcq(el, it, key, n) {
    var qs = shuf(it.map(function (x, i) { return i; })).slice(0, n || 10), qi = 0, sc = 0, pool = it.map(function (x) { return x.a; });
    (function qn() {
      if (!el.isConnected) return;
      if (qi >= qs.length) {
        var pc = Math.round(sc / qs.length * 100);
        if (S.b2[key] == null || pc > S.b2[key]) S.b2[key] = pc;
        save();
        el.innerHTML = '<div class="qb"><div class="score">' + sc + '<small>/' + qs.length + '</small></div><p>' + (pc >= 80 ? "দারুণ হয়েছে!" : pc >= 50 ? "ভালো। আরেকবার চেষ্টা করো।" : "আবার দেখে এসে চেষ্টা করো।") + ' সেরা স্কোর: ' + S.b2[key] + '%</p><button class="btn" id="re">আবার</button></div>';
        $("#re").onclick = function () { mcq(el, it, key, n); };
        return;
      }
      var x = it[qs[qi]], ds = shuf((x.pool || pool).filter(function (v, j, ar) { return v !== x.a && v !== x.ex && ar.indexOf(v) === j; })).slice(0, 3), op = shuf(ds.concat(x.a));
      el.innerHTML = '<p class="hint">প্রশ্ন ' + (qi + 1) + ' / ' + qs.length + '</p><div class="qb tc"><span class="' + (x.sm ? "mid" : "big") + '">' + x.q + '</span>' + (x.sm ? "" : ' <button class="btn g" id="sp">🔊</button>') + '</div><div class="opts">' + op.map(function (o) { return '<button class="o">' + o + '</button>'; }).join("") + '</div>';
      if (!x.sm) $("#sp").onclick = function () { say(x.sp || x.q); };
      var bs = el.querySelectorAll(".o");
      bs.forEach(function (b) {
        b.onclick = function () {
          var r = b.textContent === x.a;
          bs.forEach(function (z) { z.disabled = true; if (z.textContent === x.a) z.classList.add("ok"); });
          if (r) sc++; else b.classList.add("no2");
          if (x.s && x.sm) el.querySelector(".qb").insertAdjacentHTML("beforeend", '<div class="ro" style="flex-basis:100%">' + x.s + '</div>');
          setTimeout(function () { qi++; qn(); }, r ? (x.sm && x.s ? 1400 : 700) : 2000);
        };
      });
    })();
  }
  function sel(o, cur, id) { return '<select id="' + id + '">' + o.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === cur ? " selected" : "") + '>' + x[1] + '</option>'; }).join("") + '</select>'; }
  function vw2(w) { return { q: w[0], a: w[2], s: w[1], sp: w[0], id: "w:" + w[0] }; }
  function vall() { var seen = {}, a = []; D.vc.forEach(function (c) { c.w.forEach(function (w) { if (!seen[w[0]]) { seen[w[0]] = 1; a.push(vw2(w)); } }); }); return a; }
  function rev(it) { return it.map(function (x) { return { q: x.a, a: x.q, s: x.s, sm: 1 }; }); }

  var CHAL = "ひと,かぞく,がっこう,ほん,えき,ぎんこう,ごはん,さかな,みず,あさ,あした,げつようび,あつい,あめ,あたま,いきます,たべます,みます,かきます,ねます,わかります,おおきい,やすい,むずかしい,しずか,きれい,なに/なん,どこ,とても,ときどき".split(",");
  var vd = "all", vm = "chart";
  function vw() {
    stop(); setTab("vw");
    var all = vall(), ct = vd === "ct";
    out.innerHTML = sel([["all", "সব শব্দ (" + all.length + "টি)"]].concat(D.vc.map(function (c, i) { return ["c" + i, c.n + " (" + c.w.length + ")"]; }), [["ct", "কাউন্টার (গোনার নিয়ম)"], ["ch", "৩০ শব্দ চ্যালেঞ্জ"]]), vd, "vsel") + (ct ? "" : modes4(vm)) + '<div id="kc"></div>';
    $("#vsel").onchange = function () { vd = this.value; if (vd === "ch") vm = "rquiz"; vw(); };
    out.querySelectorAll(".sub button").forEach(function (b) { b.onclick = function () { vm = b.dataset.m; vw(); }; });
    var el = $("#kc");
    if (ct) {
      var CT = [["～つ", "সাধারণ জিনিস (১ থেকে ১০)", "ひとつ, ふたつ, みっつ, よっつ, いつつ, むっつ, ななつ, やっつ, ここのつ, とお"]].concat(D.ct);
      el.innerHTML = '<p class="hint">জাপানিজে বস্তু অনুযায়ী আলাদা counter ব্যবহার হয়। ট্যাপ করলে উচ্চারণ শোনা যাবে।</p>' + CT.map(function (x) { return '<div class="gc" data-s="' + x[2].split(" - ")[0].split(",")[0] + '"><b>' + x[0] + '</b>' + x[1] + '<div class="jp" style="font-size:19px">' + x[2] + '</div></div>'; }).join("");
      el.querySelectorAll(".gc").forEach(function (g) { g.onclick = function () { say(g.dataset.s); }; });
      return;
    }
    var it = vd === "ch" ? CHAL.map(function (k) { return all.filter(function (x) { return x.q === k; })[0]; }) : vd === "all" ? all : D.vc[+vd.slice(1)].w.map(vw2), n = vd === "ch" ? 30 : 10;
    if (vd === "ch" && vm !== "rquiz" && vm !== "cards" && vm !== "chart" && vm !== "quiz") vm = "rquiz";
    ({ chart: function (e, i, k) { chart(e, i, k, "g1", "ট্যাপ করলে উচ্চারণ শোনা যাবে। নীল ফোঁটা মানে তুমি শব্দটি শিখে ফেলেছ (কার্ডে “জানি” দিলে)।"); }, cards: fcards, quiz: function (e, i, k) { mcq(e, i, k, n); }, rquiz: function (e, i, k) { mcq(e, rev(i), k + "r", n); } })[vm]($("#kc"), it, vd);
  }
  function modes4(m) { return '<nav class="sub">' + [["chart", "চার্ট"], ["cards", "কার্ড"], ["quiz", "জাপানি→বাংলা"], ["rquiz", "বাংলা→জাপানি"]].map(function (x) { return '<button data-m="' + x[0] + '" class="' + (x[0] === m ? "on" : "") + '">' + x[1] + '</button>'; }).join("") + '</nav>'; }

  function cloze() {
    var P = "はがをにへでとのも".split(""), amb = { "に": "へ", "へ": "に", "は": "が", "が": "は" }, it = [];
    D.gm.p.forEach(function (g) {
      var tk = g[2].replace(/。$/, "").split(" ");
      tk.forEach(function (t, k) {
        var p = t.charAt(t.length - 1);
        if (t.length > 1 && P.indexOf(p) >= 0 && t !== "いっしょに") {
          var c = tk.slice();
          c[k] = t.slice(0, -1) + "＿";
          it.push({ q: c.join(" ") + "。", a: p, s: g[3], sm: 1, ex: amb[p], pool: P });
        }
      });
    });
    return it;
  }

  var gd = "p";
  function gw() {
    stop(); setTab("gw");
    out.innerHTML = chips([["p", "প্যাটার্ন (" + D.gm.p.length + ")"], ["te", "て-form"], ["pa", "Particle"], ["pr", "অনুশীলন"]], gd) + '<div id="kc"></div>';
    out.querySelectorAll(".lv .chip").forEach(function (b) { b.onclick = function () { gd = b.dataset.k; gw(); }; });
    var el = $("#kc");
    if (gd === "p") {
      el.innerHTML = '<p class="hint">জাপানিজ বাক্যে verb সবসময় শেষে আসে। প্রতিটি pattern-এর উদাহরণে ট্যাপ করলে উচ্চারণ শোনা যাবে।</p>' + D.gm.p.map(function (g, i) { return '<div class="gc"><b>' + (i + 1) + '. ' + g[0] + '</b>' + g[1] + '<div class="ph" data-s="' + g[2] + '" style="margin:8px 0 0"><div><div class="jp" style="font-size:20px">' + g[2] + '</div><div class="bn">' + g[3] + '</div></div><span>🔊</span></div></div>'; }).join("");
      bindRows(el);
    } else if (gd === "te") {
      el.innerHTML = '<p class="hint">て-form বানানোর নিয়ম।</p>' + D.gm.te.map(function (x) { return '<div class="gc"><b>' + x[0] + '</b><div class="jp" style="font-size:19px">' + x[1] + '</div></div>'; }).join("");
    } else if (gd === "pa") {
      el.innerHTML = '<p class="hint">Particle এক নজরে।</p>' + D.gm.pa.map(function (x) { return '<div class="ph" data-s="' + x[2] + '"><div><div class="jp">' + x[0] + '</div><div class="bn">' + x[1] + '</div><div class="ro">' + x[2] + '</div></div><span>🔊</span></div>'; }).join("");
      bindRows(el);
    } else {
      el.innerHTML = '<p class="sec">পার্টিকল কুইজ</p><p class="hint">বইয়ের উদাহরণ বাক্য থেকে ফাঁকা জায়গায় সঠিক particle বেছে নাও।</p><div id="cz"></div><p class="sec" style="margin-top:22px">বইয়ের অনুশীলন</p><p class="hint">আগে নিজে লিখে দেখো, তারপর ট্যাপ করে উত্তর মিলিয়ে নাও।</p>' + D.gm.pq.map(function (x, i) { return '<div class="gc dr" data-s="' + x[1] + '"><div class="bn">' + (i + 1) + '. ' + x[0] + '</div><div class="jp" style="display:none;font-size:20px">' + x[1] + '</div></div>'; }).join("");
      mcq($("#cz"), cloze(), "cloze", 10);
      reveal(el);
    }
  }
  function reveal(el) { el.querySelectorAll(".dr").forEach(function (g) { g.onclick = function () { g.querySelector(".jp").style.display = "block"; say(g.dataset.s); }; }); }

  var cd = "d";
  function cw() {
    stop(); setTab("cw");
    out.innerHTML = chips([["d", "ডায়ালগ (" + D.cv.d.length + ")"], ["r", "রিডিং (" + D.cv.r.length + ")"], ["s", "পরিস্থিতি ড্রিল"]], cd) + '<div id="kc"></div>';
    out.querySelectorAll(".lv .chip").forEach(function (b) { b.onclick = function () { cd = b.dataset.k; cw(); }; });
    var el = $("#kc");
    if (cd === "s") {
      el.innerHTML = '<p class="hint">বাংলা পরিস্থিতি দেখে নিজে জাপানিজে বলার চেষ্টা করো, তারপর ট্যাপ করে মিলিয়ে নাও।</p>' + D.cv.dr.map(function (x) { return '<div class="gc dr" data-s="' + x[1] + '"><div class="bn">' + x[0] + '</div><div class="jp" style="display:none;font-size:22px">' + x[1] + '</div></div>'; }).join("");
      reveal(el);
      return;
    }
    var L = cd === "d" ? D.cv.d : D.cv.r;
    el.innerHTML = '<div class="cards">' + L.map(function (x, i) { return '<button class="st" data-i="' + i + '"><span class="no">0' + (i + 1) + '</span><span class="bt">' + x.t + '</span><small>' + (cd === "d" ? x.l.length + "টি লাইন" : "৩টি প্রশ্ন") + '</small></button>'; }).join("") + '</div>';
    el.querySelectorAll(".st").forEach(function (b) { b.onclick = function () { (cd === "d" ? dlg : rdg)(+b.dataset.i); scrollTo(0, 0); }; });
  }

  function dlg(i) {
    stop();
    var d = D.cv.d[i];
    out.innerHTML =
      '<button class="back" id="bk">← সব ডায়ালগ</button><h2 style="margin:0 0 8px">' + (i + 1) + '. ' + d.t + '</h2>' +
      '<div class="ctl"><label><input type="checkbox" id="cr" checked> রোমাজি</label><label><input type="checkbox" id="cb" checked> বাংলা</label><button class="btn g" id="pa">▶ সব শোনো</button></div>' +
      '<div class="lv"><button class="chip on" data-r="">সাধারণ</button><button class="chip" data-r="A">রোলপ্লে: আমি A</button><button class="chip" data-r="B">রোলপ্লে: আমি B</button></div>' +
      '<p class="hint">রোলপ্লেতে তোমার লাইন ঝাপসা থাকবে। নিজে বলার চেষ্টা করে ট্যাপ করলে দেখা যাবে।</p>' +
      '<div id="sl">' + d.l.map(function (x, j) { return '<div class="sn" data-w="' + x[0] + '" id="sn' + j + '"><div class="jp"><b class="who">' + x[0] + '</b>' + x[1] + '</div><div class="ro">' + x[2] + '</div><div class="bn">' + x[3] + '</div></div>'; }).join("") + '</div>';
    var sl = $("#sl");
    $("#bk").onclick = cw;
    $("#cr").onchange = function () { sl.classList.toggle("nor", !this.checked); };
    $("#cb").onchange = function () { sl.classList.toggle("nob", !this.checked); };
    out.querySelectorAll(".lv .chip").forEach(function (b) {
      b.onclick = function () {
        out.querySelectorAll(".lv .chip").forEach(function (c) { c.classList.toggle("on", c === b); });
        sl.querySelectorAll(".sn").forEach(function (s) { s.classList.remove("on"); s.classList.toggle("mine", !!b.dataset.r && s.dataset.w === b.dataset.r); });
      };
    });
    sl.onclick = function (e) { var sn = e.target.closest(".sn"); if (!sn) return; if (sn.classList.contains("mine")) sn.classList.add("rv2"); say(d.l[+sn.id.slice(2)][1]); };
    $("#pa").onclick = function () {
      var my = ++run;
      speechSynthesis.cancel();
      (function step(k) {
        sl.querySelectorAll(".sn").forEach(function (x, j) { x.classList.toggle("on", j === k); });
        if (my !== run || k >= d.l.length) return;
        $("#sn" + k).scrollIntoView({ block: "center", behavior: "smooth" });
        say(d.l[k][1], function () { if (my === run) step(k + 1); });
      })(0);
    };
  }

  function rdg(i) {
    stop();
    var r = D.cv.r[i], pool = [];
    D.cv.r.forEach(function (x) { x.q.forEach(function (q) { pool.push(q[1]); }); });
    out.innerHTML =
      '<button class="back" id="bk">← সব রিডিং</button><h2 style="margin:0 0 8px">Reading ' + (i + 1) + ': ' + r.t + '</h2>' +
      '<div class="qb"><div class="jp">' + r.jp + '</div><p><button class="btn g" id="pp">🔊 শোনো</button> <button class="btn g" id="tb">বাংলা অর্থ দেখো</button></p><div class="bn" id="bt" style="display:none">' + r.bn + '</div></div>' +
      '<p class="hint">বাংলা অর্থ দেখার আগে প্রশ্নের উত্তর দেওয়ার চেষ্টা করো।</p><div id="rq"></div>';
    $("#bk").onclick = cw;
    $("#pp").onclick = function () { say(r.jp); };
    $("#tb").onclick = function () { $("#bt").style.display = "block"; };
    mcq($("#rq"), r.q.map(function (x) { return { q: x[0], a: x[1], sm: 1, pool: pool }; }), "rd" + i, 3);
  }

  var kd = "hira", km = "chart", jd = "kj", jm = "chart";
  function chips(list, cur) { return '<div class="lv">' + list.map(function (x) { return '<button class="chip' + (x[0] === cur ? " on" : "") + '" data-k="' + x[0] + '">' + x[1] + '</button>'; }).join("") + '</div>'; }
  function modes(m) { return '<nav class="sub">' + [["chart", "চার্ট"], ["cards", "কার্ড"], ["quiz", "কুইজ"]].map(function (x) { return '<button data-m="' + x[0] + '" class="' + (x[0] === m ? "on" : "") + '">' + x[1] + '</button>'; }).join("") + '</nav>'; }

  function kana() {
    stop(); setTab("kana");
    var isD = !!KD[kd];
    out.innerHTML = chips([["hira", "হিরাগানা"], ["kata", "কাতাকানা"], ["hira2", "゛゜ ゃゅょ っ"], ["kata2", "゛゜ ャュョ ッ"], ["gr", "শুভেচ্ছা ও সংখ্যা"], ["ch", "৭ দিনের চ্যালেঞ্জ"]], kd) + (isD ? modes(km) : "") + '<div id="kc"></div>';
    out.querySelectorAll(".lv .chip").forEach(function (b) { b.onclick = function () { kd = b.dataset.k; km = "chart"; kana(); }; });
    out.querySelectorAll(".sub button").forEach(function (b) { b.onclick = function () { km = b.dataset.m; kana(); }; });
    var el = $("#kc");
    if (kd === "gr") {
      el.innerHTML = '<p class="sec">প্রথম ২০টি দরকারি অভিবাদন</p>' + rows(D.gr) + '<p class="sec" style="margin-top:18px">সংখ্যা</p><div id="g1"></div><p class="hint" style="margin-top:8px">বয়স: ১ বছর = いっさい (issai), ৮ = はっさい (hassai), ১০ = じゅっさい (jussai), ২০ = はたち (hatachi)।</p><p class="sec" style="margin-top:18px">সময়</p><div id="g2"></div><p class="sec" style="margin-top:18px">পরিচয়ের সহজ বাক্য</p>' + rows(IN);
      bindRows(el);
      chart($("#g1"), NMI, "nm");
      chart($("#g2"), TMI, "tm");
      return;
    }
    if (kd === "ch") {
      el.innerHTML = '<p class="hint">যেদিন যেটা শেষ করবে, সেটাতে ট্যাপ করো।</p>' + CH.map(function (x, i) { return '<button class="gc ck' + (S.ch[i] ? " on" : "") + '" data-i="' + i + '"><b>দিন ' + x[0] + (S.ch[i] ? " ✓" : "") + '</b>' + x[1] + ' · ' + x[2] + '</button>'; }).join("");
      el.querySelectorAll(".ck").forEach(function (b) { b.onclick = function () { S.ch[b.dataset.i] = !S.ch[b.dataset.i]; save(); kana(); }; });
      return;
    }
    var ex = (kd === "hira2" || kd === "kata2") ? '<p class="sec" style="margin-top:18px">লম্বা স্বর ও ছোট っ: শুনে পার্থক্য ধরুন</p>' + rows(PAIRS) : "";
    el.innerHTML = (km === "chart" ? '<div class="nt">' + NT[kd] + '</div>' : "") + '<div id="kb"></div>' + (km === "chart" ? ex : "");
    bindRows(el);
    ({ chart: function (e, i, k) { chart(e, i, k, "g0", "যেকোনো ঘরে ট্যাপ করলে উচ্চারণ শোনা যাবে।"); }, cards: fcards, quiz: mcq })[km]($("#kb"), KD[kd], kd);
  }

  function kanji() {
    stop(); setTab("kanji");
    var KJ = D.kj.map(function (x) { var p = x[3].split(" "); return { q: x[0], a: x[2], s: x[1] + " · " + x[3], sp: /^[ぁ-ゖー]+$/.test(p[1] || "") ? p[1] : p[0] }; }),
      CP = D.cp.map(function (x) { return { q: x[0], a: x[2], s: x[1], sp: x[1] }; }),
      it = jd === "kj" ? KJ : CP;
    out.innerHTML = chips([["kj", "কানজি (" + KJ.length + "টি)"], ["cp", "কানজি শব্দ (" + CP.length + "টি)"]], jd) + modes(jm) + '<div id="kc"></div>';
    out.querySelectorAll(".lv .chip").forEach(function (b) { b.onclick = function () { jd = b.dataset.k; jm = "chart"; kanji(); }; });
    out.querySelectorAll(".sub button").forEach(function (b) { b.onclick = function () { jm = b.dataset.m; kanji(); }; });
    ({ chart: function (e, i, k) { chart(e, i, k, jd === "kj" ? "g2" : "g1", "প্রতিটি কানজির অর্থ, reading ও উদাহরণ দেখুন। ট্যাপ করলে উচ্চারণ শোনা যাবে। কানজি শব্দের ভেতরে শিখুন।"); }, cards: fcards, quiz: mcq })[jm]($("#kc"), it, "k" + jd);
  }

  function mock() {
    stop(); setTab("mock");
    out.innerHTML =
      '<div class="nt">প্রথমবার বই না দেখে দাও। শব্দ, ব্যাকরণ, পড়া ও শোনা মিলিয়ে ৬০ মিনিট সময় ধরতে পারো। শেষে ভুলগুলো দেখে সেই অংশ revise করো। এটা official JLPT স্কোর নয়, শুধু অনুশীলন।<br>স্কোর গাইড: ৮০%+ শক্ত অবস্থা · ৬৫-৭৯% ভালো, দুর্বল অংশ revise করো · ৫০-৬৪% review · ৫০%-এর নিচে foundation আবার পড়ো।</div>' +
      '<div class="cards">' + D.mk.map(function (t, i) {
        var n = 0;
        t.secs.forEach(function (s) { n += s.q.length; });
        return '<button class="st" data-i="' + i + '"><span class="jt">Mock ' + (i + 1) + '</span><span class="bt">' + n + 'টি প্রশ্ন</span><small>শব্দ · ব্যাকরণ · পড়া · শোনা</small>' + (S.mk[i] != null ? '<span class="tg"><span class="y">সেরা ' + S.mk[i] + '%</span></span>' : "") + '</button>';
      }).join("") + '</div>';
    out.querySelectorAll(".st").forEach(function (b) { b.onclick = function () { runMock(+b.dataset.i); scrollTo(0, 0); }; });
  }

  function runMock(i) {
    stop();
    var qs = [], got = [], qi = 0;
    D.mk[i].secs.forEach(function (sc) { sc.q.forEach(function (q) { qs.push({ n: sc.n, p: sc.p, s: q.s, q: q.q, o: q.o, a: q.a }); }); });
    (function nx() {
      if (qi >= qs.length) {
        var by = {}, ok = 0;
        got.forEach(function (g) { var s = by[g.q.n] = by[g.q.n] || [0, 0]; s[1]++; if (g.k === g.q.a) { s[0]++; ok++; } });
        var pc = Math.round(ok / qs.length * 100);
        if (S.mk[i] == null || pc > S.mk[i]) S.mk[i] = pc;
        save();
        out.innerHTML =
          '<button class="back" id="bk">← সব টেস্ট</button><div class="qb"><div class="score">' + ok + '<small>/' + qs.length + ' (' + pc + '%)</small></div><p>' + (pc >= 80 ? "শক্ত অবস্থা।" : pc >= 65 ? "ভালো, তবে দুর্বল অংশ revise করো।" : pc >= 50 ? "Review করো, কানা ও শব্দ আবার দেখো।" : "Foundation (কানা, শব্দ, ব্যাকরণ) আবার পড়ো।") + '</p><p>' + Object.keys(by).map(function (k) { return k + ': <b>' + by[k][0] + '/' + by[k][1] + '</b>'; }).join(" · ") + '</p></div>' +
          (ok < qs.length ? '<p class="sec">ভুলগুলো</p>' : "") +
          got.filter(function (g) { return g.k !== g.q.a; }).map(function (g) { return '<div class="gc"><div class="bn">' + g.q.q + '</div>তোমার উত্তর: ' + g.q.o[g.k] + ' · সঠিক: <b>' + g.q.o[g.q.a] + '</b></div>'; }).join("") +
          '<p style="margin-top:14px"><button class="btn" id="ag">আবার দাও</button></p>';
        $("#bk").onclick = mock;
        $("#ag").onclick = function () { runMock(i); };
        return;
      }
      var q = qs[qi];
      out.innerHTML =
        '<button class="back" id="bk">← সব টেস্ট</button><p class="sec">' + q.n + ' · প্রশ্ন ' + (qi + 1) + ' / ' + qs.length + '</p>' +
        (q.p ? '<div class="qb"><div class="jp">' + q.p + '</div><p><button class="btn g" id="pp">🔊 পড়ে শোনাও</button></p></div>' : "") +
        (q.s ? '<div class="qb"><button class="btn" id="pl">🔊 শোনো</button><div class="jp" id="tr" style="display:none;margin-top:10px">' + q.s + '</div></div>' : "") +
        '<div class="qb"><div class="bn">' + q.q + '</div></div><div class="opts">' + q.o.map(function (o, k) { return '<button class="o">' + "ABCD".charAt(k) + ") " + o + '</button>'; }).join("") + '</div><div id="nxt"></div>';
      $("#bk").onclick = mock;
      if (q.p) $("#pp").onclick = function () { say(q.p); };
      if (q.s) $("#pl").onclick = function () { say(q.s.replace(/[AB]: /g, "")); };
      var bs = out.querySelectorAll(".o");
      bs.forEach(function (b, k) {
        b.onclick = function () {
          bs.forEach(function (z, j) { z.disabled = true; if (j === q.a) z.classList.add("ok"); });
          if (k !== q.a) b.classList.add("no2");
          got.push({ q: q, k: k });
          if (q.s) $("#tr").style.display = "block";
          $("#nxt").innerHTML = '<p><button class="btn" id="nb">' + (qi + 1 < qs.length ? "পরের প্রশ্ন →" : "ফলাফল দেখো") + '</button></p>';
          $("#nb").onclick = function () { qi++; nx(); };
        };
      });
    })();
  }

  $("#tabs").onclick = function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    ({ kana: kana, vw: vw, gw: gw, kanji: kanji, cw: cw, home: home, mock: mock })[b.dataset.v]();
    scrollTo(0, 0);
  };

  var root = document.documentElement;
  try { var t = localStorage.getItem("nst"); if (t) root.setAttribute("data-theme", t); } catch (e) {}
  $("#th").onclick = function () {
    var d = root.getAttribute("data-theme") === "dark" || (!root.getAttribute("data-theme") && matchMedia("(prefers-color-scheme: dark)").matches),
      n = d ? "light" : "dark";
    root.setAttribute("data-theme", n);
    try { localStorage.setItem("nst", n); } catch (e) {}
  };

  kana();
})();