// 口播动效库 · 开源精选 · 授权见本仓库 LICENSE：可免费用于自己的视频（含商用），禁止转售、再打包分发组件本身、禁止用于训练 AI 或批量复刻 · https://github.com/cyrusttyj2/koubo-motion-kit
// C21 他 8h / 我不到 2h：两条「小时格」跑道。上面一条 8 格开场就依次填满；
// 下面一条只有空格子，到 growAt 一股强调色连续灌进去，越过第 1 格、停在第 2 格末尾之前，2h 刻度亮起
function rgbaC21(hex, a) {
  const h = String(hex).replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
  const v = parseInt(full, 16);
  if (isNaN(v)) return "rgba(26,24,20," + a + ")";
  return "rgba(" + ((v >> 16) & 255) + "," + ((v >> 8) & 255) + "," + (v & 255) + "," + a + ")";
}

const Component = ({ item }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps, width, height } = useVideoConfig();
  const props = item.props || {};
  const W = width || 1080;
  const H = height || 600;
  const f = fps || 30;
  const BW = 1080;
  const BH = 600;
  const s = Math.min(W / BW, H / BH);
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
  const eo = Easing.out(Easing.cubic);
  const seg = (start, len, e) => interpolate(frame, [start, start + Math.max(1, len)], [0, 1], { ...clamp, easing: e || eo });
  const tSec = (v) => Math.round(Number(v) * f);

  const INK = props.ink;
  const ACC = props.accent;
  const CARD = props.card;

  const hours = Math.max(1, Math.round(Number(props.hours)));
  const myHours = Number(props.myHours);
  const markH = Number(props.markHours);
  const growF = tSec(props.growAt);
  const exit = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], clamp);
  const wipe = interpolate(frame, [0, 7], [0.5, 0], { ...clamp, easing: eo });
  const push = interpolate(frame, [0, durationInFrames], [1, 1.015], clamp);

  const rowX = 84;
  const rowW = 912;
  const gap = 10;
  const blkW = (rowW - gap * (hours - 1)) / hours;
  const blkH = 76;
  const blkX = (i) => rowX + i * (blkW + gap);
  const hourX = (h) => {
    const i = Math.min(hours - 1, Math.floor(h));
    const frac = h - i;
    return blkX(i) + blkW * frac + (h >= hours ? 0 : 0);
  };

  // —— 上面一条：他 ——
  const l1Y = 84;
  const b1Y = l1Y + 72;
  const nameIn1 = seg(-3, 6);
  const blocks1 = [];
  for (let i = 0; i < hours; i += 1) {
    const fi = seg(1 + i * 2, 5);
    blocks1.push(
      <div key={"a" + i} style={{ position: "absolute", left: blkX(i), top: b1Y, width: blkW, height: blkH, borderRadius: 14, backgroundColor: rgbaC21(INK, 0.06), overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: (fi * 100).toFixed(2) + "%", backgroundColor: rgbaC21(INK, 0.82) }} />
      </div>
    );
  }
  const v1In = seg(1 + hours * 2, 6);

  // —— 下面一条：我 ——
  const l2Y = 306;
  const b2Y = l2Y + 72;
  const nameIn2 = seg(4, 6);
  const grow = interpolate(frame, [growF, growF + 16], [0, myHours], { ...clamp, easing: Easing.out(Easing.quad) });
  const landed = seg(growF + 14, 5);
  const blocks2 = [];
  for (let i = 0; i < hours; i += 1) {
    const bi = seg(5 + i, 5);
    const fillFrac = Math.max(0, Math.min(1, grow - i));
    const rest = i >= Math.ceil(markH) ? 1 - 0.45 * landed : 1;
    blocks2.push(
      <div key={"b" + i} style={{ position: "absolute", left: blkX(i), top: b2Y, width: blkW, height: blkH, borderRadius: 14, border: "3px dashed " + rgbaC21(INK, 0.22), boxSizing: "border-box", overflow: "hidden", opacity: bi * rest, backgroundColor: rgbaC21(CARD, 0.6) }}>
        <div style={{ position: "absolute", left: -3, top: -3, bottom: -3, width: "calc(" + (fillFrac * 100).toFixed(2) + "% + 6px)", backgroundColor: ACC, opacity: fillFrac > 0 ? 1 : 0 }} />
      </div>
    );
  }
  // 灌注前沿：一根细亮边，跟着走，落定后消失
  const frontX = hourX(Math.min(grow, hours - 0.0001));
  const front = { position: "absolute", left: frontX - 3, top: b2Y - 8, width: 6, height: blkH + 16, borderRadius: 3, backgroundColor: INK, opacity: frame >= growF && landed < 1 ? 1 - landed : 0 };

  // 刻度轴
  const axisY = b2Y + blkH + 22;
  const axisIn = seg(8, 6);
  const ticks = [];
  for (let h = 0; h <= hours; h += 2) {
    const x = h === 0 ? rowX : h >= hours ? rowX + rowW : blkX(h) - gap / 2;
    const isMark = Math.abs(h - markH) < 0.01;
    const hl = isMark ? landed : 0;
    ticks.push(
      <div key={"t" + h} style={{ position: "absolute", left: x - 60, top: axisY, width: 120, textAlign: "center", fontFamily: props.monoFont, fontWeight: 700, fontSize: isMark ? 30 + 4 * hl : 28, color: interpolateColors(hl, [0, 1], [props.muted, ACC]), opacity: axisIn }}>{h + "h"}</div>
    );
  }
  // 整小时标在格缝中间（旧用法不变）；小数小时（如 20 分钟 = 0.33）标在格子内部对应位置（2026-10-30 最后一天班片）
  const markX = Number.isInteger(markH) ? blkX(Math.round(markH)) - gap / 2 : hourX(markH);
  const markLine = { position: "absolute", left: markX - 2.5, top: b2Y - 18, width: 5, height: (blkH + 18 + 18) * landed, borderRadius: 3, backgroundColor: ACC };

  const nameStyle = { fontFamily: props.cjkFont, fontWeight: 900, fontSize: 46, color: INK, lineHeight: 1 };
  const valRow = (op, color) => ({ position: "absolute", right: 1080 - rowX - rowW, display: "flex", alignItems: "baseline", gap: 8, opacity: op, transform: "translateX(" + ((1 - op) * 18).toFixed(1) + "px)", color: color });
  const numStyle = { fontFamily: props.numFont, fontSize: 60, lineHeight: 1 };
  const unitStyle = { fontFamily: props.cjkFont, fontWeight: 900, fontSize: 40, lineHeight: 1 };
  const v2In = seg(growF + 12, 6);

  const rootStyle = { position: "absolute", inset: 0, overflow: "hidden", opacity: exit };
  const designStyle = { position: "absolute", left: (W - BW * s) / 2, top: (H - BH * s) / 2, width: BW, height: BH, transform: "scale(" + s.toFixed(5) + ")", transformOrigin: "0 0" };
  const panelStyle = { position: "absolute", left: 24, top: 24, right: 24, bottom: 24, borderRadius: 36, backgroundColor: rgbaC21(props.paper, props.panelOpacity), boxShadow: "0 18px 40px rgba(26,24,20,0.12)", clipPath: "inset(0 " + (wipe * 100).toFixed(2) + "% 0 0 round 36px)", overflow: "hidden" };
  const stageStyle = { position: "absolute", left: -24, top: -24, width: BW, height: BH, transform: "scale(" + push.toFixed(4) + ")", transformOrigin: "20% 70%" };

  return (
    <div style={rootStyle}>
      <div style={designStyle}>
        <div style={panelStyle}>
          <div style={stageStyle}>
            <div style={{ position: "absolute", left: rowX, top: l1Y, opacity: nameIn1, ...nameStyle }}>{props.lane1Name}</div>
            <div style={{ ...valRow(v1In, INK), top: l1Y - 8 }}>
              <span style={numStyle}>{props.lane1Num}</span>
              <span style={unitStyle}>{props.lane1Unit}</span>
            </div>
            {blocks1}
            <div style={{ position: "absolute", left: rowX, top: l2Y, opacity: nameIn2, ...nameStyle }}>{props.lane2Name}</div>
            <div style={{ ...valRow(v2In, ACC), top: l2Y - 8 }}>
              <span style={{ ...unitStyle, color: INK }}>{props.lane2Pre}</span>
              <span style={numStyle}>{props.lane2Num}</span>
              <span style={unitStyle}>{props.lane2Unit}</span>
            </div>
            {blocks2}
            <div style={front} />
            <div style={markLine} />
            {ticks}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Component;
