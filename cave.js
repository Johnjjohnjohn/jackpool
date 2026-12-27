// Jackpool : la table du fond (table cachée).
// On la trouve en frappant trois fois sur le vieux Jack de l'accueil et en résolvant l'énigme de la semaine.
// Elle ouvre le vendredi et le samedi de 21 h à 1 h (heure de Paris).

const DAYS = [5, 6];             // vendredi, samedi (0 = dimanche)
const OPEN_H = 21, CLOSE_H = 1;  // 21 h, jusqu'à 1 h le lendemain
const HOUR = 3600000;

// Une énigme par semaine, chacune à son tour. words : toutes les réponses acceptées (sans accent ni article).
const RIDDLES = [
  { q: "J'ai des dents et je ne mords jamais. Sans moi, la porte reste muette.", words: ["cle", "clef", "cles", "clefs"] },
  { q: "Plus on m'enlève de matière, plus je grandis.", words: ["trou", "trous"] },
  { q: "Je te suis en plein jour, et je t'abandonne dans le noir.", words: ["ombre"] },
  { q: "Je n'ai pas de bouche, et je te réponds toujours avec tes propres mots.", words: ["echo"] },
  { q: "Donne-moi à manger, je grandis. Donne-moi à boire, je meurs.", words: ["feu", "flamme", "incendie"] },
  { q: "On me donne, et pourtant c'est à celui qui m'a donnée de me tenir.", words: ["parole", "promesse"] },
  { q: "Prononce mon nom, et tu m'as déjà brisé.", words: ["silence"] },
  { q: "À deux, je tiens encore. À trois, je n'existe plus.", words: ["secret"] },
  { q: "Nous sommes cinquante-deux, nous avons quatre familles, et nous passons nos nuits de main en main.", words: ["cartes", "carte", "jeu de cartes", "cartes a jouer"] },
  { q: "Je monte au plafond sans échelle et je pique les yeux sans épingle.", words: ["fumee"] },
  { q: "Je pleure en éclairant, et ma vie me fait rapetisser.", words: ["bougie", "chandelle", "cierge"] },
  { q: "Je vois tout le monde et je ne me souviens de personne.", words: ["miroir", "glace"] },
  { q: "J'ai deux faces et pas un seul visage à moi. Quand tu hésites, je tranche.", words: ["piece", "piece de monnaie", "monnaie", "jack"] },
  { q: "Je dors dans un lit et je cours sans jambes.", words: ["riviere", "fleuve", "ruisseau"] },
  { q: "J'ai des aiguilles et je n'ai jamais cousu.", words: ["montre", "horloge", "pendule", "reveil"] },
  { q: "J'entre par le trou de la serrure sans jamais ouvrir la porte.", words: ["lumiere", "courant d'air", "air", "vent"] },
];

// « La Clé ! » -> « cle »
const clean = (s) => String(s || "").slice(0, 60).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’`]/g, "'")
  .replace(/[^a-z' ]/g, " ").replace(/\s+/g, " ").trim().replace(/^(le |la |les |l'|un |une |des |du |mon |ma |mes )/, "").trim();

function create({ tzOffset, always = false }) {
  const local = (t) => new Date(t + tzOffset(t));
  // Semaine de Paris, du lundi au dimanche : numéro qui augmente de 1 chaque lundi à minuit
  const week = (t = Date.now()) => Math.floor((Math.floor((t + tzOffset(t)) / 86400000) + 3) / 7);
  const riddle = (t = Date.now()) => RIDDLES[week(t) % RIDDLES.length];
  const scheduled = (t) => {
    if (always) return true;
    const d = local(t), h = d.getUTCHours(), day = d.getUTCDay();
    return (h >= OPEN_H && DAYS.includes(day)) || (h < CLOSE_H && DAYS.includes((day + 6) % 7));
  };
  // Prochain changement (ouverture ou fermeture), à l'heure pile
  function nextChange(t = Date.now()) {
    const now = scheduled(t);
    let x = Math.floor(t / HOUR) * HOUR;
    for (let i = 0; i < 24 * 8; i++) { x += HOUR; if (scheduled(x) !== now) return x; }
    return 0;
  }
  const guess = (word, t = Date.now()) => riddle(t).words.includes(clean(word));
  return { week, riddle, scheduled, nextChange, guess };
}
module.exports = { create, clean, RIDDLES };
