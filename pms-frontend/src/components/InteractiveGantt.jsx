import React, { useRef, useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import * as htmlToImage from "html-to-image";
import { saveAs } from "file-saver";

export default function GanttFullRewrite({
  projects = [],
  activities = [],
  tasks = [],
  items = null,
  initialZoom = "month",
  leftColWidth = 220,
  darkMode = false,
}) {
  const ganttRef = useRef(null);
  const containerRef = useRef(null);

  /* ---------------- DATE PARSING ---------------- */
  const parseDate = (d) => {
    if (!d) return null;
    if (d instanceof Date) return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const s = String(d).trim();
    const iso = s.split("T")[0].match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (iso) return new Date(+iso[1], +iso[2] - 1, +iso[3]);
    const fb = new Date(s);
    return !isNaN(+fb) ? new Date(fb.getFullYear(), fb.getMonth(), fb.getDate()) : null;
  };

  /* ---------------- COLOR PALETTE ---------------- */
  const pastelColors = [
    "linear-gradient(135deg, #f87171 0%, #fca5a5 100%)",
    "linear-gradient(135deg, #facc15 0%, #fde68a 100%)",
    "linear-gradient(135deg, #4ade80 0%, #86efac 100%)",
    "linear-gradient(135deg, #22d3ee 0%, #7dd3fc 100%)",
    "linear-gradient(135deg, #a78bfa 0%, #d8b4fe 100%)",
    "linear-gradient(135deg, #f472b6 0%, #f9a8d4 100%)",
  ];

  const statusColor = (status, idx) => {
    const s = String(status || "").toLowerCase();
    if (s === "completed" || s === "done") return "linear-gradient(135deg, #4ade80 0%, #16a34a 100%)";
    if (s === "in-progress" || s === "in progress") return "linear-gradient(135deg, #facc15 0%, #ca8a04 100%)";
    if (s === "pending") return "linear-gradient(135deg, #f87171 0%, #b91c1c 100%)";
    return pastelColors[idx % pastelColors.length];
  };

  /* ---------------- BUILD ROWS ---------------- */
  const rows = useMemo(() => {
    if (items?.length) {
      return items.map((it, idx) => ({
        id: it.id ?? `item-${idx}`,
        name: it.title ?? it.activity_name ?? `Item ${idx + 1}`,
        start: parseDate(it.start_date ?? it.start),
        end: parseDate(it.end_date ?? it.end),
        status: it.status ?? "default",
        raw: it,
      }));
    }

    if (projects?.length) {
      return projects.map((p, idx) => {
        const children = [
          ...(activities || []).filter((a) => String(a.project_id) === String(p.project_id)),
          ...(tasks || []).filter((t) => String(t.project_id) === String(p.project_id)),
        ];

        const dates = children
          .flatMap((c) => [parseDate(c.start_date ?? c.start), parseDate(c.end_date ?? c.end)])
          .filter(Boolean);

        const start = p.start_date
          ? parseDate(p.start_date)
          : dates.length
          ? new Date(Math.min(...dates.map((d) => d.getTime())))
          : null;

        const end = p.end_date
          ? parseDate(p.end_date)
          : dates.length
          ? new Date(Math.max(...dates.map((d) => d.getTime())))
          : null;

        return {
          id: p.project_id ?? `project-${idx}`,
          name: p.title ?? `Project ${idx + 1}`,
          start,
          end,
          status: p.status ?? "default",
          items: children,
          raw: p,
        };
      });
    }

    return [
      { id: "r1", name: "Planning", start: parseDate("2024-02-01"), end: parseDate("2024-03-10"), status: "default" },
      { id: "r2", name: "Design", start: parseDate("2024-03-05"), end: parseDate("2024-04-15"), status: "default" },
    ];
  }, [projects, activities, tasks, items]);

  /* ---------------- ZOOM & PIXELS ---------------- */
  const [zoom, setZoom] = useState(initialZoom);
  const baseDayWidth = 20;
  const pixelsPerDay = useMemo(() => {
    switch (zoom) {
      case "day":
        return baseDayWidth; 
      case "week":
        return Math.max(6, baseDayWidth / 7);
      case "month":
        return Math.max(2, baseDayWidth / 30);
      case "quarter":
        return Math.max(0.6, baseDayWidth / 120);
      default:
        return baseDayWidth / 30;
    }
  }, [zoom]);

  /* ---------------- TIMELINE BOUNDS ---------------- */
  const { timelineStart, timelineEnd, totalDays } = useMemo(() => {
    const dates = rows.flatMap((r) => [r.start, r.end]).filter(Boolean);
    let min = dates.length ? new Date(Math.min(...dates.map((d) => d.getTime()))) : new Date();
    let max = dates.length ? new Date(Math.max(...dates.map((d) => d.getTime()))) : new Date();
    // snap to midnight and pad
    min = new Date(min.getFullYear(), min.getMonth(), min.getDate());
    max = new Date(max.getFullYear(), max.getMonth(), max.getDate());
    min.setDate(min.getDate() - 14);
    max.setDate(max.getDate() + 14);
    if (min >= max) max = new Date(min.getTime() + 30 * 86400000);
    const msPerDay = 86400000;
    return { timelineStart: min, timelineEnd: max, totalDays: Math.ceil((+max - +min) / msPerDay) + 1 };
  }, [rows]);

  const timelineWidth = Math.max(600, Math.ceil(totalDays * pixelsPerDay));
  const dateToX = (d) => {
    if (!d) return 0;
    const dx = (+new Date(d) - +timelineStart) / 86400000;
    return dx * pixelsPerDay;
  };
  const todayX = useMemo(() => dateToX(new Date()), [timelineStart, pixelsPerDay]);

  /* ---------------- HEADERS ---------------- */
  const headers = useMemo(() => {
    const out = [];
    const cur = new Date(timelineStart.getFullYear(), timelineStart.getMonth(), 1);
    while (cur <= timelineEnd) {
      out.push({ year: cur.getFullYear(), month: cur.getMonth() });
      cur.setMonth(cur.getMonth() + 1);
    }
    return out;
  }, [timelineStart, timelineEnd]);

  /* ---------------- DRAG TO SCROLL (mouse + touch) ---------------- */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let down = false;
    let startX = 0;
    let scrollLeft = 0;

    const rect = () => el.getBoundingClientRect();

    const onPointerDown = (e) => {
      down = true;
      el.classList.add("cursor-grabbing");
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      startX = clientX - rect().left;
      scrollLeft = el.scrollLeft;
    };
    const onPointerUp = () => {
      down = false;
      el.classList.remove("cursor-grabbing");
    };
    const onPointerMove = (e) => {
      if (!down) return;
      e.preventDefault();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const x = clientX - rect().left;
      el.scrollLeft = Math.max(0, scrollLeft - (x - startX));
    };

    el.addEventListener("touchstart", onPointerDown, { passive: false });
    el.addEventListener("touchmove", onPointerMove, { passive: false });
    el.addEventListener("touchend", onPointerUp);
    el.addEventListener("mousedown", onPointerDown);
    window.addEventListener("mousemove", onPointerMove);
    window.addEventListener("mouseup", onPointerUp);

    return () => {
      el.removeEventListener("touchstart", onPointerDown);
      el.removeEventListener("touchmove", onPointerMove);
      el.removeEventListener("touchend", onPointerUp);
      el.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("mouseup", onPointerUp);
    };
  }, []);

  /* ---------------- EXPORT / SHARE ---------------- */
  const exportPNG = async () => {
    if (!ganttRef.current) return;
    try {
      const dataUrl = await htmlToImage.toPng(ganttRef.current, {
        backgroundColor: darkMode ? "#0b1220" : "#ffffff",
        quality: 1,
        pixelRatio: 2,
      });
      saveAs(dataUrl, "gantt-chart.png");
    } catch (err) {
      console.error("PNG Export Failed:", err);
      alert("PNG export failed. See console.");
    }
  };

  const exportSVG = async () => {
    if (!ganttRef.current) return;
    try {
      const svgString = await htmlToImage.toSvg(ganttRef.current);
      const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      saveAs(blob, "gantt-chart.svg");
    } catch (err) {
      console.error("SVG Export Failed:", err);
      alert("SVG export failed. See console.");
    }
  };

  const exportPDF = async () => {
    if (!ganttRef.current) return;
    try {
      const dataUrl = await htmlToImage.toPng(ganttRef.current, {
        backgroundColor: darkMode ? "#0b1220" : "rgba(234, 243, 234, 1)",
        quality: 1,
        pixelRatio: 2,
      });
      const win = window.open("");
      if (!win) {
        alert("Could not open print window. Check popup settings.");
        return;
      }
      win.document.write(`
        <html>
          <head>
            <title>Gantt Chart Print</title>
            <style>body{margin:0;padding:0;}</style>
          </head>
          <body>
            <img src="${dataUrl}" style="width:100%;height:auto;display:block" />
            <script>window.onload = () => setTimeout(() => window.print(), 300);</script>
          </body>
        </html>
      `);
    } catch (err) {
      console.error("PDF Export Failed:", err);
      alert("PDF export failed. See console.");
    }
  };

  const copyToClipboard = async () => {
    if (!ganttRef.current) return;
    try {
      const blob = await htmlToImage.toBlob(ganttRef.current, { pixelRatio: 2 });
      if (!navigator.clipboard) {
        alert("Clipboard API not available.");
        return;
      }
      await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
      alert("Gantt image copied to clipboard.");
    } catch (err) {
      console.error("Clipboard copy failed:", err);
      alert("Copy failed. See console.");
    }
  };

  const shareImage = async () => {
    if (!ganttRef.current) return;
    try {
      const blob = await htmlToImage.toBlob(ganttRef.current, { pixelRatio: 2 });
      const file = new File([blob], "gantt.png", { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: "Gantt Chart",
          text: "Shared Gantt chart",
          files: [file],
        });
      } else {
        // Fallback: offer to download and instruct user to share manually
        saveAs(blob, "gantt-chart.png");
        alert("Your browser doesn't support direct sharing. Downloaded the image; you can share it manually.");
      }
    } catch (err) {
      console.error("Share failed:", err);
      alert("Share failed. See console.");
    }
  };

  /* ---------------- RENDER ---------------- */
  return (
    <div className={`w-full p-6 ${darkMode ? "bg-gray-900 text-white" : "bg-white text-slate-900"}`}>
      <div className="flex flex-col items-center mb-4">
        <h2 className="text-xl font-semibold mb-2">Project Timeline</h2>

        <div className="flex gap-3 bg-blue-50 p-2 rounded-xl border border-blue-100 shadow-sm items-center">
          {[
            { k: "day", label: "Day" },
            { k: "week", label: "Week" },
            { k: "month", label: "Month" },
            { k: "quarter", label: "Quarter" },
          ].map((z) => (
            <button
              key={z.k}
              onClick={() => setZoom(z.k)}
              aria-pressed={zoom === z.k}
              className={`px-3 py-1.5 text-sm rounded-lg font-semibold transition-all border ${
                zoom === z.k
                  ? "border-blue-400 shadow-lg bg-blue-600 text-white"
                  : "border-transparent bg-white text-blue-700 hover:bg-blue-100"
              }`}
            >
              {z.label}
            </button>
          ))}
        </div>
      </div>

      <div className="border-b-2 border-blue-500 mb-6" />

      {/* GANTT WRAPPER (this is what we export) */}
      <div
        ref={ganttRef}
        className="border rounded-2xl shadow-sm"
        style={{ borderColor: "#053168ff", background: darkMode ? "#071025" : "#fff" }}
      >
        <div style={{ display: "grid", gridTemplateColumns: `${leftColWidth}px 1fr` }}>
          {/* Left header */}
          <div
            className="bg-blue-600 text-white p-4 font-medium"
            style={{ borderRight: "2px solid rgba(5,18,34,1)" }}
          >
          
          </div>

          {/* Timeline header area */}
          <div style={{ position: "relative", overflow: "hidden" }}>
            <div
              ref={containerRef}
              className="relative overflow-auto"
              style={{ whiteSpace: "nowrap", height: 92, cursor: "grab" }}
              aria-label="Timeline scroll area"
            >
              <div style={{ position: "relative", width: timelineWidth }}>
                {/* Quarter Row */}
                <div style={{ display: "flex", height: 40 }}>
                  {(() => {
                    const cells = [];
                    const mlist = headers.map((h) => new Date(h.year, h.month, 1));
                    let i = 0;
                    while (i < mlist.length) {
                      const m = mlist[i];
                      const q = Math.floor(m.getMonth() / 3) + 1;
                      const y = m.getFullYear();
                      let count = 0;
                      for (let j = i; j < mlist.length; j++) {
                        const mm = mlist[j];
                        if (Math.floor(mm.getMonth() / 3) + 1 !== q || mm.getFullYear() !== y) break;
                        count++;
                      }
                      let w = 0;
                      for (let k = 0; k < count; k++) {
                        const start = mlist[i + k];
                        const end = new Date(start.getFullYear(), start.getMonth() + 1, 0);
                        w += dateToX(end) + pixelsPerDay - dateToX(start);
                      }
                      cells.push(
                        <div
                          key={`q-${i}`}
                          style={{
                            width: Math.max(8, w),
                            background: "#0b66a3",
                            color: "#fff",
                            display: "flex",
                            alignItems: "center",
                            paddingLeft: 8,
                            fontWeight: 700,
                          }}
                        >
                          {`Q${q} ${y}`}
                        </div>
                      );
                      i += count;
                    }
                    return cells;
                  })()}
                </div>

                {/* Month Row */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "stretch",
                    height: 44,
                    background: darkMode ? "#111827" : "#f8fafc",
                  }}
                >
                  {headers.map((h, idx) => {
                    const start = new Date(h.year, h.month, 1);
                    const end = new Date(h.year, h.month + 1, 0);
                    const x1 = dateToX(start);
                    const x2 = dateToX(end) + pixelsPerDay;
                    const w = Math.max(1, x2 - x1);
                    return (
                      <div
                        key={`m-${h.year}-${h.month}-${idx}`}
                        style={{
                          width: w,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          borderLeft: "1px solid rgba(0,0,0,0.04)",
                        }}
                      >
                        <div style={{ fontSize: 13, fontWeight: 600 }}>
                          {start.toLocaleString(undefined, { month: "short", year: "2-digit" })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Today marker */}
                <div
                  aria-hidden
                  style={{
                    position: "absolute",
                    left: Math.round(todayX),
                    top: 0,
                    bottom: 0,
                    width: 2,
                    background: "rgba(59,130,246,0.9)",
                    zIndex: 5,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Rows */}
        <div style={{ maxHeight: 420, overflow: "auto" }}>
          {rows.map((row, idx) => {
            const startX = row.start ? dateToX(row.start) : 0;
            const endX = row.end ? dateToX(row.end) + pixelsPerDay : startX + pixelsPerDay * 3;
            const barLeft = Math.max(0, Math.min(startX, endX));
            const barWidth = Math.max(2, Math.abs(endX - startX));

            return (
              <div
                key={row.id}
                className="hover:bg-slate-100 transition-all"
                style={{
                  display: "grid",
                  gridTemplateColumns: `${leftColWidth}px 1fr`,
                  minHeight: "56px",
                  alignItems: "center",
                  
                  borderTop: `1px solid ${darkMode ? "#111827" : "#eef2f7"}`,
                }}
              >
                <div style={{ padding: 2, fontSize: 16,  borderRight: "3px solid rgba(5, 18, 34, 0.06)" }}>
                  {row.name}
                </div>

                <div style={{ position: "relative", height: 64, overflow: "hidden" }}>
                  <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: timelineWidth }}>
                    {/* vertical month lines */}
                    {headers.map((h, i) => {
                      const x = dateToX(new Date(h.year, h.month, 1));
                      return (
                        <div
                          key={`v-${h.year}-${h.month}-${i}`}
                          style={{
                            position: "absolute",
                            left: x,
                            top: 0,
                            bottom: 0,
                        
                            background: darkMode ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.05)",
                          }}
                        />
                      );
                    })}

                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                      style={{
                        position: "absolute",
                        left: barLeft,
                        top: 22,
                        width: barWidth,
                        height: 20,
                        borderRadius: 10,
                        background: statusColor(row.status, idx),
                        boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
                        transition: "transform .25s, box-shadow .25s",
                      }}
                      whileHover={{ scale: 1.02, boxShadow: "0 4px 12px rgba(0,0,0,0.18)" }}
                      role="img"
                      aria-label={`${row.name} from ${row.start ? row.start.toDateString() : "N/A"} to ${
                        row.end ? row.end.toDateString() : "N/A"
                      }`}
                    />

                    {row.start && (
                      <div
                        style={{
                          position: "absolute",
                          left: Math.max(0, startX - 5),
                          top: 21,
                          width: 10,
                          height: 10,
                          borderRadius: 10,
                          background: "#fff",
                          border: "2px solid #0b66a3",
                        }}
                        aria-hidden
                      />
                    )}
                    {row.end && (
                      <div
                        style={{
                          position: "absolute",
                          left: Math.max(0, endX - 5),
                          top: 21,
                          width: 10,
                          height: 10,
                          borderRadius: 10,
                          background: "#fff",
                          border: "2px solid #0b66a3",
                        }}
                        aria-hidden
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Export & Share Dropdown */}
<div className="mt-6 flex justify-center">
  <select
    onChange={(e) => {
      const action = e.target.value;
      if (action === "png") exportPNG();
      else if (action === "pdf") exportPDF();
      else if (action === "share") shareImage();
      
      // Reset dropdown to placeholder after selection
      e.target.value = "";
    }}
    className="px-4 py-2 border rounded shadow bg-white hover:bg-gray-100"
    defaultValue=""
  >
    <option value="" disabled>
      Select an action
    </option>
    <option value="png">Download PNG</option>
    <option value="pdf">Export PDF</option>
    <option value="share">Share (WhatsApp / Telegram)</option>
  </select>
</div>

    </div>
  );
}
