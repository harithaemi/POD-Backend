
const express = require("express");
const router = express.Router();

const { userAuth, isAdmin } = require("../middleware/authMiddleware");

const {
    createPod,
    getAllPods,
    getMyPods,
    updatePodStatus,
    deletePod,
    updatePod
} = require("../controller/podController");

const upload = require("../middleware/uploadMiddleware");

router.post("/create", userAuth, upload.single("image"), createPod);
router.get("/driver", userAuth, getMyPods);
router.put("/:id", userAuth, upload.single("image"), updatePod);
router.delete("/:id", userAuth, deletePod);
router.get("/admin", userAuth, isAdmin, getAllPods);
router.put("/:id/status", userAuth, isAdmin, updatePodStatus);

module.exports = router;
