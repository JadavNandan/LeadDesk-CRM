import { DashboardOutlined, EventNoteOutlined, PeopleAltOutlined } from "@mui/icons-material";

import { Box, Divider, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Typography } from "@mui/material";

import { NavLink } from "react-router-dom";

const drawerWidth = 250;

const menuItems = [
  {
    title: "Dashboard",
    path: "/dashboard",
    icon: <DashboardOutlined />,
  },
  {
    title: "Leads",
    path: "/leads",
    icon: <PeopleAltOutlined />,
  },
  {
    title: "Follow-ups",
    path: "/follow-ups",
    icon: <EventNoteOutlined />,
  },
];

const Sidebar = ({ mobileOpen, onClose, isMobile }) => {
  const drawerContent = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {/* Branding */}
      <Box sx={{ px: 3, py: 3 }}>
        <Typography variant="h5" fontWeight={800} color="primary">
          LeadDesk
        </Typography>

        <Typography variant="caption" color="text.secondary">
          Customer Management
        </Typography>
      </Box>

      <Divider />

      {/* Navigation */}
      <List sx={{ px: 2, py: 2 }}>
        {menuItems.map((item) => (
          <ListItemButton
            key={item.path}
            component={NavLink}
            to={item.path}
            onClick={isMobile ? onClose : undefined}
            sx={{
              mb: 1,
              py: 1.25,
              borderRadius: 2,
              color: "text.secondary",
              transition: "all 0.2s ease",
              "&:hover": {
                bgcolor: "action.hover",
              },
              "&.active": {
                bgcolor: "primary.main",
                color: "#fff",
                "& .MuiListItemIcon-root": {
                  color: "#fff",
                },
                "&:hover": {
                  bgcolor: "primary.dark",
                },
              },
            }}
          >
            <ListItemIcon
              sx={{
                color: "inherit",
                minWidth: 42,
              }}
            >
              {item.icon}
            </ListItemIcon>

            <ListItemText
              primary={item.title}
              primaryTypographyProps={{
                fontWeight: 600,
                fontSize: "0.9rem",
              }}
            />
          </ListItemButton>
        ))}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      {/* Footer */}
      <Box sx={{ p: 3 }}>
        <Typography variant="caption" color="text.secondary">
          LeadDesk CRM v1.0
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Drawer
      variant={isMobile ? "temporary" : "permanent"}
      open={isMobile ? mobileOpen : true}
      onClose={onClose}
      ModalProps={{
        keepMounted: true,
      }}
      sx={{
        width: isMobile ? 0 : drawerWidth,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: {
            xs: "min(250px, 85vw)",
            sm: drawerWidth,
          },
          boxSizing: "border-box",
          borderRight: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
};

export default Sidebar;
