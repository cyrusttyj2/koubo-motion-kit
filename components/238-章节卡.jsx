// 口播动效库 · 开源精选 · 授权见本仓库 LICENSE：可免费用于自己的视频（含商用），禁止转售、再打包分发组件本身、禁止用于训练 AI 或批量复刻 · https://github.com/cyrusttyj2/koubo-motion-kit

const __useVC30 = () => { const c = useVideoConfig(); const { fps } = c; return { ...c, fps: 30, durationInFrames: c.durationInFrames * 30 / fps }; };
const __useF30 = () => { const { fps } = useVideoConfig(); return useCurrentFrame() * 30 / fps; };
const Component = ({ item }) => {
  const frame = __useF30();
  const { durationInFrames, width, height } = __useVC30();
  const props = item.props || {};
  const W = width || 1080;
  const H = height || 960;
  const ease = { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) };
  const easeIn = { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) };
  const inT = interpolate(frame, [0, 10], [0, 1], ease);
  const outT = interpolate(frame, [durationInFrames - 8, durationInFrames], [0, 1], easeIn);
  const txt = interpolate(frame, [5, 15], [0, 1], ease);
  const panelLeftPct = outT * 100;
  const panelWPct = Math.max(0, inT - outT) * 100;
  const numSize = Math.round(Math.min(W * 0.16, H * 0.2));
  const titleSize = Math.round(numSize * 0.62);
  const rootStyle = { position: "absolute", inset: 0, backgroundColor: "transparent", overflow: "hidden" };
  const panelStyle = { position: "absolute", top: 0, bottom: 0, left: panelLeftPct.toFixed(2) + "%", width: panelWPct.toFixed(2) + "%", backgroundColor: props.paper, opacity: props.panelOpacity };
  const barStyle = { position: "absolute", left: 0, top: 0, bottom: 0, width: 14, backgroundColor: props.accent, opacity: inT * (1 - outT) };
  const boxStyle = { position: "absolute", left: Math.round(W * 0.09), right: Math.round(W * 0.06), top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 10, opacity: txt * (1 - outT), transform: "translateX(" + ((1 - txt) * 28).toFixed(2) + "px)" };
  const kickStyle = { fontFamily: props.monoFont, fontSize: 24, letterSpacing: 6, color: props.ink, opacity: 0.55 };
  const numStyle = { fontFamily: props.numFont, fontSize: numSize, lineHeight: 1, color: props.accent, letterSpacing: -4 };
  const titleStyle = { fontFamily: props.cjkFont, fontWeight: 900, fontSize: titleSize, lineHeight: 1.15, color: props.ink, whiteSpace: "normal", overflowWrap: "break-word" };
  return (
    <div style={rootStyle}>
      <div style={panelStyle} />
      <div style={barStyle} />
      <div style={boxStyle}>
        <div style={kickStyle}>{props.kicker}</div>
        <div style={numStyle}>{props.num}</div>
        <div style={titleStyle}>{props.title}</div>
      </div>
    </div>
  );
};
