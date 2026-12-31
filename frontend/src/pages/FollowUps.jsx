import { EventAvailableOutlined, EventBusyOutlined, TodayOutlined } from "@mui/icons-material";
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import handleApiError from "../../utils/handleApiError";
import api from "../services/api";
import { statusColors } from "../../utils/commonHelper";

const FollowUps = () => {
  const [leads, setLeads] = useState([]);
  const [summary, setSummary] = useState({
    overdue: 0,
    dueToday: 0,
    upcoming: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const fetchFollowUps = async () => {
      try {
        const response = await api.get("/leads/follow-ups");

        if (!ignore) {
          setLeads(response.data.leads || []);
          setSummary(response.data.summary);
        }
      } catch (error) {
        if (!ignore) {
          setError(handleApiError(error, "Unable to load follow-ups."));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchFollowUps();

    return () => {
      ignore = true;
    };
  }, []);

  const getFollowUpCategory = (followUpDate) => {
    const date = new Date(followUpDate);
    const today = new Date();

    const followUpDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    const todayDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    if (followUpDay < todayDay) return "Overdue";
    if (followUpDay.getTime() === todayDay.getTime()) return "Due Today";

    return "Upcoming";
  };

  const categoryColors = {
    Overdue: "error",
    "Due Today": "warning",
    Upcoming: "success",
  };

  const summaryCards = [
    {
      title: "Overdue",
      value: summary.overdue,
      icon: <EventBusyOutlined />,
      color: "#EF4444",
    },
    {
      title: "Due Today",
      value: summary.dueToday,
      icon: <TodayOutlined />,
      color: "#F59E0B",
    },
    {
      title: "Upcoming",
      value: summary.upcoming,
      icon: <EventAvailableOutlined />,
      color: "#10B981",
    },
  ];

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={8}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box mb={4}>
        <Typography variant="h4" fontWeight={700}>
          Follow-ups
        </Typography>

        <Typography color="text.secondary" mt={1}>
          Keep track of your customer follow-up activities.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(3, minmax(0, 1fr))",
          },
          gap: 2.5,
          mb: 4,
        }}
      >
        {summaryCards.map((card) => (
          <Paper
            key={card.title}
            elevation={0}
            sx={{
              p: 2,
              minHeight: 95,
              display: "flex",
              alignItems: "center",
              gap: 2,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2.5,
              transition: "0.2s ease",
              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: 2,
              },
            }}
          >
            <Box
              sx={{
                width: 38,
                height: 38,
                minWidth: 38,
                borderRadius: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: `${card.color}18`,
                color: card.color,
                "& svg": {
                  fontSize: 20,
                },
              }}
            >
              {card.icon}
            </Box>

            <Box>
              <Typography color="text.secondary" sx={{ fontSize: "0.8rem" }}>
                {card.title}
              </Typography>

              <Typography variant="h5" fontWeight={700} sx={{ fontSize: "1.5rem", mt: 0.25 }}>
                {card.value}
              </Typography>
            </Box>
          </Paper>
        ))}
      </Box>

      <Paper
        elevation={0}
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            px: 3,
            py: 2.5,
            display: "flex",
            flexDirection: "column",
            gap: 0.5,
          }}
        >
          <Typography variant="h6" fontWeight={700} sx={{ lineHeight: 1.4 }}>
            Follow-up Schedule
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Overdue and upcoming customer follow-ups.
          </Typography>
        </Box>

        <TableContainer
          sx={{
            width: "100%",
            overflowX: "auto",
            "&::-webkit-scrollbar": {
              height: 6,
            },
            "&::-webkit-scrollbar-thumb": {
              bgcolor: "action.disabled",
              borderRadius: 3,
            },
          }}
        >
          <Table
            sx={{
              minWidth: 750,
              "& .MuiTableCell-root": {
                px: 2.5,
                py: 1.75,
                whiteSpace: "nowrap",
              },
              "& .MuiTableHead-root .MuiTableCell-root": {
                fontWeight: 700,
                color: "text.secondary",
                bgcolor: "action.hover",
              },
            }}
          >
            <TableHead>
              <TableRow>
                <TableCell>Lead Name</TableCell>
                <TableCell>Company</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Follow-up Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Category</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {leads.length > 0 ? (
                leads.map((lead) => {
                  const category = getFollowUpCategory(lead.followUpDate);

                  return (
                    <TableRow hover key={lead._id}>
                      <TableCell>
                        <Typography fontWeight={600}>{lead.name}</Typography>
                      </TableCell>

                      <TableCell>{lead.company || "—"}</TableCell>

                      <TableCell>{lead.email || "—"}</TableCell>

                      <TableCell>{new Date(lead.followUpDate).toLocaleDateString()}</TableCell>

                      <TableCell>
                        <Chip label={lead.status} color={statusColors[lead.status] || "default"} size="small" />
                      </TableCell>

                      <TableCell>
                        <Chip label={category} color={categoryColors[category]} size="small" />
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Typography color="text.secondary" py={5}>
                      No follow-ups scheduled for the next seven days.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};

export default FollowUps;
