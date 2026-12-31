import {
  CancelOutlined,
  CheckCircleOutlineOutlined,
  FiberNewOutlined,
  GroupsOutlined,
  PhoneInTalkOutlined,
  VerifiedOutlined,
} from "@mui/icons-material";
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

const statCards = [
  {
    title: "Total Leads",
    key: "totalLeads",
    icon: <GroupsOutlined />,
    color: "#6366F1",
  },
  {
    title: "New Leads",
    key: "newLeads",
    icon: <FiberNewOutlined />,
    color: "#0EA5E9",
  },
  {
    title: "Contacted",
    key: "contactedLeads",
    icon: <PhoneInTalkOutlined />,
    color: "#F59E0B",
  },
  {
    title: "Qualified",
    key: "qualifiedLeads",
    icon: <VerifiedOutlined />,
    color: "#8B5CF6",
  },
  {
    title: "Converted",
    key: "convertedLeads",
    icon: <CheckCircleOutlineOutlined />,
    color: "#10B981",
  },
  {
    title: "Lost",
    key: "lostLeads",
    icon: <CancelOutlined />,
    color: "#EF4444",
  },
];

const Dashboard = () => {
  const [stats, setStats] = useState({});
  const [recentLeads, setRecentLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await api.get("/leads/stats");

        setStats(response.data.stats);
        setRecentLeads(response.data.recentLeads);
      } catch (error) {
        setError(handleApiError(error, "Unable to load dashboard data."));
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={8}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box>
      <Box mb={4}>
        <Typography variant="h4" fontWeight={700}>
          Dashboard
        </Typography>
        <Typography color="text.secondary" mt={1}>
          Here's an overview of your lead management activity.
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(2, minmax(0, 1fr))",
            sm: "repeat(3, minmax(0, 1fr))",
            lg: "repeat(6, minmax(0, 1fr))",
          },
          gap: 2,
          mb: 4,
        }}
      >
        {statCards.map((card) => (
          <Paper
            key={card.key}
            elevation={0}
            sx={{
              p: 1.75,
              minHeight: 90,
              display: "flex",
              alignItems: "center",
              gap: 1.5,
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
                width: 36,
                height: 36,
                minWidth: 36,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 2,
                bgcolor: `${card.color}18`,
                color: card.color,
                "& svg": {
                  fontSize: 19,
                },
              }}
            >
              {card.icon}
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.75rem", whiteSpace: "nowrap" }}>
                {card.title}
              </Typography>

              <Typography variant="h5" fontWeight={700} sx={{ fontSize: "1.5rem", mt: 0.25 }}>
                {stats[card.key] ?? 0}
              </Typography>
            </Box>
          </Paper>
        ))}
      </Box>

      <Paper
        elevation={0}
        sx={{
          mt: 4,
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
            Recent Leads
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Your latest five leads.
          </Typography>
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
                      <Typography fontWeight={600}>{lead.name}</Typography>
                    </TableCell>

                    <TableCell>{lead.email || "—"}</TableCell>
                    <TableCell>{lead.company || "—"}</TableCell>

                    <TableCell>
                      <Chip label={lead.status} color={statusColors[lead.status] || "default"} size="small" />
                    </TableCell>

                    <TableCell>{new Date(lead.createdAt).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    <Typography color="text.secondary" py={3}>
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
