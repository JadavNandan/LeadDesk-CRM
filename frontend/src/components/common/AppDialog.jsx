import { CloseSharp } from "@mui/icons-material";
import { Box, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Typography } from "@mui/material";

// Shared layout for every modal: header with close button, scrolling body, action bar.
const AppDialog = ({ open, onClose, title, subtitle, icon, actions, children, maxWidth = "xs", paperProps }) => (
  <Dialog open={open} onClose={onClose} fullWidth maxWidth={maxWidth} slotProps={{ paper: paperProps }}>
    <DialogTitle component="div" sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, px: 3, py: 2 }}>
      {icon}
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography variant="h6" component="h2">
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
      <IconButton onClick={onClose} size="small" aria-label="Close">
        <CloseSharp fontSize="small" />
      </IconButton>
    </DialogTitle>

    <DialogContent dividers sx={{ px: 3, py: 2.5 }}>
      {children}
    </DialogContent>

    <DialogActions sx={{ px: 3, py: 2, gap: 1, "& > :not(style) ~ :not(style)": { ml: 0 } }}>{actions}</DialogActions>
  </Dialog>
);

export default AppDialog;
