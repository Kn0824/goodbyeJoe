// ====== CONFIG ======
const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSpDjrIDYDRzIMQxLphjoTFWhiF__sl2X_Z4scOBuSd1YlSF6OmvoxC8ikhLsrMrHiVnAPvlTgOhqka/pub?gid=256048308&single=true&output=csv";
// ====================

const listEl = document.getElementById("comments-list");

// Parses CSV text, handling quoted fields, commas, and line breaks inside messages
function parseCSV(text) {
  const rows = [];
  let row = [], field = "", inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i], next = text[i + 1];
    if (inQuotes) {
      if (c === '"' && next === '"') { field += '"'; i++; }
      else if (c === '"') inQuotes = false;
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && next === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows;
}

async function loadComments() {
  try {
    const res = await fetch(SHEET_CSV_URL + "&t=" + Date.now()); // cache-buster
    const rows = parseCSV(await res.text()).slice(1); // skip header row

    listEl.setAttribute("aria-busy", "false");
    listEl.innerHTML = "";
    const valid = rows.filter(r => r[2] && r[2].trim());
    if (!valid.length) {
      listEl.textContent = "No messages yet.";
      return;
    }

    valid.reverse().forEach(([timestamp, name, message]) => {
      const card = document.createElement("div");
      card.className = "comment";

      const nameEl = document.createElement("strong");
      nameEl.textContent = name && name.trim() ? name : "Anonymous";

      const msgEl = document.createElement("p");
      msgEl.textContent = message;

      card.append(nameEl, msgEl);
      listEl.appendChild(card);
    });
  } catch (err) {
    listEl.setAttribute("aria-busy", "false");
    listEl.textContent = "Couldn't load messages right now.";
    console.error(err);
  }
}

loadComments();