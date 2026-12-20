// 口播动效库 · 开源精选 · 授权见本仓库 LICENSE：可免费用于自己的视频（含商用），禁止转售、再打包分发组件本身、禁止用于训练 AI 或批量复刻 · https://github.com/cyrusttyj2/koubo-motion-kit

const __useVC30 = () => { const c = useVideoConfig(); const { fps } = c; return { ...c, fps: 30, durationInFrames: c.durationInFrames * 30 / fps }; };
const __useF30 = () => { const { fps } = useVideoConfig(); return useCurrentFrame() * 30 / fps; };
const Component = ({ item }) => {
  const frame = __useF30();
  const { durationInFrames } = __useVC30();
  const props = item.props || {};
  const ease = { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) };
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  const enter = interpolate(frame, [0, 10], [0, 1], ease);
  const exit = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], clamp);
  const rootStyle = { position: "absolute", inset: 0, backgroundColor: "transparent", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 40px", opacity: Math.min(enter, exit) };
  const pillStyle = { display: "flex", alignItems: "center", gap: 16, minHeight: 86, maxWidth: "100%", boxSizing: "border-box", padding: "10px 40px", borderRadius: 43, backgroundColor: props.pillBg, border: "3px solid " + props.accent, boxShadow: "0 10px 26px rgba(217,119,87,0.22)", transform: "translateY(" + ((1 - enter) * 20).toFixed(2) + "px)" };
  const dotStyle = { width: 16, height: 16, flex: "none", borderRadius: 8, backgroundColor: props.accent };
  const txtStyle = { fontFamily: props.cjkFont, fontWeight: 900, fontSize: 40, lineHeight: 1.2, color: props.ink, whiteSpace: "normal", overflowWrap: "break-word" };
  return (
    <div style={rootStyle}>
      <div style={pillStyle}>
        <div style={dotStyle} />
        <span style={txtStyle}>{props.text}</span>
      </div>
    </div>
  );
};