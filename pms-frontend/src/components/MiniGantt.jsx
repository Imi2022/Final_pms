const MiniGantt = ({ tasks = [], darkMode }) => {
  const statusColor = {
    pending: "#cbd5e1",
    "in-progress": "#38bdf8",
    completed: "#4ade80",
  };

  const priorityBorder = {
    low: "rgba(0,0,0,0.25)",
    medium: "rgba(0,0,0,0.55)",
    high: "rgba(0,0,0,0.85)",
  };

  const weeks = [1, 2, 3, 4, 5, 6];

  return (
    <Box sx={{ my: 3 }}>
      <Typography variant="h6" sx={{ mb: 1 }}>
        Gantt Overview
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "220px repeat(7, 1fr)", // +1 for Planned
          border: "1px solid #ccc",
          borderRadius: "8px",
          overflow: "hidden",
        }}
      >
        {/* Header Left */}
        <Box sx={{ background: "#1976d2", color: "#fff", p: 1 }}>Task</Box>

        {/* Planned column */}
        <Box
          sx={{
            background: "#facc15",
            p: 1,
            borderLeft: "1px solid #ccc",
            textAlign: "center",
            fontWeight: "bold",
          }}
        >
          Planned
        </Box>

        {/* Week Headers */}
        {weeks.map((w) => (
          <Box
            key={w}
            sx={{
              background: "#e2e8f0",
              p: 1,
              borderLeft: "1px solid #ccc",
              textAlign: "center",
              fontWeight: "bold",
              color: darkMode ? "#000" : "#000",
            }}
          >
            Week {w}
          </Box>
        ))}

        {/* Task Rows */}
        {tasks.map((t) => (
          <React.Fragment key={t.task_id}>
            {/* Task name column */}
            <Box
              sx={{
                p: 1,
                background: darkMode ? "#1e1e1e" : "#fff",
                borderBottom: "1px solid #eee",
                fontWeight: 500,
              }}
            >
              {t.title}
            </Box>

            {/* Planned column */}
            <Box
              sx={{
                minHeight: "30px",
                borderLeft: "1px solid #eee",
                borderBottom: "1px solid #eee",
                background: darkMode ? "#2c2c2c" : "#fef3c7",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {!t.week && (
                <Box
                  sx={{
                    height: "100%",
                    width: "90%",
                    background: statusColor[t.status] || "#ddd",
                    border: `2px solid ${
                      priorityBorder[t.priority] || "transparent"
                    }`,
                    borderRadius: 2,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 12,
                    color: "#fff",
                    fontWeight: 500,
                  }}
                >
                  {t.title}
                </Box>
              )}
            </Box>

            {/* Week columns */}
            {weeks.map((w) => (
              <Box
                key={w}
                sx={{
                  minHeight: "30px",
                  borderLeft: "1px solid #eee",
                  borderBottom: "1px solid #eee",
                  background: darkMode ? "#2c2c2c" : "#f8fafc",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "2px",
                }}
              >
                {t.week === w && (
                  <Box
                    sx={{
                      height: "100%",
                      width: "90%",
                      background: statusColor[t.status] || "#ddd",
                      border: `2px solid ${
                        priorityBorder[t.priority] || "transparent"
                      }`,
                      borderRadius: 2,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      color: "#fff",
                      fontWeight: 500,
                    }}
                  >
                    {t.hours ? `${t.hours}h` : t.title}
                  </Box>
                )}
              </Box>
            ))}
          </React.Fragment>
        ))}
      </Box>
    </Box>
  );
};
