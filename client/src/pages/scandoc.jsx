import { useEffect, useState } from "react";
import NavigationBar from "../components/NavbarModern";

const ScanDoc = () => {
  const [showModal, setShowModal] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);
  const [selectedDoc, setSelectedDoc] = useState(null); // 👈 DETAILS

  const [nom, setNom] = useState("");
  const [type, setType] = useState("facture");
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const [documents, setDocuments] = useState([]);
  const [filterType, setFilterType] = useState("all");

  const [searchInput, setSearchInput] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [uploadLoading, setUploadLoading] = useState(false);

  /* ================= DATE VALIDATION ================= */
  useEffect(() => {
    if (startDate && endDate && startDate > endDate) {
      setEndDate("");
    }
  }, [startDate, endDate]);

  /* ================= QUICK DATE ================= */
  const setQuickDate = (days) => {
    const today = new Date();
    const start = new Date();
    start.setDate(today.getDate() - days);

    setStartDate(start.toISOString().split("T")[0]);
    setEndDate(today.toISOString().split("T")[0]);
  };

  /* ================= MODAL ADD ================= */
  const openCreateModal = () => {
    setEditingDoc(null);
    setNom("");
    setType("facture");
    setImageFile(null);
    setPreview(null);
    setShowModal(true);
  };

  const openEditModal = (doc) => {
    setEditingDoc(doc);
    setNom(doc.nom);
    setType(doc.type);
    setPreview(doc.urlImage);
    setImageFile(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingDoc(null);
    setNom("");
    setType("facture");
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
      `http://localhost:3000/api/v1/document/user/${user.id}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    setDocuments(await res.json());
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  /* ================= FILTER ================= */
  const filteredDocuments = documents.filter((d) => {
    const matchType = filterType === "all" || d.type === filterType;

    const searchValue = searchInput.toLowerCase().trim();
    const matchSearch =
      d.nom.toLowerCase().includes(searchValue) ||
      d.type.toLowerCase().includes(searchValue);

    const docDate = new Date(d.createdAt);

    let matchStart = true;
    let matchEnd = true;

    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      matchStart = docDate >= start;
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      matchEnd = docDate <= end;
    }

    return matchType && matchSearch && matchStart && matchEnd;
  });

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!imageFile && !editingDoc) {
      alert("Veuillez sélectionner une image");
      return;
    }

    setUploadLoading(true);
    const token = JSON.parse(localStorage.getItem("auth"));

    const url = editingDoc
      ? `http://localhost:3000/api/v1/document/${editingDoc._id}`
      : "http://localhost:3000/api/v1/document";

    const method = editingDoc ? "PUT" : "POST";

    const formData = new FormData();
    formData.append("nom", nom);
    formData.append("type", type);
    if (imageFile) formData.append("image", imageFile);

    const res = await fetch(url, {
      method,
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    setUploadLoading(false);

    if (res.ok) {
      closeModal();
      fetchDocuments();
    } else {
      alert("Erreur lors de l'enregistrement");
    }
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer ce document ?")) return;

    const token = JSON.parse(localStorage.getItem("auth"));
    await fetch(`http://localhost:3000/api/v1/document/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    setSelectedDoc(null);
    fetchDocuments();
  };

  return (
    <>
      <NavigationBar />

      <div style={styles.page}>
        <h1 style={styles.title}>📁 Mes documents</h1>

        {/* FILTRES */}
        <div style={styles.center}>
          <button onClick={() => setFilterType("all")}>Tous</button>
          <button onClick={() => setFilterType("facture")}>Facture</button>
          <button onClick={() => setFilterType("cheque")}>Chèque</button>
          <button onClick={() => setFilterType("recu")}>Reçu</button>
        </div>

        {/* SEARCH + DATE */}
        <div style={styles.searchBox}>
          <input
            placeholder="Nom ou type..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            style={styles.input}
          />
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={styles.input} />
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={styles.input} />
        </div>

        {/* QUICK DATE */}
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 10 }}>
          <button onClick={() => setQuickDate(0)}>Aujourd’hui</button>
          <button onClick={() => setQuickDate(7)}>7 jours</button>
          <button onClick={() => setQuickDate(30)}>30 jours</button>
          <button onClick={() => { setStartDate(""); setEndDate(""); }}>Reset</button>
        </div>

        {/* ➕ ADD BUTTON (INCHANGÉ) */}
        <div style={styles.actions}>
          <button style={styles.addButton} onClick={openCreateModal}>
            ➕ Ajouter Document
          </button>
        </div> 
        <br />

        {/* GRID */}
        <div style={styles.grid}>
          {filteredDocuments.map((doc) => {
            const t = getTypeStyle(doc.type);
            return (
              <div
                key={doc._id}
                style={{ ...styles.card, border: t.border, cursor: "pointer" }}
                onClick={() => setSelectedDoc(doc)}
              >
                <img src={doc.urlImage} alt={doc.nom} style={styles.image} />
                <div style={styles.cardContent}>
                  <h3>{doc.nom}</h3>
                  <span style={{ ...styles.badge, ...t.badge }}>{doc.type}</span>
                  <p style={{ fontSize: 12, color: "#151616", fontWeight: 500 }}>
                    {new Date(doc.createdAt).toLocaleDateString()}
                  </p>

                  {/* ACTIONS (NE DÉCLENCHE PAS LE CLICK CARTE) */}
                  <div style={{ marginTop: 10 }}>
                    <button onClick={(e) => { e.stopPropagation(); openEditModal(doc); }}>✏️</button>
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(doc._id); }}>🗑</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* MODAL ADD / EDIT (INCHANGÉ) */}
        {showModal && (
          <div style={styles.overlay}>
            <div style={styles.modal}>
              <h2>{editingDoc ? "Modifier" : "Ajouter"} Document</h2>
              <form onSubmit={handleSubmit} style={styles.form}>
                <input
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  placeholder="Nom du document"
                  required
                  style={styles.input}
                />
                <select value={type} onChange={(e) => setType(e.target.value)} style={styles.input} required>
                  <option value="facture">📋 Facture</option>
                  <option value="cheque">🏦 Chèque</option>
                  <option value="recu">🧾 Reçu</option>
                </select>
                <input type="file" accept="image/*" onChange={handleImageChange} required={!editingDoc} />
                {preview && <img src={preview} alt="preview" style={styles.preview} />}
                <div style={styles.modalActions}>
                  <button type="submit" style={styles.addButton} disabled={uploadLoading}>
                    {editingDoc ? "Modifier" : "Ajouter"}
                  </button>
                  <button type="button" onClick={closeModal} style={styles.cancel}>
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL DETAILS */}
        {selectedDoc && (
          <div style={styles.overlay} onClick={() => setSelectedDoc(null)}>
            <div style={styles.detailsModal} onClick={(e) => e.stopPropagation()}>
              <h2>📄 Détails du document</h2>
              <img src={selectedDoc.urlImage} alt="" style={styles.detailsImage} />
              <p><b>Nom :</b> {selectedDoc.nom}</p>
              <p><b>Type :</b> {selectedDoc.type}</p>
              <p><b>Date :</b> {new Date(selectedDoc.createdAt).toLocaleString()}</p>
              <p><b>ID :</b> {selectedDoc._id}</p>
              <div style={{ textAlign: "right" }}>
                <button onClick={() => setSelectedDoc(null)}>Fermer</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

/* ================= STYLES ================= */
const styles = {
  page: { padding: 40, background: "#a8b2bb", minHeight: "100vh" },
  title: { textAlign: "center", marginBottom: 20 },
  center: { display: "flex", justifyContent: "center", gap: 10, marginBottom: 15 },
  searchBox: { display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap" },
  input: { padding: 10, borderRadius: 12, border: "1px solid #ddd" },
  actions: { display: "flex", justifyContent: "center", marginTop: 20 },
  addButton: { background: "#6366f1", color: "#fff", border: "none", padding: "12px 20px", borderRadius: 16 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 25 },
  card: { background: "#fff", borderRadius: 18, overflow: "hidden" },
  image: { width: "100%", height: 180, objectFit: "cover" },
  cardContent: { padding: 20, textAlign: "center" },
  badge: { padding: "6px 12px", borderRadius: 999 },
  overlay: { position: "fixed", inset: 0, background: "rgba(170, 157, 157, 0.6)", display: "flex", alignItems: "center", justifyContent: "center" },
  modal: { background: "#fff", padding: 30, borderRadius: 18, width: 380 },
  form: { display: "flex", flexDirection: "column", gap: 12 },
  preview: { width: "100%", borderRadius: 12 },
  modalActions: { display: "flex", justifyContent: "space-between" },
  cancel: { background: "#d5e1f3", border: "none", padding: "12px 20px", borderRadius: 14 },
  detailsModal: { background: "#fff", padding: 30, borderRadius: 20, width: 420 },
  detailsImage: { width: "100%", borderRadius: 14, marginBottom: 15 },
};

function getTypeStyle(type) {
  if (type === "facture") return { badge: { background: "#ef4444", color: "#fff" }, border: "2px solid #ef4444" };
  if (type === "cheque") return { badge: { background: "#3b82f6", color: "#fff" }, border: "2px solid #3b82f6" };
  if (type === "recu") return { badge: { background: "#facc15", color: "#000" }, border: "2px solid #facc15" };
  return {};
}

export default ScanDoc;
