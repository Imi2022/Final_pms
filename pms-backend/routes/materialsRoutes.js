const express = require("express");
const router = express.Router();
const {
    getMaterials,
    getMaterialsByActivity,
    createMaterial,
    updateMaterial,
    deleteMaterial,
} = require("../controllers/materialsController");

router.get("/", getMaterials);
router.get("/activity/:activity_id", getMaterialsByActivity);
router.post("/", createMaterial);
router.put("/:id", updateMaterial);
router.delete("/:id", deleteMaterial);

module.exports = router;