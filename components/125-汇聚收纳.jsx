// 口播动效库 · 开源精选 · 授权见本仓库 LICENSE：可免费用于自己的视频（含商用），禁止转售、再打包分发组件本身、禁止用于训练 AI 或批量复刻 · https://github.com/cyrusttyj2/koubo-motion-kit
// 汇聚收纳 · 横屏精品件（2026-11-25 v1 入库；2026-12-10 v2 放大 + 让位小窗）
// 信息类型：多源汇聚 / 收纳（converge）；串联接力（relay）。一句话：讲「这些东西最后都收进一个地方」（X、小红书、YouTube 都进我的知识库）时用 converge；
//   讲「A 交给 B、B 交给 C」一棒接一棒（雷达 → 选题 → 写稿 → 成片）时用 relay。
// 借鉴（shotcraft，Apache-2.0，只借手法，皮全换 kit2 浅色）：
//   · bezier-source-converge-merge（他标「好」+ 运动曲线：「这个很有高级感，就是左边的信息跑到右边来，被收纳了。这个好像我们也经常用」）
//     → 每个来源一条贝塞尔曲线错峰描出；来源沿自己的曲线飞过去，三段式缩小（前 75% 缩到 0.62、最后 25% 缩到 0，读作「被吸进去」）；曲线被走过的部分收回。
//   · glow-flyline-moves · orb-flyline-relay（7 分：「知识元素都是动的，然后有一条线把它们串起来」）
//     → relay 模式：光点带彗尾沿弧线接力，落点那一帧节点点亮 + 背后暖光同帧涨亮一拍（共振）；到站后弧线散成细点虚线。暗场霓虹换成纸底杏色柔光。
//   · assemble-then-type-flyin（8 分：「很多元素同时在动，且都有变化」）
//     → 来源卡先从画外错峰飞进来贴位（只有卡），字再从遮罩升起（先骨架后文字）；飞行时 3–4 个同时在空中，错峰有序。
// v1 改过的：原件的「吞并瞬间 outBack +12% 脉冲」违反 R10，改成容器向内收 3.5%（不过冲）+ 一圈细橙环；计数器每收一个滚一格。
// v2（2026-12-10，组件库第二批 C 组；手法不动，Cyrus 给 v1 打 9–10 分）：
//   · 放大约 1.25 倍、整组内容中心挪到 x 760（右下小窗在时让开它，house-style 横屏版式第 7 条）；v1 自报「画面偏小偏左上」。
//   · 收完的结论按副句：默认 72px（≥56），*词* 垫一块厚橙底反白（v1 只是橙字），收完后的橙色面积约 2–3%。
//   · 橙只标正在发生的那一个：来源卡平时墨色小方块，正在飞的那张变橙、拖橙尾；容器里最新收进的那枚小签橙，下一枚来了退回墨色；relay 只有刚点亮的节点橙。
//   · 去掉 v1 的速度运动模糊（12-02 A/B 拍板横屏不开）；进场改急停（snappy），不回弹。
//   · 落定后画面不完全静止：容器 2% 保活慢推 + 里面的小签一枚接一枚轻轻浮一下（2.4 秒一轮）。
//   · 字体换 Noto Sans SC（粗 700）：来源名 52、容器名 60、单位 56、计数 150（关键数字 ≥96）、小签 30（角标）。
// 音效建议起点：来源卡飞入一串轻「嗖」（错峰）；每收进一个一声短「啵 / 咔哒」（音高逐个升半音）；结论升起一声软「叮」。relay：每次落点一声轻打点。
//
// v2.1（2026-12-10 第三轮，按 Gemini 对抗评审）：收完的卡片改成左计数、右清单（收进来的名字一行一行列出，48px，最新一行橙），
//   不再左重右空、也不再用 30px 首字小签；结论居中；去掉计数下面那道 16px 橙棍和落定后的慢推 / 小签浮动（不靠这些凑橙、躲静止）；
//   正在飞的那张整张卡变橙；来源卡进场间隔 enterGap 可调（口播长就拉开，别排好了干等）；recallAt：口播回头点这几项时各行依次亮一下。
//   字体栈只留 Noto Sans SC。
// 画布按 1920×1080 写，ChatCut 里放大到 3840×2160 铺满（按 width/1920 等比缩放）。默认纸底（bg=paper）；bg=none 透明叠在画面上（线自带白色衬底）。
// 安全区（1920 画布）：顶部 y < 120 留给章节导航条；底部 y ≥ 840 是字幕带；右下小窗区 x ≥ 1500 且 y ≥ 590 不放东西。内容在 x 100–1440、y 130–800，中心 x 760。
// 所有时间点都是 props 里的秒数（相对本段开头），对口播字幕卡填，组件里不写死。
const Component = ({ item }) => {
  const frame = useCurrentFrame();
  const vc = useVideoConfig();
  const fps = vc.fps || 30;
  const K = (vc.width || 1920) / 1920;
  const t = frame / fps;
  const dur = (vc.durationInFrames || 0) / fps;
  const P = (item && item.props) || {};

  // ---------- 色、字（色义：墨 = 主体，橙 = 正在发生的那一个 / 结论关键词，灰 = 次要） ----------
  const INK = "#1C1917", ACC = "#D97757", ACC2 = "#EDB59F", SUB = "#6F6760", MUTE = "#A39A90", LINE = "#E4DCCF", CARD = "#FFFDF8";
  const PAPER = /^#[0-9a-fA-F]{6}$/.test(String(P.paper || "")) ? P.paper : "#ECE8DE";
  const HEAD = '"Noto Sans SC",sans-serif';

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
  const E = { snappy: bez(.16, 1, .3, 1), out: bez(.22, 1, .36, 1), emph: bez(.05, .7, .1, 1), precise: bez(.7, 0, .2, 1), morph: bez(.45, 0, .15, 1), smooth: bez(.65, 0, .35, 1), push: bez(.2, 0, 0, 1), exit: bez(.7, 0, .84, 0), lin: (p) => p };
  const k01 = (x) => Math.max(0, Math.min(1, x));
  const lerp = (a, b, p) => a + (b - a) * p;
  const ez = (a, d, f) => (f || E.out)(k01((t - a) / Math.max(1e-3, d)));
  const hex = (h) => (String(h)[0] === "#" ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : (String(h).match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number));
  const mix = (a, b, p) => { const A = hex(a), B = hex(b); return "rgb(" + A.map((v, i) => Math.round(lerp(v, B[i], p))).join(",") + ")"; };
  const tw = (s, size) => { let w = 0; for (const ch of String(s)) { const c = ch.codePointAt(0); w += c > 0x2e80 ? 1 : /[A-Z0-9%]/.test(ch) ? .62 : ch === " " ? .3 : .52; } return w * size; };
  const nums = (s) => String(s == null ? "" : s).split(",").map((x) => x.trim()).filter((x) => x !== "").map(Number).filter((x) => !isNaN(x));
  const list = (s) => String(s == null ? "" : s).split("|").map((x) => x.trim()).filter(Boolean);
  const T = (k, d) => (P[k] == null || P[k] === "" ? d : Number(P[k]));      // 读时间 / 数字 props

  // ---------- 通用件 ----------
  // 文字从遮罩里升起（急停）；out 之后往下沉回遮罩（出场 0.22s，加速离场）
  const Rise = ({ at, out = null, d = .42, children, style }) => {
    const p = ez(at, d, E.snappy), q = out == null ? 0 : ez(out, .22, E.exit);
    if (t < at - .01) return null;
    return <div style={{ overflow: "hidden", ...style }}><div style={{ transform: `translateY(${(1 - p) * 112 + q * 112}%)` }}>{children}</div></div>;
  };
  const shadow = (k = 1) => `0 ${10 + 14 * k}px ${28 + 26 * k}px rgba(28,25,23,${.14 + .06 * k}), 0 0 0 1.5px rgba(28,25,23,.07)`;
  const Paper = () => <div style={{ position: "absolute", inset: 0, background: PAPER, backgroundImage: "radial-gradient(rgba(28,25,23,.075) 1.6px, transparent 1.9px)", backgroundSize: "40px 40px" }} />;
  // 慢推：落定后整块极慢放大（有目的的相机保活，1–3%），不用正弦晃
  const drift = (from, amt = .02) => 1 + amt * k01((t - from) / Math.max(1, (dur || 8) - from));

  // ---------- props ----------
  const str = (k, d) => (P[k] == null || P[k] === "" ? d : String(P[k]));
  const MODE = str("mode", "converge") === "relay" ? "relay" : "converge";
  const ITEMS = list(str("items", MODE === "relay" ? "AI 雷达|选题|写稿|成片" : "X 推文|小红书笔记|YouTube|B站|播客|论文")).slice(0, MODE === "relay" ? 5 : 8);
  const N = ITEMS.length;
  const TGT = str("target", "我的知识库"), UNIT = str("unit", "条");
  const CONC = str("conclusion", MODE === "relay" ? "一条线，*AI 接力*跑完" : "刷到的好东西，*一处*全找到");
  const ICO = list(str("icons", "radar|idea|edit|video"));
  const t0 = T("at", .2);
  const FLY = Math.max(.6, T("fly", MODE === "relay" ? .95 : 1.2)), GAP = Math.max(.1, T("gap", .38));
  const TT = nums(P.times);
  const paper = P.bg !== "none";
  const CS = Math.max(56, T("concSize", 72));                       // 结论 = 副句（字号层级 ≥56）
  const CX = T("centerX", 760);                                      // 整组内容中心（右下小窗在时 760；收了脸可以填 960）
  const plain = (s) => String(s).replace(/\*/g, "");
  // 结论：*词* 垫厚橙底反白（橙块随结论一起升起）
  const rich = (s, fs) => String(s).split("*").map((x, i) => (i % 2 ? <span key={i} style={{ display: "inline-block", background: ACC, color: "#FFFFFF", borderRadius: fs * .24, padding: `0 ${fs * .72}px`, margin: `0 ${fs * .08}px`, lineHeight: 1.6 }}>{x}</span> : <span key={i}>{x}</span>));

  // ---------- 小工具：折线化路径（弧长表 → 按弧长取点 / 切线角） ----------
  const cub = (a, b, c, d, u) => { const v = 1 - u; return { x: v * v * v * a.x + 3 * v * v * u * b.x + 3 * v * u * u * c.x + u * u * u * d.x, y: v * v * v * a.y + 3 * v * v * u * b.y + 3 * v * u * u * c.y + u * u * u * d.y }; };
  const mkPath = (pts) => {
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const len = cum[cum.length - 1] || 1;
    const at = (s) => {
      const sc = Math.max(0, Math.min(len, s)); let i = 1; while (i < cum.length - 1 && cum[i] < sc) i++;
      const a = pts[i - 1], b = pts[i], f = (sc - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
      return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), a: Math.atan2(b.y - a.y, b.x - a.x) };
    };
    return { len, at };
  };
  const circ = (cx, cy, r) => `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0`;
  const ICONS = {
    radar: [circ(24, 24, 17), circ(24, 24, 8.5), "M24 24L37 11"],
    idea: ["M24 6a12 12 0 0 1 7 21.7V32H17v-4.3A12 12 0 0 1 24 6z", "M18 38h12", "M20 43h8"],
    doc: ["M13 5h15l9 9v29H13z", "M28 5v9h9", "M19 24h12", "M19 31h12", "M19 38h7"],
    edit: ["M10 38l2-8L32 10l6 6-20 20z", "M28 14l6 6"],
    video: ["M5 13h27v22H5z", "M32 21l11-6v18l-11-6"],
    folder: ["M5 12h14l4 5h20v23H5z"],
    chat: ["M7 9h34v23H22l-9 8v-8H7z", "M15 18h18", "M15 24h11"],
    search: [circ(21, 21, 12), "M30 30L42 42"],
    check: ["M9 25l10 10L39 13"],
    send: ["M6 23L42 7L30 42L23 27z", "M23 27L42 7"],
    play: [circ(24, 24, 17), "M20 16l12 8-12 8z"],
    bolt: ["M27 4L11 27h12l-3 17 17-24H25z"],
  };
  const Icon = ({ name, size, color, sw = 3.4 }) => (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
      {(ICONS[name] || ICONS.doc).map((d, i) => <path key={i} d={d} />)}
    </svg>
  );

  const layers = [];
  if (paper) layers.push(<Paper key="paper" />);

  if (MODE === "converge") {
    // ---------- 几何：左边一列来源卡，右边一个容器；整组（卡左沿 → 容器右沿）以 CX 居中 ----------
    const SP = N > 1 ? Math.min(140, 704 / N) : 0;                   // 整列（N−1 个间距 + 一张卡高）≤ 690，上下不进导航带和字幕带
    const CHt = Math.min(108, (SP || 140) - 14), FS = Math.max(40, Math.min(56, Math.round(CHt * .52))), TL0 = Math.round(CHt * .6);   // 卡高、来源名字号（标签 ≥40）、首字方块
    const CW0 = 640, CH0 = 450;                                     // 容器（v1 480×330）
    const cws = ITEMS.map((s) => 28 + TL0 + 20 + tw(s, FS) * 1.04 + 34);
    const maxW = Math.max(...cws);
    const span = Math.max(maxW + 300 + CW0, 1240);                    // 卡 + 中间飞行段 + 容器
    const SX = Math.max(100, CX - span / 2);
    const C0 = { x: Math.min(1430 - CW0 / 2, SX + span - CW0 / 2), y: 470, w: CW0, h: CH0 };
    const ys = ITEMS.map((_, i) => C0.y + (i - (N - 1) / 2) * SP);
    const IN = { x: C0.x - C0.w / 2, y: C0.y };
    const X1 = Math.min(IN.x - 220, SX + maxW + 60);
    const paths = ys.map((y, i) => {
      const p0 = { x: SX + cws[i], y }, a = { x: X1, y }, k1 = (IN.x - X1) * .5, k2 = (IN.x - X1) * .42;
      const pts = [p0, a]; for (let k = 1; k <= 64; k++) pts.push(cub(a, { x: X1 + k1, y }, { x: IN.x - k2, y: IN.y }, IN, k / 64));
      return { ...mkPath(pts), d: `M ${p0.x} ${y} L ${X1} ${y} C ${X1 + k1} ${y} ${IN.x - k2} ${IN.y} ${IN.x} ${IN.y}`, p0 };
    });
    const flyAt = T("flyAt", t0 + 1.7);
    const dep = ITEMS.map((_, i) => (TT[i] != null ? TT[i] : flyAt + i * GAP));
    const arr = dep.map((d) => d + FLY);
    const lastArr = Math.max(...arr);
    const tFin = lastArr + .5;
    const concAt = T("concAt", tFin + .8);
    const EG = Math.max(.05, T("enterGap", .25));                     // 来源卡一张接一张进场的间隔（v1 0.09；要读的一个接一个，口播长就拉开，别让卡排好以后干等）
    const drawAt = (i) => t0 + i * EG + .45;
    const nIn = arr.filter((a) => t >= a).length;
    // 起飞后前 28% 的路程里，卡片从右往左收成只剩首字小签（名字被收进去），之后小签沿线飞、三段式缩小
    const cm = (fp) => E.smooth(k01(fp / .28));
    const csc = (fp) => 1.03 * (fp < .75 ? lerp(1, .62, fp / .75) : lerp(.62, 0, (fp - .75) / .25));
    const chipLen = (i, fp) => lerp(cws[i], CHt, cm(fp)) * csc(fp);
    const la = Math.max(-99, ...arr.filter((a) => t >= a));
    // 第 i 张卡「正在发生」的程度：起飞前 0.2 秒变橙，落进容器后橙交给容器里的小签
    // 只让「最新起飞的那一张」是橙的：下一张起飞时它退回白卡（同一时刻天上可能有三张在飞，橙只给一张）
    const flyCur = (i) => ez(dep[i] - .12, .15, E.out) * (1 - ez(i + 1 < N ? dep[i + 1] - .12 : arr[i], .15, E.out));

    // 路径（底下）：描出 → 飞过时从起点收回；橙色拖尾跟着卡
    const svg = [];
    paths.forEach((pa, i) => {
      const dr = ez(drawAt(i), .55, E.lin);
      if (dr <= 0) return;
      const fp = E.smooth(k01((t - dep[i]) / FLY));
      if (fp >= 1) return;
      const s = pa.len * fp;
      const off = t < dep[i] ? pa.len * (1 - dr) : -s;
      if (!paper) svg.push(<path key={"cs" + i} d={pa.d} pathLength={pa.len} fill="none" stroke="rgba(255,253,248,.85)" strokeWidth={9} strokeLinecap="round" strokeDasharray={`${pa.len} ${pa.len}`} strokeDashoffset={off} />);
      svg.push(<path key={"ln" + i} d={pa.d} pathLength={pa.len} fill="none" stroke={paper ? "#C5B9A9" : SUB} strokeWidth={3.5} strokeLinecap="round" strokeDasharray={`${pa.len} ${pa.len}`} strokeDashoffset={off} />);
      if (t >= dep[i]) {
        const TL = 240 * (1 - k01((fp - .78) / .22)), back = chipLen(i, fp);
        svg.push(<path key={"tr" + i} d={pa.d} pathLength={pa.len} fill="none" stroke={ACC} strokeWidth={11} strokeLinecap="round" strokeDasharray={`${TL} ${pa.len * 2}`} strokeDashoffset={-(s - back - TL)} opacity={.9} />);
      }
      // 数据包：描完后沿线跑，卡起飞前收掉（画面一直在动）
      const de = drawAt(i) + .55;
      if (t > de && t < dep[i]) {
        const ph = (((t - de) / 1.5 + i * .17) % 1 + 1) % 1, q = pa.at(pa.len * ph);
        const op = (1 - Math.abs(ph - .5) * 1.4) * k01((t - de) / .25) * k01((dep[i] - t) / .2);
        if (op > .02) svg.push(<g key={"pk" + i} opacity={op}><circle cx={q.x} cy={q.y} r={16} fill={ACC} fillOpacity={.18} /><circle cx={q.x} cy={q.y} r={7.5} fill={ACC} /></g>);
      }
    });
    layers.push(<svg key="paths" width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>{svg}</svg>);

    // 来源卡：从画外错峰急停飞进来贴位（只有卡），字再升起；起飞前轻抬一下，沿曲线飞走、三段式缩小
    ITEMS.forEach((name, i) => {
      const ea = t0 + i * EG; if (t < ea) return;
      const fp = E.smooth(k01((t - dep[i]) / FLY));
      if (fp >= 1) return;
      const pa = paths[i], cw = cws[i];
      const e = ez(ea, .55, E.snappy);
      let ax, ay, rot = 0, sc = 1;
      if (t < dep[i]) {
        ax = pa.p0.x - (1 - e) * (pa.p0.x + 60 + 40 * (i % 3)); ay = pa.p0.y + (1 - e) * (i % 2 ? 1 : -1) * (60 + 20 * (i % 3)); rot = (1 - e) * (i % 2 ? 7 : -6);
        sc = 1 + .03 * ez(dep[i] - .22, .22, E.out);
      } else {
        const q = pa.at(pa.len * fp); ax = q.x; ay = q.y; rot = Math.max(-16, Math.min(16, q.a * 180 / Math.PI * .45));
        sc = csc(fp);
      }
      // 正在飞的那张整张卡变橙（强调拍），首字方块反成卡片白；落进容器后橙交给容器里刚收进去的那一行
      const cur = flyCur(i);
      const mono = Array.from(name)[0] || "·";
      const fpc = t < dep[i] ? 0 : fp, w = lerp(cw, CHt, cm(fpc)), ml = lerp(28, (CHt - TL0) / 2, cm(fpc));
      layers.push(<div key={"src" + i} style={{ position: "absolute", left: ax - w, top: ay - CHt / 2, width: w, height: CHt, borderRadius: 26, background: mix(CARD, ACC, cur), overflow: "hidden", boxShadow: shadow(Math.max(.2, .35 + (sc - 1) * 8)), transformOrigin: "100% 50%", transform: `rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`, whiteSpace: "nowrap", zIndex: 5 }}>
        <div style={{ position: "absolute", left: ml, top: (CHt - TL0) / 2, width: TL0, height: TL0, borderRadius: 16, background: mix(INK, CARD, cur), color: mix("#FFFFFF", ACC, cur), fontFamily: HEAD, fontWeight: 700, fontSize: 34, lineHeight: TL0 + "px", textAlign: "center", transform: `scale(${ez(ea + .2, .28, E.snappy).toFixed(3)})` }}>{mono}</div>
        <Rise at={ea + .16} d={.36} style={{ position: "absolute", left: 28 + TL0 + 20, top: (CHt - FS * 1.24) / 2 }}><div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: FS, lineHeight: 1.24, color: mix(INK, "#FFFFFF", cur) }}>{name}</div></Rise>
      </div>);
    });

    // 容器：每收一个向内收 3.5%（不过冲）、细橙环一圈、计数滚一格、底下多一枚小签；收完整体移到内容中心、展宽、结论升起
    const cIn = ez(t0 + .2, .6, E.out);
    if (t >= t0 + .2) {
      const pan = E.precise(k01((t - tFin) / 1.0)), grow = E.morph(k01((t - tFin - .1) / .9));
      const Wf = Math.max(C0.w, Math.min(1300, tw(plain(CONC), CS) * 1.06 + CS * 1.6 + 110));
      const cx = lerp(C0.x, CX, pan), cw = lerp(C0.w, Wf, grow), ch = lerp(C0.h, C0.h + CS * 1.6 + 44, grow), cy = lerp(C0.y, 472, pan);
      let sq = 0; arr.forEach((a) => { sq += .035 * Math.sin(Math.PI * k01((t - a) / .34)); });
      // 结论出来那一下镜头快推到结果上（0.45 秒 push 强缓出，house-style v2 第 5 条），之后 2% 保活慢推；推完上下不进导航条和字幕带
      const ZF = Math.min(T("endZoom", 1.2), 690 / Math.max(1, C0.h + CS * 1.6 + 44), 1300 / Math.max(1, Wf));   // 推完上沿 ≥127、下沿 ≤817，离字幕框 27px
      const zm = lerp(1, ZF, ez(concAt - .1, .45, E.push));          // 第三轮去掉落定后的 2% 慢推：不拿慢推躲静止检查，保活靠 recallAt 这类真节拍
      const scl = (1 - sq) * lerp(.92, 1, cIn) * zm;
      const left = cx - cw / 2, top = cy - ch / 2;
      const rp = (t - la) / .55;
      if (rp >= 0 && rp <= 1) layers.push(<div key="ring" style={{ position: "absolute", left, top, width: cw, height: ch, borderRadius: 34, border: `4px solid ${ACC}`, opacity: .55 * (1 - rp), transform: `scale(${1 + .06 * E.out(rp)})`, zIndex: 6 }} />);
      const pr = ez(la, .3, E.out), NF = 150, NH = 160;
      // 计数：收的时候是橙的（每收进一个滚一格，正在发生），结论出来后退回墨色，橙交给结论关键词
      const nCol = mix(ACC, INK, ez(concAt, .3, E.out));
      const NB = (n, k) => <div key={k} style={{ position: "absolute", left: 0, top: 0, fontFamily: HEAD, fontWeight: 700, fontSize: NF, lineHeight: NH + "px", color: nCol, transform: `translateY(${k === "new" ? (1 - pr) * 100 : -pr * 100}%)` }}>{n}</div>;
      // 右栏：收进来的东西一行一行列出来（首字方块 + 名字 48px），最新那一行橙，下一行来了退回墨色——收完卡片左数字、右清单，不再左重右空
      const LIST = N <= 5, RH = 66, LF = 48;
      const recall = T("recallAt", -1);                               // recallAt：口播回头点一下这几项时，各行依次亮一下（真信息节拍）
      // 计数块 + 清单整组在卡里水平居中（左计数、右清单，中间留 100）
      const cntW = Math.max(1, String(nIn).length) * NF * .6 + 10 + 16 + tw(UNIT, 56) * 1.04;
      const lstW = 52 + 14 + Math.max(...ITEMS.map((x) => tw(x, LF) * 1.04));
      const gx = Math.max(40, (cw - (cntW + 100 + lstW)) / 2), listX = gx + cntW + 100;
      const hdW = 60 + 18 + tw(TGT, 60) * 1.04, hx = Math.max(40, (cw - hdW) / 2);
      const listH = N * RH, listY = 132 + Math.max(0, (NH + 30 - listH) / 2);
      layers.push(<div key="box" style={{ position: "absolute", left, top, width: cw, height: ch, borderRadius: 34, background: CARD, boxShadow: shadow(.8), transform: `scale(${scl.toFixed(4)})`, clipPath: `inset(0 round 34px)`, opacity: k01(cIn * 3), zIndex: 6 }}>
        {/* 入口：左边一道杏色槽（东西从这里进去） */}
        <div style={{ position: "absolute", left: 0, top: C0.h / 2 - 56, width: 8, height: 112, borderRadius: 4, background: ACC2, opacity: 1 - pan }} />
        <div style={{ position: "absolute", left: LIST ? hx : 40, top: 34, display: "flex", alignItems: "center", gap: 18, whiteSpace: "nowrap" }}>
          <div style={{ transform: `scale(${ez(t0 + .45, .35, E.snappy).toFixed(3)})` }}><Icon name="folder" size={60} color={INK} sw={3.6} /></div>
          <Rise at={t0 + .55}><div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 60, lineHeight: 1.24, color: INK }}>{TGT}</div></Rise>
        </div>
        <div style={{ position: "absolute", left: LIST ? gx : 40, top: 124, display: "flex", alignItems: "flex-end", gap: 16 }}>
          <Rise at={t0 + .7}><div style={{ position: "relative", width: Math.max(1, String(nIn).length) * NF * .6 + 10, height: NH, overflow: "hidden" }}>
            {nIn > 0 && pr < 1 ? NB(nIn - 1, "old") : null}{NB(nIn, "new")}
          </div></Rise>
          <Rise at={t0 + .78} style={{ paddingBottom: 22 }}><div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 56, lineHeight: 1.24, color: SUB }}>{UNIT}</div></Rise>
        </div>
        {LIST ? ITEMS.map((s, i) => {
          if (t < arr[i]) return null; const p = ez(arr[i], .36, E.snappy);
          const rc = recall >= 0 ? Math.sin(Math.PI * k01((t - recall - i * .14) / .42)) : 0;
          const newest = Math.max(1 - (i + 1 < N ? ez(arr[i + 1], .25, E.out) : ez(concAt, .3, E.out)), rc);
          return <div key={i} style={{ position: "absolute", left: listX, top: listY + i * RH, height: RH - 10, display: "flex", alignItems: "center", gap: 14, whiteSpace: "nowrap", transform: `translateX(${((1 - p) * -40).toFixed(1)}px)`, opacity: k01(p * 3) }}>
            <div style={{ width: 52, height: 52, borderRadius: 13, background: mix(INK, ACC, newest), color: "#fff", fontFamily: HEAD, fontWeight: 700, fontSize: 30, lineHeight: "52px", textAlign: "center" }}>{Array.from(s)[0]}</div>
            <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: LF, lineHeight: 1.2, color: mix(INK, ACC, newest * .9) }}>{s}</div>
          </div>;
        }) : <div style={{ position: "absolute", left: 40, top: 322, display: "flex", gap: 12 }}>
          {ITEMS.map((s, i) => {
            if (t < arr[i]) return null; const p = ez(arr[i], .38, E.snappy);
            const newest = 1 - (i + 1 < N ? ez(arr[i + 1], .25, E.out) : ez(concAt, .3, E.out));
            return <div key={i} style={{ width: Math.min(66, (C0.w - 80) / Math.max(1, N) - 12), height: 58, borderRadius: 14, background: mix(INK, ACC, newest), color: "#fff", fontFamily: HEAD, fontWeight: 700, fontSize: 30, lineHeight: "58px", textAlign: "center", transform: `translateY(${((1 - p) * -30).toFixed(2)}px) scale(${lerp(.6, 1, p).toFixed(3)})`, opacity: k01(p * 4) }}>{Array.from(s)[0]}</div>;
          })}
        </div>}
        <Rise at={concAt} style={{ position: "absolute", left: 0, width: cw, top: C0.h - 6, whiteSpace: "nowrap", textAlign: "center", paddingTop: 4, paddingBottom: 6 }}><div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: CS, lineHeight: 1.6, color: INK }}>{rich(CONC, CS)}</div></Rise>
      </div>);
    }
  } else {
    // ---------- relay：节点横排起伏，光点带彗尾一棒接一棒；整排以 CX 居中 ----------
    const R = 96, half = Math.min(560, 150 + 130 * (N - 1)), x0 = CX - half, x1 = CX + half;
    const pos = ITEMS.map((_, i) => ({ x: N > 1 ? lerp(x0, x1, i / (N - 1)) : CX, y: i % 2 ? 350 : 470 }));
    const HOP = FLY;
    const lit = [t0 + .55];
    for (let i = 1; i < N; i++) lit.push(TT[i - 1] != null ? Math.max(TT[i - 1], lit[i - 1] + HOP + .1) : lit[i - 1] + .35 + HOP);
    const hopAt = (i) => lit[i + 1] - HOP;      // 第 i 段（i → i+1）起跑
    const concAt = T("concAt", lit[N - 1] + .6);
    // 只有刚点亮的那个节点是橙的：下一个点亮时它退回墨色；结论出来后全部墨色，橙交给结论关键词
    const curL = (i) => ez(lit[i], .25, E.out) * (1 - (i + 1 < N ? ez(lit[i + 1], .3, E.out) : ez(concAt, .3, E.out)));
    const grow = bez(.45, 0, .2, 1);
    const arcs = [];
    for (let i = 0; i < N - 1; i++) {
      const A = pos[i], B = pos[i + 1], a0 = { x: A.x + R * Math.cos(-.55), y: A.y + R * Math.sin(-.55) }, b0 = { x: B.x - R * Math.cos(-.55), y: B.y + R * Math.sin(-.55) };
      const lift = 160, c1 = { x: lerp(a0.x, b0.x, .3), y: Math.min(a0.y, b0.y) - lift }, c2 = { x: lerp(a0.x, b0.x, .7), y: Math.min(a0.y, b0.y) - lift };
      const pts = []; for (let k = 0; k <= 64; k++) pts.push(cub(a0, c1, c2, b0, k / 64));
      arcs.push({ ...mkPath(pts), d: `M ${a0.x} ${a0.y} C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${b0.x} ${b0.y}` });
    }
    // 暖光（节点背后，纸底上的杏色柔光；落点那一帧同帧涨亮）
    pos.forEach((p, i) => {
      const ap = ez(t0 + i * .12, .6, E.out); if (ap <= 0) return;
      const su = t < lit[i] ? 0 : t < lit[i] + 5 / 30 ? E.out((t - lit[i]) / (5 / 30)) : 1 - E.smooth(k01((t - lit[i] - 5 / 30) / (15 / 30)));
      const op = ap * (.14 + .34 * curL(i) + .5 * su), S = 520 * (1 + .12 * su) * drift(lit[N - 1], .04);
      layers.push(<div key={"glow" + i} style={{ position: "absolute", left: p.x - S / 2, top: p.y - S / 2, width: S, height: S, borderRadius: "50%", background: "radial-gradient(circle, rgba(237,181,159,.85) 0%, rgba(237,181,159,.35) 38%, rgba(237,181,159,0) 70%)", opacity: op }} />);
    });
    const svg = [];
    arcs.forEach((ac, i) => {
      const hs = hopAt(i); if (t < hs) return;
      const gp = grow(k01((t - hs) / HOP)), s = ac.len * gp;
      const arrived = t >= lit[i + 1], dis = ez(lit[i + 1] + 4 / 30, .45, E.out);
      if (!paper) svg.push(<path key={"cs" + i} d={ac.d} fill="none" stroke="rgba(255,253,248,.85)" strokeWidth={9} strokeLinecap="round" pathLength={ac.len} strokeDasharray={`${s} ${ac.len}`} opacity={1 - dis * .6} />);
      svg.push(<path key={"ln" + i} d={ac.d} fill="none" stroke={ACC} strokeWidth={5} strokeLinecap="round" pathLength={ac.len} strokeDasharray={`${s} ${ac.len}`} opacity={1 - dis} />);
      if (dis > 0) svg.push(<path key={"dt" + i} d={ac.d} fill="none" stroke={paper ? MUTE : SUB} strokeWidth={4} strokeLinecap="round" strokeDasharray="0.1 16" opacity={dis * .9} />);
      if (!arrived) {
        for (let j = 10; j >= 0; j--) {
          const q = ac.at(s - j * 14); if (s - j * 14 < 0) continue;
          const r = j === 0 ? 10 : 7 * (1 - j / 12);
          svg.push(<circle key={"o" + i + "_" + j} cx={q.x} cy={q.y} r={r} fill={ACC} opacity={j === 0 ? 1 : .42 * (1 - j / 11)} />);
        }
        const q = ac.at(s);
        svg.push(<circle key={"h" + i} cx={q.x} cy={q.y} r={28} fill={ACC} opacity={.16} />);
      }
    });
    layers.push(<svg key="arcs" width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>{svg}</svg>);
    pos.forEach((p, i) => {
      const ea = t0 + i * .12; if (t < ea) return;
      const ap = ez(ea, .5, E.snappy), lp = ez(lit[i], .25, E.out), cp = curL(i);
      const rp = (t - lit[i]) / .6;
      if (rp >= 0 && rp <= 1) layers.push(<div key={"rg" + i} style={{ position: "absolute", left: p.x - R, top: p.y - R, width: 2 * R, height: 2 * R, borderRadius: "50%", border: `3px solid ${ACC}`, opacity: .6 * (1 - rp), transform: `scale(${1 + .9 * E.out(rp)})` }} />);
      layers.push(<div key={"nd" + i} style={{ position: "absolute", left: p.x - R, top: p.y - R, width: 2 * R, height: 2 * R, borderRadius: "50%", background: mix(CARD, ACC, cp), boxShadow: `${shadow(.4 + .4 * lp)}, inset 0 0 0 ${2 + 2 * lp}px ${mix(LINE, mix(INK, ACC, cp), lp)}`, transform: `translateY(${(1 - ap) * 46}px) scale(${lerp(.8, 1, ap).toFixed(3)})`, opacity: k01(ap * 3), display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name={ICO[i] || "doc"} size={88} color={mix(mix(MUTE, INK, lp), "#FFFFFF", cp)} />
      </div>);
      const lw = tw(ITEMS[i], 56) * 1.04 + 10;
      layers.push(<Rise key={"lb" + i} at={ea + .3} style={{ position: "absolute", left: p.x - lw / 2, top: p.y + R + 18, width: lw, textAlign: "center", whiteSpace: "nowrap" }}><div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 56, lineHeight: 1.24, color: mix(MUTE, INK, lp) }}>{ITEMS[i]}</div></Rise>);
    });
    const cw = tw(plain(CONC), CS) * 1.04 + CS * .6 + 10;
    layers.push(<Rise key="conc" at={concAt} style={{ position: "absolute", left: CX - cw / 2, top: 690, width: cw, whiteSpace: "nowrap", textAlign: "center", paddingTop: 4, paddingBottom: 6 }}><div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: CS, lineHeight: 1.3, color: INK }}>{rich(CONC, CS)}</div></Rise>);
  }

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {P.previewBg ? <Img src={P.previewBg} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} /> : null}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${K})`, transformOrigin: "0 0" }}>
        {layers}
      </div>
    </div>
  );
};
