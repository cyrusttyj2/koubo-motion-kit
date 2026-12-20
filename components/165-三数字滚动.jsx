// 口播动效库 · 开源精选 · 授权见本仓库 LICENSE：可免费用于自己的视频（含商用），禁止转售、再打包分发组件本身、禁止用于训练 AI 或批量复刻 · https://github.com/cyrusttyj2/koubo-motion-kit
// 三数字滚动：N 个大号数字按给定秒数依次从 0 滚到真实值（小数位保留），各自带单位；最后一行参照物升起。
// reads：每个数字一个 read；参照物一个 read。分屏内容卡片 960×584。
const Component = ({ item }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps, width, height } = useVideoConfig();
  const props = item.props || {};
  const W = width || 960;
  const H = height || 584;
  const f = fps || 30;
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  const out = Easing.out(Easing.cubic);
  const items = String(props.items).split(";").map((s) => s.split("|"));
  const at = String(props.at).split("|").map((x) => Math.round(parseFloat(x) * f));
  const n = items.length;
  const cw = (W - 80) / n;
  const wipe = interpolate(frame, [0, 6], [0, 100], { ...clamp, easing: out });
  const exit = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], clamp);
  const tRef = Math.round(props.refAt * f);
  const ref = interpolate(frame, [tRef, tRef + 7], [0, 1], { ...clamp, easing: out });
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: 24, overflow: "hidden", backgroundColor: props.paper, opacity: exit, clipPath: "inset(0 " + (100 - wipe).toFixed(1) + "% 0 0 round 24px)" }}>
      {items.map((it, i) => {
        const t = at[i] !== undefined ? at[i] : 6 + i * 12;
        const target = parseFloat(it[0]);
        const dec = (String(it[0]).split(".")[1] || "").length;
        const v = interpolate(frame, [t, t + 14], [0, target], { ...clamp, easing: out });
        const k = interpolate(frame, [t, t + 5], [0, 1], { ...clamp, easing: out });
        const done = frame >= t + 14;
        return (
          <div key={i} style={{ position: "absolute", left: 40 + i * cw, width: cw, top: 90, textAlign: "center", opacity: k }}>
            <div style={{ fontFamily: props.monoFont, fontWeight: 800, fontSize: 120, lineHeight: 1, color: done && i === n - 1 ? props.accent : props.ink }}>{v.toFixed(dec)}</div>
            <div style={{ marginTop: 18, fontFamily: props.cjkFont, fontWeight: 900, fontSize: 40, color: props.ink }}>{it[1] || ""}</div>
            {i < n - 1 ? <div style={{ position: "absolute", right: 0, top: 30, width: 3, height: 200, backgroundColor: "rgba(26,24,20,0.1)" }} /> : null}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 440 + (1 - ref) * 14, textAlign: "center", opacity: ref }}>
        <span style={{ display: "inline-block", padding: "12px 30px", borderRadius: 999, backgroundColor: props.ink, color: "#FFFFFF", fontFamily: props.cjkFont, fontWeight: 900, fontSize: 34 }}>{props.refText}</span>
      </div>
    </div>
  );
};
