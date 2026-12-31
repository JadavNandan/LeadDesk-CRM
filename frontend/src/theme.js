// Corporate look: navy and slate, tight corners, IBM Plex Sans.
export const getThemeOptions = (mode) => {
  const light = mode === "light";

  return {
    palette: {
      mode,
      primary: light ? { main: "#1E3A5F", contrastText: "#FFFFFF" } : { main: "#8AB4E8", contrastText: "#0B1220" },
      secondary: { main: light ? "#475569" : "#94A3B8" },
      info: { main: light ? "#0369A1" : "#38BDF8" },
      success: { main: light ? "#166534" : "#4ADE80" },
      warning: { main: light ? "#A16207" : "#FBBF24" },
      error: { main: light ? "#B91C1C" : "#F87171" },
      text: {
        primary: light ? "#0F172A" : "#E2E8F0",
        secondary: light ? "#526077" : "#94A3B8",
      },
      divider: light ? "#D9DEE6" : "#26344D",
      background: {
        default: light ? "#F4F6F8" : "#0B1220",
        paper: light ? "#FFFFFF" : "#131C2E",
      },
      sidebar: {
        background: light ? "#14253D" : "#0F1A2C",
        text: "#B8C4D6",
        textStrong: "#FFFFFF",
        active: "rgba(255, 255, 255, 0.1)",
        accent: "#8AB4E8",
        border: "rgba(255, 255, 255, 0.1)",
      },
    },
    shape: {
      borderRadius: 4,
    },
    typography: {
      fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
      h4: { fontSize: "1.75rem", fontWeight: 600 },
      h5: { fontWeight: 600 },
      h6: { fontSize: "1.0625rem", fontWeight: 600 },
      button: { textTransform: "none", fontWeight: 600 },
    },
    components: {
      MuiDialog: {
        styleOverrides: {
          paper: ({ theme }) => ({
            // Drop the grey overlay MUI adds to raised surfaces in dark mode.
            backgroundImage: "none",
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: 8,
          }),
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: ({ theme }) => ({ backgroundImage: "none", border: `1px solid ${theme.palette.divider}` }),
        },
      },
      MuiPickerPopper: {
        styleOverrides: {
          paper: ({ theme }) => ({
            backgroundImage: "none",
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: 8,
          }),
        },
      },
      MuiButton: { defaultProps: { disableElevation: true } },
      MuiChip: { styleOverrides: { root: { borderRadius: 4, fontWeight: 500 } } },
      MuiTableCell: {
        styleOverrides: {
          head: ({ theme }) => ({
            fontSize: "0.75rem",
            fontWeight: 600,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            color: theme.palette.text.secondary,
          }),
        },
      },
    },
  };
};
