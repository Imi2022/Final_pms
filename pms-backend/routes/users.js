const express = require("express");
const router = express.Router();
const { fetchUsers, addUser, editUser, removeUser } = require("../controllers/usersController"); // make sure path is correct

router.get("/", fetchUsers);
router.post("/", addUser);
router.put("/:id", editUser);
router.delete("/:id", removeUser);

module.exports = router;
