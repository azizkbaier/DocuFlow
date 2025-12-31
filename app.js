require("dotenv").config();
require("express-async-errors");

const express = require("express");
const cors = require("cors");

const connectDB = require("./db/connect");
const userRoutes = require("./routes/user");
const documentRoutes = require("./routes/document");
const adminRoutes = require("./routes/admin");

const app = express();
const path = require("path");

app.use(cors());
app.use(express.json());

app.use("/api/v1", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/documents", documentRoutes);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
const port = process.env.PORT || 3000;

const start = async () => {
  try {
    await connectDB(process.env.MONGO_URI);
    app.listen(port, () => console.log(`🚀 Server listening on port ${port}`));
  } catch (error) {
    console.error(error);
  }
};

start();
