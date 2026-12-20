// 口播动效库 · 开源精选 · 授权见本仓库 LICENSE：可免费用于自己的视频（含商用），禁止转售、再打包分发组件本身、禁止用于训练 AI 或批量复刻 · https://github.com/cyrusttyj2/koubo-motion-kit
const Component = ({ item }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps, width } = useVideoConfig();
  const props = item.props || {};
  const W = width || 1080;
  const f = fps || 30;
  const ease = { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) };
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  const ink = props.ink;
  const accent = props.accent;
  const totalMin = Math.max(1, props.hours * 60 + props.minutes);
  const landAt = Math.max(12, Math.round(props.landSec * f));
  const countT = interpolate(frame, [6, landAt], [0, 1], ease);
  const curMin = Math.round(totalMin * countT);
  const hh = String(Math.floor(curMin / 60));
  const mi = String(curMin % 60).padStart(2, "0");
  const enter = interpolate(frame, [0, 10], [0, 1], ease);
  const exit = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], clamp);
  const dot = interpolate(frame, [landAt, landAt + 8], [0, 1], ease);
  const noteIn = interpolate(frame, [landAt + 4, landAt + 14], [0, 1], ease);
  const padX = Math.round(W * 0.052);
  const rootStyle = { position: "absolute", inset: 0, backgroundColor: "transparent", opacity: Math.min(enter, exit), display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 " + padX + "px", gap: 14 };
  const kickStyle = { fontFamily: props.monoFont, fontSize: 22, letterSpacing: 3, color: ink, opacity: 0.6, transform: "translateY(" + ((1 - enter) * 12).toFixed(2) + "px)" };
  const headRow = { display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 24 };
  const rowStyle = { display: "flex", alignItems: "baseline", gap: 10 };
  const bigStyle = { fontFamily: props.numFont, fontSize: 168, lineHeight: 1, color: ink, letterSpacing: -4, fontVariantNumeric: "tabular-nums" };
  const unitStyle = { fontFamily: props.cjkFont, fontWeight: 900, fontSize: 54, color: ink, marginRight: 14 };
  const dotStyle = { width: 28, height: 28, borderRadius: 14, backgroundColor: accent, alignSelf: "flex-end", marginBottom: 22, opacity: dot, transform: "scale(" + (0.6 + 0.4 * dot).toFixed(3) + ")" };
  const noteStyle = { textAlign: "right", paddingBottom: 18, opacity: noteIn, transform: "translateX(" + ((1 - noteIn) * 20).toFixed(2) + "px)" };
  const noteBig = { fontFamily: props.cjkFont, fontWeight: 900, fontSize: 50, color: accent, lineHeight: 1.1, whiteSpace: "nowrap" };
  const noteSmall = { fontFamily: props.monoFont, fontSize: 18, letterSpacing: 2, color: ink, opacity: 0.5, marginTop: 8, whiteSpace: "nowrap" };
  const railBox = { position: "relative", height: 48, marginTop: 10 };
  const frac = Math.min(1, curMin / totalMin);
  const railStyle = { position: "absolute", left: 0, right: 0, top: 16, height: 2, backgroundColor: ink, opacity: 0.18 };
  const fillStyle = { position: "absolute", left: 0, top: 14, width: (frac * 100).toFixed(3) + "%", height: 6, backgroundColor: accent };
  const headStyle = { position: "absolute", left: "calc(" + (frac * 100).toFixed(3) + "% - 9px)", top: 8, width: 18, height: 18, borderRadius: 9, backgroundColor: accent };
  const ticks = [];
  for (let h = 0; h <= props.hours; h += 1) {
    const x = (h * 60) / totalMin * 100;
    const passed = curMin >= h * 60;
    ticks.push({
      key: "h" + h,
      line: { position: "absolute", left: x.toFixed(3) + "%", top: 0, width: 2, height: 16, backgroundColor: passed ? accent : ink, opacity: passed ? 1 : 0.3 },
      label: { position: "absolute", left: "calc(" + x.toFixed(3) + "% - 20px)", top: 28, width: 40, textAlign: "center", fontFamily: props.monoFont, fontSize: 16, color: ink, opacity: 0.5 },
      text: h + props.tickSuffix,
    });
  }
  return (
    <div style={rootStyle}>
      <div style={kickStyle}>{props.kicker}</div>
      <div style={headRow}>
        <div style={rowStyle}>
          <span style={bigStyle}>{hh}</span>
          <span style={unitStyle}>{props.unitMajor}</span>
          <span style={bigStyle}>{mi}</span>
          <span style={unitStyle}>{props.unitMinor}</span>
          <div style={dotStyle} />
        </div>
        <div style={noteStyle}>
          <div style={noteBig}>{props.sideNote}</div>
          <div style={noteSmall}>{props.sideSub}</div>
        </div>
      </div>
      <div style={railBox}>
        <div style={railStyle} />
        {ticks.map((t) => (<div key={t.key}><div style={t.line} /><div style={t.label}>{t.text}</div></div>))}
        <div style={fillStyle} />
        <div style={headStyle} />
      </div>
    </div>
  );
};
