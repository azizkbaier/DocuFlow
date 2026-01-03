import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import NavigationBar from "../components/NavbarModern";

const Settings = () => {
  const token = JSON.parse(localStorage.getItem("auth"));

  const [user, setUser] = useState({});
  const [form, setForm] = useState({
    name: "",
    email: "",
    currentPassword: "",
    password: "",
    confirmPassword: "",
  });

  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // ---------------- FETCH USER ----------------
  const fetchUser = async () => {
    try {
      const res = await axios.get(
        "http://localhost:3000/api/v1/profile",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setUser(res.data.user);
      setForm({
        name: res.data.user.name,
        email: res.data.user.email,
        currentPassword: "",
        password: "",
        confirmPassword: "",
      });
    } catch (error) {
      toast.error("Cannot load user info");
    }
  };

  // ---------------- UPDATE USER ----------------
  const updateUser = async (e) => {
    e.preventDefault();

    // 🔐 Password rules
    if (form.password.trim() !== "") {
      if (!form.currentPassword) {
        toast.error("Please enter your current password");
        return;
      }

      if (form.password !== form.confirmPassword) {
        toast.error("Passwords do not match");
        return;
      }
    }

    try {
      await axios.put(
        "http://localhost:3000/api/v1/profile",
        {
          name: form.name,
          email: form.email,
          currentPassword: form.currentPassword,
          password: form.password,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (form.password.trim() !== "") {
        toast.success("Password updated. Please login again.");
        localStorage.removeItem("auth");

        setTimeout(() => {
          window.location.href = "/login";
        }, 1500);
        return;
      }

      toast.success("Profile updated successfully");

    } catch (error) {
      toast.error(error.response?.data?.msg || "Update failed");
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <>
      <NavigationBar username={user.name} profileImage={user.profileImage} />

      <div className="container mt-5 d-flex justify-content-center">
        <div className="card shadow p-4" style={{ maxWidth: "500px", width: "100%" }}>
          <h3 className="text-center mb-4">User Settings</h3>

          <form onSubmit={updateUser}>
            {/* NAME */}
            <div className="mb-3">
              <label className="form-label">Name</label>
              <input
                type="text"
                className="form-control"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
              />
            </div>

            {/* CURRENT PASSWORD */}
            <div className="mb-4">
              <label className="form-label">Current Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Enter your current password"
                value={form.currentPassword}
                onChange={(e) =>
                  setForm({ ...form, currentPassword: e.target.value })
                }
              />
            </div>

            {/* NEW PASSWORD */}
            <div className="mb-4">
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Leave empty to keep current password"
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
              />
            </div>

            {/* CONFIRM PASSWORD */}
            <div className="mb-4">
              <label className="form-label">Confirm Password</label>
              <input
                type="password"
                className="form-control"
                value={form.confirmPassword}
                onChange={(e) =>
                  setForm({ ...form, confirmPassword: e.target.value })
                }
              />
            </div>

            <button type="submit" className="btn btn-primary w-100">
              Save Changes
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default Settings;
