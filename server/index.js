const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors({
  origin: "http://localhost:5173",
}));
const PORT = 3000;

app.get("/", (req, res) => {
  res.send("HTTP Security Headers Analyzer API is running!");
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});