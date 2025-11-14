// services/api.js
import axios from 'axios';

export const fetchProjectRoles = async (projectId) => {
  const res = await axios.get(`/api/projectUserRoles/${projectId}`);
  return res.data.data;
};

export const assignRole = async (projectId, userId, roleId) => {
  const res = await axios.post('/api/projectUserRoles/assign', { projectId, userId, roleId });
  return res.data.data;
};

export const removeRole = async (projectId, userId, roleId) => {
  await axios.delete('/api/projectUserRoles/remove', { data: { projectId, userId, roleId } });
};
