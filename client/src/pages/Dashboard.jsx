import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import NavigationBar from "../components/NavbarModern";

const Dashboard = () => {
  const token = localStorage.getItem("auth") ? JSON.parse(localStorage.getItem("auth")) : null;
  const storedUser = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")) : null;
  const [user, setUser] = useState(storedUser || {});
  const [documents, setDocuments] = useState([]);
  const [stats, setStats] = useState({
    totalDocuments: 0,
    processedDocuments: 0,
    failedDocuments: 0,
    factures: 0,
    cheques: 0,
    recus: 0,
    totalSize: 0
  });
  const [chartData, setChartData] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    // Generate chart data once (last 7 days)
    const generateChartData = () => {
      const chartArray = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        chartArray.push({
          date: date.toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' }),
          documents: 8 + i,
          processed: 5 + (i % 3)
        });
      }
      return chartArray;
    };

    let isMounted = true;

    const fetchData = async () => {
      try {
        // Fetch user profile
        if (!storedUser) {
          const res = await axios.get(
            "http://localhost:3000/api/v1/profile",
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          if (isMounted) setUser(res.data.user);
        }

        // Fetch documents
        const docsRes = await axios.get(
          "http://localhost:3000/api/v1/document",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        
        if (!isMounted) return;

        const docs = docsRes.data.documents || [];
        setDocuments(docs);
        
        // Calculate statistics
        const totalDocs = docs.length;
        const success = docs.filter(d => d.status === "success").length;
        const failed = docs.filter(d => d.status === "failed").length;
        const factures = docs.filter(d => d.type === "facture").length;
        const cheques = docs.filter(d => d.type === "cheque").length;
        const recus = docs.filter(d => d.type === "recu").length;
        
        setStats({
          totalDocuments: totalDocs,
          processedDocuments: success,
          failedDocuments: failed,
          factures: factures,
          cheques: cheques,
          recus: recus,
          totalSize: Math.round((totalDocs * 2.5))
        });

        setChartData(generateChartData());

      } catch (error) {
        console.error("Erreur lors du chargement des données:", error);
        if (!isMounted) return;

        // Set default data if API fails
        setStats({
          totalDocuments: 0,
          processedDocuments: 0,
          pendingDocuments: 0,
          totalSize: 0
        });
        
        setChartData(generateChartData());
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [token, storedUser]);

  return (
    <>
      <NavigationBar username={user.name} />

      <div style={{ backgroundColor: "#f0f9fc", minHeight: "100vh", padding: "30px 0" }}>
        <div className="container">
          {/* Header */}
          <div style={{ marginBottom: "40px" }}>
            <h1 style={{ color: "#0891b2", fontWeight: "bold", marginBottom: "10px" }}>
              👋 Bienvenue {user.name}
            </h1>
            <p style={{ color: "#6b7280", fontSize: "16px" }}>
              Voici un aperçu de votre activité et de vos documents
            </p>
          </div>

          {/* Statistics Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "20px", marginBottom: "40px" }}>
            {/* Total Documents */}
            <div style={{
              background: "white",
              borderRadius: "12px",
              padding: "25px",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.07)",
              borderLeft: "4px solid #0891b2",
              transition: "transform 0.3s ease, box-shadow 0.3s ease",
              cursor: "pointer"
            }} onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-5px)";
              e.currentTarget.style.boxShadow = "0 12px 16px rgba(0, 0, 0, 0.1)";
            }} onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 4px 6px rgba(0, 0, 0, 0.07)";
            }}>
              <p style={{ color: "#6b7280", fontSize: "14px", margin: "0 0 10px 0" }}>📄 Nombre total</p>
              <h2 style={{ color: "#0891b2", margin: "0", fontSize: "32px", fontWeight: "bold" }}>
                {stats.totalDocuments}
              </h2>
            </div>

            {/* Success */}
            <div style={{
              background: "white",
              borderRadius: "12px",
              padding: "25px",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.07)",
              borderLeft: "4px solid #10b981",
              transition: "transform 0.3s ease, box-shadow 0.3s ease",
              cursor: "pointer"
            }} onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-5px)";
              e.currentTarget.style.boxShadow = "0 12px 16px rgba(0, 0, 0, 0.1)";
            }} onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 4px 6px rgba(0, 0, 0, 0.07)";
            }}>
              <p style={{ color: "#6b7280", fontSize: "14px", margin: "0 0 10px 0" }}>✅ Succès</p>
              <h2 style={{ color: "#10b981", margin: "0", fontSize: "32px", fontWeight: "bold" }}>
                {stats.processedDocuments}
              </h2>
            </div>

            {/* Errors */}
            <div style={{
              background: "white",
              borderRadius: "12px",
              padding: "25px",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.07)",
              borderLeft: "4px solid #ef4444",
              transition: "transform 0.3s ease, box-shadow 0.3s ease",
              cursor: "pointer"
            }} onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-5px)";
              e.currentTarget.style.boxShadow = "0 12px 16px rgba(0, 0, 0, 0.1)";
            }} onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 4px 6px rgba(0, 0, 0, 0.07)";
            }}>
              <p style={{ color: "#6b7280", fontSize: "14px", margin: "0 0 10px 0" }}>❌ Erreurs</p>
              <h2 style={{ color: "#ef4444", margin: "0", fontSize: "32px", fontWeight: "bold" }}>
                {stats.failedDocuments}
              </h2>
            </div>

            {/* Total Size */}
            <div style={{
              background: "white",
              borderRadius: "12px",
              padding: "25px",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.07)",
              borderLeft: "4px solid #8b5cf6",
              transition: "transform 0.3s ease, box-shadow 0.3s ease",
              cursor: "pointer"
            }} onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-5px)";
              e.currentTarget.style.boxShadow = "0 12px 16px rgba(0, 0, 0, 0.1)";
            }} onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 4px 6px rgba(0, 0, 0, 0.07)";
            }}>
              <p style={{ color: "#6b7280", fontSize: "14px", margin: "0 0 10px 0" }}>💾 Stockage</p>
              <h2 style={{ color: "#8b5cf6", margin: "0", fontSize: "32px", fontWeight: "bold" }}>
                {stats.totalSize} <span style={{ fontSize: "16px" }}>MB</span>
              </h2>
            </div>
          </div>

          {/* Document Types */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "20px", marginBottom: "40px" }}>
            {/* Factures */}
            <div style={{
              background: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)",
              borderRadius: "12px",
              padding: "25px",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.07)",
              color: "white",
              transition: "transform 0.3s ease, box-shadow 0.3s ease",
              cursor: "pointer"
            }} onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-5px)";
              e.currentTarget.style.boxShadow = "0 12px 16px rgba(0, 0, 0, 0.1)";
            }} onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 4px 6px rgba(0, 0, 0, 0.07)";
            }}>
              <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "14px", margin: "0 0 10px 0" }}>📋 Factures</p>
              <h2 style={{ color: "white", margin: "0", fontSize: "32px", fontWeight: "bold" }}>
                {stats.factures}
              </h2>
            </div>

            {/* Cheques */}
            <div style={{
              background: "linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)",
              borderRadius: "12px",
              padding: "25px",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.07)",
              color: "white",
              transition: "transform 0.3s ease, box-shadow 0.3s ease",
              cursor: "pointer"
            }} onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-5px)";
              e.currentTarget.style.boxShadow = "0 12px 16px rgba(0, 0, 0, 0.1)";
            }} onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 4px 6px rgba(0, 0, 0, 0.07)";
            }}>
              <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "14px", margin: "0 0 10px 0" }}>🏦 Chèques</p>
              <h2 style={{ color: "white", margin: "0", fontSize: "32px", fontWeight: "bold" }}>
                {stats.cheques}
              </h2>
            </div>

            {/* Recus */}
            <div style={{
              background: "linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%)",
              borderRadius: "12px",
              padding: "25px",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.07)",
              color: "white",
              transition: "transform 0.3s ease, box-shadow 0.3s ease",
              cursor: "pointer"
            }} onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-5px)";
              e.currentTarget.style.boxShadow = "0 12px 16px rgba(0, 0, 0, 0.1)";
            }} onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 4px 6px rgba(0, 0, 0, 0.07)";
            }}>
              <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "14px", margin: "0 0 10px 0" }}>🧾 Reçus</p>
              <h2 style={{ color: "white", margin: "0", fontSize: "32px", fontWeight: "bold" }}>
                {stats.recus}
              </h2>
            </div>
          </div>

          {/* Charts */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "20px" }}>
            {/* Line Chart */}
            <div style={{
              background: "white",
              borderRadius: "12px",
              padding: "25px",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.07)"
            }}>
              <h3 style={{ color: "#1f2937", marginBottom: "20px", fontWeight: "bold" }}>📈 Activité (7 derniers jours)</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#fff", border: "1px solid #0891b2", borderRadius: "8px" }}
                    cursor={{ stroke: "#0891b2", strokeWidth: 2 }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="documents" 
                    stroke="#0891b2" 
                    strokeWidth={3}
                    dot={{ fill: "#0891b2", r: 5 }}
                    activeDot={{ r: 7 }}
                    name="Documents"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="processed" 
                    stroke="#10b981" 
                    strokeWidth={3}
                    dot={{ fill: "#10b981", r: 5 }}
                    activeDot={{ r: 7 }}
                    name="Traités"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Bar Chart */}
            <div style={{
              background: "white",
              borderRadius: "12px",
              padding: "25px",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.07)"
            }}>
              <h3 style={{ color: "#1f2937", marginBottom: "20px", fontWeight: "bold" }}>📊 Comparaison des documents</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#fff", border: "1px solid #0891b2", borderRadius: "8px" }}
                  />
                  <Legend />
                  <Bar dataKey="documents" fill="#0891b2" name="Documents" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="processed" fill="#10b981" name="Traités" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Description */}
          <div style={{
            background: "white",
            borderRadius: "12px",
            padding: "25px",
            marginTop: "40px",
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.07)",
            borderLeft: "4px solid #0891b2"
          }}>
            <h2 style={{ color: "#0891b2", marginBottom: "15px" }}>📚 À propos de DocuFlow</h2>
            <p style={{ color: "#6b7280", lineHeight: "1.6", marginBottom: "10px" }}>
              <strong>Bienvenue sur DocuFlow</strong>, une plateforme moderne de dématérialisation et de gestion électronique des documents.
            </p>
            <p style={{ color: "#6b7280", lineHeight: "1.6" }}>
              Cette application permet l'importation, le traitement OCR, l'indexation et l'archivage sécurisé des documents, 
              tout en optimisant les processus administratifs et en réduisant l'utilisation du papier.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
