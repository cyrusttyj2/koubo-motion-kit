// 口播动效库 · 开源精选 · 授权见本仓库 LICENSE：可免费用于自己的视频（含商用），禁止转售、再打包分发组件本身、禁止用于训练 AI 或批量复刻 · https://github.com/cyrusttyj2/koubo-motion-kit
// 两句话对比：上一行是「笼统的话」，badAt 秒被划线变灰并打上 SVG 叉；goodAt 秒下一行「具体的话」带 SVG 勾亮起。
// reads：①这句不行 ②这句才行。分屏内容卡片 960×584。
const Component = ({ item }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps, width, height } = useVideoConfig();
  const props = item.props || {};
  const W = width || 960;
  const H = height || 584;
  const f = fps || 30;
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  const out = Easing.out(Easing.cubic);
  const s = (x) => Math.round(x * f);
  const tBad = s(props.badAt), tGood = s(props.goodAt);
  const aIn = interpolate(frame, [0, s(0.2)], [0, 1], { ...clamp, easing: out });
  const strike = interpolate(frame, [tBad, tBad + s(0.25)], [0, 1], { ...clamp, easing: out });
  const g = interpolate(frame, [tGood, tGood + s(0.25)], [0, 1], { ...clamp, easing: out });
  const exit = interpolate(frame, [durationInFrames - s(0.2), durationInFrames], [1, 0], clamp);
  const row = (y, bg) => ({ position: "absolute", left: 40, right: 40, top: y, height: 170, borderRadius: 22, backgroundColor: bg, display: "flex", alignItems: "center", paddingLeft: 120, boxSizing: "border-box" });
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: 24, overflow: "hidden", backgroundColor: props.paper, opacity: exit }}>
      <div style={{ position: "absolute", left: 40, top: 26, fontFamily: props.cjkFont, fontWeight: 800, fontSize: 26, color: props.ink, opacity: 0.6 * aIn }}>{props.title}</div>
      <div style={{ ...row(80, "rgba(26,24,20,0.06)"), opacity: aIn * (1 - 0.35 * strike) }}>
        <svg width="56" height="56" viewBox="0 0 56 56" style={{ position: "absolute", left: 40, opacity: strike }}><path d="M12 12 L44 44 M44 12 L12 44" stroke="#C0392B" strokeWidth="7" strokeLinecap="round" /></svg>
        <span style={{ position: "relative", fontFamily: props.cjkFont, fontWeight: 900, fontSize: 50, color: props.ink }}>{props.bad}
          <span style={{ position: "absolute", left: 0, top: "52%", height: 6, width: (100 * strike).toFixed(1) + "%", backgroundColor: "#C0392B" }} />
        </span>
      </div>
      <div style={{ ...row(300, "#FFFDF8"), border: "4px solid " + props.accent, opacity: g, transform: "translateY(" + ((1 - g) * 16).toFixed(1) + "px)" }}>
        <svg width="60" height="48" viewBox="0 0 60 48" style={{ position: "absolute", left: 38 }}><path d="M8 25 L23 39 L52 9" fill="none" stroke={props.accent} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span style={{ fontFamily: props.cjkFont, fontWeight: 900, fontSize: 46, color: props.ink }}>{props.good}</span>
      </div>
    </div>
  );
};
