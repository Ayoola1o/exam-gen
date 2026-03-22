let currentCSV = "";

async function process() {
  const type = document.getElementById("type").value;
  const text = document.getElementById("text").value;

  const meta = {
    classLevel: document.getElementById("classLevel").value,
    term: document.getElementById("term").value,
    subject: document.getElementById("subject").value
  };

  const res = await fetch("/process", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, text, meta })
  });

  const result = await res.json();
  currentCSV = result.csv;

  renderTable(result.data);
}

async function uploadFile() {
  const fileInput = document.getElementById("file");
  const file = fileInput.files[0];

  if (!file) {
    alert("Please select a file");
    return;
  }

  const type = document.getElementById("type").value;
  const meta = {
    classLevel: document.getElementById("classLevel").value,
    term: document.getElementById("term").value,
    subject: document.getElementById("subject").value,
  };

  const formData = new FormData();
  formData.append("file", file);
  formData.append("type", type);
  formData.append("classLevel", meta.classLevel);
  formData.append("term", meta.term);
  formData.append("subject", meta.subject);

  const res = await fetch("/upload", {
    method: "POST",
    body: formData,
  });

  const result = await res.json();

  if (result.error) {
    alert(result.error);
    return;
  }

  currentCSV = result.csv;
  renderTable(result.data);
}

function renderTable(data) {
  const table = document.getElementById("table");
  table.innerHTML = "";

  if (!data.length) return;

  const headers = Object.keys(data[0]);

  let headerRow = "<tr>";
  headers.forEach(h => headerRow += `<th>${h}</th>`);
  headerRow += "</tr>";

  table.innerHTML += headerRow;

  data.forEach(row => {
    let rowHTML = "<tr>";
    headers.forEach(h => rowHTML += `<td>${row[h]}</td>`);
    rowHTML += "</tr>";
    table.innerHTML += rowHTML;
  });
}

function download() {
  const blob = new Blob([currentCSV], { type: "text/csv" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "exam_gen.csv";
  a.click();
}