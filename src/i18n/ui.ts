// Interface text (not Elena's prose; that lives in src/data/text-blocks/).
// `satisfies` makes a key missing from any Language a typecheck error.
import type { Language, PageId } from "../lib/languages";

const fr = {
  "nav.label": "Sections",
  "lang.label": "Langue",
  "theme.toDark": "Passer au thème sombre",
  "theme.toLight": "Passer au thème clair",
  "nav.home": "Accueil",
  "section.articles": "Articles",
  "section.radio": "Radio",
  "section.tele": "Télé",
  "section.balados": "Balados",
  "section.web": "Web",
  "section.these": "Thèse",
  "section.art": "Art",
  "section.about": "À propos",
  comingSoon: "En cours d'ajout.",
  "radio.noAppearances": "Rien pour l'instant.",
  "radio.listenHere": "Écouter ici",
  "radio.visitSite": "Visiter le site de {station}",
  "art.substack": "Substack",
  "art.modeleVivant": "Modèle vivant",
  "art.noPhotosYet": "Les photos s'en viennent.",
  "portrait.heading": "Portrait",
  "collaborations.heading": "Collaborations",
  "these.terrain": "Terrain",
  "these.cadre": "Cadre",
  "these.livrable": "Livrable",
  "these.soutenance": "Soutenance",
  "contact.heading": "Contact",
  "contact.email": "Courriel\u00a0:",
  "root.choose": "Choisir une langue",
  seeAll: "Tout voir",
  readMore: "Lire la suite",
  "filter.label": "Filtrer par média",
  "filter.all": "Tous",
  "menu.open": "Ouvrir le menu",
  "menu.close": "Fermer le menu",
  "card.externalSite": "(site {outlet}, nouvel onglet)",
  "section.articles.description":
    "Les articles d'Elena Meyer, publiés dans Le Devoir, à Radio-Canada et ailleurs.",
  "section.radio.description": "Le travail radio d'Elena Meyer.",
  "section.tele.description": "Les reportages télé d'Elena Meyer.",
  "section.balados.description": "Les balados d'Elena Meyer, animatrice et productrice.",
  "section.these.description": "La recherche de maîtrise en journalisme d'Elena Meyer à Concordia.",
  "section.web.description": "Les contenus web d'Elena Meyer.",
  "section.art.description": "Les portraits, poèmes et textes Substack d'Elena Meyer.",
  "section.about.description": "Elena Meyer, journaliste : son parcours et ses collaborations.",
} as const;

type UiKey = keyof typeof fr;

export const ui = {
  fr,
  en: {
    "nav.label": "Sections",
    "lang.label": "Language",
    "theme.toDark": "Switch to dark theme",
    "theme.toLight": "Switch to light theme",
    "nav.home": "Home",
    "section.articles": "Articles",
    "section.radio": "Radio",
    "section.tele": "TV",
    "section.balados": "Podcasts",
    "section.web": "Web",
    "section.these": "Thesis",
    "section.art": "Art",
    "section.about": "About",
    comingSoon: "Coming soon.",
    "radio.noAppearances": "Nothing yet.",
    "radio.listenHere": "Listen here",
    "radio.visitSite": "Visit {station}'s site",
    "art.substack": "Substack",
    "art.modeleVivant": "Life model",
    "art.noPhotosYet": "Photos are coming.",
    "portrait.heading": "Portrait",
    "collaborations.heading": "Collaborations",
    "these.terrain": "Field",
    "these.cadre": "Framework",
    "these.livrable": "Deliverable",
    "these.soutenance": "Defence",
    "contact.heading": "Contact",
    "contact.email": "Email:",
    "root.choose": "Choose a language",
    seeAll: "See all",
    readMore: "Read more",
    "filter.label": "Filter by outlet",
    "filter.all": "All",
    "menu.open": "Open menu",
    "menu.close": "Close menu",
    "card.externalSite": "({outlet} website, opens in a new tab)",
    "section.articles.description":
      "Elena Meyer's articles, published in Le Devoir, on Radio-Canada and elsewhere.",
    "section.radio.description": "Elena Meyer's radio work.",
    "section.tele.description": "Elena Meyer's TV reports.",
    "section.balados.description": "Podcasts hosted and produced by Elena Meyer.",
    "section.these.description": "Elena Meyer's M.A. journalism research at Concordia.",
    "section.web.description": "Elena Meyer's web work.",
    "section.art.description": "Elena Meyer's portraits, poems and Substack writing.",
    "section.about.description": "Elena Meyer, journalist: her background and collaborations.",
  },
  it: {
    "nav.label": "Sezioni",
    "lang.label": "Lingua",
    "theme.toDark": "Passa al tema scuro",
    "theme.toLight": "Passa al tema chiaro",
    "nav.home": "Home",
    "section.articles": "Articoli",
    "section.radio": "Radio",
    "section.tele": "TV",
    "section.balados": "Podcast",
    "section.web": "Web",
    "section.these": "Tesi",
    "section.art": "Arte",
    "section.about": "Chi sono",
    comingSoon: "In arrivo.",
    "radio.noAppearances": "Ancora niente.",
    "radio.listenHere": "Ascolta qui",
    "art.substack": "Substack",
    "art.modeleVivant": "Modella dal vivo",
    "art.noPhotosYet": "Le foto arriveranno presto.",
    "radio.visitSite": "Visita il sito di {station}",
    "portrait.heading": "Ritratto",
    "collaborations.heading": "Collaborazioni",
    "these.terrain": "Campo",
    "these.cadre": "Quadro teorico",
    "these.livrable": "Prodotto finale",
    "these.soutenance": "Discussione",
    "contact.heading": "Contatti",
    "contact.email": "Email:",
    "root.choose": "Scegli una lingua",
    seeAll: "Vedi tutto",
    readMore: "Continua a leggere",
    "filter.label": "Filtra per testata",
    "filter.all": "Tutti",
    "menu.open": "Apri il menu",
    "menu.close": "Chiudi il menu",
    "card.externalSite": "(sito {outlet}, nuova scheda)",
    "section.articles.description":
      "Gli articoli di Elena Meyer, pubblicati su Le Devoir, Radio-Canada e altrove.",
    "section.radio.description": "Il lavoro radiofonico di Elena Meyer.",
    "section.tele.description": "I servizi televisivi di Elena Meyer.",
    "section.balados.description": "I podcast condotti e prodotti da Elena Meyer.",
    "section.these.description":
      "La ricerca magistrale in giornalismo di Elena Meyer alla Concordia.",
    "section.web.description": "I contenuti web di Elena Meyer.",
    "section.art.description": "I ritratti, le poesie e i testi Substack di Elena Meyer.",
    "section.about.description":
      "Elena Meyer, giornalista: il suo percorso e le sue collaborazioni.",
  },
} as const satisfies Record<Language, Record<UiKey, string>>;

export function t(lang: Language, key: UiKey): string {
  return ui[lang][key];
}

export function sectionDescription(lang: Language, section: PageId): string {
  return ui[lang][`section.${section}.description`];
}

export function sectionName(lang: Language, section: PageId): string {
  return ui[lang][`section.${section}`];
}

// Each Language's name in that Language, for the switcher.
export const LANGUAGE_NAMES: Record<Language, string> = {
  fr: "Français",
  en: "English",
  it: "Italiano",
};
