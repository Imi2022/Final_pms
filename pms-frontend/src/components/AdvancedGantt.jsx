import React, { useMemo, useState, useRef, useEffect } from "react";

/**
 * PlanGantt.jsx
 *
 * Props:
 *   tasks: [
 *     { id: 1, name: 'Planning', start: '2019-02-19', end: '2019-03-19' },
 *     ...
 *   ]
 *   barColor: string (CSS color) default: '#38bdf8' (sky-400)
 *   rowHeight: number default: 36
 *
 * Features:
 * - Auto-scales using real dates
 * - Month headers + gridlines (like screenshot)
 * - Smooth bar animation
 * - Today vertical line
 * - Responsive + horizontal scroll
 * - Hover tooltip with exact dates
 */
export default function PlanGantt({ tasks = [], barColor = "#38bdf8", rowHeight = 36 }) {
  const containerRef = useRef(null);
  const [hover, setHover] = useState(null);

  // Parse date helper (accepts YYYY-MM-DD or common variants)
  const parseDate = (d) => {
    if (!d) return null;
    // if date already Date
    if (d instanceof Date) return d;
    // normalize: allow 'Mar 19' or 'Mar 2019' or '2019-03-19'
    // prefer ISO if provided; fall back
    const isoTry = new Date(d);
    if (!isNaN(+isoTry)) return isoTry;
    // fallback attempt: try adding day 1 if month-year provided
    const alt = new Date(d.replace(/^([A-Za-z]{3})\s*(\d{2,4})$/, "$1 1, $2"));
    return alt;
  };

  // compute timeline bounds
  const { minDate, maxDate, paddedMin, paddedMax, daysSpan } = useMemo(() => {
    if (!tasks.length) {
      const now = new Date();
      return { minDate: now, maxDate: now, paddedMin: now, paddedMax: now, daysSpan: 1 };
    }
    const dates = tasks.flatMap((t) => [parseDate(t.start), parseDate(t.end)]).filter(Boolean);
    let min = new Date(Math.min(...dates.map((d) => +d)));
    let max = new Date(Math.max(...dates.map((d) => +d)));
    // pad by a few days for breathing room
    const padDays = Math.max(7, Math.round((max - min) / (1000 * 60 * 60 * 24) * 0.05));
    const paddedMin = new Date(min.getTime() - padDays * 86400000);
    const paddedMax = new Date(max.getTime() + padDays * 86400000);
    const daysSpan = Math.max(1, Math.round((paddedMax - paddedMin) / 86400000));
    return { minDate: min, maxDate: max, paddedMin, paddedMax, daysSpan };
  }, [tasks]);

  // generate month buckets (label + start Date)
  const months = useMemo(() => {
    const res = [];
    const start = new Date(paddedMin.getFullYear(), paddedMin.getMonth(), 1);
    const end = new Date(paddedMax.getFullYear(), paddedMax.getMonth(), 1);
    let cur = new Date(start);
    while (cur <= end) {
      res.push(new Date(cur));
      cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1);
    }
    return res;
  }, [paddedMin, paddedMax]);

  // unit width: computed from container width but allow horizontal scroll if too large
  const [unitPx, setUnitPx] = useState(20); // px per day initial
  useEffect(() => {
    const onResize = () => {
      const width = containerRef.current?.clientWidth || 800;
      // try to fit entire span to at least 900px or width, whichever larger
      const desired = Math.max(900, width);
      const px = Math.max(8, Math.min(80, Math.floor(desired / Math.max(1, daysSpan))));
      setUnitPx(px);
    };
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [daysSpan]);

  // helper: convert Date to left offset (px)
  const leftPx = (d) => {
    return Math.round(((+d - +paddedMin) / 86400000) * unitPx);
  };

  const widthPx = (start, end) => {
    const w = Math.round(((+end - +start) / 86400000) * unitPx);
    return Math.max(6, w); // minimum width
  };

  // today marker
  const today = new Date();
  const todayLeft = (() => {
    if (today < paddedMin || today > paddedMax) return null;
    return leftPx(new Date(today.getFullYear(), today.getMonth(), today.getDate()));
  })();

  // tooltip formatting
  const fmt = (d) => {
    if (!d) return "";
    const D = new Date(d);
    return D.toLocaleDateString();
  };

  // visual styles
  const styles = {
    container: {
      width: "100%",
      overflowX: "auto",
      border: "1px solid rgba(0,0,0,0.08)",
      background: "#fff",
      borderRadius: 6,
    },
    timeline: {
      minWidth: Math.max(600, (daysSpan * unitPx) + 160),
      position: "relative",
      paddingBottom: 12,
      paddingTop: 8,
    },
    headerRow: {
      display: "flex",
      alignItems: "center",
      borderBottom: "2px solid #0f172a", // dark header bar like screenshot
      color: "#fff",
      background: "#0f172a",
      fontWeight: 700,
    },
    leftCol: { width: 220, padding: "10px 12px", boxSizing: "border-box" },
    monthsRow: { display: "flex", flex: 1, alignItems: "stretch" },
    monthCell: (w) => ({
      minWidth: w,
      padding: "8px 6px",
      textAlign: "center",
      borderLeft: "1px solid rgba(255,255,255,0.06)",
      boxSizing: "border-box",
    }),
    monthsLabel: { fontSize: 13 },
    gridRow: { display: "flex", alignItems: "center", borderBottom: "1px solid #e6e6e6" },
    taskName: { width: 220, padding: "8px 12px", boxSizing: "border-box", fontWeight: 600 },
    gridArea: { flex: 1, position: "relative", height: rowHeight + 16, boxSizing: "border-box" },
    gridLine: (x) => ({ position: "absolute", left: x, top: 0, bottom: 0, width: 1, background: "#eee" }),
    bar: (left, width) => ({
      position: "absolute",
      left,
      width,
      height: rowHeight - 6,
      top: 8,
      borderRadius: 6,
      boxShadow: "0 2px 6px rgba(2,6,23,0.08)",
      transition: "left 300ms ease, width 300ms ease, background-color 200ms",
    }),
    tooltip: {
      position: "fixed",
      pointerEvents: "none",
      padding: "6px 8px",
      background: "#111827",
      color: "#fff",
      borderRadius: 6,
      fontSize: 12,
      zIndex: 9999,
    },
    todayLine: {
      position: "absolute",
      top: 0,
      bottom: 0,
      width: 2,
      background: "#f97316",
      boxShadow: "0 0 12px rgba(249,115,22,0.25)",
      zIndex: 5,
    },
  };

  return (
    <div>
      <div style={{ marginBottom: 12, display: "flex", alignItems: "center", gap: 12 }}>
        <h3 style={{ margin: 0 }}>Project Timelines</h3>
        <small style={{ color: "#6b7280" }}>Auto-scaled by real dates</small>
      </div>

      <div style={styles.container} ref={containerRef}>
        <div style={styles.timeline}>

          {/* Header */}
          <div style={styles.headerRow}>
            <div style={styles.leftCol}>Task Name</div>

            <div style={styles.monthsRow}>
              {months.map((m, idx) => {
                // month width in px = days in this month * unitPx
                const year = m.getFullYear();
                const month = m.getMonth();
                const monthStart = new Date(year, month, 1);
                const monthEnd = new Date(year, month + 1, 1);
                // clamp to paddedMin/paddedMax
                const visibleStart = monthStart < paddedMin ? paddedMin : monthStart;
                const visibleEnd = monthEnd > paddedMax ? paddedMax : monthEnd;
                const days = Math.max(1, Math.round((visibleEnd - visibleStart) / 86400000));
                const w = days * unitPx;
                const label = m.toLocaleString(undefined, { month: "short", year: "numeric" });
                return (
                  <div key={idx} style={styles.monthCell(w)}>
                    <div style={styles.monthsLabel}>{label}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Secondary small month/day row (light) */}
          <div style={{ display: "flex", alignItems: "center", borderBottom: "1px solid #f1f5f9" }}>
            <div style={{ width: 220, padding: "6px 12px", boxSizing: "border-box" }} />
            <div style={{ display: "flex", alignItems: "stretch", flex: 1 }}>
              {/* render each day tick label optional (we keep small ticks to match screenshot's grid) */}
              {/* to avoid too many DOM nodes we render week ticks: every 7 days */}
              {(() => {
                const items = [];
                for (let d = 0; d <= daysSpan; d += 7) {
                  const thisDate = new Date(+paddedMin + d * 86400000);
                  const left = leftPx(thisDate);
                  items.push(
                    <div key={d} style={{ position: "absolute", left, top: 0, height: 36, width: 1, background: "#f3f4f6" }} />
                  );
                }
                return <div style={{ position: "relative", flex: 1, minHeight: auto }}>{items}</div>;
              })()}
            </div>
          </div>

          {/* Rows */}
          <div>
            {tasks.map((task, rowIdx) => {
              const s = parseDate(task.start) || paddedMin;
              const e = parseDate(task.end) || paddedMin;
              const left = leftPx(s);
              const w = widthPx(s, e);
              const topRow = rowIdx * (rowHeight + 8);
              const barStyle = {
                ...styles.bar(left, w),
                background: barColor,
                transform: "translateY(0)",
              };

              return (
                <div key={task.id || rowIdx} style={{ display: "flex", alignItems: "center", height: rowHeight + 16 }}>
                  <div style={styles.taskName}>{task.name}</div>

                  <div style={{ flex: 1, position: "relative", height: rowHeight + 16 }}>
                    {/* gridlines (every month start) */}
                    {months.map((m, mi) => {
                      const x = leftPx(new Date(m.getFullYear(), m.getMonth(), 1));
                      return <div key={mi} style={{ position: "absolute", left: x, top: 0, bottom: 0, width: 1, background: "#f1f5f9" }} />;
                    })}

                    {/* Today marker */}
                    {todayLeft !== null && (
                      <div style={{ ...styles.todayLine, left: todayLeft }} title="Today" />
                    )}

                    {/* The bar */}
                    <div
                      style={barStyle}
                      onMouseEnter={(ev) => {
                        setHover({
                          x: ev.clientX + 12,
                          y: ev.clientY + 12,
                          task,
                        });
                      }}
                      onMouseMove={(ev) =>
                        setHover((h) =>
                          h && h.task?.id === task.id ? { ...h, x: ev.clientX + 12, y: ev.clientY + 12 } : h
                        )
                      }
                      onMouseLeave={() => setHover(null)}
                    />

                    {/* small end bubble (rounded) */}
                    <div
                      style={{
                        position: "absolute",
                        left: left + w - 8,
                        top: 10,
                        width: 8,
                        height: 8,
                        borderRadius: 8,
                        background: darkenColor(barColor, 0.08),
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Hover tooltip */}
          {hover && hover.task && (
            <div style={{ ...styles.tooltip, left: hover.x, top: hover.y }}>
              <div style={{ fontWeight: 700 }}>{hover.task.name}</div>
              <div style={{ fontSize: 12, opacity: 0.9 }}>
                {fmt(hover.task.start)} — {fmt(hover.task.end)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Small color utility to darken a hex or css color a bit.
 * If given non-hex, returns same color.
 */
function darkenColor(color, amount = 0.1) {
  try {
    // handle #rrggbb
    if (color[0] === "#" && (color.length === 7 || color.length === 4)) {
      let r, g, b;
      if (color.length === 7) {
        r = parseInt(color.slice(1, 3), 16);
        g = parseInt(color.slice(3, 5), 16);
        b = parseInt(color.slice(5, 7), 16);
      } else {
        r = parseInt(color[1] + color[1], 16);
        g = parseInt(color[2] + color[2], 16);
        b = parseInt(color[3] + color[3], 16);
      }
      r = Math.max(0, Math.min(255, Math.round(r * (1 - amount))));
      g = Math.max(0, Math.min(255, Math.round(g * (1 - amount))));
      b = Math.max(0, Math.min(255, Math.round(b * (1 - amount))));
      return `rgb(${r}, ${g}, ${b})`;
    }
    return color;
  } catch {
    return color;
  }
}
