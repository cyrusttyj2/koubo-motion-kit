// 口播动效库 · 开源精选 · 授权见本仓库 LICENSE：可免费用于自己的视频（含商用），禁止转售、再打包分发组件本身、禁止用于训练 AI 或批量复刻 · https://github.com/cyrusttyj2/koubo-motion-kit
// 命令面板 · 由 原生/build.py 生成，别直接改（改 src/命令面板.jsx 或 _kit.jsx 后重跑）
// 原生组件公共头部（_kit.jsx，2026-12-11）。别在 dist/ 里改：改这里或 src/，再跑 build.py。
// 画布按 1920×1080 写，按宽度等比放大；安全区：顶部 y<120 章节导航，底部 y≥840 字幕带，右下小窗 x≥1500 且 y≥590。
import { useCurrentFrame, useVideoConfig, Img, Video } from "remotion";
const Component = ({ item }) => {
  const frame = useCurrentFrame();
  const vc = useVideoConfig();
  const fps = vc.fps;
  const VW = (item && item.width) || vc.width, VH = (item && item.height) || vc.height;
  const K = VW / 1920;
  const t = frame / fps;
  const dur = vc.durationInFrames / fps;
  const P = (item && item.props) || {};
  const S = (k, d = "") => (P[k] == null || P[k] === "" ? d : String(P[k]));
  const T = (k, d) => (P[k] == null || P[k] === "" || isNaN(Number(P[k])) ? d : Number(P[k]));
  const L = (k, d = "") => S(k, d).split("|").map((x) => x.trim()).filter(Boolean);
  // ---- 色 ----
  const INK = S("ink", "#1A1814"), ACC = S("accent", "#D97757"), SUB = "#6F675C", MUTE = "#A79D8F", LINE = "#D9D1C2", CARD = "#FFFDF8", PAPER = "#ECE8DE", OK = "#3F8F5F", ERR = "#B4483A";
  const BODY = `"${S("fontBody", "Noto Sans SC")}","Noto Sans SC",sans-serif`, SERIF = `"${S("fontSerif", "Noto Serif SC")}",serif`, MONO = `"${S("fontMono", "JetBrains Mono")}","Noto Sans SC",monospace`;
  // ---- 时间 ----
  const bez = (x1, y1, x2, y2) => {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sx = (u) => ((ax * u + bx) * u + cx) * u, sy = (u) => ((ay * u + by) * u + cy) * u;
    return (p) => { if (p <= 0) return 0; if (p >= 1) return 1; let lo = 0, hi = 1, u = p; for (let i = 0; i < 26; i++) { u = (lo + hi) / 2; if (sx(u) < p) lo = u; else hi = u; } return sy(u); };
  };
  const E = { snappy: bez(.16, 1, .3, 1), out: bez(.22, 1, .36, 1), push: bez(.2, 0, 0, 1), precise: bez(.7, 0, .2, 1), morph: bez(.45, 0, .15, 1), smooth: bez(.65, 0, .35, 1), exit: bez(.7, 0, .84, 0), lin: (p) => p };
  const k01 = (x) => Math.max(0, Math.min(1, x));
  const lerp = (a, b, p) => a + (b - a) * p;
  const ez = (a, d, f) => (f || E.snappy)(k01((t - a) / Math.max(1e-3, d)));
  // 一组时间点：填了 times 用 times（对口播），没填就在 from–to 之间平均分
  const beats = (n, from, to, key = "times") => { const u = S(key).split(",").map((x) => x.trim()).filter(Boolean).map(Number).filter((x) => !isNaN(x)); return Array.from({ length: n }, (_, i) => (u[i] != null ? u[i] : n < 2 ? from : lerp(from, to, i / (n - 1)))); };
  const cur = (ts) => { let k = -1; ts.forEach((x, i) => { if (t >= x) k = i; }); return k; };
  const rnd = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
  const drift = (from = 0, amt = .02) => 1 + amt * k01((t - from) / Math.max(1, dur - from));   // 落定后慢推保活
  // ---- 色彩 / 排字 ----
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, p) => { const A = hex(a), B = hex(b); return "rgb(" + A.map((v, i) => Math.round(lerp(v, B[i], k01(p)))).join(",") + ")"; };
  const rgba = (h, a) => "rgba(" + hex(h).join(",") + "," + a + ")";
  const tw = (s, size) => { let w = 0; for (const ch of String(s)) { const c = ch.codePointAt(0); w += c > 0x2e80 ? 1 : /[A-Z0-9%@&MW]/.test(ch) ? .66 : ch === " " ? .28 : /[ilj.,:'!|]/.test(ch) ? .3 : .56; } return w * size; };
  const fit = (s, maxW, size, min = 28) => Math.max(min, Math.min(size, size * maxW / Math.max(1, tw(s, size))));   // 字多了自动缩，不破版
  // 「*词*」= 强调；返回 [{ch, hot}]
  const rich = (s) => { const r = []; let hot = false; for (const ch of String(s)) { if (ch === "*") hot = !hot; else r.push({ ch, hot }); } return r; };
  const kv = (x) => { const m = /[：:]/.exec(x); return m ? [x.slice(0, m.index).trim(), x.slice(m.index + 1).trim()] : [x, ""]; };   // 「名字：内容」只在第一个冒号处断
  const plain = (s) => String(s).replace(/\*/g, "");
  // ---- 通用件 ----
  const abs = (l, tp, w, h, more) => ({ position: "absolute", left: l, top: tp, width: w, height: h, ...(more || {}) });
  const sh = (k = 1) => `0 ${2 * k}px ${6 * k}px rgba(60,44,24,.08), 0 ${18 * k}px ${46 * k}px rgba(60,44,24,${.10 + .05 * k})`;
  const card = (l, tp, w, h, more) => abs(l, tp, w, h, { background: CARD, borderRadius: 28, boxShadow: sh(1), ...(more || {}) });
  const Check = ({ x, y, r = 30, p = 1, color = OK }) => <svg width={r * 2} height={r * 2} viewBox="0 0 60 60" style={abs(x - r, y - r, r * 2, r * 2, { transform: `scale(${.6 + .4 * p})`, opacity: k01(p * 3) })}><circle cx="30" cy="30" r="29" fill={color} /><path d="M17 31 L26.5 40 L43 22" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="40" strokeDashoffset={40 * (1 - k01(p * 1.4 - .4))} /></svg>;
  const imgs = (n) => Array.from({ length: n }, (_, i) => S("img" + (i + 1)));
  // 逐字从遮罩升起；刚出来那几个字是橙的，0.25 秒后转墨；*词* 保持橙
  const Line = ({ s, at = 0, size = 96, x = 960, y = 480, align = "center", w = 1600, color = INK, weight = 700, gap = .028, out = null, font = BODY, hotInk = ACC, flash = true, ls = 0 }) => {
    const cs = rich(s), fs = fit(plain(s), w, size); if (t < at - .01) return null;
    const q = out == null ? 0 : ez(out, .24, E.exit); if (q >= 1) return null;
    const left = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
    return <div style={abs(left, y - fs * .68, w, fs * 1.36, { overflow: "hidden", whiteSpace: "pre", textAlign: align, fontFamily: font, fontWeight: weight, fontSize: fs, lineHeight: fs * 1.36 + "px", letterSpacing: ls, color })}>
      {cs.map((c, i) => { const p = ez(at + i * gap, .42), warm = flash ? 1 - k01((t - at - i * gap - .16) / .25) : 0; return <span key={i} style={{ display: "inline-block", transform: `translateY(${(1 - p) * 115 - q * 115}%)`, color: c.hot ? hotInk : warm > 0 ? mix(color.startsWith("#") ? color : INK, ACC, warm) : color }}>{c.ch === " " ? " " : c.ch}</span>; })}
    </div>;
  };
  // 四角星 = 全账号统一的「AI 在处理」信号
  const Star = ({ x, y, r = 30, color = ACC, spin = 0, op = 1 }) => <svg width={r * 2} height={r * 2} viewBox="-50 -50 100 100" style={abs(x - r, y - r, r * 2, r * 2, { transform: `rotate(${spin}deg)`, opacity: op })}><path d="M0 -48 C5 -14 14 -5 48 0 C14 5 5 14 0 48 C-5 14 -14 5 -48 0 C-14 -5 -5 -14 0 -48Z" fill={color} /></svg>;
  const starSpin = (from = 0) => { const n = Math.max(0, t - from) / .9, k = Math.floor(n); return 90 * (k + E.precise(k01((n - k) * 1.6))); };   // 一格一格转，不匀速
  const Cursor = ({ x, y, s = 1, press = 0 }) => <svg width={64 * s} height={64 * s} viewBox="0 0 32 32" style={abs(x - 8 * s, y - 5 * s, 64 * s, 64 * s, { transform: `scale(${1 - .14 * press})`, transformOrigin: "20% 14%", filter: "drop-shadow(0 6px 8px rgba(40,28,12,.35))" })}><path d="M5 3 L5 24 L10.5 19 L14 27 L18 25.2 L14.6 17.6 L22 17.2 Z" fill="#1A1814" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" /></svg>;
  const press = (at) => { const p = (t - at) / .28; return p < 0 || p > 1 ? 0 : p < .35 ? p / .35 : 1 - (p - .35) / .65; };
  // 图位：填了素材 ID 放真图，没填画一张像样的占位（套模板时就好看，换图即用）
  const Slot = ({ src, w, h, seed = 0, kind = "photo", r = 0, pos = "50% 0%" }) => {
    const base = { position: "relative", width: w, height: h, borderRadius: r, overflow: "hidden", background: CARD };
    if (src) return <div style={base}><Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} /></div>;
    const u = w / 100;
    if (kind === "photo") { const pal = [["#F2C9A8", "#D97757", "#7C3F2A"], ["#DDE3D2", "#8FA07A", "#3E4A36"], ["#E6DCCB", "#B79B74", "#4B3B28"], ["#D6DEE4", "#7F97A8", "#2F4250"], ["#F0D9D0", "#C98A7C", "#5D2F2B"], ["#E9E3C8", "#C2A63F", "#5A4A18"]][seed % 6];
      return <div style={{ ...base, background: `linear-gradient(${pal[0]},${mix(pal[0], pal[1], .45)})` }}><div style={abs(w * (.18 + .5 * rnd(seed, 3)), h * .16, h * .24, h * .24, { borderRadius: "50%", background: "#FFF6E6" })} /><svg width={w} height={h} viewBox="0 0 100 100" preserveAspectRatio="none" style={abs(0, 0, w, h)}><path d={`M0 ${62 + 8 * rnd(seed, 1)} C20 ${44 + 10 * rnd(seed, 2)} 34 ${70} 52 ${56 + 8 * rnd(seed, 4)} S86 ${48} 100 ${60} V100 H0Z`} fill={pal[1]} /><path d={`M0 ${82} C26 ${64 + 8 * rnd(seed, 5)} 46 ${90} 66 ${76} S92 ${74} 100 ${80} V100 H0Z`} fill={pal[2]} /></svg></div>; }
    if (kind === "doc") return <div style={{ ...base, background: "#fff" }}><div style={abs(u * 9, u * 9, u * (38 + 20 * rnd(seed, 7)), u * 5.4, { background: "#3A342B", borderRadius: u })} />{Array.from({ length: Math.floor((h / u - 28) / 7.4) }, (_, i) => (i % 5 === 4 ? null : <div key={i} style={abs(u * 9, u * (24 + i * 7.4), u * (i % 5 === 3 ? 44 : 70 + 12 * rnd(i, seed + 2)), u * 2.6, { background: "#DDD5C7", borderRadius: u })} />))}</div>;
    return <div style={base}><div style={abs(0, 0, w, u * 7, { background: "#F3EDE1", borderBottom: "1px solid #E2D9C8" })}>{["#E0695B", "#E3B34C", "#6FAE6B"].map((c, i) => <div key={i} style={abs(u * (3 + i * 3.4), u * 2.4, u * 2.2, u * 2.2, { borderRadius: "50%", background: c })} />)}</div><div style={abs(0, u * 7, u * 24, h, { background: "#F8F3E9" })}>{[0, 1, 2, 3, 4].map((i) => <div key={i} style={abs(u * 4, u * (5 + i * 6.4), u * (10 + 6 * rnd(i, seed)), u * 2.2, { borderRadius: u, background: i === seed % 5 ? ACC : "#DDD4C4" })} />)}</div>{seed % 2 ? [0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={abs(u * (29 + (i % 3) * 22.6), u * (13 + Math.floor(i / 3) * 21), u * 20, u * 18, { borderRadius: u * 1.6, background: i === (seed % 6) ? rgba(ACC, .25) : "#F1EADD" })} />) : <div><div style={abs(u * 30, u * 13, u * 36, u * 4, { borderRadius: u, background: "#3A342B" })} />{[0, 1, 2, 3].map((i) => <div key={i} style={abs(u * 30, u * (22 + i * 6), u * (62 - 12 * rnd(i, seed)), u * 2.6, { borderRadius: u, background: "#E3DBCC" })} />)}</div>}</div>;
  };
  const Roll = ({ v, size = 160, color = INK, weight = 800 }) => <span style={{ fontFamily: BODY, fontWeight: weight, fontSize: size, color, fontVariantNumeric: "tabular-nums", letterSpacing: -size * .02 }}>{v}</span>;
  const comma = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  // 底：纸色 + 一道很淡的侧光；bg=none 时透明，叠在口播或录屏上
  const wrap = (kids, o = {}) => {
    const bg = S("bg", "paper"), z = T("zoom", 1), c = o.cam || {};
    return <div style={{ position: "absolute", left: 0, top: 0, width: VW, height: VH, overflow: "hidden" }}>
      {bg === "none" ? null : <div style={{ position: "absolute", inset: 0, background: o.paper || (bg === "paper" ? PAPER : bg) }}>{o.plain ? null : <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 75% 80% at 34% 26%, rgba(255,253,246,.85), rgba(255,253,246,0) 72%)" }} />}</div>}
      <div style={{ position: "absolute", left: 0, top: (VH - 1080 * K) / 2, width: 1920, height: 1080, transform: `scale(${K})`, transformOrigin: "0 0", fontFamily: BODY, color: INK }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${T("dx", 0)}px,${T("dy", 0)}px) scale(${z})`, transformOrigin: "960px 480px" }}><div style={{ position: "absolute", inset: 0, transform: `translate(${c.x || 0}px,${c.y || 0}px) scale(${c.s || 1})`, transformOrigin: `${c.ox || 960}px ${c.oy || 480}px` }}>{kids}</div>{o.top || null}</div>
      </div>
    </div>;
  };
  // ======== 画面 ========
  const q = S("query"), it = L("items").map(kv), n = it.length, pk = Math.min(n, Math.max(1, T("pick", 1))) - 1, ts = S("times") ? beats(3, 1.2, 3) : [1.2, 2.05, 3.05], cn = Math.floor(k01((t - .5) / (ts[0] - .5)) * q.length), key = q.replace(/^\//, ""), typed = ez(ts[0], .4, E.push);
  const hit = (s) => key && s.includes(key), rest = it.map((r, i) => (i === pk || hit(r[0]) ? 1 : 0)), inn = ez(.05, .5), go = ez(ts[2] + .15, .5, E.morph), W0 = 1240, rh = 118, shown = rest.reduce((a, b) => a + b, 0), opn = ez(.55, .45, E.push);
  let y = 0; const rows = it.map((r, i) => { const keep = rest[i], h = rh * (keep ? 1 : 1 - typed), o = y; y += h; return { o, h, keep }; });
  const hi = ez(ts[1], .35, E.push), from = rest.indexOf(1), hy = lerp(rows[from].o, rows[pk].o, hi), H0 = 150 + (y + 28) * opn, py = press(ts[2]), top = 480 - (150 + n * rh + 28) / 2, dn = S("done"), dw = tw(dn, 96) + 260;
  return wrap(<div>
    <div style={abs(lerp(960 - W0 / 2, 960 - dw / 2, go), lerp(top + typed * (n - shown) * rh * .4, 380, go), lerp(W0, dw, go), lerp(H0, 200, go), { borderRadius: lerp(34, 100, go), background: CARD, boxShadow: sh(1.6), overflow: "hidden", opacity: k01(inn * 2), transform: `scale(${(.94 + .06 * inn - .015 * py) * drift(.6, .015)})` })}>
      <div style={abs(0, 0, W0, H0, { opacity: 1 - k01(go * 2.4) })}>
        <div style={abs(0, 0, W0, 150, { display: "flex", alignItems: "center", paddingLeft: 56, boxSizing: "border-box", fontSize: 84, fontWeight: 700, borderBottom: `2px solid ${rgba("#D9D1C2", opn)}` })}>{cn ? q.slice(0, cn) : <span style={{ color: "#CFC5B4" }}>打 / 叫出命令</span>}{cn ? <span style={{ width: 6, height: 84, marginLeft: 8, background: ACC, opacity: t < ts[0] || Math.floor(t * 2.2) % 2 === 0 ? 1 : 0 }} /> : null}</div>
        <div style={abs(18, 164 + hy, W0 - 36, rh, { borderRadius: 20, background: mix("#F1EADD", ACC, py * .9), opacity: typed * opn })} />
        {it.map((r, i) => { const on = i === pk && hi > .5, a = ez(.6 + i * .05, .35) * (rows[i].keep ? 1 : 1 - typed); return a <= 0 ? null : <div key={i} style={abs(0, 164 + rows[i].o, W0, rh, { opacity: a, display: "flex", alignItems: "center", whiteSpace: "pre" })}><div style={{ width: 62, height: 62, marginLeft: 44, borderRadius: 16, background: on ? ACC : "#E6DCCB", flex: "none" }}><svg width="62" height="62" viewBox="0 0 62 62"><path d={["M18 22H44M18 31H44M18 40H34", "M20 18L42 42M42 18L20 42", "M22 16H40V46H22Z", "M16 20H46V42H16Z M22 38L30 30L36 36L40 32"][i % 4]} stroke={on ? "#fff" : "#8D8270"} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
          <div style={{ fontSize: 64, fontWeight: 700, marginLeft: 32 }}>{[...r[0]].map((c, j) => <span key={j} style={{ color: key.includes(c) && typed > .5 ? ACC : INK }}>{c}</span>)}</div><div style={{ fontSize: 44, color: SUB, marginLeft: 34 }}>{r[1]}</div></div>; })}
        {hi > 0 ? <div style={abs(W0 - 150, 164 + rows[pk].o + 26, 96, 66, { borderRadius: 14, background: "#fff", border: "2px solid #D9D1C2", boxShadow: `0 ${6 - 5 * py}px 0 #CFC5B4`, transform: `translateY(${5 * py}px)`, textAlign: "center", lineHeight: "62px", fontSize: 40, color: SUB, opacity: hi })}>↵</div> : null}
      </div>
      {go > .3 ? <div><Check x={112} y={100} r={46} p={ez(ts[2] + .4, .45)} /><Line s={dn} at={ts[2] + .4} align="left" x={186} y={100} size={96} w={dw - 190} flash={false} /></div> : null}
    </div>
  </div>);
};
export default Component;
