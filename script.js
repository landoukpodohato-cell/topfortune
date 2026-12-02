/* =========================================================
   ⚙️  CONFIGURATION — À MODIFIER
   ========================================================= */
const CONFIG = {
  whatsapp: "22898327019",   // ⚠️ TON NUMÉRO : 228 = Togo, sans le + ni espaces
  boutique: "TopFortune"
};

/* =========================================================
   👗 PRODUITS — MODIFIE ICI (nom, prix, tailles, photos)
   ========================================================= */
const PRODUITS = [
  /* ---------- ROBES ---------- */
  { id:"r1", cat:"robes", nom:"Robe Chic Rose", desc:"Parfaite pour les soirées",
    prix:5000, tailles:["S","M","L","XL"], badge:"Nouveau",
    img:"robe1.jpg" },

  { id:"r2", cat:"robes", nom:"Robe Élégante Dorée", desc:"Pour briller à un mariage",
    prix:10000, tailles:["S","M","L"], badge:"Populaire",
    img:"robe2.jpg" },

  { id:"r3", cat:"robes", nom:"Robe Simple & Classe", desc:"Pour tous les jours",
    prix:20000, tailles:["S","M","L","XL"],
    img:"robe3.jpg" },

  { id:"r4", cat:"robes", nom:"Robe Wax Premium", desc:"Tissu wax, très confortable",
    prix:35000, tailles:["M","L","XL"], badge:"Édition limitée",
    img:"robe4.jpg" },

  /* ---------- CHAUSSURES ---------- */
  { id:"c1", cat:"chaussures", nom:"Talons Roses", desc:"Confortables et chics",
    prix:5000, tailles:["36","37","38","39","40"], badge:"Nouveau",
    img:"chaussure1.PNG" },

  { id:"c2", cat:"chaussures", nom:"Talons Noirs Classe", desc:"Pour toutes les tenues",
    prix:75000, tailles:["37","38","39","40","41"],
    img:"chaussure2.PNG" },

  { id:"c3", cat:"chaussures", nom:"Sandales Dorées", desc:"Pour l'été",
    prix:15000, tailles:["36","37","38","39"], badge:"Promo",
    img:"chaussure3.PNG" },

  { id:"c4", cat:"chaussures", nom:"Baskets Tendances", desc:"Confort au quotidien",
    prix:2000, tailles:["38","39","40","41"],
    img:"chaussure4.PNG" }
];

const FALLBACK = "https://via.placeholder.com/600x750/ffe4ee/b0004b?text=TopFortune";

/* =========================================================
   OUTILS
   ========================================================= */
const fmt = n => n.toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ") + " FCFA";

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
   PANIER (localStorage, avec mémoire de secours)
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
  if(ligne) ligne.qte++;
  else panier.push({ id, nom:p.nom, prix:p.prix, img:p.img, taille, qte:1 });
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
   CARTE PRODUIT
   ========================================================= */
function carteHTML(p){
  return `
  <article class="pcard" data-id="${p.id}">
    <div class="pcard-img">
      ${p.badge ? `<span class="tag">${p.badge}</span>` : ""}
      <img src="${p.img}" alt="${p.nom}" loading="lazy"
           onerror="this.src='${FALLBACK}'">
    </div>
    <div class="pcard-body">
      <h3>${p.nom}</h3>
      <p class="desc">${p.desc}</p>
      <div class="sizes">
        ${p.tailles.map((t,i) =>
          `<button type="button" class="size${i===0?" sel":""}" data-taille="${t}">${t}</button>`
        ).join("")}
      </div>
      <div class="price">${fmt(p.prix)}</div>
      <button type="button" class="add" data-add>🛒 Ajouter au panier</button>
    </div>
  </article>`;
}

function gererClicCarte(e){
  const tailleBtn = e.target.closest(".size");
  if(tailleBtn){
    tailleBtn.parentElement.querySelectorAll(".size")
      .forEach(b => b.classList.remove("sel"));
    tailleBtn.classList.add("sel");
    return;
  }
  const addBtn = e.target.closest("[data-add]");
  if(addBtn){
    const carte = addBtn.closest(".pcard");
    const sel = carte.querySelector(".size.sel");
    if(!sel) return toast("Choisis d'abord une taille");
    ajouterAuPanier(carte.dataset.id, sel.dataset.taille);
  }
}

function monterGrille(el, liste){
  el.innerHTML = liste.length
    ? liste.map(carteHTML).join("")
    : `<p class="vide-msg">Aucun article ne correspond à ta recherche 😕</p>`;
  if(!el._lie){
    el.addEventListener("click", gererClicCarte);
    el._lie = true;
  }
}

/* =========================================================
   CATALOGUE + FILTRES (robes.html / chaussures.html)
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
    etat.q = e.target.value.toLowerCase().trim();
    appliquer();
  });

  barre.addEventListener("click", e => {
    const chip = e.target.closest(".chip");
    if(!chip) return;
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
   PAGE PANIER
   ========================================================= */
function renderPanier(){
  const box   = document.getElementById("panier");
  const vide  = document.getElementById("panier-vide");
  const recap = document.getElementById("recap");
  if(!box) return;

  const panier = lirePanier();

  if(!panier.length){
    box.innerHTML = "";
    vide.style.display = "block";
    recap.style.display = "none";
    return;
  }
  vide.style.display = "none";
  recap.style.display = "block";

  box.innerHTML = panier.map(i => `
    <div class="ligne" data-key="${i.id}__${i.taille}">
      <img src="${i.img}" alt="${i.nom}" onerror="this.src='${FALLBACK}'">
      <div>
        <h4>${i.nom}</h4>
        <p class="taille-txt">Taille : ${i.taille}</p>
        <span class="price">${fmt(i.prix)}</span>
      </div>
      <div class="qte">
        <button type="button" data-moins>−</button>
        <span>${i.qte}</span>
        <button type="button" data-plus>+</button>
      </div>
      <button type="button" class="del" data-del title="Retirer">🗑️</button>
    </div>`).join("");

  const total = panier.reduce((s,i) => s + i.prix * i.qte, 0);
  document.getElementById("sous-total").textContent = fmt(total);
  document.getElementById("total").textContent = fmt(total);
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
   COMMANDE WHATSAPP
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

  // Menu mobile
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  if(burger) burger.addEventListener("click", () => nav.classList.toggle("open"));
  if(nav) nav.querySelectorAll("a").forEach(a =>
    a.addEventListener("click", () => nav.classList.remove("open")));

  // Catalogue
  const page = document.body.dataset.page;
  if(page === "robes" || page === "chaussures") initCatalogue(page);

  // Accueil : 4 nouveautés
  const vedette = document.getElementById("vedettes");
  if(vedette) monterGrille(vedette, ["r1","c1","r2","c4"].map(id => PRODUITS.find(p => p.id === id)));

  // Panier
  if(document.getElementById("panier")) renderPanier();
});