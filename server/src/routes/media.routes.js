const express = require("express");
const { authenticateToken } = require("../controllers/auth.controller");
const { upload, uploadImage } = require("../controllers/media.controller");

const router = express.Router();

router.post("/images", authenticateToken, upload.single("file"), uploadImage);

module.exports = router;
