// 口播动效库 · 开源精选 · 授权见本仓库 LICENSE：可免费用于自己的视频（含商用），禁止转售、再打包分发组件本身、禁止用于训练 AI 或批量复刻 · https://github.com/cyrusttyj2/koubo-motion-kit

const __useVC30 = () => { const c = useVideoConfig(); const { fps } = c; return { ...c, fps: 30, durationInFrames: c.durationInFrames * 30 / fps }; };
const __useF30 = () => { const { fps } = useVideoConfig(); return useCurrentFrame() * 30 / fps; };
const Component = ({ item }) => {
  const frame = __useF30();
  const { durationInFrames } = __useVC30();
  const props = item.props || {};
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  const words = String(props.words).split("|").map((w) => w.trim()).filter((w) => w.length > 0);
  const times = String(props.times).split("|").map((t) => parseFloat(t)).filter((t) => !isNaN(t));
  const fs = props.fontSize;
  const ps = Math.round(fs * 0.92);
  const pillH = Math.round(ps * 1.62);
  const estW = (s, size) => {
    let w = 0;
    Array.from(String(s)).forEach((c) => {
      const code = c.charCodeAt(0);
      if (c === " ") w += 0.28;
      else if (code < 128) w += (c >= "A" && c <= "Z") ? 0.66 : 0.56;
      else w += 1;
    });
    return w * size * 0.96;
  };
  const tOf = (i) => {
    if (i < times.length) return times[i];
    const last = times.length ? times[times.length - 1] : 0;
    return last + 24 * (i - times.length + 1);
  };
  let idx = -1;
  for (let i = 0; i < words.length; i += 1) {
    if (frame >= tOf(i)) idx = i;
  }
  const SWAP = 12;
  const padX = ps * 0.6;
  const wOf = (i) => (words.length ? estW(words[Math.max(0, i)], ps) + padX * 2 : padX * 2);
  const curW = wOf(Math.max(0, idx));
  const prevW = wOf(Math.max(0, idx - 1));
  const swapP = idx < 0 ? 0 : interpolate(frame, [tOf(idx), tOf(idx) + SWAP], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) });
  const pillW = prevW + (curW - prevW) * swapP;
  const grow = idx < 0 ? 0 : interpolate(frame, [tOf(0), tOf(0) + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) });
  const enter = interpolate(frame, [0, 16], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) });
  const stemP = interpolate(frame, [3, 19], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) });
  const outP = interpolate(frame, [durationInFrames - 12, durationInFrames], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });

  const rootStyle = { position: "absolute", inset: 0, backgroundColor: "transparent", overflow: "hidden" };
  const plateStyle = {
    position: "absolute", left: 10, right: 10, top: 12, bottom: 14,
    borderRadius: 40, backgroundColor: props.cardColor,
    boxShadow: "0 4px 14px rgba(26,24,20,0.14), 0 0 0 1px rgba(26,24,20,0.05)",
    display: "flex", alignItems: "center", padding: "0 36px", gap: 22, boxSizing: "border-box",
    transform: "translateY(" + ((1 - enter) * 190 - outP * 210).toFixed(1) + "px)",
    filter: "blur(" + (outP * 18).toFixed(2) + "px)",
  };
  const stemMask = { overflow: "hidden", flexShrink: 0, paddingBottom: fs * 0.08, marginBottom: -fs * 0.08 };
  const stemStyle = {
    fontFamily: props.cjkFont, fontWeight: 900, fontSize: fs, lineHeight: 1.2, letterSpacing: "-0.04em",
    color: props.ink, whiteSpace: "nowrap",
    transform: "translateY(" + ((1 - stemP) * fs * 1.3).toFixed(1) + "px)",
  };
  const pillStyle = {
    position: "relative", flexShrink: 0, width: pillW, height: pillH, borderRadius: pillH / 2,
    backgroundColor: props.ink, overflow: "hidden",
    transform: "scaleX(" + grow.toFixed(4) + ")", transformOrigin: "left center",
  };
  const dotStyle = { position: "absolute", left: pillH * 0.22, top: "50%", width: 10, height: 10, marginTop: -5, borderRadius: 5, backgroundColor: props.accentColor };
  const layers = [];
  if (idx >= 0) {
    const inT = swapP;
    layers.push({
      key: "in" + idx,
      text: words[idx],
      style: {
        position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: props.cjkFont, fontWeight: 900, fontSize: ps, letterSpacing: "-0.04em", color: props.cardColor, whiteSpace: "nowrap",
        transform: "translateY(" + ((1 - inT) * pillH).toFixed(1) + "px)",
        filter: "blur(" + ((1 - inT) * 10).toFixed(2) + "px)",
      },
    });
    if (idx > 0) {
      const oT = interpolate(frame, [tOf(idx), tOf(idx) + 9], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
      if (oT < 1) {
        layers.push({
          key: "out" + idx,
          text: words[idx - 1],
          style: {
            position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: props.cjkFont, fontWeight: 900, fontSize: ps, letterSpacing: "-0.04em", color: props.cardColor, whiteSpace: "nowrap",
            transform: "translateY(" + (-oT * pillH).toFixed(1) + "px)",
            filter: "blur(" + (oT * 12).toFixed(2) + "px)",
          },
        });
      }
    }
  }
  return (
    <div style={rootStyle}>
      <div style={plateStyle}>
        <div style={stemMask}><div style={stemStyle}>{props.stem}</div></div>
        <div style={pillStyle}>
          <div style={dotStyle} />
          {layers.map((l) => (<div key={l.key} style={l.style}>{l.text}</div>))}
        </div>
      </div>
    </div>
  );
};