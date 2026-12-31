import {
  ArrowForwardSharp,
  CancelSharp,
  CheckCircleSharp,
  FiberNewSharp,
  GroupsSharp,
  PhoneInTalkSharp,
  RefreshSharp,
  VerifiedSharp,
} from "@mui/icons-material";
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

const statCards = [
  {
    title: "Total Leads",
    key: "totalLeads",
    icon: <GroupsSharp />,
    color: "primary",
  },
  {
    title: "New Leads",
    key: "newLeads",
    icon: <FiberNewSharp />,
    color: "info",
  },
  {
    title: "Contacted",
    key: "contactedLeads",
    icon: <PhoneInTalkSharp />,
    color: "warning",
  },
  {
    title: "Qualified",
    key: "qualifiedLeads",
    icon: <VerifiedSharp />,
    color: "secondary",
  },
  {
    title: "Converted",
    key: "convertedLeads",
    icon: <CheckCircleSharp />,
    color: "success",
  },
  {
    title: "Lost",
    key: "lostLeads",
    icon: <CancelSharp />,
    color: "error",
  },
];

const Dashboard = () => {
  const toast = useToast();
  const [stats, setStats] = useState({});
  const [recentLeads, setRecentLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const loadDashboardData = async () => {
      try {
        const response = await api.get("/leads/stats");

        if (!ignore) {
          setStats(response.data.stats);
          setRecentLeads(response.data.recentLeads);
          setLoadFailed(false);
        }
      } catch (error) {
        if (!ignore) {
          setLoadFailed(true);
          toast.error(handleApiError(error, "Unable to load dashboard data."));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadDashboardData();

    return () => {
      ignore = true;
    };
  }, [reloadKey, toast]);

  const handleRetry = () => {
    setLoading(true);
    setLoadFailed(false);
    setReloadKey((prev) => prev + 1);
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (loadFailed) {
    return (
      <Paper
        elevation={0}
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 1,
          p: 5,
          textAlign: "center",
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
          Unable to load dashboard
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2.5 }}>
          Something went wrong while fetching your stats.
        </Typography>
        <Button variant="contained" startIcon={<RefreshSharp />} onClick={handleRetry}>
          Retry
        </Button>
      </Paper>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Dashboard
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Here's an overview of your lead management activity.
        </Typography>
      </Box>

      <Box sx={statGridSx}>
        {statCards.map((card) => (
          <StatCard
            key={card.key}
            title={card.title}
            value={stats[card.key] ?? 0}
            icon={card.icon}
            color={card.color}
          />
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
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.4 }}>
              Recent Leads
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Your latest five leads.
            </Typography>
          </Box>

          <Button
            component={Link}
            to="/leads"
            size="small"
            endIcon={<ArrowForwardSharp fontSize="small" />}
            sx={{ flexShrink: 0 }}
          >
            View all
          </Button>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Lead Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Company</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created Date</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {recentLeads.length > 0 ? (
                recentLeads.map((lead) => (
                  <TableRow key={lead._id} hover>
                    <TableCell>
                      <Typography sx={{ fontWeight: 600 }}>{lead.name}</Typography>
                    </TableCell>

                    <TableCell>{lead.email || "—"}</TableCell>
                    <TableCell>{lead.company || "—"}</TableCell>

                    <TableCell>
                      <Chip label={lead.status} color={statusColors[lead.status] || "default"} size="small" />
                    </TableCell>

                    <TableCell>{dayjs(lead.createdAt).format("DD MMM YYYY")}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    <Typography color="text.secondary" sx={{ py: 3 }}>
                      No leads found. Start by adding your first lead.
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

export default Dashboard;
