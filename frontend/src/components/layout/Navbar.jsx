import { DarkModeSharp, LightModeSharp, LogoutSharp, MenuSharp as MenuIcon } from "@mui/icons-material";
import { AppBar, Avatar, Box, Button, IconButton, Toolbar, Tooltip, Typography } from "@mui/material";
import { useAuth } from "../../hooks/useAuth";
import { useThemeMode } from "../../hooks/useTheme";
import { useToast } from "../../hooks/useToast";

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { mode, toggleTheme } = useThemeMode();
  const toast = useToast();

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully.");
  };

  const userTooltip = user?.name ? (user.email ? `${user.name} (${user.email})` : user.name) : "User";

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
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <IconButton onClick={onMenuClick} sx={{ display: { md: "none" } }} aria-label="Open navigation">
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Lead Management
          </Typography>
        </Box>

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
              {mode === "light" ? <DarkModeSharp /> : <LightModeSharp />}
            </IconButton>
          </Tooltip>

          {/* User initial */}
          <Tooltip title={userTooltip}>
            <Avatar
              aria-label={user?.name || "User"}
              sx={{
                width: 34,
                height: 34,
                fontSize: "0.9rem",
                fontWeight: 600,
                bgcolor: "primary.main",
                color: "primary.contrastText",
                cursor: "default",
              }}
            >
              {(user?.name?.trim()?.[0] || "U").toUpperCase()}
            </Avatar>
          </Tooltip>

          {/* Logout */}
          <Button
            onClick={handleLogout}
            variant="outlined"
            color="inherit"
            size="small"
            aria-label="Logout"
            sx={{
              borderColor: "divider",
              minWidth: 0,
              px: { xs: 1, sm: 1.5 },
              py: 0.75,
              gap: 0.75,
            }}
          >
            <LogoutSharp fontSize="small" />
            <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
              Logout
            </Box>
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
