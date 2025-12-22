import React, { useEffect, useState } from "react";
import NavigationBar from "../components/NavbarModern";

const ScanDoc = () => {
  const [showModal, setShowModal] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);

  const [type, setType] = useState("");
  const [nom, setNom] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const [documents, setDocuments] = useState([]);
  const [filterType, setFilterType] = useState("all");

  /* ================= MODAL ================= */
  const openCreateModal = (docType) => {
    setEditingDoc(null);
    setType(docType);
    setNom("");
    setImageFile(null);
    setPreview(null);
    setShowModal(true);
  };

  const openEditModal = (doc) => {
    setEditingDoc(doc);
    setType(doc.type);
    setNom(doc.nom);
    setPreview(doc.urlImage);
    setImageFile(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingDoc(null);
    setNom("");
    setImageFile(null);
    setPreview(null);
  };

  /* ================= IMAGE ================= */
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  /* ================= FETCH ================= */
  const fetchDocuments = async () => {
    const token = JSON.parse(localStorage.getItem("auth"));
    const user = JSON.parse(localStorage.getItem("user"));

    if (!token || !user?.id) return;

    const res = await fetch(
      `http://localhost:3000/api/documents/user/${user.id}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    setDocuments(await res.json());
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  /* ================= STATS ================= */
  const stats = {
    facture: documents.filter(d => d.type === "facture").length,
    cheque: documents.filter(d => d.type === "cheque").length,
    recu: documents.filter(d => d.type === "recu").length,
  };

  /* ================= FILTER ================= */
  const filteredDocuments =
    filterType === "all"
      ? documents
      : documents.filter(d => d.type === filterType);

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = JSON.parse(localStorage.getItem("auth"));
    const user = JSON.parse(localStorage.getItem("user"));

    const url = editingDoc
      ? `http://localhost:3000/api/documents/${editingDoc._id}`
      : "http://localhost:3000/api/documents";

    const method = editingDoc ? "PUT" : "POST";

    const headers = { Authorization: `Bearer ${token}` };
    const formData = new FormData();
    formData.append("nom", nom);
    formData.append("type", type);
    if (imageFile) formData.append("image", imageFile);
    if (!editingDoc) formData.append("owner", user.id);

    await fetch(url, { method, headers, body: formData });
    closeModal();
    fetchDocuments();
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer ce document ?")) return;

    const token = JSON.parse(localStorage.getItem("auth"));
    await fetch(`http://localhost:3000/api/documents/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    fetchDocuments();
  };

  return (
    <>
      <NavigationBar />

      <div style={styles.page}>
        <h1 style={styles.title}>📁 Mes documents</h1>

        {/* 📊 STATS (simple, discret) */}
        <p style={{ textAlign: "center", marginBottom: 10 }}>
          Factures: <b>{stats.facture}</b> | Chèques: <b>{stats.cheque}</b> | Reçus: <b>{stats.recu}</b>
        </p>

        {/* 🔍 FILTRE (simple, sans casser le design) */}
        <div style={{ display: "flex", justifyContent: "center", gap: 10 }}>
          <button onClick={() => setFilterType("all")}>Tous</button>
          <button onClick={() => setFilterType("facture")}>Facture</button>
          <button onClick={() => setFilterType("cheque")}>Chèque</button>
          <button onClick={() => setFilterType("recu")}>Reçu</button>
        </div>

        {/* ACTIONS */}
        <div style={styles.actions}>
          <button style={styles.facture} onClick={() => openCreateModal("facture")}>➕ Facture</button>
          <button style={styles.cheque} onClick={() => openCreateModal("cheque")}>➕ Chèque</button>
          <button style={styles.recu} onClick={() => openCreateModal("recu")}>➕ Reçu</button>
        </div>

        {/* GRID */}
        <div style={styles.grid}>
          {filteredDocuments.map((doc) => {
            const t = getTypeStyle(doc.type);
            return (
              <div key={doc._id} style={{ ...styles.card, border: t.border }}>
                <img src={doc.urlImage} alt={doc.nom} style={styles.image} />
                <div style={styles.cardContent}>
                  <h3>{doc.nom}</h3>
                  <span style={{ ...styles.badge, ...t.badge }}>{doc.type}</span>
                  <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 10 }}>
                    <button onClick={() => openEditModal(doc)}>✏️</button>
                    <button onClick={() => handleDelete(doc._id)}>🗑</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* MODAL */}
        {showModal && (
          <div style={styles.overlay}>
            <div style={styles.modal}>
              <h2>{editingDoc ? "Modifier" : "Ajouter"} {type}</h2>

              <form onSubmit={handleSubmit} style={styles.form}>
                <input
                  style={styles.input}
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  placeholder="Nom du document"
                  required
                />

                <input type="file" onChange={handleImageChange} />

                {preview && <img src={preview} alt="preview" style={styles.preview} />}

                <div style={styles.modalActions}>
                  <button style={styles.submit} type="submit">Valider</button>
                  <button style={styles.cancel} type="button" onClick={closeModal}>Annuler</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

/* ================= STYLES (INCHANGÉS) ================= */
const styles = {
  page: { padding: 40, minHeight: "100vh", background: "#f1f5f9" },
  title: { textAlign: "center", marginBottom: 20 },
  actions: { display: "flex", justifyContent: "center", gap: 20, marginTop: 20 },
  facture: button("#ef4444", "#dc2626"),
  cheque: button("#3b82f6", "#2563eb"),
  recu: button("#facc15", "#eab308"),
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 25, marginTop: 30 },
  card: { background: "#fff", borderRadius: 18, overflow: "hidden", boxShadow: "0 10px 25px rgba(0,0,0,.1)" },
  image: { width: "100%", height: 180, objectFit: "cover" },
  cardContent: { padding: 20, textAlign: "center" },
  badge: { padding: "6px 12px", borderRadius: 999 },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,.6)", display: "flex", justifyContent: "center", alignItems: "center" },
  modal: { background: "#fff", padding: 30, borderRadius: 18, width: 380 },
  form: { display: "flex", flexDirection: "column", gap: 14 },
  input: { padding: 12, borderRadius: 10, border: "1px solid #ddd" },
  preview: { width: "100%", borderRadius: 12 },
  modalActions: { display: "flex", justifyContent: "space-between" },
  submit: button("#6366f1", "#4f46e5"),
  cancel: { background: "#e5e7eb", border: "none", padding: "12px 20px", borderRadius: 14 },
};

function button(from, to) {
  return {
    background: `linear-gradient(135deg, ${from}, ${to})`,
    color: "#fff",
    padding: "14px 22px",
    borderRadius: 16,
    border: "none",
    cursor: "pointer",
  };
}

function getTypeStyle(type) {
  if (type === "facture") return { badge: { background: "#ef4444", color: "#fff" }, border: "2px solid #ef4444" };
  if (type === "cheque") return { badge: { background: "#3b82f6", color: "#fff" }, border: "2px solid #3b82f6" };
  if (type === "recu") return { badge: { background: "#facc15", color: "#000" }, border: "2px solid #facc15" };
  return {};
}

export default ScanDoc;
