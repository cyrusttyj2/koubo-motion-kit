// 口播动效库 · 开源精选 · 授权见本仓库 LICENSE：可免费用于自己的视频（含商用），禁止转售、再打包分发组件本身、禁止用于训练 AI 或批量复刻 · https://github.com/cyrusttyj2/koubo-motion-kit
const Component = ({ item }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const props = item.props || {};
  const f = fps || 30;
  const ease = { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) };
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  const names = String(props.steps).split("|");
  const times = String(props.times).split("|").map((x) => Math.round(parseFloat(x) * f));
  const n = names.length;
  const HEAD = 58, ROW = 64, PAD = 14;
  let cur = 0;
  for (let i = 0; i < n; i += 1) { if (frame >= times[i]) cur = i; }
  // card height and highlight position: v = v0 + sum(delta * ease(frame - t_i))
  let rowsShown = 1, hlPos = 0;
  for (let i = 1; i < n; i += 1) {
    const e = interpolate(frame, [times[i], times[i] + 8], [0, 1], ease);
    rowsShown += e;
    hlPos += e;
  }
  const exit = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], clamp);
  const wipe = interpolate(frame, [0, 6], [0, 100], ease);
  const cardH = HEAD + PAD + rowsShown * ROW + PAD;
  const rootStyle = { position: "absolute", inset: 0, backgroundColor: "transparent", opacity: exit };
  const cardStyle = { position: "absolute", left: 0, top: 0, width: "100%", height: cardH, borderRadius: 22, backgroundColor: props.cardBg, boxShadow: "0 10px 26px rgba(26,24,20,0.18)", border: "1.5px solid rgba(26,24,20,0.10)", overflow: "hidden", clipPath: "inset(0 " + (100 - wipe).toFixed(2) + "% 0 0 round 22px)" };
  const headIn = interpolate(frame, [2, 8], [0, 1], ease);
  const headStyle = { position: "absolute", left: 22, top: 16, display: "flex", alignItems: "center", gap: 10, fontFamily: props.monoFont, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: "#6B625A", opacity: headIn };
  const dot = { width: 11, height: 11, borderRadius: 6, backgroundColor: props.accent };
  const hlStyle = { position: "absolute", left: 8, right: 8, top: HEAD + PAD + hlPos * ROW, height: ROW - 6, borderRadius: 14, backgroundColor: "rgba(217,119,87,0.16)" };
  const rows = names.map((nm, i) => {
    const t0 = times[i];
    const box = i === 0 ? interpolate(frame, [3, 9], [0, 1], ease) : interpolate(frame, [t0 + 2, t0 + 9], [0, 1], ease);
    const word = i === 0 ? interpolate(frame, [5, 11], [0, 1], ease) : interpolate(frame, [t0 + 4, t0 + 11], [0, 1], ease);
    const doneAt = i + 1 < n ? times[i + 1] : 1e9;
    const done = interpolate(frame, [doneAt, doneAt + 6], [0, 1], ease);
    const active = frame >= t0 && frame < doneAt;
    const txtColor = interpolateColors(done, [0, 1], [props.ink, "#9A8F84"]);
    const badgeBg = interpolateColors(done, [0, 1], [props.accent, "rgba(26,24,20,0.12)"]);
    return {
      key: "s" + i, nm: nm, n: String(i + 1), done: done, show: frame >= (i === 0 ? 0 : t0),
      row: { position: "absolute", left: 18, right: 14, top: HEAD + PAD + i * ROW, height: ROW - 6, display: "flex", alignItems: "center", gap: 14, opacity: box, transform: "translateX(" + ((1 - box) * -16).toFixed(2) + "px)" },
      badge: { position: "relative", width: 40, height: 40, flex: "none", borderRadius: 11, backgroundColor: badgeBg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: props.monoFont, fontWeight: 700, fontSize: 24, color: "#FFFDF8" },
      num: { opacity: 1 - done },
      text: { fontFamily: props.cjkFont, fontWeight: active ? 900 : 800, fontSize: 32, lineHeight: 1, color: txtColor, whiteSpace: "nowrap", opacity: word },
    };
  });
  return (
    <div style={rootStyle}>
      <div style={cardStyle}>
        <div style={headStyle}><div style={dot} /><span>{props.title}</span></div>
        <div style={hlStyle} />
        {rows.filter((r) => r.show).map((r) => (
          <div key={r.key} style={r.row}>
            <div style={r.badge}>
              <span style={r.num}>{r.n}</span>
              <svg width="26" height="26" viewBox="0 0 30 30" style={{ position: "absolute", left: 7, top: 7 }}>
                <path d="M6 15 L12 21 L24 8" stroke="#6B625A" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={(1 - r.done).toFixed(3)} />
              </svg>
            </div>
            <span style={r.text}>{"第 " + r.n + " 步 · " + r.nm}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
