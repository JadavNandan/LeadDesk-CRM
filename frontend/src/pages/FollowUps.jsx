import { EventAvailableSharp, EventBusySharp, RefreshSharp, TodaySharp } from "@mui/icons-material";
import {
  Box,
  Button,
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
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { statusColors } from "../../utils/commonHelper";
import handleApiError from "../../utils/handleApiError";
import StatCard from "../components/common/StatCard";
import { statGridSx } from "../components/common/statGridSx";
import { useToast } from "../hooks/useToast";
import api from "../services/api";

const FollowUps = () => {
  const toast = useToast();
  const [leads, setLeads] = useState([]);
  const [summary, setSummary] = useState({
    overdue: 0,
    dueToday: 0,
    upcoming: 0,
  });

  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const loadFollowUps = async () => {
      try {
        const response = await api.get("/leads/follow-ups");

        if (!ignore) {
          setLeads(response.data.leads || []);
          setSummary(response.data.summary);
          setLoadFailed(false);
        }
      } catch (error) {
        if (!ignore) {
          setLoadFailed(true);
          toast.error(handleApiError(error, "Unable to load follow-ups."));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadFollowUps();

    return () => {
      ignore = true;
    };
  }, [reloadKey, toast]);

  const handleRetry = () => {
    setLoading(true);
    setLoadFailed(false);
    setReloadKey((prev) => prev + 1);
  };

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
      icon: <EventBusySharp />,
      color: "error",
    },
    {
      title: "Due Today",
      value: summary.dueToday,
      icon: <TodaySharp />,
      color: "warning",
    },
    {
      title: "Upcoming",
      value: summary.upcoming,
      icon: <EventAvailableSharp />,
      color: "success",
    },
  ];

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Follow-ups
        </Typography>

        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Keep track of your customer follow-up activities.
        </Typography>
      </Box>

      <Box sx={statGridSx}>
        {summaryCards.map((card) => (
          <StatCard key={card.title} title={card.title} value={card.value} icon={card.icon} color={card.color} />
        ))}
      </Box>

      <Paper
        elevation={0}
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 1,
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
          <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.4 }}>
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
              borderRadius: 1,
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
                        <Typography sx={{ fontWeight: 600 }}>{lead.name}</Typography>
                      </TableCell>

                      <TableCell>{lead.company || "—"}</TableCell>

                      <TableCell>{lead.email || "—"}</TableCell>

                      <TableCell>{dayjs(lead.followUpDate).format("DD MMM YYYY")}</TableCell>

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
                    <Box sx={{ py: 5 }}>
                      {loadFailed ? (
                        <>
                          <Typography color="text.secondary" sx={{ mb: 2 }}>
                            Unable to load follow-ups.
                          </Typography>
                          <Button variant="outlined" size="small" startIcon={<RefreshSharp />} onClick={handleRetry}>
                            Retry
                          </Button>
                        </>
                      ) : (
                        <>
                          <Typography color="text.secondary" sx={{ mb: 1.5 }}>
                            No follow-ups scheduled for the next seven days.
                          </Typography>
                          <Button component={Link} to="/leads" variant="outlined" size="small">
                            Schedule from Leads
                          </Button>
                        </>
                      )}
                    </Box>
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
