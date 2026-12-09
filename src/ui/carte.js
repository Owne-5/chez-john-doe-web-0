// L'affichage de la carte : ce fichier construit le HTML des plats.

import { formaterPrix } from "../metier/carte";

// Les éléments de la page (voir index.html). (Fournis.)
export const liste = document.querySelector("#liste-plats");
export const zoneEtat = document.querySelector("#etat-carte");
export const champRecherche = document.querySelector("#recherche");
export const selectCategorie = document.querySelector("#filtre-categorie");
export const selectTri = document.querySelector("#tri");

// ---------------------------------------------------------------------------
// US-04 : afficherPlats(plats, stocks = new Map())
//   Vide la liste, puis ajoute un <li> par plat, sur ce modèle :
//
//     <li class="plat">
//       <h3 class="plat__nom">Garba</h3>
//       <span class="plat__categorie">plat</span>
//       <span class="plat__prix">1 000 FCFA</span>
//       <span class="plat__stock">…</span>                          (US-08)
//       <button data-id="P01">Ajouter</button>                     (US-11)
//     </li>
//
//   - Lisez chaque plat par destructuration : const { id, nom, categorie, prix } = plat;
//   - Utilisez formaterPrix (metier/carte.js).
//   - Si plats est vide : affichez « Aucun plat trouvé » (US-09).
//
//   US-08 : stocks est une Map id → quantite (ou undefined si le stock n'a pas pu être chargé).
//     quantite === 0     → texte « Épuisé », classe "plat--epuise" sur le <li>, bouton disabled
//     quantite inconnue  → texte « Stock inconnu »   (pensez à ??)
//     sinon              → texte « 12 disponibles »
//
export function afficherPlats(plats, stocks = new Map()) {
  liste.innerHTML = "";
  for (const plat of plats) {
    const { id, nom, categorie, prix } = plat;
    const li = document.createElement("li");
    li.classList.add("plat");
    const h3 = document.createElement("h3");
    h3.className = "plat__nom";
    h3.textContent = nom;

    const spanCategorie = document.createElement("span");
    spanCategorie.className = "plat__categorie";
    spanCategorie.textContent = categorie;

    const spanPrix = document.createElement("span");
    spanPrix.className = "plat__prix";
    spanPrix.textContent = formaterPrix(prix);

    const spanStock = document.createElement("span");
    spanStock.className = "plat__stock";
    const quantite = stocks.get(id);
    if (quantite === 0) {
      spanStock.textContent = "Épuisé";
      li.classList.add("plat--epuise");
    } else if (!stocks.has(id)) {
      spanStock.textContent = "";
    } else if (quantite === undefined) {
      spanStock.textContent = "Stock inconnu";
    } else {
      spanStock.textContent = `${quantite} disponibles`;
    }

    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.dataset.id = id;
    bouton.textContent = "Ajouter";
    bouton.disabled = quantite === 0;

    li.append(h3, spanCategorie, spanPrix, spanStock, bouton);

    // li.innerHTML = `
    //     <h3 class="plat__nom">${nom}</h3>
    //     <span class="plat__categorie">${categorie}</span>
    //     <span class="plat__prix">${formaterPrix(prix)}</span>
    //     <span class="plat__stock">…</span>
    //     <button data-id="${id}">Ajouter</button> 
    //     `;

    liste.appendChild(li);

  }
}

// ---------------------------------------------------------------------------
// US-05 : afficherChargement() / afficherErreur(message, reessayer) / effacerEtat()
//   - afficherChargement : écrit « Chargement… » dans zoneEtat.
//   - afficherErreur : écrit le message dans zoneEtat (ajoutez la classe "etat--erreur")
//     et un bouton « Réessayer » qui appelle la fonction reessayer au clic.
//   - effacerEtat : vide zoneEtat et retire la classe "etat--erreur".
//
export function afficherChargement() {
  zoneEtat.classList.remove("etat--erreur");
  const p = document.createElement("p");
  p.textContent = "Chargement…";
  zoneEtat.replaceChildren(p);
}

export function afficherErreur(message, reessayer) {
  zoneEtat.classList.add("etat--erreur");
  const div = document.createElement("div");
  div.innerHTML = `
        <p>${message}</p>
        <button>Réessayer</button>
    `;
  const bouton = div.querySelector("button");
  bouton.addEventListener("click", reessayer);
  zoneEtat.replaceChildren(div);
}

export function effacerEtat() {
  if (!zoneEtat.classList.contains("etat--erreur")) {
    zoneEtat.replaceChildren();
  }
}

// ---------------------------------------------------------------------------
// US-06 : remplirCategories(.)
//   Ajoute une <option value="…"> par catégorie dans selectCategorie
//   (l'option « Toutes les catégories » est déjà dans le HTML).
//
export function remplirCategories(categories) {
  for (const categorie of categories) {
    const option = document.createElement("option");
    option.setAttribute("value", `${categorie}`);
    option.innerHTML = categorie;
    selectCategorie.appendChild(option);
  }
}
