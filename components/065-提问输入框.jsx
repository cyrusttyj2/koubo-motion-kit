// 口播动效库 · 开源精选 · 授权见本仓库 LICENSE：可免费用于自己的视频（含商用），禁止转售、再打包分发组件本身、禁止用于训练 AI 或批量复刻 · https://github.com/cyrusttyj2/koubo-motion-kit
const Component = ({ item }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const props = item.props || {};
  const f = fps || 30;
  const ease = { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) };
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  const chars = Array.from(String(props.text));
  const enter = interpolate(frame, [0, 10], [0, 1], ease);
  const exit = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], clamp);
  const typeStart = 10;
  const typeFrames = Math.max(1, Math.round((chars.length / props.cps) * f));
  const n = Math.floor(interpolate(frame, [typeStart, typeStart + typeFrames], [0, chars.length], clamp) + 1e-6);
  const sendAt = typeStart + typeFrames + 8;
  const sent = frame >= sendAt;
  const sendMix = interpolate(frame, [sendAt, sendAt + 6], [0, 1], ease);
  const caretOn = sent ? 0 : (frame < typeStart + typeFrames ? 1 : (Math.floor(frame / 8) % 2 === 0 ? 1 : 0));
  const rootStyle = { position: "absolute", inset: 0, backgroundColor: "transparent", opacity: Math.min(enter, exit) };
  const cardStyle = { position: "absolute", left: 40, right: 40, top: 20, bottom: 20, borderRadius: 40, backgroundColor: props.cardBg, boxShadow: "0 0 0 2px rgba(26,24,20,0.08), 0 20px 50px rgba(26,24,20,0.14)", padding: "36px 40px 28px", display: "flex", flexDirection: "column", transform: "translateY(" + ((1 - enter) * 30).toFixed(1) + "px)" };
  const textWrap = { flex: 1, fontFamily: props.cjkFont, fontWeight: 800, fontSize: props.fontSize, lineHeight: 1.3, letterSpacing: "-0.02em", color: props.ink, overflow: "hidden", whiteSpace: "normal", overflowWrap: "break-word" };
  const caretStyle = { display: "inline-block", width: 4, height: Math.round(props.fontSize * 1.05), marginLeft: 4, verticalAlign: "-8px", backgroundColor: props.accentColor, opacity: caretOn };
  const barStyle = { display: "flex", alignItems: "center", gap: 16 };
  const pillStyle = { height: 50, padding: "0 22px", borderRadius: 25, backgroundColor: "rgba(26,24,20,0.06)", display: "flex", alignItems: "center", gap: 10, fontFamily: props.monoFont, fontSize: 24, color: props.ink };
  const pillDot = { width: 12, height: 12, borderRadius: 6, backgroundColor: props.accentColor };
  const sendBg = n > 0 ? interpolateColors(sendMix, [0, 1], [props.accentColor, props.ink]) : "rgba(26,24,20,0.2)";
  const sendStyle = { marginLeft: "auto", width: 80, height: 80, borderRadius: 24, backgroundColor: sendBg, display: "flex", alignItems: "center", justifyContent: "center" };
  return (
    <div style={rootStyle}>
      <div style={cardStyle}>
        <div style={textWrap}>{chars.slice(0, n).join("")}<span style={caretStyle} /></div>
        <div style={barStyle}>
          <div style={pillStyle}><div style={pillDot} />{props.model}</div>
          <div style={sendStyle}><svg width="40" height="40" viewBox="0 0 24 24" fill="none"><path d="M12 19V5M5 12l7-7 7 7" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
        </div>
      </div>
    </div>
  );
};
