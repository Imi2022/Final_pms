import React, { useContext, useState } from "react";
import { DataContext } from "../../context/DataContext";
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

function Roles() {
  const { roles = [], permissions = [], addRole, updateRole, deleteRole } = useContext(DataContext);

  const [formData, setFormData] = useState({ name: "", permissions: [] });
  const [editId, setEditId] = useState(null);
  const [open, setOpen] = useState(false);

  const handleChangeName = (e) => setFormData({ ...formData, name: e.target.value });

  const handlePermissionChange = (permId) => {
    setFormData((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(permId)
        ? prev.permissions.filter((id) => id !== permId)
        : [...prev.permissions, permId],
    }));
  };

  const handleSelectAll = () => {
    const allIds = permissions.map((p) => p.permission_id);
    setFormData((prev) => ({ ...prev, permissions: allIds }));
  };

  const handleDeselectAll = () => {
    setFormData((prev) => ({ ...prev, permissions: [] }));
  };

  const resetForm = () => {
    setFormData({ name: "", permissions: [] });
    setEditId(null);
    setOpen(false);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) return alert("Role name is required!");
    if (formData.permissions.length === 0) return alert("Select at least one permission!");

    try {
      const payload = { name: formData.name.trim(), permissions: formData.permissions };
      const res = editId ? await updateRole(editId, payload) : await addRole(payload);
      if (!res.success) return alert(res.error || "Failed to save role.");
      resetForm();
    } catch (err) {
      console.error("Role save error:", err);
      alert("Failed to save role. Check console for details.");
    }
  };

  const handleEdit = (role) => {
    let rolePermIds = [];
    if (Array.isArray(role.permissions)) rolePermIds = role.permissions;
    else if (typeof role.permissions === "string") {
      try {
        rolePermIds = JSON.parse(role.permissions);
      } catch {
        rolePermIds = [];
      }
    }
    setFormData({ name: role.name || "", permissions: rolePermIds });
    setEditId(role.role_id);
    setOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this role?")) return;
    try {
      const res = await deleteRole(id);
      if (!res.success) return alert(res.error || "Failed to delete role.");
    } catch (err) {
      console.error("Role delete error:", err);
    }
  };

  const getPermissionObjects = (permIds) => {
    let ids = permIds;
    if (typeof permIds === "string") {
      try {
        ids = JSON.parse(permIds);
      } catch {
        ids = [];
      }
    }
    return Array.isArray(ids)
      ? ids
          .map((id) => permissions.find((p) => p.permission_id === id))
          .filter(Boolean)
      : [];
  };

  const getPermissionCount = (role) => getPermissionObjects(role.permissions).length;

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="flex-start" mb={2}>
        <Button variant="contained" color="primary" onClick={() => setOpen(true)}>
          + Add Role
        </Button>
      </Box>

      {/* Modal Form */}
      <Dialog open={open} onClose={resetForm} maxWidth="sm" fullWidth>
        <DialogTitle>{editId ? "Edit Role" : "Add New Role"}</DialogTitle>
        <DialogContent>
          <Box my={1}>
            <input
              placeholder="Role Name"
              value={formData.name}
              onChange={handleChangeName}
              style={{
                width: "100%",
                padding: "8px",
                borderRadius: "6px",
                border: "1px solid #ccc",
                marginBottom: "15px",
              }}
            />
          </Box>

          {/* Select/Deselect Buttons */}
          <Box display="flex" justifyContent="space-between" mb={1}>
            <Button size="small" variant="outlined" onClick={handleSelectAll}>
              Select All
            </Button>
            <Button size="small" variant="outlined" onClick={handleDeselectAll}>
              Deselect All
            </Button>
          </Box>

          {/* Permissions List */}
          <Box maxHeight={200} overflow="auto">
            {permissions.map((perm) => (
              <FormControlLabel
                key={perm.permission_id}
                control={
                  <Checkbox
                    checked={formData.permissions.includes(perm.permission_id)}
                    onChange={() => handlePermissionChange(perm.permission_id)}
                  />
                }
                label={perm.name}
              />
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={resetForm} color="secondary">
            Cancel
          </Button>
          <Button onClick={handleSave} variant="contained" color="primary">
            {editId ? "Update" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Roles Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: "#1976d2" }}>
              <TableCell sx={{ color: "#fff" }}>Role Name</TableCell>
              <TableCell align="center" sx={{ color: "#fff" }}>
                Total Permissions
              </TableCell>
              <TableCell align="center" sx={{ color: "#fff" }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {roles.length > 0 ? (
              roles.map((r, index) => {
                const permissionCount = getPermissionCount(r);

                return (
                  <TableRow
                    key={r.role_id}
                    sx={{
                      backgroundColor: index === 0 ? "hsla(0, 0%, 100%, 1.00)" : "transparent",
                      "&:hover": { backgroundColor: "hsla(210, 14%, 95%, 1.00)" },
                    }}
                  >
                    <TableCell>{r.name}</TableCell>
                    <TableCell align="center">{permissionCount}</TableCell>
                    <TableCell align="center">
                      <Button
                        color="success"
                        size="small"
                        onClick={() => handleEdit(r)}
                        startIcon={<EditIcon />}
                        sx={{ mr: 1 }}
                      >
                        Edit
                      </Button>
                      <Button
                        color="error"
                        size="small"
                        onClick={() => handleDelete(r.role_id)}
                        startIcon={<DeleteIcon />}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={3} align="center">
                  No roles found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

export default Roles;
