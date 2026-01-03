import "../styles/Modal.css";
import { useEffect, useState } from "react";
import NavigationBar from "../components/NavbarModern";
import { FaPlus, FaSearch, FaCalendar, FaEdit, FaTrash, FaTimes } from "react-icons/fa";
import "../styles/Scandoc.css";
let modalRendered = false;
const ScanDoc = () => {
  const [showModal, setShowModal] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);
  const [selectedDoc, setSelectedDoc] = useState(null);

  const [nom, setNom] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const [documents, setDocuments] = useState([]);
  const [filterType, setFilterType] = useState("all");

  const [searchInput, setSearchInput] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [uploadLoading, setUploadLoading] = useState(false);

  useEffect(() => {
    if (startDate && endDate && startDate > endDate) {
      setEndDate("");
    }
  }, [startDate, endDate]);

  const setQuickDate = (days) => {
    const today = new Date();
    const start = new Date();
    start.setDate(today.getDate() - days);
    setStartDate(start.toISOString().split("T")[0]);
    setEndDate(today.toISOString().split("T")[0]);
  };

 const openCreateModal = () => {
  console.log("✅ openCreateModal called!");
  modalRendered = false; 
  setEditingDoc(null);
  setNom("");
  setImageFile(null);
  setPreview(null);
  setShowModal(true);
  modalRendered = true; 
  console.log("Modal showModal set to true");
};

  const openEditModal = (doc) => {
    console.log("✅ openEditModal called with doc:", doc);
    setEditingDoc(doc);
    setNom(doc.nom);
    setPreview(doc.urlImage);
    setImageFile(null);
    setShowModal(true);
    console.log("Modal showModal set to true for edit");
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingDoc(null);
    setNom("");
    setImageFile(null);
    setPreview(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const fetchDocuments = async () => {
    const token = localStorage.getItem("auth");
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (!token || !user?.id) return;
    
    try {
      const res = await fetch(
        `http://localhost:3000/api/documents/user/${user.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      setDocuments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Erreur fetch documents:", error);
      setDocuments([]);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!imageFile && !editingDoc) {
      alert("Veuillez sélectionner une image");
      return;
    }
    setUploadLoading(true);
    const token = localStorage.getItem("auth");
    
    const url = editingDoc
      ? `http://localhost:3000/api/documents/${editingDoc._id}`
      : "http://localhost:3000/api/documents";
    const method = editingDoc ? "PUT" : "POST";
    const formData = new FormData();
    formData.append("nom", nom);
    if (imageFile) formData.append("image", imageFile);
    try {
      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      setUploadLoading(false);
      if (res.ok) {
        closeModal();
        fetchDocuments();
        alert("Document sauvegardé avec succès!");
      } else {
        const errorData = await res.json();
        console.error("Erreur serveur:", errorData);
        alert(`Erreur: ${errorData.msg || "Erreur lors de l'enregistrement"}`);
      }
    } catch (error) {
      setUploadLoading(false);
      console.error("Erreur réseau:", error);
      alert("Erreur lors de l'envoi du document: " + error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer ce document ?")) return;
    const token = localStorage.getItem("auth");
    
    try {
      const res = await fetch(`http://localhost:3000/api/documents/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setSelectedDoc(null);
        fetchDocuments();
        alert("Document supprimé");
      }
    } catch (error) {
      alert("Erreur lors de la suppression");
    }
  };

  return (
    <>
      <NavigationBar />
      <div className="scandoc-wrapper">
        <div className="scandoc-container">
          <div className="scandoc-header">
            <h1><FaPlus /> Gestion des documents</h1>
            <p>Organisez et gérez tous vos documents en un seul endroit</p>
          </div>

          <div className="controls-section">
            <div className="filter-buttons">
              <button 
                className={`filter-btn ${filterType === "all" ? "active" : ""}`}
                onClick={() => setFilterType("all")}
              >
                Tous
              </button>
              <button 
                className={`filter-btn ${filterType === "facture" ? "active" : ""}`}
                onClick={() => setFilterType("facture")}
              >
                Facture
              </button>
              <button 
                className={`filter-btn ${filterType === "cheque" ? "active" : ""}`}
                onClick={() => setFilterType("cheque")}
              >
                Chèque
              </button>
              <button 
                className={`filter-btn ${filterType === "recu" ? "active" : ""}`}
                onClick={() => setFilterType("recu")}
              >
                Reçu
              </button>
            </div>

            <div className="search-date-section">
              <div className="search-input-wrapper">
                <FaSearch />
                <input
                  type="text"
                  placeholder="Rechercher un document..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
              </div>

              <div className="date-inputs">
                <FaCalendar />
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  title="Date de début"
                />
                <span style={{color: "#9ca3af"}}>-</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  title="Date de fin"
                />
              </div>
            </div>

            <div className="quick-date-buttons">
              <button className="quick-date-btn" onClick={() => setQuickDate(0)}>Aujourd'hui</button>
              <button className="quick-date-btn" onClick={() => setQuickDate(7)}>7 jours</button>
              <button className="quick-date-btn" onClick={() => setQuickDate(30)}>30 jours</button>
              <button className="quick-date-btn" onClick={() => { setStartDate(""); setEndDate(""); }}>Reset</button>
            </div>

            <button className="btn-add-doc" onClick={openCreateModal}>
              <FaPlus /> Ajouter
            </button>
          </div>

          {filteredDocuments.length > 0 ? (
            <div className="documents-grid">
              {filteredDocuments.map((doc) => (
                <div key={doc._id} className="document-card" onClick={() => setSelectedDoc(doc)}>
                  <img src={doc.urlImage} alt={doc.nom} className="doc-image" />
                  <div className="doc-content">
                    <div className="doc-name">{doc.nom}</div>
                    <span className={`doc-type ${doc.type}`}>
                      {doc.type === "facture" && "���"}
                      {doc.type === "cheque" && "✓"}
                      {doc.type === "recu" && "���"}
                      {" "}{doc.type}
                    </span>
                    <div className="doc-date">{new Date(doc.createdAt).toLocaleDateString("fr-FR")}</div>
                    <div className="doc-actions">
                      <button className="btn-doc-action btn-edit" onClick={(e) => { e.stopPropagation(); openEditModal(doc); }}>
                        <FaEdit /> Modifier
                      </button>
                      <button className="btn-doc-action btn-delete" onClick={(e) => { e.stopPropagation(); handleDelete(doc._id); }}>
                        <FaTrash /> Supprimer
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">���</div>
              <p>Aucun document trouvé</p>
              <button className="btn-add-doc" onClick={openCreateModal}>
                <FaPlus /> Créer un document
              </button>
            </div>
          )}
        </div>
      </div>

      {showModal && !modalRendered && (

        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal form-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingDoc ? "Modifier le document" : "Ajouter un document"}</h3>
              <button className="modal-close" onClick={closeModal}><FaTimes /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nom du document</label>
                <input type="text" value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Ex: Facture janvier 2024" required />
              </div>
              <div className="file-input-wrapper">
                <label className="file-label" htmlFor="file-input">
                  <FaPlus /> Sélectionner une image
                </label>
                <input id="file-input" type="file" accept="image/*" onChange={handleImageChange} />
                {preview && <img src={preview} alt="preview" className="preview-image" />}
              </div>
              <div className="form-actions">
                <button type="submit" className="btn-submit" disabled={uploadLoading}>
                  {uploadLoading ? "En cours..." : (editingDoc ? "Modifier" : "Ajouter")}
                </button>
                <button type="button" className="btn-cancel" onClick={closeModal}>Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedDoc && (
        <div className="modal-overlay" onClick={() => setSelectedDoc(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Détails du document</h3>
              <button className="modal-close" onClick={() => setSelectedDoc(null)}><FaTimes /></button>
            </div>
            <div className="modal-content">
              <img src={selectedDoc.urlImage} alt={selectedDoc.nom} className="modal-image" />
              <div className="modal-info">
                <div className="modal-info-item">
                  <span className="modal-info-label">Nom</span>
                  <span className="modal-info-value">{selectedDoc.nom}</span>
                </div>
                <div className="modal-info-item">
                  <span className="modal-info-label">Type</span>
                  <span className="modal-info-value">{selectedDoc.type}</span>
                </div>
                <div className="modal-info-item">
                  <span className="modal-info-label">Date</span>
                  <span className="modal-info-value">{new Date(selectedDoc.createdAt).toLocaleDateString("fr-FR")}</span>
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button className="modal-btn modal-btn-close" onClick={() => setSelectedDoc(null)}>Fermer</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ScanDoc;
