import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import NavigationBar from "../components/NavbarModern";

const Dashboard = () => {
  const token = localStorage.getItem("auth") ? JSON.parse(localStorage.getItem("auth")) : null;
  const storedUser = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")) : null;
  const [user, setUser] = useState(storedUser || {});
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    if (!storedUser) {
      // Fallback to API if user data not stored
      const fetchUser = async () => {
        try {
          const res = await axios.get(
            "http://localhost:3000/api/v1/profile",
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          setUser(res.data.user);
        } catch (error) {
          toast.error("Session expirée, veuillez vous reconnecter");
          navigate("/login");
        }
      };
      fetchUser();
    }
  }, []);

  return (
    <>
      <NavigationBar username={user.name} />

      <div className="container mt-5">

        <div className="text-center">

          <h1 className="fw-bold mb-3">
            👋 Bienvenue {user.name}
          </h1>

          <p className="text-muted fs-5">
            Bienvenue sur <strong>DocuFlow</strong>, une plateforme de
            dématérialisation et de gestion électronique des documents.
          </p>

          <p className="text-muted">
            Cette application permet l’importation, le traitement OCR,
            l’indexation et l’archivage sécurisé des documents,
            tout en optimisant les processus administratifs
            et en réduisant l’utilisation du papier.
          </p>

        </div>

      </div>
    </>
  );
};

export default Dashboard;
