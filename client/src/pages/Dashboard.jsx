import React, { useEffect, useState } from 'react';
import "../styles/Dashboard.css";
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import NavigationBar from "../components/NavbarModern";



const Dashboard = () => {
  const [token, setToken] = useState(JSON.parse(localStorage.getItem("auth")) || "");
  const [data, setData] = useState({});
  const navigate = useNavigate();

  const fetchLuckyNumber = async () => {
    try {
      const response = await axios.get(
        "http://localhost:3000/api/v1/dashboard",
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setData({
        msg: response.data.msg,
        luckyNumber: response.data.secret
      });
    } catch (error) {
      toast.error(error.message);
      navigate("/login");
    }
  };

  useEffect(() => {
    if (!token) {
      toast.warn("Please login first to access dashboard");
      navigate("/login");
      return;
    }
    fetchLuckyNumber();
  }, [token]);

  return (
    <>
      <NavigationBar username={data.msg} /></>
  );
};

export default Dashboard;
