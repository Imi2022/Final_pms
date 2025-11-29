const clientModel = require("../models/clientModel");

// Get all clients
exports.getClients = async (req, res) => {
  try {
    const clients = await clientModel.getAllClients();
    res.json({ data: clients });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get client by ID
exports.getClient = async (req, res) => {
  try {
    const client = await clientModel.getClientById(req.params.id);
    if (!client) return res.status(404).json({ error: "Client not found" });

    res.json({ data: client });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create client
exports.createClient = async (req, res) => {
  try {
    const newClient = await clientModel.createClient(req.body);
    res.status(201).json({ data: newClient });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update client
exports.updateClient = async (req, res) => {
  try {
    const updated = await clientModel.updateClient(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: "Client not found" });

    res.json({ data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete client
exports.deleteClient = async (req, res) => {
  try {
    const deleted = await clientModel.deleteClient(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Client not found" });

    res.json({ data: { message: "Client deleted", id: deleted.id } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
