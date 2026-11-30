// Edit mode: change text and add photos right inside the book.
// Every change is sent to server.py, which writes it into index.html
// and images/, so it needs the book to be opened with start.command.

const editBtn = document.getElementById("edit-btn");
const photoInput = document.getElementById("photo-input");
const saveStatus = document.getElementById("save-status");
let serverOk = false;
let bookVersion = null; // which version of index.html this page was opened from
let outOfDate = false;
let saveTimer = null;
let currentFigure = null;

function post(path, data) {
  return fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  }).then(res => {
    if (res.status === 409) throw new Error("out of date");
    if (!res.ok) throw new Error("save failed");
    return res.json();
  });
}

const RELOAD_MSG = "Not saved: the book file was changed since you opened this page. Copy anything you just typed, then reload (Cmd+R).";

function setStatus(text, bad) {
  saveStatus.textContent = text;
  saveStatus.classList.toggle("bad", !!bad);
}

// ---------- what can be edited ----------

const book = document.getElementById("book");

function textTargets() {
  return Array.from(book.querySelectorAll("h1, h2, h3, p, figcaption, blockquote"))
    .filter(el => !el.closest("#journal-form, #entries, table"));
}

book.querySelectorAll("table").forEach(table => {
  const add = document.createElement("button");
  add.type = "button";
  add.className = "add-row edit-only";
  add.textContent = "+ add a row";
  add.addEventListener("click", () => addRow(table));
  table.after(add);
});

book.querySelectorAll(".photo").forEach(fig => {
  const img = fig.querySelector("img");
  img.addEventListener("load", () => fig.classList.remove("empty"));

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "photo-remove";
  remove.textContent = "remove";
  remove.addEventListener("click", e => {
    e.stopPropagation();
    removePhoto(fig);
  });
  fig.appendChild(remove);

  fig.addEventListener("click", () => {
    if (!document.body.classList.contains("editing")) return;
    currentFigure = fig;
    photoInput.click();
  });
});

function clearPlaceholder(el) {
  el.classList.remove("fill");
  el.querySelectorAll(".fill").forEach(f => f.classList.remove("fill"));
}

// ---------- turning edit mode on and off ----------

function setEditing(on) {
  document.body.classList.toggle("editing", on);
  const cells = Array.from(book.querySelectorAll("table td, table th"));
  textTargets().concat(cells).forEach(el => {
    if (on) el.setAttribute("contenteditable", "true");
    else el.removeAttribute("contenteditable");
  });
  editBtn.textContent = on ? "Done" : "Edit";
  if (on) setStatus("All changes saved");
}

editBtn.addEventListener("click", () => {
  if (!serverOk) {
    alert("Editing only works when the book is opened with start.command (double-click it in the project folder).");
    return;
  }
  const on = !document.body.classList.contains("editing");
  if (!on) saveNow(); // don't lose the last few keystrokes
  setEditing(on);
});

// ---------- saving text into index.html ----------

// A clean copy of the book, without anything edit mode or the page added.
function cleanBookHtml() {
  const copy = book.cloneNode(true);
  copy.querySelectorAll(".add-row, .photo-remove, .doodle").forEach(n => n.remove());
  copy.querySelectorAll("[contenteditable]").forEach(n => n.removeAttribute("contenteditable"));
  copy.querySelectorAll(".spread").forEach(s => s.classList.remove("active", "turn-next", "turn-prev"));
  copy.querySelectorAll(".photo").forEach(f => {
    f.classList.remove("empty");
    f.removeAttribute("data-code");
  });
  copy.querySelectorAll(".picked").forEach(b => b.classList.remove("picked"));
  copy.querySelectorAll("img").forEach(img => img.setAttribute("src", img.getAttribute("src").split("?")[0]));
  copy.querySelector("#entries").innerHTML = '<p class="empty-msg">No entries yet.</p>';
  copy.querySelectorAll('[class=""]').forEach(n => n.removeAttribute("class"));
  return copy.innerHTML;
}

function saveNow() {
  clearTimeout(saveTimer);
  saveTimer = null;
  if (outOfDate) return Promise.resolve(setStatus(RELOAD_MSG, true));
  setStatus("Saving...");
  return post("/api/book", { html: cleanBookHtml(), version: bookVersion })
    .then(res => {
      bookVersion = res.version;
      setStatus("All changes saved");
    })
    .catch(err => {
      if (err.message === "out of date") {
        outOfDate = true;
        setStatus(RELOAD_MSG, true);
      } else {
        setStatus("Not saved. Is the start.command window still open?", true);
      }
    });
}

function saveSoon() {
  setStatus("Saving...");
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 600);
}

document.addEventListener("input", e => {
  if (!document.body.classList.contains("editing")) return;
  const el = e.target.closest("[contenteditable]");
  if (!el || !book.contains(el)) return;
  clearPlaceholder(el);
  saveSoon();
});

// Enter would add stray blank lines; Shift+Enter still makes a line break
document.addEventListener("keydown", e => {
  if (e.key !== "Enter" || e.shiftKey) return;
  if (e.target.isContentEditable) {
    e.preventDefault();
    e.target.blur(); // Enter means "done with this bit"
  }
});

// paste as plain text so it keeps the book's fonts
document.addEventListener("paste", e => {
  if (!e.target.closest || !e.target.closest("[contenteditable]")) return;
  e.preventDefault();
  document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
});

function addRow(table) {
  const last = table.rows[table.rows.length - 1];
  const row = last.cloneNode(true);
  row.querySelectorAll("td").forEach(td => {
    td.textContent = "";
    td.classList.remove("fill");
    td.setAttribute("contenteditable", "true");
  });
  last.after(row);
  row.cells[0].focus();
  saveSoon();
}

// warn before closing the tab if a save is still waiting
window.addEventListener("beforeunload", e => {
  if (saveTimer) {
    saveNow();
    e.preventDefault();
  }
});

// ---------- photos into images/ ----------

function shrinkImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(img.src);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => reject(new Error("unreadable"));
    img.src = URL.createObjectURL(file);
  });
}

function showPhoto(fig) {
  // the ?t= makes the browser fetch the new file instead of an old copy
  fig.querySelector("img").src = "images/" + fig.dataset.code + ".jpg?t=" + Date.now();
}

photoInput.addEventListener("change", async () => {
  const file = photoInput.files[0];
  photoInput.value = "";
  if (!file || !currentFigure) return;
  let data;
  try {
    data = await shrinkImage(file);
  } catch (err) {
    alert("Could not open that photo. If it is an iPhone .HEIC photo, export it as a JPEG first.");
    return;
  }
  setStatus("Saving photo...");
  try {
    await post("/api/photo", { code: currentFigure.dataset.code, data });
    showPhoto(currentFigure);
    setStatus("All changes saved");
  } catch (err) {
    setStatus("Photo not saved. Is the start.command window still open?", true);
  }
});

async function removePhoto(fig) {
  try {
    await post("/api/photo", { code: fig.dataset.code, remove: true });
    fig.classList.add("empty");
    showPhoto(fig); // 404s, which keeps the empty box
  } catch (err) {
    setStatus("Could not remove the photo.", true);
  }
}

// ---------- start ----------

fetch("/api/ping")
  .then(res => res.json())
  .then(info => {
    serverOk = !!info.ok;
    bookVersion = info.version;
  })
  .catch(() => { serverOk = false; })
  .finally(() => {
    if (!serverOk) editBtn.title = "Open the book with start.command to edit";
  });
