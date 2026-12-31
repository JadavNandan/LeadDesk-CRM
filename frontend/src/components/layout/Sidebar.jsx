import { DashboardSharp, EventNoteSharp, PeopleAltSharp } from "@mui/icons-material";
import { Box, Divider, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Typography } from "@mui/material";
import { NavLink } from "react-router-dom";
import BrandLogo from "../common/BrandLogo";

const drawerWidth = 250;

const menuItems = [
  {
    title: "Dashboard",
    path: "/dashboard",
    icon: <DashboardSharp />,
  },
  {
    title: "Leads",
    path: "/leads",
    icon: <PeopleAltSharp />,
  },
  {
    title: "Follow-ups",
    path: "/follow-ups",
    icon: <EventNoteSharp />,
  },
];

const Sidebar = ({ mobileOpen, onClose, isMobile }) => {
  const drawerContent = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {/* Branding */}
      <Box
        sx={{
          px: 2.5,
          py: 2.5,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        <BrandLogo size={36} />

        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              lineHeight: 1.2,
              color: "sidebar.textStrong",
            }}
          >
            LeadDesk
          </Typography>

          <Typography variant="caption" sx={{ color: "sidebar.text", display: "block", lineHeight: 1.3 }}>
            Customer Management
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ borderColor: "sidebar.border" }} />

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
              borderRadius: 1,
              color: "sidebar.text",
              borderLeft: "3px solid transparent",
              "&:hover": {
                bgcolor: "sidebar.active",
              },
              "&.active": {
                bgcolor: "sidebar.active",
                borderLeftColor: "sidebar.accent",
                color: "sidebar.textStrong",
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
              slotProps={{
                primary: { sx: { fontWeight: 500, fontSize: "0.9rem" } },
              }}
            />
          </ListItemButton>
        ))}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      {/* Footer */}
      <Box sx={{ p: 3 }}>
        <Typography variant="caption" sx={{ color: "sidebar.text" }}>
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
          borderColor: "sidebar.border",
          bgcolor: "sidebar.background",
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
};

export default Sidebar;
