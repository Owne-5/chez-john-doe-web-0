// La sauvegarde du panier dans le navigateur (localStorage).

const CLE = "chez-john-doe:panier";

// ---------------------------------------------------------------------------
// US-13 : sauvegarderPanier(lignes)
//   Enregistre le tableau des lignes : localStorage.setItem(CLE, JSON.stringify(lignes)).
//
// export function sauvegarderPanier(lignes) { … }

export function sauvegarderPanier(lignes) {
  localStorage.setItem(CLE, JSON.stringify(lignes));
}

// US-13 : chargerPanier()
//   Relit les lignes enregistrées et les renvoie.
//   S'il n'y a rien, ou si le contenu est illisible (JSON.parse lève une erreur),
//   renvoie un tableau vide : utilisez try / catch et ??.
//
// export function chargerPanier() { … }

export function chargerPanier() {
  try {
    const lignes = JSON.parse(localStorage.getItem(CLE)) ?? [];
    if (!Array.isArray(lignes)) return [];
    return lignes.filter(
      (ligne) =>
        typeof ligne?.id === "string" &&
        typeof ligne.nom === "string" &&
        Number.isFinite(ligne.prix) &&
        Number.isInteger(ligne.quantite) &&
        ligne.quantite > 0,
    );
  } catch {
    return []; // contenu illisible (par exemple "abc") : panier vide
  }
}

// (Cette ligne évite l'avertissement « CLE est inutilisée » tant que l'US-13 n'est pas faite :
//  supprimez-la quand vous écrivez les fonctions.)
export { CLE };
