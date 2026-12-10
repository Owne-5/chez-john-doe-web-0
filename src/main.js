// Le point d'entrée de l'application : il relie les données (api, metier) et l'affichage (ui).
// Chaque membre du groupe complète la partie de sa user story.
// Conseil : faites un « git pull » avant de modifier ce fichier, pour limiter les conflits.

import "./style.css";

import { API, ErreurHttp, obtenirJSON, envoyerJSON } from "./api/client.js";
import { listerCategories, filtrerParCategorie, trierPlats } from "./metier/carte.js";
// Décommentez les imports au fur et à mesure des user stories :
// import { API, obtenirJSON, envoyerJSON, ErreurHttp } from "./api/client.js";
// import { plats } from "../donnees/menu.js";
import {afficherChargement, afficherErreur, afficherPlats, effacerEtat, remplirCategories } from "./ui/carte.js";
import { plats } from "../donnees/menu.js";
// import { listerCategories, filtrerParCategorie, trierPlats } from "./metier/carte.js";
// import { creerPanier } from "./metier/panier.js";
// import { sauvegarderPanier, chargerPanier } from "./metier/stockage.js";
import * as uiCarte from "./ui/carte.js";
// import * as uiPanier from "./ui/panier.js";

// ➕ Ajout panier (US-11, US-12, US-13) : imports
import { creerPanier } from "./metier/panier.js";
import { sauvegarderPanier, chargerPanier } from "./metier/stockage.js";
import * as uiPanier from "./ui/panier.js";

// ---------------------------------------------------------------------------
// L'état de l'application
// ---------------------------------------------------------------------------
// let plats = [];              // la carte complète, telle que reçue du serveur
 const stocks = new Map();      // id → quantité (US-08)
// const panier = creerPanier(); // US-11 ; US-13 : creerPanier(chargerPanier())

// ➕ Ajout panier (US-11 + US-13) : le panier est relu depuis localStorage au démarrage
const panier = creerPanier(chargerPanier());

// ---------------------------------------------------------------------------
// US-04 et US-05 : charger la carte
// ---------------------------------------------------------------------------
async function chargerCarte() {
  try {
    afficherChargement();           //(US-08 : sans await, la carte s'affiche tout de suite)
    const listePlats = await obtenirJSON(`${API}/plats`);
    afficherPlats(listePlats, stocks);
    const categorie = listerCategories(listePlats);
    remplirCategories(categorie);
    chargerStocks();   
  } catch (erreur) {
    afficherErreur(erreur.message, chargerCarte);
  } finally {
    effacerEtat();
  }
}

// ---------------------------------------------------------------------------
// US-06 et US-07 : réafficher selon le filtre et le tri choisis
// ---------------------------------------------------------------------------
function rafraichirCarte() {
  const categorie = uiCarte.selectCategorie.value;
  const critere = uiCarte.selectTri.value;
  const filtre = filtrerParCategorie(plats, categorie);
  const tri = trierPlats(filtre, critere)
  afficherPlats(tri, stocks);
}

uiCarte.selectCategorie.addEventListener("change", rafraichirCarte);
uiCarte.selectTri.addEventListener("change", rafraichirCarte);

// ---------------------------------------------------------------------------
// US-08 : charger les stocks de tous les plats en même temps
// ---------------------------------------------------------------------------
async function chargerStocks() {
  const resultats = await Promise.allSettled(plats.map((p) => obtenirJSON(`${API}/stock/${p.id}`)));
//   …remplir stocks avec les résultats "fulfilled", puis rafraichirCarte()
  for (const resultat of resultats){
    if (resultat.status==="fulfilled"){
      const {platId, quantite} = resultat.value
      stocks.set(platId, quantite)
    }
  }
  rafraichirCarte()
}
// ---------------------------------------------------------------------------
// US-09 et US-10 : la recherche
// ---------------------------------------------------------------------------
let controleur = null;
uiCarte.champRecherche.addEventListener("input", async function recherche(){ 

  const texte = uiCarte.champRecherche.value.trim();
  
  if (controleur) {controleur.abort();}
  controleur = new AbortController();
 
  if (texte.length === 0){
      rafraichirCarte()
      uiCarte.zoneEtat.innerHTML = ""
  }
  if (texte.length >= 2) {
    try {
      const {resultats}  = await obtenirJSON(`${API}/recherche?q=${encodeURIComponent(texte)}`,{ signal: controleur.signal });
      const ids = new Set(resultats.map((p) => p.id));
      const platsTrouves = plats.filter((p) => ids.has(p.id));
      uiCarte.zoneEtat.innerHTML = ""
      afficherPlats(platsTrouves, stocks);
      if (ids.size === 0) {return afficherErreur("Aucun plat trouvé", recherche)
      } 
    }catch(erreur) {
      if(erreur.name !== "AbortError"){
        uiCarte.liste.innerHTML = ""
        afficherErreur(erreur.message, recherche)
      }   
    }   
  } 

 });

// ---------------------------------------------------------------------------
// US-11 : le bouton « Ajouter » de chaque plat
//   Un seul écouteur sur la liste (délégation) : on retrouve le bouton cliqué avec
//   evenement.target.closest("button[data-id]")
// ---------------------------------------------------------------------------
// uiCarte.liste.addEventListener("click", (evenement) => { … });

// ➕ Ajout panier (US-11)
uiCarte.liste.addEventListener("click", (evenement) => {
  const bouton = evenement.target.closest("button[data-id]");
  if (!bouton) return;

  const plat = plats.find((p) => p.id === bouton.dataset.id);
  if (!plat) return;

  panier.ajouter(plat);
  console.log(panier.lignes()); // vérification provisoire (US-11)
  rafraichirPanier();
});

// ---------------------------------------------------------------------------
// US-12 : les boutons + / − / ✕ du panier (délégation, avec data-action)
// US-13 : sauvegarder après chaque changement
// ---------------------------------------------------------------------------
// function rafraichirPanier() { … }
// uiPanier.listeLignes.addEventListener("click", (evenement) => { … });

// ➕ Ajout panier (US-12 + US-13)
function rafraichirPanier() {
  sauvegarderPanier(panier.lignes()); // US-13
  uiPanier.afficherPanier(panier.lignes(), panier.total(), panier.nombreArticles());
}

uiPanier.listeLignes.addEventListener("click", (evenement) => {
  const bouton = evenement.target.closest("button[data-action]");
  if (!bouton) return;

  const { action, id } = bouton.dataset;
  if (action === "plus") panier.changerQuantite(id, 1);
  if (action === "moins") panier.changerQuantite(id, -1);
  if (action === "supprimer") panier.retirer(id);

  rafraichirPanier();
});

// ---------------------------------------------------------------------------
// US-14 et US-15 : envoyer la commande
// ---------------------------------------------------------------------------

uiPanier.formulaire.addEventListener("submit", async (evenement) => {
  evenement.preventDefault();

  const client = new FormData(uiPanier.formulaire).get("client").trim();
  const lignes = panier.lignes().map(({ id, quantite }) => ({
    platId: id,
    quantite,
  }));

  uiPanier.boutonCommander.disabled = true;
  uiPanier.zoneMessage.replaceChildren();
  uiPanier.zoneMessage.classList.remove("message--succes", "message--erreur");

  try {
    const commande = await envoyerJSON(`${API}/commandes`, { client, lignes });

    uiPanier.afficherMessage(
      `Commande n° ${commande.id} enregistrée`,
      "succes",
    );

    panier.vider();
    rafraichirPanier();
    uiPanier.formulaire.reset();
  } catch (erreur) {
    if (erreur instanceof ErreurHttp && erreur.statut === 400) {
      uiPanier.afficherMessage(
        erreur.message,
        "erreur",
        erreur.details ?? [],
      );
    } else {
      uiPanier.afficherMessage(
        "Le restaurant ne répond pas, réessayez plus tard.",
        "erreur",
      );
    }
  } finally {
    uiPanier.boutonCommander.disabled = false;
  }
});

// ---------------------------------------------------------------------------
// Démarrage
// ---------------------------------------------------------------------------
chargerCarte();
// rafraichirPanier();

// ➕ Ajout panier (US-12 + US-13) : affiche le panier restauré au démarrage
rafraichirPanier();
