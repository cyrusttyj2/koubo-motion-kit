// 口播动效库 · 开源精选 · 授权见本仓库 LICENSE：可免费用于自己的视频（含商用），禁止转售、再打包分发组件本身、禁止用于训练 AI 或批量复刻 · https://github.com/cyrusttyj2/koubo-motion-kit
const Component = ({ item }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const props = item.props || {};
  const night = props.theme === "night";
  const accent = props.accentColor;
  const C = night
    ? { card: "#24211F", line: "rgba(255,255,255,0.09)", ink: "#F3EFE8", muted: "#8E877F", sub: "#2E2A27", ok: "#5BC07A", part: "#E3B341", shadow: "0 30px 80px rgba(0,0,0,0.55)" }
    : { card: "#FFFDF8", line: "rgba(26,24,20,0.12)", ink: "#1A1814", muted: "#8A8075", sub: "#F4F0E6", ok: "#3E9B5C", part: "#C9971C", shadow: "0 24px 60px rgba(58,43,34,0.22)" };
  const ease = Easing.out(Easing.cubic);
  const p = (t, len) => interpolate(frame, [t * fps, t * fps + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

  const reveal = props.reveal;
  const inP = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp", easing: ease });
  const outP = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const push = interpolate(frame, [0, durationInFrames], [1, props.push], { extrapolateRight: "clamp" });

  // 揭晓版：卡片从「预告卡」高度展开成完整成绩单
  const openP = reveal ? p(props.openAt, 14) : 0;
  const teaseH = 360;
  const cardH = teaseH + (height - teaseH) * openP;
  const cardTop = (height - cardH) / 2;
  const blurPx = reveal ? 22 * (1 - p(props.openAt, 10)) : 22;

  // 大数字：减速计数
  const countP = reveal ? interpolate(frame, [props.countAt * fps, (props.countAt + props.countDur) * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) }) : 1;
  const bigNow = Math.round(props.bigValue * countP);

  const rootStyle = { position: "absolute", inset: 0, backgroundColor: "transparent" };
  const cardStyle = {
    position: "absolute", left: 0, top: cardTop, width: width, height: cardH, boxSizing: "border-box", overflow: "hidden",
    background: C.card, border: "1.5px solid " + C.line, borderRadius: 40, boxShadow: C.shadow,
    padding: "40px 64px", display: "flex", flexDirection: "column",
    opacity: inP * outP, transform: "translateY(" + (1 - inP) * 26 + "px) scale(" + (0.97 + 0.03 * inP) * push + ")",
  };
  const kickStyle = { fontFamily: "JetBrains Mono", fontSize: 28, letterSpacing: 3, color: C.muted };
  const bigRow = { display: "flex", alignItems: "baseline", gap: 18, marginTop: 14 };
  const bigStyle = { fontFamily: "Archivo Black", fontSize: 190, lineHeight: 1, color: C.ink, filter: "blur(" + blurPx + "px)", letterSpacing: -4 };
  const ofStyle = { fontFamily: "Archivo Black", fontSize: 76, color: C.muted, filter: "blur(" + blurPx + "px)" };
  const bigLabStyle = { fontFamily: "Noto Sans SC", fontWeight: 800, fontSize: 40, color: C.ink, marginLeft: 8 };
  const teaseTagStyle = { alignSelf: "flex-start", marginTop: 18, background: accent, color: "#FFFFFF", fontFamily: "Noto Sans SC", fontWeight: 800, fontSize: 32, padding: "10px 24px", borderRadius: 999, opacity: 1 - openP };

  const rows = [
    { label: props.row1Label, value: props.row1Value, at: props.row1At, tone: "ok" },
    { label: props.row2Label, value: props.row2Value, at: props.row2At, tone: "part" },
    { label: props.row3Label, value: props.row3Value, at: props.row3At, tone: "ok" },
    { label: props.row4Label, value: props.row4Value, at: props.row4At, tone: "muted" },
  ];
  const rowEls = rows.map((r, i) => {
    const f = reveal ? p(r.at, 9) : 0;
    const dot = r.tone === "ok" ? C.ok : r.tone === "part" ? C.part : C.muted;
    const rowStyle = { display: "flex", alignItems: "center", gap: 20, padding: "22px 0", borderTop: "1.5px solid " + C.line, opacity: f, transform: "translateX(" + (1 - f) * 30 + "px)" };
    const dotStyle = { width: 18, height: 18, borderRadius: 9, background: dot, flexShrink: 0 };
    const labStyle = { flex: 1, fontFamily: "Noto Sans SC", fontWeight: 700, fontSize: 40, color: C.ink, lineHeight: 1.2 };
    const valStyle = { fontFamily: "Noto Sans SC", fontWeight: 900, fontSize: 44, color: C.ink, whiteSpace: "nowrap" };
    return (
      <div key={i} style={rowStyle}>
        <div style={dotStyle} />
        <div style={labStyle}>{r.label}</div>
        <div style={valStyle}>{r.value}</div>
      </div>
    );
  });
  const rowsWrap = { marginTop: 34, display: "flex", flexDirection: "column", opacity: openP };
  const noteF = reveal ? p(props.noteAt, 10) : 0;
  const noteStyle = { marginTop: "auto", background: C.sub, borderRadius: 20, padding: "18px 24px", fontFamily: "Noto Sans SC", fontWeight: 600, fontSize: 30, lineHeight: 1.45, color: C.muted, opacity: noteF };

  return (
    <div style={rootStyle}>
      <div style={cardStyle}>
        <div style={kickStyle}>{props.kicker}</div>
        <div style={bigRow}>
          <span style={bigStyle}>{bigNow}</span>
          <span style={ofStyle}>{props.bigOf}</span>
          <span style={bigLabStyle}>{props.bigLabel}</span>
        </div>
        <div style={teaseTagStyle}>{props.teaseText}</div>
        <div style={rowsWrap}>{rowEls}</div>
        <div style={noteStyle}>{props.note}</div>
      </div>
    </div>
  );
};
