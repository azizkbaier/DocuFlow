const Document = require("../models/Document");

// CREATE
// controllers/documentController.js

const createDocument = async (req, res) => {
  try {
    const { nom, type } = req.body;

    if (!req.file) {
      return res.status(400).json({ msg: "Image obligatoire" });
    }

    const document = await Document.create({
      nom,
      type,
      urlImage: `${req.protocol}://${req.get("host")}/uploads/${
        req.file.filename
      }`,
      owner: req.user.id, // ✅ ID CORRECT DU TOKEN
    });

    res.status(201).json(document);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Erreur serveur" });
  }
};

// GET documents du user connecté
const getMyDocuments = async (req, res) => {
  const documents = await Document.find({ owner: req.user.id });

  res.status(200).json(documents);
};

// GET documents par user spécifique
const getDocumentsByUser = async (req, res) => {
  const { userId } = req.params;

  const documents = await Document.find({ owner: userId });

  res.status(200).json(documents);
};

// GET ONE
const getDocumentById = async (req, res) => {
  const document = await Document.findOne({
    _id: req.params.id,
    owner: req.user.id,
  });

  if (!document) {
    return res.status(404).json({ message: "Document not found" });
  }

  res.status(200).json(document);
};

// UPDATE
const updateDocument = async (req, res) => {
  const { nom, type } = req.body;

  const updateData = { nom, type };

  if (req.file) {
    updateData.urlImage = `${req.protocol}://${req.get("host")}/uploads/${
      req.file.filename
    }`;
  }

  const document = await Document.findOneAndUpdate(
    { _id: req.params.id, owner: req.user.id },
    updateData,
    { new: true }
  );

  if (!document) {
    return res.status(404).json({ message: "Document not found" });
  }

  res.status(200).json(document);
};

// DELETE
const deleteDocument = async (req, res) => {
  const document = await Document.findOneAndDelete({
    _id: req.params.id,
    owner: req.user.id,
  });

  if (!document) {
    return res.status(404).json({ message: "Document not found" });
  }

  res.status(200).json({ message: "Document deleted successfully" });
};

module.exports = {
  createDocument,
  getMyDocuments,
  getDocumentsByUser,
  getDocumentById,
  updateDocument,
  deleteDocument,
};
