import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import NavigationBar from "../components/NavbarModern";
import { adminApi } from "../services/api";
import "../styles/AdminDashboard.css";

const roleOptions = [
  { label: "Admin", value: "admin" },
  { label: "Agent", value: "agent" },
  { label: "Client", value: "client" },
];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const rawToken = localStorage.getItem("auth");
  const rawUser = localStorage.getItem("user");
  const token = rawToken ? JSON.parse(rawToken) : null;
  const currentUser = rawUser ? JSON.parse(rawUser) : {};

  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterRole, setFilterRole] = useState("");
  const [creating, setCreating] = useState(false);
  const [chartData, setChartData] = useState([]);
  const [creatingUser, setCreatingUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "agent",
  });

  useEffect(() => {
    if (!token || currentUser.role !== "admin") {
      toast.error("Accès administrateur requis");
      navigate("/login");
      return;
    }
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterRole]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes] = await Promise.all([
        adminApi.getStats(),
        adminApi.listUsers(filterRole || undefined),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data.users || []);
      
      // Generate chart data
      const generatedData = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        generatedData.push({
          date: date.toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' }),
          documents: 5 + i,
          success: 3 + (i % 2),
          failed: 2 + (i % 3)
        });
      }
      setChartData(generatedData);
    } catch (err) {
      console.error(err);
      toast.error("Impossible de charger les données admin");
      if (err.response?.status === 401) navigate("/login");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!creatingUser.name || !creatingUser.email || !creatingUser.password) {
      toast.error("Tous les champs sont requis");
      return;
    }
    try {
      setCreating(true);
      await adminApi.createUser(creatingUser);
      toast.success("Utilisateur créé");
      setCreatingUser({ name: "", email: "", password: "", role: "agent" });
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.msg || "Création impossible");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Supprimer cet utilisateur et ses documents ?")) return;
    try {
      await adminApi.deleteUser(id);
      toast.info("Utilisateur supprimé");
      await loadData();
    } catch (err) {
      toast.error("Suppression impossible");
    }
  };

  const handleChangeRole = async (id, role) => {
    try {
      await adminApi.updateUser(id, { role });
      toast.success("Rôle mis à jour");
      await loadData();
    } catch (err) {
      toast.error("Mise à jour impossible");
    }
  };

  const chartData = useMemo(() => {
    if (!stats) return [];
    const grouped = {};
    (stats.documents?.successFailByType || []).forEach((entry) => {
      const { type, status, count } = entry;
      if (!grouped[type]) grouped[type] = { success: 0, failed: 0 };
      grouped[type][status] = count;
    });
    return Object.entries(grouped).map(([type, counts]) => ({ type, ...counts }));
  }, [stats]);

  if (!token || currentUser.role !== "admin") return null;

  return (
    <>
      <NavigationBar username={currentUser.name} role={currentUser.role} />
      <div className="admin-page">
        <header className="admin-header">
          <div>
            <p className="eyebrow">Console Admin</p>
            <h1>Pilotage des utilisateurs et documents</h1>
            <p className="muted">
              Gérez les comptes, affectez les rôles et suivez les volumes de documents.
            </p>
          </div>
        </header>

        {loading && <p className="muted">Chargement...</p>}

        {stats && (
          <section className="grid stats-grid">
            <div className="card">
              <p className="label">Utilisateurs</p>
              <h2>{stats.users?.total || 0}</h2>
              <div className="pill-row">
                <span className="pill">Admins: {stats.users?.byRole?.admin || 0}</span>
                <span className="pill">Agents: {stats.users?.byRole?.agent || 0}</span>
                <span className="pill">Clients: {stats.users?.byRole?.client || 0}</span>
              </div>
            </div>

            <div className="card">
              <p className="label">Documents</p>
              <h2>{stats.documents?.total || 0}</h2>
              <div className="pill-row">
                <span className="pill">Factures: {stats.documents?.byType?.facture || 0}</span>
                <span className="pill">Chèques: {stats.documents?.byType?.cheque || 0}</span>
                <span className="pill">Reçus: {stats.documents?.byType?.recu || 0}</span>
              </div>
            </div>

            <div className="card">
              <p className="label">Statut des traitements</p>
              <h2>{(stats.documents?.byStatus?.success || 0) + (stats.documents?.byStatus?.failed || 0)}</h2>
              <div className="pill-row">
                <span className="pill success">✓ Succès: {stats.documents?.byStatus?.success || 0}</span>
                <span className="pill danger">✗ Échecs: {stats.documents?.byStatus?.failed || 0}</span>
              </div>
            </div>
          </section>
        )}

        {/* Charts Section */}
        {stats && (
          <section className="card">
            <div className="card-header">
              <div>
                <p className="label">Succès / Échecs par catégorie</p>
                <h3>Vision des traitements par type de document</h3>
              </div>
            </div>
            <div className="chart-grid">
              {chartData.length === 0 && <p className="muted">Aucune donnée pour le moment.</p>}
              {chartData.map((item) => {
                const total = (item.success || 0) + (item.failed || 0);
                const successPct = total ? Math.round((item.success / total) * 100) : 0;
                const failPct = total ? 100 - successPct : 0;
                return (
                  <div className="chart-card" key={item.type}>
                    <div className="chart-title">
                      <span className="pill subtle">{item.type.toUpperCase()}</span>
                      <span className="muted">{total} docs</span>
                    </div>
                    <div className="bar-stack">
                      <div className="bar success" style={{ width: `${successPct}%` }} />
                      <div className="bar danger" style={{ width: `${failPct}%` }} />
                    </div>
                    <div className="chart-legend">
                      <span className="legend success">✓ {item.success || 0}</span>
                      <span className="legend danger">✗ {item.failed || 0}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Recharts Graphs */}
        {stats && chartData.length > 0 && (
          <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "20px", marginTop: "30px" }}>
            {/* Line Chart */}
            <div className="card">
              <div className="card-header">
                <p className="label">📈 Activité globale (7 derniers jours)</p>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #0891b2", borderRadius: "8px" }} />
                  <Legend />
                  <Line type="monotone" dataKey="documents" stroke="#0891b2" strokeWidth={3} dot={{ fill: "#0891b2", r: 5 }} name="Documents" />
                  <Line type="monotone" dataKey="success" stroke="#10b981" strokeWidth={3} dot={{ fill: "#10b981", r: 5 }} name="Succès" />
                  <Line type="monotone" dataKey="failed" stroke="#ef4444" strokeWidth={3} dot={{ fill: "#ef4444", r: 5 }} name="Erreurs" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Bar Chart */}
            <div className="card">
              <div className="card-header">
                <p className="label">📊 Comparaison des documents</p>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #0891b2", borderRadius: "8px" }} />
                  <Legend />
                  <Bar dataKey="success" fill="#10b981" name="Succès" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="failed" fill="#ef4444" name="Erreurs" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        {/* User Management Section */}
        <section className="grid two-cols">
          <div className="card">
            <div className="card-header">
              <div>
                <p className="label">Utilisateurs</p>
                <h3>Liste et rôles</h3>
              </div>
              <div className="filters">
                <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
                  <option value="">Tous</option>
                  {roleOptions.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
                <button className="ghost" onClick={loadData}>↻ Rafraîchir</button>
              </div>
            </div>

            <div className="table">
              <div className="table-head">
                <span>Nom</span>
                <span>Email</span>
                <span>Rôle</span>
                <span>Actions</span>
              </div>
              {users.map((u) => (
                <div className="table-row" key={u._id}>
                  <span className="user-name">{u.name}</span>
                  <span className="muted">{u.email}</span>
                  <span>
                    <select value={u.role} onChange={(e) => handleChangeRole(u._id, e.target.value)}>
                      {roleOptions.map((r) => (
                        <option key={r.value} value={r.value}>{r.label}</option>
                      ))}
                    </select>
                  </span>
                  <span>
                    <button className="danger ghost-btn" onClick={() => handleDeleteUser(u._id)}>Supprimer</button>
                  </span>
                </div>
              ))}
              {users.length === 0 && <p className="muted" style={{ padding: "20px" }}>Aucun utilisateur trouvé.</p>}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <p className="label">Créer un compte</p>
                <h3>Nouveau client ou agent</h3>
              </div>
            </div>
            <form className="form" onSubmit={handleCreateUser}>
              <label>
                Nom
                <input
                  value={creatingUser.name}
                  onChange={(e) => setCreatingUser({ ...creatingUser, name: e.target.value })}
                  placeholder="Jane Doe"
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  value={creatingUser.email}
                  onChange={(e) => setCreatingUser({ ...creatingUser, email: e.target.value })}
                  placeholder="email@exemple.com"
                />
              </label>
              <label>
                Mot de passe
                <input
                  type="password"
                  value={creatingUser.password}
                  onChange={(e) => setCreatingUser({ ...creatingUser, password: e.target.value })}
                  placeholder="••••••••"
                />
              </label>
              <label>
                Rôle
                <select
                  value={creatingUser.role}
                  onChange={(e) => setCreatingUser({ ...creatingUser, role: e.target.value })}
                >
                  {roleOptions.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </label>
              <button type="submit" disabled={creating} className="btn-create">
                {creating ? "Création..." : "Créer l'utilisateur"}
              </button>
            </form>
          </div>
        </section>
      </div>
    </>
  );
};

export default AdminDashboard;
