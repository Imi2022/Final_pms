// src/components/GanttChart.jsx
import React, { useEffect } from "react";
import gantt from "dhtmlx-gantt";
import "../../styles/dhtmlxgantt.css"; // Local CSS
import { toPng } from "html-to-image";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";

export default function GanttChart() {
  useEffect(() => {
    gantt.init("gantt-container");
    gantt.parse({
      data: [
        { id: 1, text: "Task #1", start_date: "2025-11-26", duration: 3, progress: 0.6 },
        { id: 2, text: "Task #2", start_date: "2025-11-27", duration: 4, progress: 0.4 },
      ],
    });
  }, []);

  const handleAction = (action, e) => {
    const node = document.getElementById("gantt-container");
    if (!node) return;

    document.fonts.ready.then(() => {
      const options = { cacheBust: true, skipFonts: true, skipAutoScale: true };

      if (action === "png") {
        toPng(node, options)
          .then((dataUrl) => saveAs(dataUrl, "gantt-export.png"))
          .catch((err) => console.error("PNG Export Failed:", err));

      } else if (action === "pdf") {
        toPng(node, options)
          .then((dataUrl) => {
            const pdf = new jsPDF("landscape", "pt", "a4");
            const imgProps = pdf.getImageProperties(dataUrl);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
            pdf.addImage(dataUrl, "PNG", 0, 0, pdfWidth, pdfHeight);
            pdf.save("gantt-export.pdf");
          })
          .catch((err) => console.error("PDF Export Failed:", err));

      } else if (action === "share") {
        toPng(node, options)
          .then((dataUrl) => {
            fetch(dataUrl)
              .then((res) => res.blob())
              .then((blob) => {
                const file = new File([blob], "gantt.png", { type: "image/png" });
                if (navigator.canShare && navigator.canShare({ files: [file] })) {
                  navigator.share({ files: [file], title: "Gantt Chart", text: "Check this Gantt chart" });
                } else {
                  const imgWindow = window.open();
                  imgWindow.document.write(`<img src="${dataUrl}" />`);
                }
              });
          })
          .catch((err) => console.error("Share Failed:", err));
      }

      e.target.value = ""; // Reset dropdown
    });
  };

  return (
    <div>
      <div id="gantt-container" style={{ width: "100%", height: "400px" }}></div>

      <div className="mt-6 flex justify-center">
        <select
          onChange={(e) => handleAction(e.target.value, e)}
          className="px-4 py-2 border rounded shadow bg-white hover:bg-gray-100"
          defaultValue=""
        >
          <option value="" disabled>Select an action</option>
          <option value="png">Download PNG</option>
          <option value="pdf">Export PDF</option>
          <option value="share">Share (WhatsApp / Telegram)</option>
        </select>
      </div>
    </div>
  );
}
