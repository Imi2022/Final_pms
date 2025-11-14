import React, { useState, useEffect } from 'react';
import { fetchProjectRoles, assignRole, removeRole, fetchUsers, fetchRoles } from '../services/api';

const ProjectRolesManager = ({ projectId }) => {
  const [roles, setRoles] = useState([]);
  const [users, setUsers] = useState([]);
  const [allRoles, setAllRoles] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedRole, setSelectedRole] = useState('');

  useEffect(() => {
    loadRoles();
    loadUsers();
    loadRolesList();
  }, []);

  const loadRoles = async () => {
    const data = await fetchProjectRoles(projectId);
    setRoles(data);
  };

  const loadUsers = async () => {
    const data = await fetchUsers();
    setUsers(data);
  };

  const loadRolesList = async () => {
    const data = await fetchRoles();
    setAllRoles(data);
  };

  const handleAssign = async () => {
    if (!selectedUser || !selectedRole) return alert('Select a user and a role');

    // Prevent duplicate assignment visually
    const exists = roles.find(
      (r) => r.user_id === parseInt(selectedUser) && r.role_id === parseInt(selectedRole)
    );
    if (exists) return alert('This role is already assigned to the user.');

    await assignRole(projectId, selectedUser, selectedRole);
    setSelectedUser('');
    setSelectedRole('');
    loadRoles();
  };

  const handleRemove = async (userId, roleId) => {
    await removeRole(projectId, userId, roleId);
    loadRoles();
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white shadow rounded mt-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-700">Manage Project Roles</h2>

      {/* Assign Role Section */}
      <div className="flex items-center gap-3 mb-6">
        <select
          value={selectedUser}
          onChange={(e) => setSelectedUser(e.target.value)}
          className="border px-3 py-2 rounded flex-1"
        >
          <option value="">Select User</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>{u.full_name}</option>
          ))}
        </select>

        <select
          value={selectedRole}
          onChange={(e) => setSelectedRole(e.target.value)}
          className="border px-3 py-2 rounded flex-1"
        >
          <option value="">Select Role</option>
          {allRoles.map((r) => (
            <option key={r.role_id} value={r.role_id}>{r.name}</option>
          ))}
        </select>

        <button
          onClick={handleAssign}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
        >
          Assign
        </button>
      </div>

      {/* List of Assigned Roles */}
      <h3 className="text-xl font-semibold mb-3 text-gray-600">Assigned Roles</h3>
      <div className="flex flex-col gap-2">
        {roles.length === 0 && <p className="text-gray-500">No roles assigned yet.</p>}

        {roles.map((r) => (
          <div
            key={r.id}
            className="flex justify-between items-center border p-2 rounded bg-gray-50"
          >
            <div>
              <span className="font-medium">{r.user_name}</span>
              <span className="ml-2 px-2 py-1 text-sm rounded-full bg-green-200 text-green-800">
                {r.role_name}
              </span>
            </div>
            <button
              onClick={() => handleRemove(r.user_id, r.role_id)}
              className="text-red-500 hover:text-red-700 font-semibold"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProjectRolesManager;
