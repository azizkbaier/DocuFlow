const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const upload = require("../uploads/uploads");
const {
  createDocument,
  getMyDocuments,
  getDocumentsByUser,
  getDocumentById,
  updateDocument,
  deleteDocument,
} = require("../controllers/Documentcontroller");

router.post("/", auth, upload.single("image"), createDocument);

// documents du user connecté
router.get("/", auth, getMyDocuments);

// documents d’un user spécifique
router.get("/user/:userId", auth, getDocumentsByUser);

// CRUD document
router.get("/:id", auth, getDocumentById);
router.put("/:id", auth, upload.single("image"), updateDocument);
router.delete("/:id", auth, deleteDocument);

module.exports = router;
