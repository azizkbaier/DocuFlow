const Document = require("../models/Document");
const FormData = require("form-data");
const fs = require("fs");
const path = require("path");

// CREATE
// controllers/documentController.js

const createDocument = async (req, res) => {
  try {
    const { nom, status = "success" } = req.body;

    if (!req.file) {
      return res.status(400).json({ msg: "Image obligatoire" });
    }

    // Call AI service to detect document type
    const formData = new FormData();
    const filePath = path.join(__dirname, "../uploads", req.file.filename);
    const fileStream = fs.createReadStream(filePath);
    formData.append("file", fileStream, req.file.originalname);

    const fetch = (await import("node-fetch")).default;
    const aiResponse = await fetch("http://localhost:8000/predict", {
      method: "POST",
      body: formData,
    });

    if (!aiResponse.ok) {
      return res.status(500).json({ msg: "Erreur de service IA" });
    }

    const aiResult = await aiResponse.json();
    const detectedType =
      aiResult.type === "recu_paiement" ? "recu" : aiResult.type;

    // Check confidence
    if (aiResult.confidence < 80) {
      return res.status(400).json({
        msg: "Confiance IA insuffisante. Veuillez utiliser une image plus claire.",
        type: detectedType,
        confidence: aiResult.confidence,
      });
    }

    const document = await Document.create({
      nom,
      type: detectedType,
      urlImage: `${req.protocol}://${req.get("host")}/uploads/${
        req.file.filename
      }`,
      status,
      owner: req.user.id, // ✅ ID CORRECT DU TOKEN
    });

    res.status(201).json({
      ...document.toObject(),
      detectedType,
      confidence: aiResult.confidence,
    });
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
  const { nom, type, status } = req.body;

  const updateData = { nom, type };

  if (status) updateData.status = status;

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
