const pool = require("../config/db");

// Get all clients
const getAllClients = async () => {
  const result = await pool.query(`
    SELECT id, name, email, phone, organization, organization_type, 
           created_at, updated_at
    FROM clients
    ORDER BY id ASC
  `);
  return result.rows;
};

// Get client by ID
const getClientById = async (id) => {
  const result = await pool.query(
    `SELECT id, name, email, phone, organization, organization_type,
            created_at, updated_at
     FROM clients
     WHERE id=$1`,
    [id]
  );
  return result.rows[0];
};

// Create new client
const createClient = async ({ name, email, phone, organization, organization_type }) => {
  const result = await pool.query(
    `INSERT INTO clients (name, email, phone, organization, organization_type)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, name, email, phone, organization, organization_type, created_at`,
    [name, email, phone, organization, organization_type]
  );
  return result.rows[0];
};

// Update client
const updateClient = async (id, { name, email, phone, organization, organization_type }) => {
  const result = await pool.query(
    `UPDATE clients
     SET name=$1, email=$2, phone=$3, organization=$4, organization_type=$5, updated_at=NOW()
     WHERE id=$6
     RETURNING id, name, email, phone, organization, organization_type, updated_at`,
    [name, email, phone, organization, organization_type, id]
  );

  return result.rows[0];
};

// Delete client
const deleteClient = async (id) => {
  const result = await pool.query(
    `DELETE FROM clients WHERE id=$1 RETURNING id`,
    [id]
  );

  return result.rows[0];
};

module.exports = {
  getAllClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
};
