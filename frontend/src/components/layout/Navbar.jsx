import {
  AccountCircleOutlined,
  DarkModeOutlined,
  LightModeOutlined,
  LogoutOutlined,
  Menu as MenuIcon,
} from "@mui/icons-material";

import { AppBar, Box, IconButton, Toolbar, Tooltip, Typography } from "@mui/material";

import { useAuth } from "../../hooks/useAuth";
import { useThemeMode } from "../../hooks/useTheme";

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { mode, toggleTheme } = useThemeMode();

  return (
    <AppBar
      position="sticky"
      elevation={0}
      color="inherit"
      sx={{
        borderBottom: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
      }}
    >
      <Toolbar
        sx={{
          justifyContent: "space-between",
          minHeight: { xs: 60, sm: 64 },
          px: { xs: 1.5, sm: 3 },
        }}
      >
        {/* Left Section */}
        <Box display="flex" alignItems="center" gap={1}>
          <IconButton onClick={onMenuClick} sx={{ display: { md: "none" } }} aria-label="Open navigation">
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" fontWeight={700}>
            Lead Management
          </Typography>
        </Box>

        {/* Right Section */}

        {/* Right Section */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "flex-end",
            flexWrap: "nowrap",
            gap: { xs: 0.5, sm: 1.5 },
            width: "auto",
            flexShrink: 0,
            whiteSpace: "nowrap",
          }}
        >
          {/* Theme Toggle */}
          <Tooltip title={mode === "light" ? "Dark mode" : "Light mode"}>
            <IconButton onClick={toggleTheme} color="inherit" sx={{ width: 40, height: 40, flexShrink: 0 }}>
              {mode === "light" ? <DarkModeOutlined /> : <LightModeOutlined />}
            </IconButton>
          </Tooltip>

          {/* User */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.75,
              flexShrink: 0,
            }}
          >
            <AccountCircleOutlined sx={{ fontSize: 24 }} />

            <Typography variant="body2" fontWeight={600} sx={{ display: { xs: "none", sm: "block" } }}>
              {user?.name || "User"}
            </Typography>
          </Box>

          {/* Logout */}
          <Tooltip title="Logout">
            <IconButton onClick={logout} color="error" sx={{ width: 40, height: 40, flexShrink: 0 }}>
              <LogoutOutlined />
            </IconButton>
          </Tooltip>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
