
const nameKey = "visitorName";
if (!sessionStorage.getItem(nameKey)) {
    const nameInput = prompt("Como te llamas?");
    if (nameInput) {
        sessionStorage.setItem(nameKey, nameInput);
    }
}

const savedName = sessionStorage.getItem(nameKey);
if (savedName) {
    const header = document.querySelector('header h1');
    header.textContent = `Hola ${savedName}, estos son mis libros y pelis favoritas del momento`;
}

const favKey = "favoritosAli";
let favoritos = JSON.parse(localStorage.getItem(favKey)) || [];

function toggleFavorito(title, btn) {
  if (favoritos.includes(title)) {
    favoritos = favoritos.filter(f => f !== title);
    btn.textContent = "Favorito";
    btn.classList.remove("saved");
  } else {
    favoritos.push(title);
    btn.textContent = "Guardado";
    btn.classList.add("saved");
  }
  localStorage.setItem(favKey, JSON.stringify(favoritos));
}

document.querySelectorAll(".card h3").forEach(h3 => {
  const title = h3.textContent.trim();
  const btn = document.createElement("button");
  btn.textContent = favoritos.includes(title) ? "Guardado" : "Favorito";
  btn.className = favoritos.includes(title) ? "fav-btn saved" : "fav-btn";
  
  btn.addEventListener("click", () => toggleFavorito(title, btn));
  h3.insertAdjacentElement("afterend", btn);
});

const db = new PouchDB('mis_notas');
const noteInput = document.getElementById('noteInput');
const addNoteBtn = document.getElementById('addNoteBtn');
const clearNotesBtn = document.getElementById('clearNotesBtn');
const notesList = document.getElementById('notesList');

async function renderNotes() {
  try {
    const all = await db.allDocs({ include_docs: true, descending: true });
    notesList.innerHTML = "";
    
    if (all.rows.length === 0) {
      notesList.innerHTML = "<p>No hay notas aun</p>";
      return;
    }
    
    all.rows.forEach(r => {
      const div = document.createElement("div");
      div.textContent = r.doc.text;
      notesList.appendChild(div);
    });
  } catch (error) {
    console.error("Error al cargar notas:", error);
    notesList.innerHTML = "<p>Error al cargar las notas</p>";
  }
}

addNoteBtn.addEventListener("click", async () => {
  const text = noteInput.value.trim();
  if (!text) return;
  
  try {
    await db.put({ 
      _id: new Date().toISOString(), 
      text,
      createdAt: new Date().toISOString()
    });
    noteInput.value = "";
    renderNotes();
  } catch (error) {
    console.error("Error al guardar nota:", error);
    alert("Error al guardar la nota");
  }
});

noteInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    addNoteBtn.click();
  }
});

clearNotesBtn.addEventListener("click", async () => {
  if (!confirm("Estas seguro de que quieres borrar todas las notas?")) return;
  
  try {
    const all = await db.allDocs();
    const dels = all.rows.map(r => ({ 
      _id: r.id, 
      _rev: r.value.rev, 
      _deleted: true 
    }));
    await db.bulkDocs(dels);
    renderNotes();
  } catch (error) {
    console.error("Error al borrar notas:", error);
    alert("Error al borrar las notas");
  }
});

renderNotes();