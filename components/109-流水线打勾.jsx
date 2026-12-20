// 口播动效库 · 开源精选 · 授权见本仓库 LICENSE：可免费用于自己的视频（含商用），禁止转售、再打包分发组件本身、禁止用于训练 AI 或批量复刻 · https://github.com/cyrusttyj2/koubo-motion-kit
// 流水线打勾：N 格步骤横排，按给定秒数依次从灰变亮并画出对勾（SVG），下方一条计数随进度滚动到真实值。
// reads：①Agent 自己干了哪几步（逐格打勾）②干了多少（计数落定）。分屏内容卡片 960×584。
const Component = ({ item }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps, width, height } = useVideoConfig();
  const props = item.props || {};
  const W = width || 960;
  const H = height || 584;
  const f = fps || 30;
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  const out = Easing.out(Easing.cubic);
  const steps = String(props.steps).split("|");
  const at = String(props.at).split("|").map((x) => Math.round(parseFloat(x) * f));
  const n = steps.length;
  const gap = 18, x0 = 40;
  const bw = (W - 80 - gap * (n - 1)) / n, bh = 190, y = 70;
  const wipe = interpolate(frame, [0, 6], [0, 100], { ...clamp, easing: out });
  const exit = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], clamp);
  const lastT = at[n - 1] !== undefined ? at[n - 1] : 60;
  const cnt = Math.round(interpolate(frame, [at[0] || 0, lastT + 6], [0, props.count], { ...clamp, easing: out }));
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: 24, overflow: "hidden", backgroundColor: props.paper, opacity: exit, clipPath: "inset(0 " + (100 - wipe).toFixed(1) + "% 0 0 round 24px)" }}>
      <div style={{ position: "absolute", left: x0, top: 26, fontFamily: props.cjkFont, fontWeight: 800, fontSize: 26, color: props.ink, opacity: 0.6 }}>{props.title}</div>
      {steps.map((s, i) => {
        const t = at[i] !== undefined ? at[i] : 10 + i * 15;
        const k = interpolate(frame, [t, t + 6], [0, 1], { ...clamp, easing: out });
        const tick = interpolate(frame, [t + 3, t + 10], [0, 1], { ...clamp, easing: out });
        const x = x0 + i * (bw + gap);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y + 10, width: bw, height: bh, borderRadius: 20, backgroundColor: k > 0.5 ? "#FFFDF8" : "rgba(26,24,20,0.06)", border: "3px solid " + (k > 0.5 ? props.accent : "rgba(26,24,20,0.12)"), boxSizing: "border-box", transform: "translateY(" + ((1 - k) * 10).toFixed(1) + "px)" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 34, textAlign: "center", fontFamily: props.monoFont, fontSize: 24, color: props.ink, opacity: 0.45 }}>{"0" + (i + 1)}</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 74, textAlign: "center", fontFamily: props.cjkFont, fontWeight: 900, fontSize: 36, color: props.ink, opacity: 0.35 + 0.65 * k }}>{s}</div>
            <svg width="52" height="40" viewBox="0 0 52 40" style={{ position: "absolute", left: bw / 2 - 26, top: 128 }}>
              <path d="M6 20 L20 33 L46 7" fill="none" stroke={props.accent} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - tick} opacity={tick > 0.001 ? 1 : 0} />
            </svg>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: x0, right: 40, top: 330, height: 10, borderRadius: 5, backgroundColor: "rgba(26,24,20,0.1)" }}>
        <div style={{ width: (100 * cnt / Math.max(1, props.count)).toFixed(1) + "%", height: "100%", borderRadius: 5, backgroundColor: props.accent }} />
      </div>
      <div style={{ position: "absolute", left: x0, top: 370, display: "flex", alignItems: "baseline", gap: 14 }}>
        <span style={{ fontFamily: props.monoFont, fontWeight: 800, fontSize: 96, color: props.ink }}>{cnt}</span>
        <span style={{ fontFamily: props.cjkFont, fontWeight: 900, fontSize: 40, color: props.ink }}>{props.countUnit}</span>
        <span style={{ fontFamily: props.cjkFont, fontWeight: 700, fontSize: 28, color: props.ink, opacity: 0.55, marginLeft: 18 }}>{props.note}</span>
      </div>
    </div>
  );
};
