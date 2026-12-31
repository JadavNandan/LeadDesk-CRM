import { Alert, Slide, Snackbar } from "@mui/material";
import { useCallback, useMemo, useRef, useState } from "react";
import { ToastContext } from "../hooks/useToast";

const SlideDown = (props) => <Slide {...props} direction="down" />;

const defaultDurations = {
  success: 3500,
  info: 3500,
  warning: 4500,
  error: 5000,
};

export const ToastProvider = ({ children }) => {
  const counterRef = useRef(0);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState({
    id: 0,
    message: "",
    severity: "info",
    duration: defaultDurations.info,
  });

  const showToast = useCallback((message, severity = "info", duration) => {
    if (!message) return;

    counterRef.current += 1;
    setToast({
      id: counterRef.current,
      message,
      severity,
      duration: duration ?? defaultDurations[severity] ?? 4000,
    });
    setOpen(true);
  }, []);

  const handleClose = useCallback((_, reason) => {
    if (reason === "clickaway") return;
    setOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      showToast,
      success: (message, duration) => showToast(message, "success", duration),
      error: (message, duration) => showToast(message, "error", duration),
      warning: (message, duration) => showToast(message, "warning", duration),
      info: (message, duration) => showToast(message, "info", duration),
    }),
    [showToast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Snackbar
        key={toast.id}
        open={open}
        autoHideDuration={toast.duration}
        onClose={handleClose}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        slots={{ transition: SlideDown }}
        sx={{ mt: { xs: 1, sm: 1.5 } }}
      >
        <Alert
          onClose={handleClose}
          severity={toast.severity}
          variant="filled"
          elevation={6}
          sx={{
            width: "100%",
            minWidth: { xs: 280, sm: 340 },
            maxWidth: 500,
            alignItems: "center",
            fontWeight: 500,
            borderRadius: 1.5,
          }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </ToastContext.Provider>
  );
};
