// page turning
const spreads = Array.from(document.querySelectorAll(".spread"));
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const where = document.getElementById("where");
let current = 0;

function show(i, direction) {
  if (i < 0 || i >= spreads.length) return;
  spreads[current].classList.remove("active", "turn-next", "turn-prev");
  current = i;
  const s = spreads[current];
  s.classList.add("active");
  if (direction) s.classList.add(direction);

  where.innerHTML = s.dataset.label;
  prevBtn.disabled = current === 0;
  nextBtn.disabled = current === spreads.length - 1;
  history.replaceState(null, "", "#" + s.id);
  s.querySelectorAll(".page").forEach(p => p.scrollTop = 0);
}

function goTo(id) {
  const i = spreads.findIndex(s => s.id === id);
  if (i !== -1) show(i, i > current ? "turn-next" : "turn-prev");
}

prevBtn.addEventListener("click", () => show(current - 1, "turn-prev"));
nextBtn.addEventListener("click", () => show(current + 1, "turn-next"));

document.addEventListener("keydown", e => {
  // don't turn the page while typing in the journal
  if (e.target.matches("textarea, input") || e.target.isContentEditable) return;
  if (e.key === "ArrowRight") show(current + 1, "turn-next");
  if (e.key === "ArrowLeft") show(current - 1, "turn-prev");
});

document.querySelectorAll('.contents a').forEach(a => {
  a.addEventListener("click", e => {
    e.preventDefault();
    goTo(a.getAttribute("href").slice(1));
  });
});

// open on the page in the URL, if there is one
const startIndex = spreads.findIndex(s => "#" + s.id === location.hash);
show(startIndex === -1 ? 0 : startIndex);

// follow the URL if the #chapter part is changed by hand
window.addEventListener("hashchange", () => goTo(location.hash.slice(1)));


// photos: show a dashed placeholder until the file exists in images/
document.querySelectorAll(".photo").forEach(fig => {
  const img = fig.querySelector("img");
  // the file name is the photo's code, e.g. images/6A.jpg -> 6A
  fig.dataset.code = img.getAttribute("src").replace("images/", "").replace(".jpg", "");
  const markEmpty = () => fig.classList.add("empty");
  img.addEventListener("error", markEmpty);
  if (img.complete && img.naturalWidth === 0) markEmpty();
});


// journal: saved to journal.json by server.py, with a copy in the browser
// in case the book is opened without the server
const KEY = "nurs180-journal";
const form = document.getElementById("journal-form");
const entriesBox = document.getElementById("entries");
let mood = "";
let entries = [];

async function loadEntries() {
  try {
    const res = await fetch("journal.json", { cache: "no-store" });
    if (res.ok) entries = await res.json();
  } catch (err) {
    // opened without the server
  }
  if (entries.length === 0) {
    try {
      entries = JSON.parse(localStorage.getItem(KEY)) || [];
    } catch (err) {
      entries = [];
    }
  }
  renderEntries();
}

function saveEntries() {
  try {
    localStorage.setItem(KEY, JSON.stringify(entries));
  } catch (err) {
    // the server copy below still works
  }
  fetch("/api/journal", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ entries })
  }).catch(() => {});
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function renderEntries() {
  if (entries.length === 0) {
    entriesBox.innerHTML = '<p class="empty-msg">No entries yet.</p>';
    return;
  }
  entriesBox.innerHTML = "";
  entries.slice().reverse().forEach(entry => {
    const div = document.createElement("div");
    div.className = "entry";
    div.innerHTML =
      '<button data-id="' + entry.id + '">remove</button>' +
      '<div class="when">' + new Date(entry.date).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) + "</div>" +
      (entry.mood ? '<div class="mood">' + escapeHtml(entry.mood) + "</div>" : "") +
      (entry.text ? "<div>" + escapeHtml(entry.text) + "</div>" : "") +
      (entry.thanks ? '<div class="thanks">Grateful for: ' + escapeHtml(entry.thanks) + "</div>" : "");
    entriesBox.appendChild(div);
  });
}

document.getElementById("moods").addEventListener("click", e => {
  if (!e.target.dataset.mood) return;
  document.querySelectorAll(".moods button").forEach(b => b.classList.remove("picked"));
  e.target.classList.add("picked");
  mood = e.target.dataset.mood;
});

form.addEventListener("submit", e => {
  e.preventDefault();
  const text = document.getElementById("j-text").value.trim();
  const thanks = document.getElementById("j-thanks").value.trim();
  if (!mood && !text && !thanks) return;

  entries.push({ id: Date.now(), date: new Date().toISOString(), mood, text, thanks });
  saveEntries();

  form.reset();
  mood = "";
  document.querySelectorAll(".moods button").forEach(b => b.classList.remove("picked"));
  renderEntries();
});

entriesBox.addEventListener("click", e => {
  const id = e.target.dataset.id;
  if (!id) return;
  if (!confirm("Remove this entry?")) return;
  entries = entries.filter(entry => String(entry.id) !== id);
  saveEntries();
  renderEntries();
});

loadEntries();
