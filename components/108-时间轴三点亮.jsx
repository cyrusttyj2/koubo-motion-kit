// 口播动效库 · 开源精选 · 授权见本仓库 LICENSE：可免费用于自己的视频（含商用），禁止转售、再打包分发组件本身、禁止用于训练 AI 或批量复刻 · https://github.com/cyrusttyj2/koubo-motion-kit
// 时间轴三点亮：一条轴从左擦出，N 个节点按给定秒数依次点亮（圆点填色 + 日期 + 一行说明从下升起），最后一个节点放大成强调色。
// reads：每个节点一个 read，依次发生；用于「不是新功能，是第 N 步才正式推」这类时间线。分屏内容卡片 960×584。
const Component = ({ item }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps, width, height } = useVideoConfig();
  const props = item.props || {};
  const W = width || 960;
  const H = height || 584;
  const f = fps || 30;
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  const out = Easing.out(Easing.cubic);
  const pts = String(props.points).split(";").map((s) => s.split("|"));
  const at = String(props.at).split("|").map((x) => Math.round(parseFloat(x) * f));
  const n = pts.length;
  const x0 = 150, x1 = W - 150, y = H * 0.42;
  const xs = (i) => (n === 1 ? (x0 + x1) / 2 : x0 + (x1 - x0) * i / (n - 1));
  const draw = interpolate(frame, [0, 8], [0, 1], { ...clamp, easing: out });
  const exit = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: 24, overflow: "hidden", backgroundColor: props.paper, opacity: exit }}>
      <div style={{ position: "absolute", left: x0, top: y - 3, height: 6, width: (x1 - x0) * draw, borderRadius: 3, backgroundColor: "rgba(26,24,20,0.18)" }} />
      {pts.map((p, i) => {
        const t = at[i] !== undefined ? at[i] : 10 + i * 20;
        const k = interpolate(frame, [t, t + 6], [0, 1], { ...clamp, easing: out });
        const last = i === n - 1;
        const r = last ? 26 : 18;
        const fill = last ? props.accent : props.ink;
        const fillLine = i > 0 ? interpolate(frame, [t - 6, t], [0, 1], clamp) : 0;
        return (
          <div key={i}>
            {i > 0 ? <div style={{ position: "absolute", left: xs(i - 1), top: y - 3, height: 6, width: (xs(i) - xs(i - 1)) * fillLine, backgroundColor: fill }} /> : null}
            <div style={{ position: "absolute", left: xs(i) - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, backgroundColor: k > 0 ? fill : props.paper, border: "4px solid " + (k > 0 ? fill : "rgba(26,24,20,0.25)"), boxSizing: "border-box", transform: "scale(" + (0.6 + 0.4 * k).toFixed(3) + ")" }} />
            <div style={{ position: "absolute", left: xs(i) - 150, width: 300, top: y - 96, textAlign: "center", opacity: k, fontFamily: props.monoFont, fontWeight: 800, fontSize: last ? 44 : 36, color: fill }}>{p[0]}</div>
            <div style={{ position: "absolute", left: xs(i) - 130, width: 260, top: y + 44 + (1 - k) * 16, textAlign: "center", opacity: interpolate(frame, [t + 2, t + 8], [0, 1], { ...clamp, easing: out }), fontFamily: props.cjkFont, fontWeight: 800, fontSize: last ? 28 : 25, lineHeight: 1.35, color: props.ink }}>{p[1] || ""}</div>
          </div>
        );
      })}
    </div>
  );
};
