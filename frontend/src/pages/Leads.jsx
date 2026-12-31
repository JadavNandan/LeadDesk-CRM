import {
  AddSharp,
  DeleteSharp,
  EditSharp,
  FilterAltOffSharp,
  MoreVertSharp,
  RefreshSharp,
  WarningAmberSharp,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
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
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import { useCallback, useEffect, useState } from "react";
import { statusColors } from "../../utils/commonHelper";
import handleApiError from "../../utils/handleApiError";
import AppDialog from "../components/common/AppDialog";
import { useToast } from "../hooks/useToast";
import api from "../services/api";

const initialFormData = {
  name: "",
  email: "",
  phone: "",
  company: "",
  source: "Other",
  status: "New",
  notes: "",
  followUpDate: null,
};

const statusOptions = ["New", "Contacted", "Qualified", "Converted", "Lost"];
const sourceOptions = ["Website", "Referral", "LinkedIn", "Instagram", "Facebook", "Other"];

// One filter per column, shown in the table header.
const columns = [
  { key: "name", label: "Lead Name" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "company", label: "Company" },
  { key: "source", label: "Source", options: sourceOptions },
  { key: "status", label: "Status", options: statusOptions },
];

const emptyFilters = {
  name: "",
  email: "",
  phone: "",
  company: "",
  source: "",
  status: "",
};

const Leads = () => {
  const toast = useToast();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const [filters, setFilters] = useState(emptyFilters);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [openDialog, setOpenDialog] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [formData, setFormData] = useState(initialFormData);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [leadToDelete, setLeadToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [menu, setMenu] = useState(null); // { anchor, lead }

  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = "Lead name is required";
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = "Please enter a valid email address";
    }

    if (formData.phone && !/^[0-9+\-\s()]{7,20}$/.test(formData.phone)) {
      errors.phone = "Please enter a valid phone number";
    }

    if (formData.followUpDate && !dayjs(formData.followUpDate).isValid()) {
      errors.followUpDate = "Please enter a valid follow-up date";
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const fetchLeads = useCallback(async () => {
    try {
      const response = await api.get("/leads");

      setLeads(response.data.leads || []);
      setLoadFailed(false);
    } catch (error) {
      setLoadFailed(true);
      toast.error(handleApiError(error, "Unable to load leads."));
    }
  }, [toast]);

  useEffect(() => {
    let ignore = false;

    const loadLeads = async () => {
      try {
        const response = await api.get("/leads");

        if (!ignore) {
          setLeads(response.data.leads || []);
          setLoadFailed(false);
        }
      } catch (error) {
        if (!ignore) {
          setLoadFailed(true);
          toast.error(handleApiError(error, "Unable to load leads."));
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
  }, [toast]);

  const handleOpenAdd = () => {
    setFormErrors({});
    setEditingLead(null);
    setFormData(initialFormData);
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
      followUpDate: lead.followUpDate ? dayjs(lead.followUpDate) : null,
    });

    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    if (saving) return;

    setFormErrors({});
    setOpenDialog(false);
    setEditingLead(null);
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleFollowUpChange = (newValue) => {
    setFormData((prev) => ({
      ...prev,
      followUpDate: newValue,
    }));

    if (formErrors.followUpDate) {
      setFormErrors((prev) => ({ ...prev, followUpDate: "" }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim() || undefined,
        phone: formData.phone.trim() || undefined,
        company: formData.company.trim() || undefined,
        notes: formData.notes.trim() || undefined,
        followUpDate: formData.followUpDate ? dayjs(formData.followUpDate).startOf("day").toISOString() : null,
      };

      if (editingLead) {
        await api.put(`/leads/${editingLead._id}`, payload);
        toast.success("Lead updated successfully.");
      } else {
        await api.post("/leads", payload);
        toast.success("Lead created successfully.");
      }

      setFormErrors({});
      setOpenDialog(false);
      setEditingLead(null);
      setFormData(initialFormData);

      await fetchLeads();
    } catch (error) {
      toast.error(handleApiError(error, "Unable to save lead."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);

    try {
      await api.delete(`/leads/${leadToDelete._id}`);

      toast.success("Lead deleted successfully.");
      await fetchLeads();
    } catch (error) {
      toast.error(handleApiError(error, "Unable to delete lead."));
    } finally {
      setDeleting(false);
      setLeadToDelete(null);
    }
  };

  const getFollowUpDateColor = (lead) => {
    if (!lead.followUpDate || lead.status === "Converted" || lead.status === "Lost") {
      return "text.primary";
    }

    const followUpDay = dayjs(lead.followUpDate).startOf("day");
    const today = dayjs().startOf("day");

    if (followUpDay.isBefore(today)) return "error.main";
    if (followUpDay.isSame(today)) return "warning.main";

    return "text.primary";
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(0);
  };

  const hasFilters = Object.values(filters).some(Boolean);

  const filteredLeads = leads.filter((lead) =>
    columns.every(({ key, options }) => {
      const query = filters[key].trim().toLowerCase();
      if (!query) return true;

      const value = String(lead[key] || "").toLowerCase();
      return options ? value === query : value.includes(query);
    }),
  );

  // Stay on a valid page after a delete or edit shrinks the list.
  const currentPage = Math.min(page, Math.max(0, Math.ceil(filteredLeads.length / rowsPerPage) - 1));
  const paginatedLeads = filteredLeads.slice(currentPage * rowsPerPage, (currentPage + 1) * rowsPerPage);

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
          startIcon={<AddSharp />}
          onClick={handleOpenAdd}
          sx={{
            px: 2.5,
            py: 1.25,
            minWidth: 130,
            borderRadius: 1,
            textTransform: "none",
            fontWeight: 600,
            alignSelf: { xs: "flex-start", sm: "center" },
          }}
        >
          Add Lead
        </Button>
      </Stack>

      <Paper
        elevation={0}
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 1,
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
                  borderRadius: 1,
                },
              }}
            >
              <Table
                sx={{
                  minWidth: 960,
                  "& .MuiTableCell-root": {
                    px: 1.25,
                    py: 1.5,
                    whiteSpace: "nowrap",
                  },
                  // Keep Actions in view when the table has to scroll sideways.
                  "& .MuiTableCell-root:last-of-type": {
                    position: "sticky",
                    right: 0,
                    width: 72,
                    bgcolor: "background.paper",
                  },
                  "& .MuiTableHead-root .MuiTableRow-root:first-of-type .MuiTableCell-root:last-of-type": {
                    backgroundImage: (theme) =>
                      `linear-gradient(${theme.palette.action.hover}, ${theme.palette.action.hover})`,
                  },
                }}
              >
                <TableHead>
                  <TableRow sx={{ bgcolor: "action.hover" }}>
                    {columns.map((column) => (
                      <TableCell key={column.key}>{column.label}</TableCell>
                    ))}
                    <TableCell>Follow-up</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>

                  {/* Filter row: undo the uppercase header style */}
                  <TableRow
                    sx={{
                      "& .MuiTableCell-root": {
                        textTransform: "none",
                        letterSpacing: "normal",
                      },
                    }}
                  >
                    {columns.map(({ key, label, options }) => (
                      <TableCell key={key}>
                        <TextField
                          select={Boolean(options)}
                          fullWidth
                          size="small"
                          value={filters[key]}
                          onChange={(event) => handleFilterChange(key, event.target.value)}
                          placeholder={options ? undefined : "Search"}
                          slotProps={{
                            htmlInput: options ? undefined : { "aria-label": `Search ${label}` },
                            select: options
                              ? {
                                  displayEmpty: true,
                                  SelectDisplayProps: {
                                    "aria-label": `Filter ${label}`,
                                  },
                                }
                              : undefined,
                          }}
                          sx={{ minWidth: options ? 108 : 96 }}
                        >
                          {options && <MenuItem value="">All</MenuItem>}
                          {options?.map((option) => (
                            <MenuItem key={option} value={option}>
                              {option}
                            </MenuItem>
                          ))}
                        </TextField>
                      </TableCell>
                    ))}
                    <TableCell />
                    <TableCell align="right">
                      <Tooltip title="Clear filters">
                        <span>
                          <IconButton
                            size="small"
                            disabled={!hasFilters}
                            onClick={() => {
                              setFilters(emptyFilters);
                              setPage(0);
                            }}
                            aria-label="Clear filters"
                          >
                            <FilterAltOffSharp fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </TableCell>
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

                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{
                              color: getFollowUpDateColor(lead),
                              fontWeight: getFollowUpDateColor(lead) !== "text.primary" ? 600 : 400,
                            }}
                          >
                            {lead.followUpDate ? dayjs(lead.followUpDate).format("DD MMM YYYY") : "—"}
                          </Typography>
                        </TableCell>

                        <TableCell align="right">
                          <IconButton
                            size="small"
                            aria-label={`Actions for ${lead.name}`}
                            aria-haspopup="menu"
                            onClick={(event) => setMenu({ anchor: event.currentTarget, lead })}
                          >
                            <MoreVertSharp fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        <Box sx={{ py: 5 }}>
                          {loadFailed ? (
                            <>
                              <Typography color="text.secondary" sx={{ mb: 2 }}>
                                Unable to load leads.
                              </Typography>
                              <Button variant="outlined" size="small" startIcon={<RefreshSharp />} onClick={fetchLeads}>
                                Retry
                              </Button>
                            </>
                          ) : hasFilters ? (
                            <>
                              <Typography color="text.secondary" sx={{ mb: 2 }}>
                                No leads match these filters.
                              </Typography>
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={<FilterAltOffSharp />}
                                onClick={() => {
                                  setFilters(emptyFilters);
                                  setPage(0);
                                }}
                              >
                                Clear filters
                              </Button>
                            </>
                          ) : (
                            <>
                              <Typography color="text.secondary" sx={{ mb: 2 }}>
                                No leads found. Start by adding your first lead.
                              </Typography>
                              <Button variant="contained" size="small" startIcon={<AddSharp />} onClick={handleOpenAdd}>
                                Add Lead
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

            <TablePagination
              component="div"
              count={filteredLeads.length}
              page={currentPage}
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

      {/* Row actions */}
      <Menu
        anchorEl={menu?.anchor}
        open={Boolean(menu)}
        onClose={() => setMenu(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MenuItem
          onClick={() => {
            handleOpenEdit(menu.lead);
            setMenu(null);
          }}
        >
          <ListItemIcon>
            <EditSharp fontSize="small" />
          </ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        <MenuItem
          sx={{ color: "error.main" }}
          onClick={() => {
            setLeadToDelete(menu.lead);
            setMenu(null);
          }}
        >
          <ListItemIcon sx={{ color: "inherit" }}>
            <DeleteSharp fontSize="small" />
          </ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>

      {/* Add / Edit Lead Dialog */}
      <AppDialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        title={editingLead ? "Edit Lead" : "Add New Lead"}
        subtitle={editingLead ? "Update the lead information below." : "Enter the details to add a new lead."}
        paperProps={{
          component: "form",
          onSubmit: handleSubmit,
          noValidate: true,
        }}
        actions={
          <>
            <Button onClick={handleCloseDialog} disabled={saving} variant="outlined" color="inherit">
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
            >
              {saving ? "Saving..." : editingLead ? "Update Lead" : "Create Lead"}
            </Button>
          </>
        }
      >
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
            autoFocus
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

          <DatePicker
            label="Follow-up Date"
            value={formData.followUpDate}
            onChange={handleFollowUpChange}
            format="DD/MM/YYYY"
            slotProps={{
              textField: {
                fullWidth: true,
                size: "small",
                error: Boolean(formErrors.followUpDate),
                helperText: formErrors.followUpDate,
              },
              field: {
                clearable: true,
              },
              actionBar: {
                actions: ["clear", "today"],
              },
              popper: {
                placement: "top-start",
                modifiers: [
                  { name: "offset", options: { offset: [0, 8] } },
                  {
                    name: "flip",
                    options: {
                      fallbackPlacements: ["bottom-start", "right", "left"],
                    },
                  },
                  {
                    name: "preventOverflow",
                    options: {
                      boundary: "viewport",
                      altAxis: true,
                      tether: false,
                      padding: 12,
                    },
                  },
                ],
                sx: {
                  zIndex: (theme) => theme.zIndex.modal + 10,
                },
              },
              desktopPaper: {
                elevation: 8,
                sx: {
                  maxHeight: "calc(100vh - 24px)",
                  overflowY: "auto",
                },
              },
            }}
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
      </AppDialog>

      {/* Delete Confirmation Dialog */}
      <AppDialog
        open={Boolean(leadToDelete)}
        onClose={() => !deleting && setLeadToDelete(null)}
        title="Delete lead?"
        icon={<WarningAmberSharp color="error" sx={{ mt: 0.25 }} />}
        actions={
          <>
            <Button onClick={() => setLeadToDelete(null)} disabled={deleting} variant="outlined" color="inherit">
              Cancel
            </Button>
            <Button
              color="error"
              variant="contained"
              onClick={handleDelete}
              disabled={deleting}
              startIcon={deleting ? <CircularProgress size={16} color="inherit" /> : null}
            >
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </>
        }
      >
        <Typography color="text.secondary">
          <Box component="strong" sx={{ color: "text.primary" }}>
            {leadToDelete?.name}
          </Box>{" "}
          will be permanently deleted. This action cannot be undone.
        </Typography>
      </AppDialog>
    </Box>
  );
};

export default Leads;
