/* =========================================================
   ⚙️  CONFIGURATION
   ========================================================= */
const CONFIG = {
  whatsapp: "22891107494",
  boutique: "TopFortune"
};

/* =========================================================
   🗄️ SUPABASE INITIALISATION
   ========================================================= */
const SUPABASE_URL = 'https://rriivppfcyiztxbibydu.supabase.co';
const SUPABASE_KEY = 'sb_publishable_kvpKCqnUWBa4LySGY1H1yw_aAGAlBHM';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

/* =========================================================
   👗 PRODUITS
   ========================================================= */
const PRODUITS = [
  { id:"r1", cat:"robes", nom:"Robe moulnte noire dos nu col montant", desc:"Parfaite pour les soirées",
    prix:5000, tailles:["S","M","L"], badge:"Nouveau",
    images:["robe1.jpg", "robe1-dos.jpg", "robe1-detail.jpg"], // 👈 Tableau d'images
    video:"robe1.mp4" },

  { id:"r2", cat:"robes", nom:"Robe Élégante Dorée", desc:"Pour briller à un mariage",
    prix:10000, tailles:["S","M","L"], badge:"Populaire",
    images:["robe2.jpg", "robe2-dos.jpg"], 
    video:"robe2.mp4" },

  { id:"r3", cat:"robes", nom:"Robe Simple & Classe", desc:"Pour tous les jours",
    prix:20000, tailles:["S","M","L","XL"],
    images:["robe3.jpg"] },

  { id:"r4", cat:"robes", nom:"Robe Wax Premium", desc:"Tissu wax, très confortable",
    prix:35000, tailles:["M","L"], badge:"Édition limitée",
    images:["robe4.jpg"] },

  { id:"r5", cat:"robes", nom:"Robe Wax", desc:"Tissu wax, très confortable",
    prix:35000, tailles:["M","L","XL"], badge:"Édition limitée",
    images:["robe5.jpg"] },

  { id:"r6", cat:"robes", nom:"Premium", desc:"Tissu wax, très confortable",
    prix:35000, tailles:["M","L","XL"], badge:"Édition limitée",
    images:["robe6.jpg"] },

  { id:"c1", cat:"chaussures", nom:"Talons Roses", desc:"Confortables et chics",
    prix:5000, tailles:["36","37","38","39","40"], badge:"Nouveau",
    images:["chaussure1.PNG", "chaussure1-detail.PNG"], 
    video:"chaussure1.mp4" },

  { id:"c2", cat:"chaussures", nom:"Talons Noirs Classe", desc:"Pour toutes les tenues",
    prix:75000, tailles:["37","38","39","40","41"],
    images:["chaussure2.PNG"] },

  { id:"c3", cat:"chaussures", nom:"Sandales Dorées", desc:"Pour l'été",
    prix:15000, tailles:["36","37","38","39"], badge:"Promo",
    images:["chaussure3.PNG"], 
    video:"chaussure3.mp4" },

  { id:"c4", cat:"chaussures", nom:"Baskets Tendances", desc:"Confort au quotidien",
    prix:2000, tailles:["38","39","40","41"],
    images:["chaussure4.PNG"] }
];

const FALLBACK = "https://via.placeholder.com/600x750/ffe4ee/b0004b?text=TopFortune";

/* =========================================================
   OUTILS
   ========================================================= */
const fmt = n => n.toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ") + " FCFA";

const etoiles = n => {
  const k = Math.max(0, Math.min(5, Math.round(+n || 0)));
  return "★".repeat(k) + "☆".repeat(5 - k);
};

const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
}[c]));

function formatDate(d){
  try {
    return new Date(d).toLocaleDateString("fr-FR",
      { day:"2-digit", month:"long", year:"numeric" });
  } catch(e){ return d; }
}

let toastTimer;
function toast(msg){
  let el = document.getElementById("toast");
  if(!el){
    el = document.createElement("div");
    el.id = "toast"; el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  requestAnimationFrame(() => el.classList.add("show"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

/* =========================================================
   PANIER
   ========================================================= */
const CLE = "tf_panier_v1";
let memoire = null;

function lirePanier(){
  try { return JSON.parse(localStorage.getItem(CLE)) || []; }
  catch(e){ return memoire || []; }
}
function ecrirePanier(p){
  memoire = p;
  try { localStorage.setItem(CLE, JSON.stringify(p)); } catch(e){}
  majBadge();
}
function majBadge(){
  const n = lirePanier().reduce((s,i) => s + i.qte, 0);
  document.querySelectorAll("[data-badge]").forEach(b => {
    b.textContent = n;
    b.style.display = n ? "grid" : "none";
  });
}
function ajouterAuPanier(id, taille){
  const p = PRODUITS.find(x => x.id === id);
  if(!p) return;
  const panier = lirePanier();
  const ligne = panier.find(i => i.id === id && i.taille === taille);
  
  // On sauvegarde la première image du tableau pour le panier
  const imagePanier = (p.images && p.images.length > 0) ? p.images[0] : (p.img || FALLBACK);

  if(ligne) ligne.qte++;
  else panier.push({ id, nom:p.nom, prix:p.prix, img:imagePanier, taille, qte:1 });
  
  ecrirePanier(panier);
  toast(`✓ ${p.nom} (${taille}) ajouté au panier`);
}
function modifierQte(id, taille, delta){
  const panier = lirePanier();
  const ligne = panier.find(i => i.id === id && i.taille === taille);
  if(!ligne) return;
  ligne.qte += delta;
  if(ligne.qte < 1) return supprimerLigne(id, taille);
  ecrirePanier(panier);
  if(document.getElementById("panier")) renderPanier();
}
function supprimerLigne(id, taille){
  ecrirePanier(lirePanier().filter(i => !(i.id === id && i.taille === taille)));
  if(document.getElementById("panier")) renderPanier();
  toast("Article retiré du panier");
}
function viderPanier(){
  if(!lirePanier().length) return;
  if(!confirm("Vider tout le panier ?")) return;
  ecrirePanier([]);
  renderPanier();
}

/* =========================================================
   AVIS PAR PRODUIT (SUPABASE)
   ========================================================= */
async function avisDuProduit(id) {
  const { data, error } = await supabaseClient
    .from('avis')
    .select('*')
    .eq('produit_id', id)
    .order('date', { ascending: false });
  
  if (error) { 
    console.error("Erreur lecture avis:", error); 
    return []; 
  }
  return data;
}

async function ajouterAvisProduit(prodId, avis) {
  const { data, error } = await supabaseClient
    .from('avis')
    .insert([{ 
      produit_id: prodId, 
      nom: avis.nom, 
      note: avis.note, 
      texte: avis.texte 
    }])
    .select();
    
  if (error) { 
    console.error("Erreur ajout avis:", error); 
    toast("Erreur lors de l'envoi. Réessaie."); 
    return null; 
  }
  return data[0];
}

async function supprimerAvisProduit(prodId, avisId) {
  const { error } = await supabaseClient
    .from('avis')
    .delete()
    .eq('id', avisId);
    
  if (error) {
    console.error("Erreur suppression avis:", error);
    toast("Erreur lors de la suppression.");
  }
}

/* =========================================================
   CARTE PRODUIT
   ========================================================= */
function carteHTML(p){
  // On récupère la 1ère image du tableau (ou on met l'image par défaut)
  const imagePrincipale = (p.images && p.images.length > 0) ? p.images[0] : (p.img || FALLBACK);

  return `
  <article class="pcard" data-id="${p.id}">
    <div class="pcard-img">
      ${p.badge ? `<span class="tag">${p.badge}</span>` : ""}
      <img src="${imagePrincipale}" alt="${p.nom}" loading="lazy"
           onerror="this.src='${FALLBACK}'">
      ${p.video ? `<button type="button" class="media-btn" title="Voir la vidéo">🎬 Vidéo</button>` : ""}
    </div>
    <div class="pcard-body">
      <h3><span class="lbl">Nom :</span> ${p.nom}</h3>
      <p class="desc">${p.desc}</p>
      <div class="sizes">
        ${p.tailles.map((t,i) =>
          `<button type="button" class="size${i===0?" sel":""}" data-taille="${t}">${t}</button>`
        ).join("")}
      </div>
      <div class="price"><span class="lbl">Prix :</span> ${fmt(p.prix)}</div>
      <button type="button" class="add" data-add>🛒 Ajouter au panier</button>

      <button type="button" class="avis-btn" data-avis-toggle aria-expanded="false">
        <span class="avis-btn-txt">💬 Donner mon avis</span>
        <span class="avis-btn-chevron">▾</span>
      </button>

      <div class="avis-panel" data-avis-panel hidden>
        <div class="avis-list" data-avis-list>
          <div class="avis-mini-sum"><span class="avis-mini-vide">Chargement des avis...</span></div>
        </div>
        <form class="avis-form-mini" data-avis-form autocomplete="off">
          <p class="avis-form-title">✍️ Laisser mon avis sur cet article</p>
          <div class="etoiles-input-mini" data-etoiles></div>
          <input type="text" name="nom" placeholder="Ton nom *" required maxlength="30">
          <textarea name="texte" placeholder="Ton commentaire sur cet article… *" required maxlength="200"></textarea>
          <button type="submit" class="avis-submit">Publier mon avis</button>
        </form>
      </div>
    </div>
  </article>`;
}

/* Met à jour le texte du bouton + la liste des avis depuis Supabase */
async function rafraichirPanneauAvis(card){
  const listBox = card.querySelector("[data-avis-list]");
  const btnTxt  = card.querySelector(".avis-btn-txt");
  if(!listBox) return;

  const liste = await avisDuProduit(card.dataset.id);
  const nb = liste.length;
  const moy = nb ? liste.reduce((s,a) => s + (+a.note || 0), 0) / nb : 0;

  if(btnTxt){
    btnTxt.textContent = nb
      ? `💬 Avis clients (${nb}) · ${etoiles(Math.round(moy))}`
      : `💬 Donner mon avis`;
  }

  listBox.innerHTML = `
    <div class="avis-mini-sum">
      ${nb
        ? `<span class="stars">${etoiles(Math.round(moy))}</span>
           <span class="avis-mini-num">${moy.toFixed(1)}/5 · ${nb} avis</span>`
        : `<span class="avis-mini-vide">Aucun avis pour l'instant — sois la 1<sup>re</sup> 💖</span>`}
    </div>
    ${liste.map(a => `
      <div class="avis-mini-item">
        <div class="avis-mini-head">
          <span class="avis-mini-stars">${etoiles(+a.note || 0)}</span>
          <button type="button" class="avis-mini-del"
                  data-avis-prod-del="${a.id}" title="Supprimer">🗑️</button>
        </div>
        <p class="avis-mini-txt">« ${escapeHTML(a.texte)} »</p>
        <div class="avis-mini-meta">${escapeHTML(a.nom)} · ${formatDate(a.date)}</div>
      </div>`).join("")}
  `;
}

/* Initialise le formulaire d'ajout d'avis */
async function initAvisCard(card){
  const form = card.querySelector("[data-avis-form]");
  const starBox = card.querySelector("[data-etoiles]");
  if(!form || !starBox) return;

  if(!starBox.dataset.init){
    starBox.dataset.init = "1";
    starBox.dataset.note = "5";
    starBox.innerHTML = [1,2,3,4,5].map(n =>
      `<button type="button" class="etoile-mini on" data-note="${n}"
               aria-label="${n} étoile${n>1?"s":""}">★</button>`
    ).join("");
  }

  if(!form.dataset.init){
    form.dataset.init = "1";
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const card = form.closest(".pcard");
      const sBox = form.querySelector("[data-etoiles]");
      const note = +sBox.dataset.note || 5;
      const nom   = form.querySelector('[name="nom"]').value.trim();
      const texte = form.querySelector('[name="texte"]').value.trim();
      if(!nom || !texte){ toast("Remplis ton nom et ton commentaire"); return; }

      const submitBtn = form.querySelector(".avis-submit");
      submitBtn.disabled = true;
      submitBtn.textContent = "Envoi...";

      const succes = await ajouterAvisProduit(card.dataset.id, { nom, note, texte });

      submitBtn.disabled = false;
      submitBtn.textContent = "Publier mon avis";

      if(succes) {
        form.querySelector('[name="nom"]').value = "";
        form.querySelector('[name="texte"]').value = "";
        sBox.dataset.note = "5";
        sBox.querySelectorAll(".etoile-mini").forEach(s => s.classList.add("on"));

        await rafraichirPanneauAvis(card);
        toast("✓ Merci pour ton avis !");
      }
    });
  }

  await rafraichirPanneauAvis(card);
}

function monterGrille(el, liste){
  el.innerHTML = liste.length
    ? liste.map(carteHTML).join("")
    : `<p class="vide-msg">Aucun article ne correspond à ta recherche 😕</p>`;
  if(!el._lie){
    el.addEventListener("click", gererClicCarte);
    el._lie = true;
  }
  el.querySelectorAll(".pcard").forEach(initAvisCard);
}

/* =========================================================
   CLICS DANS LES CARTES
   ========================================================= */
async function gererClicCarte(e){
  // 1. Choix de taille
  const tailleBtn = e.target.closest(".size");
  if(tailleBtn){
    tailleBtn.parentElement.querySelectorAll(".size").forEach(b => b.classList.remove("sel"));
    tailleBtn.classList.add("sel");
    return;
  }
  // 2. Ajout au panier
  const addBtn = e.target.closest("[data-add]");
  if(addBtn){
    const carte = addBtn.closest(".pcard");
    const sel = carte.querySelector(".size.sel");
    if(!sel) return toast("Choisis d'abord une taille");
    ajouterAuPanier(carte.dataset.id, sel.dataset.taille);
    return;
  }
  // 3. Clic sur une étoile du formulaire
  const star = e.target.closest(".etoile-mini");
  if(star){
    const group = star.parentElement;
    const n = +star.dataset.note;
    group.dataset.note = n;
    group.querySelectorAll(".etoile-mini").forEach(s => {
      s.classList.toggle("on", +s.dataset.note <= n);
    });
    return;
  }
  // 4. Suppression d'un avis
  const delBtn = e.target.closest("[data-avis-prod-del]");
  if(delBtn){
    e.preventDefault();
    if(!confirm("Supprimer cet avis ?")) return;
    const card = delBtn.closest(".pcard");
    delBtn.disabled = true; 
    await supprimerAvisProduit(card.dataset.id, delBtn.dataset.avisProdDel);
    await rafraichirPanneauAvis(card);
    toast("Avis supprimé");
    return;
  }
  // 5. Ouverture / fermeture du panneau avis
  const toggle = e.target.closest("[data-avis-toggle]");
  if(toggle){
    const card  = toggle.closest(".pcard");
    const panel = card.querySelector("[data-avis-panel]");
    const open  = panel.hidden;
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    const chev = toggle.querySelector(".avis-btn-chevron");
    if(chev) chev.textContent = open ? "▴" : "▾";
    if(open) await rafraichirPanneauAvis(card);
    return;
  }
  // 6. Visionneuse photo + vidéo (clic sur l'image)
  const cible = e.target.closest(".pcard-img img, .media-btn");
  if(cible){
    const carte = cible.closest(".pcard");
    const produit = PRODUITS.find(x => x.id === carte.dataset.id);
    // On ouvre la modal si le produit a soit une vidéo, soit plusieurs images
    if(produit) ouvrirMedia(produit);
  }
}

/* =========================================================
   VISIONNEUSE PHOTO + VIDÉO (MODAL)
   ========================================================= */
function ouvrirMedia(produit){
  let modal = document.getElementById("media-modal");
  if(!modal){
    modal = document.createElement("div");
    modal.id = "media-modal";
    modal.className = "media-modal";
    modal.innerHTML = `
      <div class="media-inner">
        <button class="media-close" aria-label="Fermer">✕</button>
        <div id="media-content"></div>
      </div>`;
    document.body.appendChild(modal);
    modal.addEventListener("click", e => {
      if(e.target === modal || e.target.closest(".media-close")) fermerMedia();
    });
    document.addEventListener("keydown", e => {
      if(e.key === "Escape") fermerMedia();
    });
  }

  // Gestion des images (Tableau ou image unique)
  const listeImages = produit.images || [produit.img || FALLBACK];
  const premiereImage = listeImages[0];

  const content = modal.querySelector("#media-content");
  
  content.innerHTML = `
    <h3>${produit.nom}</h3>
    <p class="media-price">${fmt(produit.prix)}</p>
    <p class="media-label">📸 Photos</p>
    
    <div class="media-photo">
      <img id="grande-photo" src="${premiereImage}" alt="${produit.nom}" onerror="this.src='${FALLBACK}'">
    </div>
    
    <!-- Affichage des miniatures s'il y a plusieurs photos -->
    ${listeImages.length > 1 ? `
      <div class="media-thumbnails">
        ${listeImages.map((img, index) => `
          <img src="${img}" class="thumb ${index === 0 ? 'active' : ''}" 
               onclick="changerPhoto(this, '${img}')" alt="Photo ${index + 1}" 
               onerror="this.src='${FALLBACK}'">
        `).join('')}
      </div>
    ` : ""}

    ${produit.video ? `
      <p class="media-label" style="margin-top:16px">🎬 Vidéo</p>
      <div class="media-video">
        <video src="${produit.video}" controls playsinline preload="metadata"></video>
        <p class="media-err" style="display:none">Vidéo indisponible pour le moment.</p>
      </div>` : ""}`;

  const video = content.querySelector("video");
  if(video){
    video.addEventListener("error", () => {
      video.style.display = "none";
      const err = content.querySelector(".media-err");
      if(err) err.style.display = "block";
    });
  }
  
  modal.classList.add("open");
  document.body.style.overflow = "hidden";
}

function fermerMedia(){
  const modal = document.getElementById("media-modal");
  if(modal){ modal.classList.remove("open"); document.body.style.overflow = ""; }
}

// Fonction globale pour changer la grande photo au clic sur une miniature
window.changerPhoto = function(elementMiniature, nouvelleSource) {
  document.getElementById('grande-photo').src = nouvelleSource;
  const parent = elementMiniature.parentElement;
  parent.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
  elementMiniature.classList.add('active');
};

/* =========================================================
   AVIS GÉNÉRAUX (Page d'accueil - localStorage)
   ========================================================= */
const CLE_AVIS = "tf_avis_v1";
const AVIS_DEFAUT = [
  { id:"seed1", nom:"Aïcha", lieu:"Agoè, Lomé", note:5,
    texte:"J'ai commandé mardi, reçu mercredi. La robe est encore plus belle en vrai !",
    date:"2026-02-10" },
  { id:"seed2", nom:"Sandrine", lieu:"Bè, Lomé", note:5,
    texte:"Chaussures très confortables et conformes aux photos. Je recommande TopFortune.",
    date:"2026-02-08" },
  { id:"seed3", nom:"Afi", lieu:"Tokoin, Lomé", note:5,
    texte:"Service rapide sur WhatsApp, livraison au rendez-vous. Très professionnelle.",
    date:"2026-02-05" }
];

function lireAvis(){
  try {
    const raw = localStorage.getItem(CLE_AVIS);
    if(!raw) return [...AVIS_DEFAUT];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [...AVIS_DEFAUT];
  } catch(e){ return [...AVIS_DEFAUT]; }
}
function ecrireAvis(liste){
  try { localStorage.setItem(CLE_AVIS, JSON.stringify(liste)); } catch(e){}
  renderAvis();
}
function ajouterAvis(avis){
  const liste = lireAvis();
  liste.unshift(avis);
  ecrireAvis(liste);
  toast("✓ Merci pour ton avis !");
}
function supprimerAvis(id){
  if(!confirm("Supprimer cet avis ?")) return;
  ecrireAvis(lireAvis().filter(a => a.id !== id));
  toast("Avis supprimé");
}

function renderAvis(){
  const box = document.getElementById("avis-liste");
  if(!box) return;
  const liste = lireAvis();
  const moy = liste.length
    ? liste.reduce((s,a) => s + (+a.note || 0), 0) / liste.length
    : 0;
  const resume = document.getElementById("avis-resume");
  if(resume){
    resume.innerHTML = `
      <div class="avis-moy">
        <span class="avis-moy-num">${moy.toFixed(1)}</span>
        <div>
          <div class="avis-moy-stars">${etoiles(Math.round(moy))}</div>
          <small>${liste.length} avis client${liste.length > 1 ? "s" : ""}</small>
        </div>
      </div>`;
  }
  box.innerHTML = liste.length
    ? liste.map(a => `
        <div class="avis" data-avis-id="${a.id}">
          <div class="avis-head">
            <div class="stars">${etoiles(+a.note || 0)}</div>
            <button class="avis-del" data-avis-del="${a.id}"
                    title="Supprimer cet avis">🗑️</button>
          </div>
          <p>« ${escapeHTML(a.texte)} »</p>
          <div class="avis-client">
            <div class="avatar">${(a.nom || "?").charAt(0).toUpperCase()}</div>
            <div>
              <h5>${escapeHTML(a.nom)}</h5>
              <span>${escapeHTML(a.lieu || "Lomé")} · ${formatDate(a.date)}</span>
            </div>
          </div>
        </div>`).join("")
    : `<p class="vide-msg">Sois la première à laisser un avis 💖</p>`;
}

function initFormulaireAvis(){
  const form = document.getElementById("avis-form");
  if(!form) return;
  let noteChoisie = 5;
  const box = form.querySelector(".etoiles-input");
  function peindre(max){
    box.querySelectorAll(".etoile").forEach(el => {
      el.classList.toggle("on", +el.dataset.note <= noteChoisie);
      el.classList.toggle("hover", max && +el.dataset.note <= max);
    });
  }
  box.innerHTML = [1,2,3,4,5].map(n =>
    `<button type="button" class="etoile${n <= noteChoisie ? " on" : ""}"
             data-note="${n}" aria-label="${n} étoile${n>1?"s":""}">★</button>`
  ).join("");
  box.addEventListener("click", e => {
    const b = e.target.closest(".etoile"); if(!b) return;
    noteChoisie = +b.dataset.note; peindre(0);
  });
  box.addEventListener("mouseover", e => {
    const b = e.target.closest(".etoile"); if(!b) return;
    peindre(+b.dataset.note);
  });
  box.addEventListener("mouseleave", () => peindre(0));

  form.addEventListener("submit", e => {
    e.preventDefault();
    const nom   = form.querySelector('[name="nom"]').value.trim();
    const lieu  = form.querySelector('[name="lieu"]').value.trim();
    const texte = form.querySelector('[name="texte"]').value.trim();
    if(!nom || !texte){ toast("Merci de remplir ton nom et ton commentaire"); return; }
    ajouterAvis({
      id: "u" + Date.now(), nom, lieu: lieu || "Lomé",
      note: noteChoisie, texte, date: new Date().toISOString()
    });
    form.reset(); noteChoisie = 5; peindre(0);
  });
}

document.addEventListener("click", e => {
  const del = e.target.closest("[data-avis-del]");
  if(del) supprimerAvis(del.dataset.avisDel);
});

/* =========================================================
   CATALOGUE
   ========================================================= */
function initCatalogue(cat){
  const barre   = document.getElementById("filtres");
  const grille  = document.getElementById("grille");
  const compter = document.getElementById("compteur");
  if(!barre || !grille) return;
  const tous = PRODUITS.filter(p => p.cat === cat);
  const tailles = [...new Set(tous.flatMap(p => p.tailles))];
  const etat = { q:"", prix:"tous", taille:"toutes" };

  barre.innerHTML = `
    <div class="search-box">
      <span>🔍</span>
      <input type="search" id="recherche"
             placeholder="Rechercher ${cat === "robes" ? "une robe" : "une chaussure"}...">
    </div>
    <div class="chips" data-groupe="prix">
      <button class="chip on" data-prix="tous">Tous les prix</button>
      <button class="chip" data-prix="bas">Moins de 20 000</button>
      <button class="chip" data-prix="moyen">20 000 – 30 000</button>
      <button class="chip" data-prix="haut">Plus de 30 000</button>
    </div>
    <div class="chips" data-groupe="taille">
      <button class="chip on" data-taille="toutes">Toutes les tailles</button>
      ${tailles.map(t => `<button class="chip" data-taille="${t}">${t}</button>`).join("")}
    </div>`;

  barre.querySelector("#recherche").addEventListener("input", e => {
    etat.q = e.target.value.toLowerCase().trim(); appliquer();
  });
  barre.addEventListener("click", e => {
    const chip = e.target.closest(".chip"); if(!chip) return;
    const groupe = chip.closest("[data-groupe]").dataset.groupe;
    chip.parentElement.querySelectorAll(".chip").forEach(c => c.classList.remove("on"));
    chip.classList.add("on");
    if(groupe === "prix")   etat.prix   = chip.dataset.prix;
    if(groupe === "taille") etat.taille = chip.dataset.taille;
    appliquer();
  });
  function passePrix(p){
    if(etat.prix === "bas")   return p.prix < 20000;
    if(etat.prix === "moyen") return p.prix >= 20000 && p.prix <= 30000;
    if(etat.prix === "haut")  return p.prix > 30000;
    return true;
  }
  function appliquer(){
    const liste = tous.filter(p =>
      (etat.q === "" || p.nom.toLowerCase().includes(etat.q) || p.desc.toLowerCase().includes(etat.q)) &&
      passePrix(p) &&
      (etat.taille === "toutes" || p.tailles.includes(etat.taille))
    );
    monterGrille(grille, liste);
    if(compter) compter.textContent = `${liste.length} article${liste.length > 1 ? "s" : ""}`;
  }
  appliquer();
}

/* =========================================================
   PANIER — rendu
   ========================================================= */
function renderPanier(){
  const box   = document.getElementById("panier");
  const vide  = document.getElementById("panier-vide");
  const recap = document.getElementById("recap");
  if(!box) return;
  const panier = lirePanier();
  if(!panier.length){
    box.innerHTML = "";
    if(vide)  vide.style.display = "block";
    if(recap) recap.style.display = "none";
    return;
  }
  if(vide)  vide.style.display = "none";
  if(recap) recap.style.display = "block";
  box.innerHTML = panier.map(i => `
    <div class="ligne" data-key="${i.id}__${i.taille}">
      <img src="${i.img}" alt="${i.nom}" onerror="this.src='${FALLBACK}'">
      <div>
        <h4><span class="lbl">Nom :</span> ${i.nom}</h4>
        <p class="taille-txt">Taille : ${i.taille}</p>
        <span class="price"><span class="lbl">Prix :</span> ${fmt(i.prix)}</span>
      </div>
      <div class="qte">
        <button type="button" data-moins>−</button>
        <span>${i.qte}</span>
        <button type="button" data-plus>+</button>
      </div>
      <button type="button" class="del" data-del title="Retirer">🗑️</button>
    </div>`).join("");
  const total = panier.reduce((s,i) => s + i.prix * i.qte, 0);
  const st = document.getElementById("sous-total");
  const tt = document.getElementById("total");
  if(st) st.textContent = fmt(total);
  if(tt) tt.textContent = fmt(total);
}
document.addEventListener("click", e => {
  const ligne = e.target.closest(".ligne");
  if(!ligne || !ligne.dataset.key) return;
  const [id, taille] = ligne.dataset.key.split("__");
  if(e.target.closest("[data-plus]"))  modifierQte(id, taille, 1);
  if(e.target.closest("[data-moins]")) modifierQte(id, taille, -1);
  if(e.target.closest("[data-del]"))   supprimerLigne(id, taille);
});

/* =========================================================
   WHATSAPP
   ========================================================= */
function messageCommande(){
  const panier = lirePanier();
  let m = `Bonjour ${CONFIG.boutique} 👋\nJe souhaite passer commande :\n\n`;
  panier.forEach((i, n) => {
    m += `${n + 1}. ${i.nom} — Taille ${i.taille} × ${i.qte} = ${fmt(i.prix * i.qte)}\n`;
  });
  const total = panier.reduce((s,i) => s + i.prix * i.qte, 0);
  m += `\n*TOTAL : ${fmt(total)}*\n\nMerci de me confirmer la disponibilité 🙏`;
  return m;
}
function commanderWhatsApp(){
  if(!lirePanier().length) return toast("Ton panier est vide");
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(messageCommande())}`, "_blank");
}
function commanderDirect(nom, prix){
  const m = `Bonjour ${CONFIG.boutique} 👋\nJe suis intéressée par : *${nom}* (${fmt(prix)}).\nEst-il disponible ?`;
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(m)}`, "_blank");
}
function contactWhatsApp(){
  const m = `Bonjour ${CONFIG.boutique} 👋 J'aimerais avoir des informations.`;
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(m)}`, "_blank");
}

/* =========================================================
   INITIALISATION
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  majBadge();
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  if(burger) burger.addEventListener("click", () => nav.classList.toggle("open"));
  if(nav) nav.querySelectorAll("a").forEach(a =>
    a.addEventListener("click", () => nav.classList.remove("open")));

  const page = document.body.dataset.page;
  if(page === "robes" || page === "chaussures") initCatalogue(page);

  const vedette = document.getElementById("vedettes");
  if(vedette) monterGrille(vedette, ["r1","c1","r2","c4"].map(id => PRODUITS.find(p => p.id === id)));

  if(document.getElementById("panier")) renderPanier();

  if(document.getElementById("avis-liste")){
    renderAvis();
    initFormulaireAvis();
  }
});