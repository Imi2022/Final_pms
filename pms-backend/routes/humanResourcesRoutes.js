const express = require("express");
const router = express.Router();
const {
    getHumanResources,
    getHumanResourcesByActivity,
    createHumanResource,
    updateHumanResource,
    deleteHumanResource,
} = require("../controllers/humanResourcesController");

router.get("/", getHumanResources);
router.get("/activity/:activity_id", getHumanResourcesByActivity);
router.post("/", createHumanResource);
router.put("/:id", updateHumanResource);
router.delete("/:id", deleteHumanResource);

module.exports = router;