const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const mammoth = require("mammoth");
const pdfParse = require("pdf-parse");

const { parseObjective, parseTheory, toCSV } = require("./parser");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Setup file upload
const upload = multer({ dest: "uploads/" });

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/public/index.html");
});

// Process text input
app.post("/process", async (req, res) => {
  try {
    const { type, text, meta } = req.body;
    let data;

    if (type === "obj") {
      data = parseObjective(text, meta);
    } else {
      data = parseTheory(text, meta);
    }

    const csv = toCSV(data);
    res.json({ data, csv });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Processing failed" });
  }
});

// Process uploaded file
app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const file = req.file;
    const type = req.body.type;
    const meta = {
      classLevel: req.body.classLevel,
      term: req.body.term,
      subject: req.body.subject,
    };

    let text = "";

    const ext = path.extname(file.originalname).toLowerCase();

    if (ext === ".docx") {
      const result = await mammoth.extractRawText({ path: file.path });
      text = result.value;
    } else if (ext === ".pdf") {
      const dataBuffer = fs.readFileSync(file.path);
      const result = await pdfParse(dataBuffer);
      text = result.text;
    } else {
      return res.status(400).json({ error: "Unsupported file type" });
    }

    // Clean up uploaded file
    fs.unlinkSync(file.path);

    // Parse
    let data;
    if (type === "obj") {
      data = parseObjective(text, meta);
    } else {
      data = parseTheory(text, meta);
    }

    const csv = toCSV(data);
    res.json({ data, csv });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "File processing failed" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log("Server running on port " + PORT);
});