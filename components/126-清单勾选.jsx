// 口播动效库 · 开源精选 · 授权见本仓库 LICENSE：可免费用于自己的视频（含商用），禁止转售、再打包分发组件本身、禁止用于训练 AI 或批量复刻 · https://github.com/cyrusttyj2/koubo-motion-kit
// 清单勾选 · 横屏精品件 #2（2026-11-25）
// 信息类型：排行清单 / 系列节目板。一句话：口播在一条条过清单（「这四件事」「三步」「这个系列做到第几期」），讲到哪条勾哪条。
// 借鉴：第五条 s1b / s6 节目板、kit2.jsx 的 Mark（勾 / 叉不回弹）；
//       house-style 画面规范 v3 第 9 条「高光在行之间滑动」。数值全部取 motion-craft/时间与曲线表.md。
//
// 两种模式（props.mode）：
//   list  清单：一张卡展开 → 标题升起 → 每行升起（编号 + 一行字 + 右边一列勾选框）→ 一根橙色高光条落到第一行，
//         讲到哪行停在哪行，行下沿一根细线走「这一条讲了多久」；勾掉时框里描出勾（ok）或红叉（no = 已排除），高光滑到下一行。
//         全部勾完：分隔线画出，高光滑到最后的总结行，变成整条橙底白字（结论比列举重，F4）。
//   board 系列节目板：三 / 四格横排；已完成的格子打勾，当前格是橙色高光（同一块橙在格子之间滑），没讲到的格子是虚线。
// 主线：一根高光条（board 里是一块橙）从头走到尾，所有变化都由它触发：它到哪行，哪行变墨色；它离开时那行被勾掉。
// 落定后在动：高光条下沿的进度细线（讲到这条多久了）+ 整卡极慢推 1.5%。
// 时间都从 props 进（秒，相对本段开头）：rowTimes = 每行出现，focusTimes = 高光到每行（空 = 上一行勾完 0.3 秒后），checkTimes = 每行勾掉。
//   checkTimes 比条目少 → 后面的条目不勾（节目板「本期」那格就是这样：高光停在那，不打勾）。
// 音效（house-style「声音」）：卡展开 airy-short-whoosh；每个勾 / 叉 tiny-bubble-pop（起点 = checkTimes）；总结行变橙 clean-ding。
//
// 画布按 1920×1080 写，ChatCut 里放大到 3840×2160 铺满（按 width/1920 等比缩放）。bg=paper 自带纸底点阵；bg=none 透明，卡本身不透明，可叠在全屏脸上（pos=left/right 放到人旁边）。
// 安全区（1920 画布）：顶部 y < 120 留给章节导航条；底部 y ≥ 840 是字幕带；动画段右下小窗区 x ≥ 1500 且 y ≥ 590 不放重要内容（pos=center 的卡右沿 ≤ 1460）。
// 要读的字 ≥ 48px：字号自动缩，最低 48；一行太长放不下时会超出卡，条目控制在 12 个字以内。
// 不用回弹过冲（R10）；文字从遮罩里升起，不淡入；卡片先展开再出字。
const Component = ({ item }) => {
  const frame = useCurrentFrame();
  const vc = useVideoConfig();
  const fps = vc.fps || 30;
  const K = (vc.width || 1920) / 1920;
  const t = frame / fps;
  const dur = (vc.durationInFrames || 0) / fps;
  const P = (item && item.props) || {};

  // ---------- 色、字（横屏系列 kit2 同一套；色义：墨 = 主体，橙 = 结论 / 重点 / 数字，灰 = 次要 / 没用上，绿 = 对，红 = 错） ----------
  const INK = "#1C1917", ACC = "#D97757", ACC2 = "#EDB59F", SUB = "#78716C", MUTE = "#A39A90", LINE = "#E4DCCF", CARD = "#FFFDF8", PALE = "#F3ECE2", PAPER = "#FAF7F2", OKC = "#3F8F5F", ERR = "#B4483A";
  const HEAD = '"Smiley Sans","Noto Sans SC",sans-serif', BODY = '"Noto Sans SC",sans-serif', MONO = '"JetBrains Mono","SF Mono",Menlo,monospace';

  // ---------- 时间函数（motion-craft 时间与曲线表 §1；自带三次贝塞尔求解，不依赖宿主的 Easing） ----------
  const bez = (x1, y1, x2, y2) => {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sx = (u) => ((ax * u + bx) * u + cx) * u, sy = (u) => ((ay * u + by) * u + cy) * u, dx = (u) => (3 * ax * u + 2 * bx) * u + cx;
    return (p) => {
      if (p <= 0) return 0; if (p >= 1) return 1;
      let u = p;
      for (let i = 0; i < 8; i++) { const e = sx(u) - p, d = dx(u); if (Math.abs(e) < 1e-5 || Math.abs(d) < 1e-6) break; u -= e / d; }
      if (Math.abs(sx(u) - p) > 1e-4) { let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { u = (lo + hi) / 2; if (sx(u) < p) lo = u; else hi = u; } }
      return sy(u);
    };
  };
  const E = { snappy: bez(.16, 1, .3, 1), out: bez(.22, 1, .36, 1), emph: bez(.05, .7, .1, 1), precise: bez(.7, 0, .2, 1), morph: bez(.45, 0, .15, 1), smooth: bez(.65, 0, .35, 1), exit: bez(.7, 0, .84, 0), lin: (p) => p };
  const k01 = (x) => Math.max(0, Math.min(1, x));
  const lerp = (a, b, p) => a + (b - a) * p;
  const ez = (a, d, f) => (f || E.out)(k01((t - a) / Math.max(1e-3, d)));
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, p) => { const A = hex(a), B = hex(b); return "rgb(" + A.map((v, i) => Math.round(lerp(v, B[i], p))).join(",") + ")"; };
  const tw = (s, size) => { let w = 0; for (const ch of String(s)) { const c = ch.codePointAt(0); w += c > 0x2e80 ? 1 : /[A-Z0-9%]/.test(ch) ? .62 : ch === " " ? .3 : .52; } return w * size; };
  const nums = (s) => String(s == null ? "" : s).split(",").map((x) => x.trim()).filter((x) => x !== "").map(Number).filter((x) => !isNaN(x));
  const list = (s) => String(s == null ? "" : s).split("|").map((x) => x.trim()).filter(Boolean);
  const T = (k, d) => (P[k] == null || P[k] === "" ? d : Number(P[k]));      // 读时间 / 数字 props

  // ---------- 通用件 ----------
  // 文字从遮罩里升起；out 之后往下沉回遮罩（出场 0.22s ≈ 入场 70%）
  const Rise = ({ at, out = null, d = .42, children, style }) => {
    const p = ez(at, d, E.snappy), q = out == null ? 0 : ez(out, .22, E.exit);
    if (t < at - .01) return null;
    return <div style={{ overflow: "hidden", ...style }}><div style={{ transform: `translateY(${(1 - p) * 112 + q * 112}%)` }}>{children}</div></div>;
  };
  // 卡片：投影 + 1.5px 描边；lift 0–1 抬起（影子变大变淡）
  const shadow = (k = 1) => `0 ${10 + 14 * k}px ${28 + 26 * k}px rgba(28,25,23,${.14 + .06 * k}), 0 0 0 1.5px rgba(28,25,23,.07)`;
  // 纸底 + 点阵（bg=paper 时铺）
  const Paper = () => <div style={{ position: "absolute", inset: 0, background: PAPER, backgroundImage: "radial-gradient(rgba(28,25,23,.09) 1.6px, transparent 1.9px)", backgroundSize: "40px 40px" }} />;
  // 慢推：落定后整块极慢放大（有目的的相机保活，1–3%），不用正弦晃
  const drift = (from, amt = .02) => 1 + amt * k01((t - from) / Math.max(1, (dur || 8) - from));


  // ---------- props ----------
  const mode = P.mode === "board" ? "board" : "list";
  const keep = (s) => String(s == null ? "" : s).split("|").map((x) => x.trim());   // 保留空位（tags 里某格可以不写）
  const ITEMS = list(P.items || "第一条|第二条|第三条").slice(0, 6);
  const N = Math.max(1, ITEMS.length);
  const ST = String(P.states || "").split(",").map((x) => x.trim().toLowerCase());
  const kindOf = (i) => (["no", "x", "排除", "叉"].includes(ST[i]) ? "no" : "ok");
  const at = T("at", .1);
  const rowT = (() => { const v = nums(P.rowTimes); return ITEMS.map((_, i) => (v[i] != null ? v[i] : at + .5 + i * .14)); })();
  const lastRow = Math.max(...rowT);
  const f0 = T("focusAt", lastRow + .5);
  const hasChk = !(P.checkTimes == null || P.checkTimes === "");
  const cv = nums(P.checkTimes);
  const chk = ITEMS.map((_, i) => (hasChk ? (cv[i] != null ? cv[i] : Infinity) : f0 + .9 + i * 1.0));
  const fv = nums(P.focusTimes);
  const foc = []; ITEMS.forEach((_, i) => foc.push(fv[i] != null ? fv[i] : i === 0 ? Math.max(rowT[0], f0) : Math.max(rowT[i], chk[i - 1] + .3)));
  // 高光真正停过的行：先勾后到的（系列板里上期、上上期那几格）高光不去
  const visits = ITEMS.map((_, i) => i).filter((i) => isFinite(foc[i]) && foc[i] < chk[i]);
  const allDone = chk.every((c) => isFinite(c)) ? Math.max(...chk) : Infinity;
  const summary = P.summary ? String(P.summary) : "";
  const sumAt = summary ? T("summaryAt", isFinite(allDone) ? allDone + .6 : Infinity) : Infinity;
  const doneStyle = P.doneStyle === "strike" || P.doneStyle === "dim" ? P.doneStyle : "ink";
  const pos = P.pos === "left" || P.pos === "right" ? P.pos : "center";
  const titleS = P.title ? String(P.title) : "";
  const em = ITEMS.map((s) => tw(s, 1)), emMax = Math.max(...em);
  const settle = lastRow + .6;
  const WHITE = "#FFFFFF";

  // 高光沿 visits 走：一段一段 lerp（上一段走完才到下一段的起点，连续）；lag 秒前的位置当尾巴，移动中高光拉长、到位收拢（不过冲）
  const slide = (tt, P0, PS, D) => {
    if (!visits.length) return P0(0);
    let v = P0(visits[0]);
    for (let j = 1; j < visits.length; j++) v = lerp(v, P0(visits[j]), E.precise(k01((tt - foc[visits[j]]) / D)));
    if (isFinite(sumAt) && PS != null) v = lerp(v, PS, E.precise(k01((tt - sumAt) / D)));
    return v;
  };
  const curVisit = () => { let c = -1; for (const i of visits) if (t >= foc[i]) c = i; return c; };

  // 勾 / 叉：框先描出来（行出现时）；勾掉时框盖一层色（由大落到原尺寸，不回弹），白色笔画描出来
  const CheckBox = ({ x, y, s, kind, drawAt, at: ca, badge = false }) => {
    const on = t >= ca, pf = ez(ca, .22, E.out), pd = ez(ca + .06, .24, E.lin), pd2 = ez(ca + .2, .2, E.lin);
    const col = kind === "no" ? ERR : OKC;
    const outline = badge ? 1 : ez(drawAt, .35, E.lin);
    if (badge && !on) return null;
    return <svg width={s} height={s} viewBox="0 0 40 40" style={{ position: "absolute", left: x, top: y, overflow: "visible", zIndex: 40, transform: `scale(${on ? lerp(1.25, 1, pf) : 1})`, transformOrigin: "50% 50%" }}>
      {badge ? <circle cx={20} cy={20} r={19} fill={col} stroke={CARD} strokeWidth={3} />
        : <rect x={2} y={2} width={36} height={36} rx={9} fill={on ? col : "none"} stroke={on ? col : MUTE} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - outline} />}
      {on ? (kind === "no"
        ? <g stroke={WHITE} strokeWidth={4.6} strokeLinecap="round" fill="none"><path d="M13 13 L27 27" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pd} /><path d="M27 13 L13 27" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pd2} /></g>
        : <path d="M10.5 21 L17.5 28 L30 13.5" stroke={WHITE} strokeWidth={4.6} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pd} />) : null}
    </svg>;
  };
  // 已勾数：一位数滚轮（每勾一下往上滚一格）
  const Roll = ({ v, size, color }) => {
    const lh = size * 1.2;
    return <div style={{ position: "relative", width: size * .62, height: lh, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${-v * lh}px)` }}>
        {Array.from({ length: 10 }, (_, i) => <div key={i} style={{ height: lh, lineHeight: lh + "px", textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: size, color }}>{i}</div>)}
      </div></div>;
  };

  // ---------- 画面 ----------
  const layers = [];
  const cardIn = ez(at, .55, E.morph), cardP = ez(at, .5, E.snappy);
  const zoom = drift(settle, .015);

  if (mode === "list") {
    // 排版：字号按最长一行自动缩（下限 48），行高按可用高度自动压（下限 1.4 倍字号）
    const PADX = 46, PADT = 36, PADB = 34, GN = 26, GB = 56;
    const maxW = pos === "center" ? 1300 : 860;
    // 字号取三者最小：size 上限、宽度放得下、高度按 1.7 倍行高放得下（内容区 y 140–820 共 680）；最低 48，再挤就压行高
    const fitH = (680 - PADT - PADB - (summary ? 26 : 0) - (titleS ? 22 : 0)) / (N * 1.7 + (summary ? 1.7 * 1.12 : 0) + (titleS ? 1.3 : 0));
    const FS = Math.max(48, Math.min(T("size", 64), fitH, (maxW - 2 * PADX - GN - GB) / (1.24 * .86 + emMax + 1.1)));
    const NUMW = 1.24 * .86 * FS, BOX = FS * 1.1;
    const counterW0 = 3.6 * FS * .86;
    const needW = 2 * PADX + NUMW + GN + emMax * FS + GB + BOX;
    const W = Math.min(maxW, Math.max(pos === "center" ? 820 : 640, needW, titleS ? 2 * PADX + tw(titleS, FS) + 48 + counterW0 : 0));
    // 标题放不下：先缩字号（最低 48），还放不下就不显示右上角的已勾计数
    const TFS = titleS ? Math.max(48, Math.min(FS, (W - 2 * PADX - counterW0 - 40) / Math.max(1, tw(titleS, 1)))) : FS;
    const showCounter = titleS && tw(titleS, TFS) + counterW0 + 40 <= W - 2 * PADX;
    const headH = titleS ? TFS * 1.3 + 22 : 0;
    const sumGap = summary ? 26 : 0;
    let RH = FS * 1.7;
    const avail = 680;
    const H0 = PADT + headH + PADB + sumGap;
    if (H0 + RH * (N + (summary ? 1.12 : 0)) > avail) RH = Math.max(FS * 1.4, (avail - H0) / (N + (summary ? 1.12 : 0)));
    const SH = RH * 1.12;
    // 总结行的位置先不留：到 summaryAt 前 0.3 秒卡片往下长出这一行，整卡往上让半行（B11 让位）
    const grow = summary && isFinite(sumAt) ? ez(sumAt - .32, .45, E.morph) : 0;
    const H = H0 - sumGap * (1 - grow) + N * RH + (summary ? SH * grow : 0);
    const cx = pos === "center" ? Math.round(780 - W / 2) : pos === "left" ? 80 : 1920 - 80 - W;
    const cy = Math.max(140, Math.min(820 - H, 480 - H / 2));
    const ry = (i) => PADT + headH + i * RH;
    const sy = PADT + headH + N * RH + sumGap;
    const textX = PADX + NUMW + GN;

    // 卡：从上沿往下展开（高度长出来，影子跟着），再出字
    const hNow = lerp(Math.min(H, PADT + headH + 30), H, cardIn);
    const inner = [];

    // 高光条
    if (visits.length && t >= foc[visits[0]]) {
      const D = .45, LAG = .07;
      const ya = slide(t, (i) => ry(i), sy, D), yb = slide(t - LAG, (i) => ry(i), sy, D);
      const sp = isFinite(sumAt) ? E.precise(k01((t - sumAt) / D)) : 0;
      const hh = lerp(RH, SH, sp) - 12;
      const hTop = Math.min(ya, yb) + 6, hBot = Math.max(ya, yb) + 6 + hh;
      const grow = ez(foc[visits[0]], .45, E.morph);
      const gone = !summary && isFinite(allDone) ? ez(allDone + .45, .32, E.exit) : 0;
      const fill = isFinite(sumAt) ? ez(sumAt + .4, .45, E.precise) : 0;     // 总结行：橙色从左往右刷满（不是整条变色，避免半路的粉色块）
      const hx = 14, hw = W - 28;
      const L = hx + hw * gone, Wd = hw * (grow - gone);
      if (Wd > 1) {
        const ci = curVisit();
        const endT = ci >= 0 ? (isFinite(chk[ci]) ? chk[ci] : Math.max(foc[ci] + 2, dur || foc[ci] + 4)) : 0;
        const prog = ci >= 0 && t < sumAt ? k01((t - foc[ci]) / Math.max(.3, endT - foc[ci])) : 0;
        const progO = ci >= 0 ? 1 - ez(isFinite(chk[ci]) ? chk[ci] : Infinity, .2, E.exit) : 0;
        inner.push(<div key="hl" style={{ position: "absolute", left: L, top: hTop, width: Wd, height: hBot - hTop, borderRadius: 16, overflow: "hidden", zIndex: 5, background: "rgba(217,119,87,.13)", boxShadow: fill > 0 ? `0 ${12 * fill}px ${28 * fill}px rgba(217,119,87,${.32 * fill})` : "none" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 7, background: ACC }} />
          {fill > 0 ? <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: ACC }} /> : null}
          {prog > 0 && progO > 0 ? <div style={{ position: "absolute", left: 24, bottom: 6, height: 4, borderRadius: 2, width: (Wd - 48) * prog, background: ACC, opacity: .55 * progO }} /> : null}
        </div>);
        // 总结行的白字：同一行字，只在刷过的橙色范围里露出来
        if (fill > 0 && summary) inner.push(<div key="smw" style={{ position: "absolute", left: L, top: hTop, width: Wd * fill, height: hBot - hTop, overflow: "hidden", zIndex: 21 }}>
          <Rise at={sumAt + .12} style={{ position: "absolute", left: PADX + 8 - L, top: sy + (SH - FS * 1.06 * 1.25) / 2 - hTop }}><div style={{ fontFamily: HEAD, fontSize: FS * 1.06, lineHeight: 1.25, color: WHITE, whiteSpace: "nowrap" }}>{summary}</div></Rise></div>);
      }
    }

    // 标题 + 已勾计数
    if (titleS) {
      const doneN = chk.reduce((a, c) => a + ez(c + .1, .35, E.out), 0);
      inner.push(<Rise key="tt" at={at + .25} style={{ position: "absolute", left: PADX, top: PADT }}><div style={{ fontFamily: HEAD, fontSize: TFS, lineHeight: 1.25, color: INK, whiteSpace: "nowrap" }}>{titleS}</div></Rise>);
      if (showCounter) inner.push(<Rise key="cn" at={at + .35} style={{ position: "absolute", right: PADX, top: PADT + (TFS * 1.25 - FS * .86 * 1.2) / 2 }}>
        <div style={{ display: "flex", alignItems: "center", fontFamily: MONO, fontWeight: 800, fontSize: FS * .86, color: MUTE, lineHeight: 1.2 }}><Roll v={doneN} size={FS * .86} color={doneN > .5 ? OKC : MUTE} /><span style={{ marginLeft: FS * .2 }}>/ {N}</span></div></Rise>);
      inner.push(<div key="hd" style={{ position: "absolute", left: PADX, top: PADT + headH - 12, height: 3, borderRadius: 2, width: (W - 2 * PADX) * ez(at + .3, .6, E.out), background: INK, opacity: .85 }} />);
    }

    // 行
    ITEMS.forEach((s, i) => {
      if (t < rowT[i] - .01) return;
      const kind = kindOf(i), done = t >= chk[i];
      const pf = t >= foc[i] ? ez(foc[i] + .18, .3, E.out) : 0;   // 高光走到一半（precise 曲线约 0.2 秒）字才变色，不抢在高光前面
      const pc = ez(chk[i] + .1, .35, E.out);
      const visited = visits.includes(i);
      let tc = visited ? mix(SUB, INK, pf) : done ? mix(SUB, INK, pc) : SUB, nc = visited ? mix(MUTE, ACC, pf) : MUTE;
      if (done) {
        nc = mix(visited ? ACC : MUTE, SUB, pc);
        if (kind === "no" || doneStyle !== "ink") tc = mix(INK, kind === "no" ? MUTE : SUB, pc);
      }
      const y = ry(i), ty = y + (RH - FS * 1.25) / 2;
      const strike = done && (kind === "no" || doneStyle === "strike") ? ez(chk[i] + .14, .3, E.lin) : 0;
      inner.push(<Rise key={"n" + i} at={rowT[i]} style={{ position: "absolute", left: PADX, top: ty, zIndex: 20 }}><div style={{ fontFamily: MONO, fontWeight: 800, fontSize: FS * .86, lineHeight: 1.25 * FS / (FS * .86), color: nc }}>{String(i + 1).padStart(2, "0")}</div></Rise>);
      inner.push(<Rise key={"t" + i} at={rowT[i] + .04} style={{ position: "absolute", left: textX, top: ty, zIndex: 20 }}><div style={{ fontFamily: HEAD, fontSize: FS, lineHeight: 1.25, color: tc, whiteSpace: "nowrap" }}>{s}</div></Rise>);
      if (strike > 0) inner.push(<div key={"s" + i} style={{ position: "absolute", left: textX - 6, top: ty + FS * .66, width: (em[i] * FS + 12) * strike, height: 4, borderRadius: 2, zIndex: 21, background: kind === "no" ? ERR : SUB, opacity: .9 }} />);
      inner.push(<CheckBox key={"b" + i} x={W - PADX - BOX} y={y + (RH - BOX) / 2} s={BOX} kind={kind} drawAt={rowT[i] + .08} at={chk[i]} />);
      if (i < N - 1) inner.push(<div key={"d" + i} style={{ position: "absolute", left: PADX, top: y + RH - 1, height: 2, width: (W - 2 * PADX) * ez(rowT[i] + .1, .5, E.out), background: LINE }} />);
    });

    // 总结行：虚线分隔画出 → 字升起 → 高光滑下来、变成整条橙底，字变白
    if (summary && t >= sumAt - .25) {
      inner.push(<svg key="sl" width={W} height={4} style={{ position: "absolute", left: 0, top: sy - sumGap / 2 - 2, overflow: "visible" }}><line x1={PADX} y1={2} x2={PADX + (W - 2 * PADX) * ez(sumAt - .25, .45, E.out)} y2={2} stroke={MUTE} strokeWidth={3} strokeDasharray="10 9" strokeLinecap="round" /></svg>);
      inner.push(<Rise key="sm" at={sumAt + .12} style={{ position: "absolute", left: PADX + 8, top: sy + (SH - FS * 1.06 * 1.25) / 2, zIndex: 20 }}><div style={{ fontFamily: HEAD, fontSize: FS * 1.06, lineHeight: 1.25, color: INK, whiteSpace: "nowrap" }}>{summary}</div></Rise>);
    }

    layers.push(<div key="card" style={{ position: "absolute", left: cx, top: cy + (1 - cardP) * 36, width: W, height: hNow, borderRadius: 28, background: CARD, boxShadow: shadow(.7), overflow: "hidden", transform: `scale(${lerp(.97, 1, cardP) * zoom})`, transformOrigin: "50% 40%", willChange: "transform" }}>{inner}</div>);
  } else {
    // ---------- board：系列节目板（三 / 四格横排） ----------
    const PAD = 44, PADT = 36, PADB = 44, G = 28, NUMF = 76;
    const maxW = pos === "center" ? 1360 : 860;
    const cellW = Math.min(420, (maxW - 2 * PAD - (N - 1) * G) / N);
    const FSb = Math.max(48, Math.min(T("size", 64), (cellW - 64) / Math.max(1, emMax)));
    const tags = keep(P.tags), hasTags = tags.some(Boolean);
    const TFS = 60, headH = titleS ? TFS * 1.3 + 26 : 0;
    const TAGH = hasTags ? 48 * 1.25 + 16 : 0;
    const cellH = Math.max(250, 34 + NUMF + 40 + FSb * 1.25 + 40);
    const SUMF = 52, sumH = summary ? 26 + SUMF * 1.3 : 0;
    const W = Math.max(2 * PAD + N * cellW + (N - 1) * G, titleS ? 2 * PAD + tw(titleS, TFS) : 0);
    const gx = (W - (N * cellW + (N - 1) * G)) / 2;
    const H = PADT + headH + TAGH + cellH + sumH + PADB;
    const cx = pos === "center" ? Math.round(780 - W / 2) : pos === "left" ? 80 : 1920 - 80 - W;
    const cy = Math.round(Math.max(140, Math.min(820 - H, 470 - H / 2)));
    const cellX = (i) => gx + i * (cellW + G), cellY = PADT + headH + TAGH;
    const hNow = lerp(Math.min(H, PADT + headH + 30), H, cardIn);
    const inner = [];

    // 高光块（橙）：在格子之间横滑；位置算出来给白字层裁切用
    let HL = null;
    if (visits.length && t >= foc[visits[0]]) {
      const D = .5, LAG = .08;
      const xa = slide(t, cellX, null, D), xb = slide(t - LAG, cellX, null, D);
      const grow = ez(foc[visits[0]], .45, E.morph);
      const gone = isFinite(allDone) ? ez(allDone + .45, .32, E.exit) : 0;
      const l = Math.min(xa, xb), r = Math.max(xa, xb) + cellW;
      const w0 = r - l;
      HL = { x: l + w0 * gone, y: cellY - 6 * grow, w: w0 * Math.max(0, grow - gone), h: cellH };
      if (HL.w < 1) HL = null;
    }
    const ci = curVisit();

    if (titleS) {
      inner.push(<Rise key="tt" at={at + .25} style={{ position: "absolute", left: PAD, top: PADT }}><div style={{ fontFamily: HEAD, fontSize: TFS, lineHeight: 1.25, color: INK, whiteSpace: "nowrap" }}>{titleS}</div></Rise>);
      inner.push(<div key="hd" style={{ position: "absolute", left: PAD, top: PADT + headH - 14, height: 3, borderRadius: 2, width: (W - 2 * PAD) * ez(at + .3, .6, E.out), background: INK, opacity: .85 }} />);
    }

    // 格子底层（状态色）
    const cellContent = (i, white) => {
      const kind = kindOf(i), done = t >= chk[i];
      const pc = ez(chk[i] + .1, .35, E.out);
      const nc = white ? WHITE : done ? SUB : MUTE;
      const tc = white ? WHITE : done ? mix(MUTE, kind === "no" ? MUTE : INK, pc) : MUTE;
      return <>
        <Rise at={rowT[i] + .1} style={{ position: "absolute", left: 32, top: 34 }}><div style={{ fontFamily: MONO, fontWeight: 800, fontSize: NUMF, lineHeight: 1, color: nc }}>{String(i + 1).padStart(2, "0")}</div></Rise>
        <Rise at={rowT[i] + .16} style={{ position: "absolute", left: 32, top: cellH - 40 - FSb * 1.25 }}><div style={{ fontFamily: HEAD, fontSize: FSb, lineHeight: 1.25, color: tc, whiteSpace: "nowrap" }}>{ITEMS[i]}</div></Rise>
        {!white && done && kind === "no" ? <div style={{ position: "absolute", left: 26, top: cellH - 40 - FSb * 1.25 + FSb * .66, height: 4, borderRadius: 2, width: (em[i] * FSb + 12) * ez(chk[i] + .14, .3, E.lin), background: ERR }} /> : null}
      </>;
    };
    ITEMS.forEach((_, i) => {
      if (t < rowT[i] - .01) return;
      const p = ez(rowT[i], .45, E.snappy), done = t >= chk[i];
      const solid = done ? ez(chk[i], .25, E.out) : 0;
      inner.push(<div key={"c" + i} style={{ position: "absolute", left: cellX(i), top: cellY, width: cellW, height: cellH, zIndex: 10, opacity: k01(p * 3), transform: `translateY(${(1 - p) * 30}px) scale(${lerp(.94, 1, p)})` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 22, background: mix(PAPER, CARD, solid), boxShadow: solid > 0 ? `0 6px 16px rgba(28,25,23,${.08 * solid}), 0 0 0 2px ${LINE}` : "none" }} />
        <svg width={cellW} height={cellH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: 1 - solid }}><rect x={1.5} y={1.5} width={cellW - 3} height={cellH - 3} rx={21} fill="none" stroke={MUTE} strokeWidth={3} strokeDasharray="13 10" /></svg>
        {cellContent(i, false)}
      </div>);
      if (hasTags && tags[i]) {
        const cur = ci === i;
        inner.push(<Rise key={"g" + i} at={rowT[i] + .2} style={{ position: "absolute", left: cellX(i), top: PADT + headH, width: cellW, zIndex: 12 }}><div style={{ textAlign: "center", fontFamily: HEAD, fontSize: 48, lineHeight: 1.25, color: cur ? ACC : SUB, whiteSpace: "nowrap" }}>{tags[i]}</div></Rise>);
      }
    });
    // 高光块 + 白字层（同一组内容，只在高光块范围内露出来，换格时字的颜色跟着块走）
    if (HL) {
      const endT = ci >= 0 ? (isFinite(chk[ci]) ? chk[ci] : Math.max(foc[ci] + 2, dur || foc[ci] + 4)) : 0;
      const prog = ci >= 0 ? k01((t - foc[ci]) / Math.max(.3, endT - foc[ci])) : 0;
      inner.push(<div key="hl" style={{ position: "absolute", left: HL.x, top: HL.y, width: HL.w, height: HL.h, borderRadius: 22, zIndex: 14, background: ACC, boxShadow: "0 16px 34px rgba(217,119,87,.34), 0 4px 10px rgba(28,25,23,.10)" }}>
        {prog > 0 ? <div style={{ position: "absolute", left: 28, bottom: 16, height: 5, borderRadius: 3, width: Math.max(0, HL.w - 56) * prog, background: "rgba(255,255,255,.85)" }} /> : null}
        {prog > 0 ? <div style={{ position: "absolute", left: 28 + Math.max(0, HL.w - 56) * prog, right: 28, bottom: 16, height: 5, borderRadius: 3, background: "rgba(255,255,255,.25)" }} /> : null}
      </div>);
      const clip = `inset(${HL.y}px ${W - HL.x - HL.w}px ${H - HL.y - HL.h}px ${HL.x}px round 22px)`;
      inner.push(<div key="wl" style={{ position: "absolute", left: 0, top: 0, width: W, height: H, zIndex: 15, clipPath: clip }}>
        {ITEMS.map((_, i) => t < rowT[i] - .01 ? null : <div key={i} style={{ position: "absolute", left: cellX(i), top: cellY - 6, width: cellW, height: cellH }}>{cellContent(i, true)}</div>)}
      </div>);
    }
    // 勾章（盖在格子右上角，压在高光块之上）
    ITEMS.forEach((_, i) => { if (t >= chk[i]) inner.push(<CheckBox key={"k" + i} badge x={cellX(i) + cellW - 46} y={cellY - 20} s={66} kind={kindOf(i)} drawAt={0} at={chk[i]} />); });
    if (summary && t >= sumAt - .01) inner.push(<Rise key="sm" at={sumAt} style={{ position: "absolute", left: PAD, top: cellY + cellH + 26, zIndex: 20 }}><div style={{ fontFamily: HEAD, fontSize: SUMF, lineHeight: 1.3, color: INK, whiteSpace: "nowrap" }}>{summary}</div></Rise>);

    layers.push(<div key="card" style={{ position: "absolute", left: cx, top: cy + (1 - cardP) * 36, width: W, height: hNow, borderRadius: 30, background: CARD, boxShadow: shadow(.7), overflow: "hidden", transform: `scale(${lerp(.97, 1, cardP) * zoom})`, transformOrigin: "50% 40%", willChange: "transform" }}>{inner}</div>);
  }

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {P.previewBg ? <Img src={P.previewBg} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} /> : null}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${K})`, transformOrigin: "0 0" }}>
        {P.bg === "none" ? null : <Paper />}
        {layers}
      </div>
    </div>
  );
};
