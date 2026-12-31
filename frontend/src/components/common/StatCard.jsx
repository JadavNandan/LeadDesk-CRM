import { Box, Paper, Typography } from "@mui/material";

const StatCard = ({ title, value, icon, color }) => (
  <Paper
    elevation={0}
    sx={{
      p: 1.75,
      minHeight: 90,
      display: "flex",
      alignItems: "center",
      gap: 1.5,
      border: "1px solid",
      borderColor: "divider",
      borderRadius: 1,
      transition: "0.2s ease",
      "&:hover": { transform: "translateY(-2px)", boxShadow: 2 },
    }}
  >
    <Box
      sx={{
        width: 36,
        height: 36,
        minWidth: 36,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 1,
        bgcolor: "action.hover",
        color: `${color}.main`,
        "& svg": { fontSize: 19 },
      }}
    >
      {icon}
    </Box>

    <Box sx={{ minWidth: 0 }}>
      <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.75rem", whiteSpace: "nowrap" }}>
        {title}
      </Typography>
      <Typography variant="h5" sx={{ fontWeight: 700, fontSize: "1.5rem", mt: 0.25 }}>
        {value}
      </Typography>
    </Box>
  </Paper>
);

export default StatCard;
