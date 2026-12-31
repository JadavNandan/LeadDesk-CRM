import { Box, useMediaQuery, useTheme } from "@mui/material";
import { useState } from "react";
import { Outlet } from "react-router-dom";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

const MainLayout = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        width: "100%",
        overflow: "hidden",
        bgcolor: "background.default",
      }}
    >
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} isMobile={isMobile} />

      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          width: 0,
        }}
      >
        <Navbar onMenuClick={() => setMobileOpen(true)} />

        <Box
          component="main"
          sx={{
            p: {
              xs: 1.5,
              sm: 2.5,
              md: 3,
              lg: 4,
            },
            minHeight: "calc(100vh - 64px)",
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default MainLayout;
