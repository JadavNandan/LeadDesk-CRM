import { Add, DeleteOutlineOutlined, EditOutlined, Search } from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import handleApiError from "../../utils/handleApiError";
import api from "../services/api";
import { statusColors } from "../../utils/commonHelper";

const initialFormData = {
  name: "",
  email: "",
  phone: "",
  company: "",
  source: "Other",
  status: "New",
  notes: "",
  followUpDate: "",
};

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [openDialog, setOpenDialog] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [formData, setFormData] = useState(initialFormData);
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteLeadId, setDeleteLeadId] = useState(null);

  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = "Lead name is required";
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Please enter a valid email address";
    }

    if (formData.phone && !/^[0-9+\-\s()]{7,20}$/.test(formData.phone)) {
      errors.phone = "Please enter a valid phone number";
    }

    if (formData.followUpDate && Number.isNaN(Date.parse(formData.followUpDate))) {
      errors.followUpDate = "Please enter a valid follow-up date";
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const fetchLeads = useCallback(async () => {
    try {
      const response = await api.get("/leads", {
        params: {
          search: search.trim() || undefined,
          status: statusFilter || undefined,
          source: sourceFilter || undefined,
        },
      });

      setLeads(response.data.leads || []);
      setError("");
    } catch (error) {
      setError(handleApiError(error, "Unable to load leads."));
    }
  }, [search, statusFilter, sourceFilter]);

  useEffect(() => {
    let ignore = false;

    const loadLeads = async () => {
      try {
        const response = await api.get("/leads", {
          params: {
            search: search.trim() || undefined,
            status: statusFilter || undefined,
            source: sourceFilter || undefined,
          },
        });

        if (!ignore) {
          setLeads(response.data.leads || []);
          setError("");
        }
      } catch (error) {
        if (!ignore) {
          setError(error.response?.data?.message || "Failed to fetch leads.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadLeads();

    return () => {
      ignore = true;
    };
  }, [search, statusFilter, sourceFilter]);

  const handleOpenAdd = () => {
    setFormErrors({});
    setEditingLead(null);
    setFormData(initialFormData);
    setFormError("");
    setOpenDialog(true);
  };

  const handleOpenEdit = (lead) => {
    setEditingLead(lead);
    setFormErrors({});

    setFormData({
      name: lead.name || "",
      email: lead.email || "",
      phone: lead.phone || "",
      company: lead.company || "",
      source: lead.source || "Other",
      status: lead.status || "New",
      notes: lead.notes || "",
      followUpDate: lead.followUpDate ? new Date(lead.followUpDate).toISOString().split("T")[0] : "",
    });

    setFormError("");
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    if (saving) return;

    setFormErrors({});
    setOpenDialog(false);
    setEditingLead(null);
    setFormError("");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    setFormError("");
    setSaving(true);

    try {
      const payload = {
        ...formData,
        email: formData.email.trim() || undefined,
        phone: formData.phone.trim() || undefined,
        company: formData.company.trim() || undefined,
        notes: formData.notes.trim() || undefined,
        followUpDate: formData.followUpDate ? new Date(`${formData.followUpDate}T00:00:00`).toISOString() : null,
      };

      if (editingLead) {
        await api.put(`/leads/${editingLead._id}`, payload);
        setSuccess("Lead updated successfully.");
      } else {
        await api.post("/leads", payload);
        setSuccess("Lead created successfully.");
      }

      setFormErrors({});
      setOpenDialog(false);
      setEditingLead(null);
      setFormData(initialFormData);

      await fetchLeads();
    } catch (error) {
      setFormError(handleApiError(error, "Unable to save lead."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/leads/${deleteLeadId}`);

      setSuccess("Lead deleted successfully.");
      setDeleteLeadId(null);

      await fetchLeads();
    } catch (error) {
      setError(error.response?.data?.message || "Unable to delete lead.");
    }
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setPage(0);
  };

  const handleStatusChange = (event) => {
    setStatusFilter(event.target.value);
    setPage(0);
  };

  const handleSourceChange = (event) => {
    setSourceFilter(event.target.value);
    setPage(0);
  };

  const paginatedLeads = leads.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Box sx={{ width: "100%", mb: 3 }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{
          width: "100%",
          mb: 3,
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Leads
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Manage and track all your potential customers.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenAdd}
          sx={{
            px: 2.5,
            py: 1.25,
            minWidth: 130,
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 600,
            alignSelf: { xs: "flex-start", sm: "center" },
          }}
        >
          Add Lead
        </Button>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess("")}>
          {success}
        </Alert>
      )}

      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 3,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, minmax(0, 1fr))",
              md: "minmax(0, 1fr) 160px 160px",
            },
            gap: 2,
          }}
        >
          <TextField
            fullWidth
            size="small"
            sx={{ gridColumn: { xs: "1 / -1", md: "auto" } }}
            placeholder="Search name, email or company..."
            value={search}
            onChange={handleSearchChange}
            slotProps={{
              input: {
                startAdornment: <Search sx={{ mr: 1, color: "text.secondary" }} />,
              },
            }}
          />

          <TextField select size="small" label="Status" value={statusFilter} onChange={handleStatusChange}>
            <MenuItem value="">All Statuses</MenuItem>
            {["New", "Contacted", "Qualified", "Converted", "Lost"].map((status) => (
              <MenuItem key={status} value={status}>
                {status}
              </MenuItem>
            ))}
          </TextField>

          <TextField select size="small" label="Source" value={sourceFilter} onChange={handleSourceChange}>
            <MenuItem value="">All Sources</MenuItem>
            {["Website", "Referral", "LinkedIn", "Instagram", "Facebook", "Other"].map((source) => (
              <MenuItem key={source} value={source}>
                {source}
              </MenuItem>
            ))}
          </TextField>
        </Box>
      </Paper>

      <Paper
        elevation={0}
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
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
                  minWidth: 850,
                  "& .MuiTableCell-root": {
                    px: 2.5,
                    py: 1.75,
                    whiteSpace: "nowrap",
                  },
                }}
              >
                <TableHead>
                  <TableRow
                    sx={{
                      bgcolor: "action.hover",
                      "& .MuiTableCell-root": {
                        fontWeight: 700,
                        color: "text.secondary",
                        fontSize: "0.8rem",
                      },
                    }}
                  >
                    <TableCell>Lead Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Phone</TableCell>
                    <TableCell>Company</TableCell>
                    <TableCell>Source</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {paginatedLeads.length > 0 ? (
                    paginatedLeads.map((lead) => (
                      <TableRow hover key={lead._id}>
                        <TableCell>
                          <Typography sx={{ fontWeight: 600 }}>{lead.name}</Typography>
                        </TableCell>

                        <TableCell>{lead.email || "—"}</TableCell>
                        <TableCell>{lead.phone || "—"}</TableCell>
                        <TableCell>{lead.company || "—"}</TableCell>
                        <TableCell>{lead.source}</TableCell>

                        <TableCell>
                          <Chip
                            label={lead.status}
                            color={statusColors[lead.status] || "default"}
                            size="small"
                            variant="outlined"
                            sx={{ fontWeight: 600 }}
                          />
                        </TableCell>

                        <TableCell align="right">
                          <Tooltip title="Edit lead">
                            <IconButton color="primary" onClick={() => handleOpenEdit(lead)}>
                              <EditOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Delete lead">
                            <IconButton color="error" onClick={() => setDeleteLeadId(lead._id)}>
                              <DeleteOutlineOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        <Typography color="text.secondary" sx={{ py: 5 }}>
                          No leads found.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              component="div"
              count={leads.length}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(event) => {
                setRowsPerPage(parseInt(event.target.value, 10));
                setPage(0);
              }}
              rowsPerPageOptions={[5, 10, 25]}
            />
          </>
        )}
      </Paper>

      {/* Add / Edit Lead Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="md"
        slotProps={{
          paper: {
            sx: {
              borderRadius: 3,
              backgroundImage: "none",
            },
          },
        }}
      >
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <DialogTitle sx={{ px: 3, pt: 3, pb: 1 }}>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {editingLead ? "Edit Lead" : "Add New Lead"}
            </Typography>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {editingLead ? "Update the lead information below." : "Enter the details to add a new lead to your CRM."}
            </Typography>
          </DialogTitle>

          <DialogContent sx={{ px: 3, py: 2.5 }}>
            {formError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {formError}
              </Alert>
            )}

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "1fr 1fr",
                },
                gap: 2.5,
              }}
            >
              <TextField
                fullWidth
                size="small"
                label="Lead Name"
                name="name"
                value={formData.name}
                onChange={handleFormChange}
                required
                error={Boolean(formErrors.name)}
                helperText={formErrors.name}
              />

              <TextField
                fullWidth
                size="small"
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleFormChange}
                error={Boolean(formErrors.email)}
                helperText={formErrors.email}
              />

              <TextField
                fullWidth
                size="small"
                label="Phone Number"
                name="phone"
                value={formData.phone}
                onChange={handleFormChange}
                error={Boolean(formErrors.phone)}
                helperText={formErrors.phone}
              />

              <TextField
                fullWidth
                size="small"
                label="Company"
                name="company"
                value={formData.company}
                onChange={handleFormChange}
              />

              <TextField
                select
                fullWidth
                size="small"
                label="Lead Source"
                name="source"
                value={formData.source}
                onChange={handleFormChange}
              >
                {["Website", "Referral", "LinkedIn", "Instagram", "Facebook", "Other"].map((source) => (
                  <MenuItem key={source} value={source}>
                    {source}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                fullWidth
                size="small"
                label="Lead Status"
                name="status"
                value={formData.status}
                onChange={handleFormChange}
              >
                {["New", "Contacted", "Qualified", "Converted", "Lost"].map((status) => (
                  <MenuItem key={status} value={status}>
                    {status}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                fullWidth
                size="small"
                label="Follow-up Date"
                name="followUpDate"
                type="date"
                value={formData.followUpDate}
                onChange={handleFormChange}
                slotProps={{
                  inputLabel: { shrink: true },
                }}
                error={Boolean(formErrors.followUpDate)}
                helperText={formErrors.followUpDate}
              />

              <Box sx={{ display: { xs: "none", sm: "block" } }} />

              <TextField
                fullWidth
                label="Notes"
                name="notes"
                multiline
                rows={3}
                value={formData.notes}
                onChange={handleFormChange}
                placeholder="Add any additional information about this lead..."
                sx={{ gridColumn: "1 / -1" }}
              />
            </Box>
          </DialogContent>

          <DialogActions
            sx={{
              px: 3,
              py: 2,
              borderTop: "1px solid",
              borderColor: "divider",
              gap: 1,
            }}
          >
            <Button
              onClick={handleCloseDialog}
              disabled={saving}
              variant="outlined"
              sx={{
                textTransform: "none",
                borderRadius: 2,
                px: 2.5,
              }}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
              sx={{
                textTransform: "none",
                borderRadius: 2,
                px: 2.5,
                fontWeight: 600,
              }}
            >
              {saving ? "Saving..." : editingLead ? "Update Lead" : "Create Lead"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={Boolean(deleteLeadId)} onClose={() => setDeleteLeadId(null)}>
        <DialogTitle>Delete Lead?</DialogTitle>

        <DialogContent>
          <Typography color="text.secondary">
            Are you sure you want to delete this lead? This action cannot be undone.
          </Typography>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteLeadId(null)}>Cancel</Button>

          <Button color="error" variant="contained" onClick={handleDelete}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Leads;
