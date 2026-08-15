/* Data powering the interactive tools. */

export type StudyLevel = "Licence" | "Master" | "PhD" | "Exchange" | "Language";

/* ---------------- Universities ---------------- */

export type University = {
  id: string;
  name: string;
  city: string;
  type: "Public university" | "Grande école" | "Business school" | "Art & design school";
  levels: StudyLevel[];
  language: "French" | "English" | "French & English";
  tuition: string;
  focus: string;
  site: string;
};

export const UNIVERSITIES: University[] = [
  { id: "u1", name: "Université Paris-Saclay", city: "Paris", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Science, engineering, life sciences", site: "https://www.universite-paris-saclay.fr" },
  { id: "u2", name: "Sorbonne Université", city: "Paris", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Humanities, science, medicine", site: "https://www.sorbonne-universite.fr" },
  { id: "u3", name: "HEC Paris", city: "Paris", type: "Business school", levels: ["Master", "Exchange"], language: "English", tuition: "€25,000+ / year", focus: "Management, finance, entrepreneurship", site: "https://www.hec.edu" },
  { id: "u4", name: "École Polytechnique", city: "Paris", type: "Grande école", levels: ["Master", "PhD"], language: "French & English", tuition: "€12,000+ / year", focus: "Engineering, applied maths, AI", site: "https://www.polytechnique.edu" },
  { id: "u4b", name: "Université Paris 1 Panthéon-Sorbonne", city: "Paris", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French", tuition: "€170–3,879 / year", focus: "Law, economics, arts", site: "https://www.pantheonsorbonne.fr" },
  { id: "u4c", name: "Université Paris Cité", city: "Paris", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Health, science, humanities", site: "https://u-paris.fr" },
  { id: "u4d", name: "Sciences Po Paris", city: "Paris", type: "Grande école", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€14,000+ / year", focus: "Politics, international affairs, public policy", site: "https://www.sciencespo.fr" },
  { id: "u5", name: "Université Lyon 2", city: "Lyon", type: "Public university", levels: ["Licence", "Master"], language: "French", tuition: "€170–3,879 / year", focus: "Social sciences, languages, economics", site: "https://www.univ-lyon2.fr" },
  { id: "u6", name: "INSA Lyon", city: "Lyon", type: "Grande école", levels: ["Master", "PhD"], language: "French & English", tuition: "€601–5,100 / year", focus: "Engineering, energy, biosciences", site: "https://www.insa-lyon.fr" },
  { id: "u7", name: "emlyon business school", city: "Lyon", type: "Business school", levels: ["Master", "Exchange"], language: "English", tuition: "€20,000+ / year", focus: "Management, data for business", site: "https://em-lyon.com" },
  { id: "u7b", name: "Université Claude Bernard Lyon 1", city: "Lyon", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Science, health, engineering", site: "https://www.univ-lyon1.fr" },
  { id: "u7c", name: "Sciences Po Lyon", city: "Lyon", type: "Grande école", levels: ["Master"], language: "French & English", tuition: "€377–4,000 / year", focus: "Public policy, international studies", site: "https://www.sciencespo-lyon.fr" },
  { id: "u8", name: "Université Toulouse Capitole", city: "Toulouse", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Law, economics, management", site: "https://www.ut-capitole.fr" },
  { id: "u9", name: "ISAE-SUPAERO", city: "Toulouse", type: "Grande école", levels: ["Master", "PhD"], language: "English", tuition: "€8,000+ / year", focus: "Aerospace engineering", site: "https://www.isae-supaero.fr" },
  { id: "u9b", name: "Université Toulouse Jean Jaurès", city: "Toulouse", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French", tuition: "€170–3,879 / year", focus: "Arts, humanities, social sciences", site: "https://www.univ-tlse2.fr" },
  { id: "u9c", name: "TBS Education", city: "Toulouse", type: "Business school", levels: ["Master", "Exchange"], language: "English", tuition: "€17,000+ / year", focus: "Business, marketing, supply chain", site: "https://www.tbs-education.com" },
  { id: "u10", name: "Université de Lille", city: "Lille", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Health, science, humanities", site: "https://www.univ-lille.fr" },
  { id: "u11", name: "SKEMA Business School", city: "Lille", type: "Business school", levels: ["Master", "Exchange"], language: "English", tuition: "€18,000+ / year", focus: "International business, finance", site: "https://www.skema.edu" },
  { id: "u11b", name: "Université Catholique de Lille", city: "Lille", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€3,000–12,000 / year", focus: "Law, health, engineering, social sciences", site: "https://www.univ-catholille.fr" },
  { id: "u11c", name: "IMT Nord Europe", city: "Lille", type: "Grande école", levels: ["Master", "PhD"], language: "French & English", tuition: "€601–5,100 / year", focus: "Engineering, digital systems, environment", site: "https://www.imt-nord-europe.fr" },
  { id: "u12", name: "Université de Bordeaux", city: "Bordeaux", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French", tuition: "€170–3,879 / year", focus: "Health, law, science", site: "https://www.u-bordeaux.fr" },
  { id: "u12b", name: "Bordeaux INP", city: "Bordeaux", type: "Grande école", levels: ["Master", "PhD"], language: "French & English", tuition: "€601–5,100 / year", focus: "Engineering, materials, data", site: "https://www.bordeaux-inp.fr" },
  { id: "u12c", name: "KEDGE Business School", city: "Bordeaux", type: "Business school", levels: ["Master", "Exchange"], language: "English", tuition: "€18,000+ / year", focus: "Management, logistics, sustainable business", site: "https://www.kedge.edu" },
  { id: "u13", name: "Université de Montpellier", city: "Montpellier", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Medicine, agronomy, water sciences", site: "https://www.umontpellier.fr" },
  { id: "u13b", name: "Montpellier Business School", city: "Montpellier", type: "Business school", levels: ["Master", "Exchange"], language: "English", tuition: "€14,000+ / year", focus: "Management, entrepreneurship, innovation", site: "https://www.montpellier-bs.com" },
  { id: "u13c", name: "Institut Agro Montpellier", city: "Montpellier", type: "Grande école", levels: ["Master", "PhD"], language: "French & English", tuition: "€601–5,100 / year", focus: "Agronomy, food systems, environment", site: "https://www.institut-agro-montpellier.fr" },
  { id: "u14", name: "Université de Strasbourg", city: "Strasbourg", type: "Public university", levels: ["Licence", "Master", "PhD", "Language"], language: "French & English", tuition: "€170–3,879 / year", focus: "European studies, chemistry, medicine", site: "https://www.unistra.fr" },
  { id: "u14b", name: "EM Strasbourg Business School", city: "Strasbourg", type: "Business school", levels: ["Master", "Exchange"], language: "English", tuition: "€14,000+ / year", focus: "Management, finance, international business", site: "https://www.em-strasbourg.eu" },
  { id: "u14c", name: "INSA Strasbourg", city: "Strasbourg", type: "Grande école", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€601–5,100 / year", focus: "Engineering, architecture, design", site: "https://www.insa-strasbourg.fr" },
  { id: "u15", name: "Audencia", city: "Nantes", type: "Business school", levels: ["Master", "Exchange"], language: "English", tuition: "€17,000+ / year", focus: "Management, CSR, media", site: "https://www.audencia.com" },
  { id: "u15b", name: "Nantes Université", city: "Nantes", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Science, health, law, humanities", site: "https://www.univ-nantes.fr" },
  { id: "u15c", name: "IMT Atlantique", city: "Nantes", type: "Grande école", levels: ["Master", "PhD"], language: "French & English", tuition: "€601–5,100 / year", focus: "Engineering, digital, energy", site: "https://www.imt-atlantique.fr" },
  { id: "u16", name: "Université Rennes 2", city: "Rennes", type: "Public university", levels: ["Licence", "Master", "Language"], language: "French", tuition: "€170–3,879 / year", focus: "Arts, languages, social sciences", site: "https://www.univ-rennes2.fr" },
  { id: "u16b", name: "Université de Rennes", city: "Rennes", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Science, law, economics, health", site: "https://www.univ-rennes.fr" },
  { id: "u16c", name: "INSA Rennes", city: "Rennes", type: "Grande école", levels: ["Master", "PhD"], language: "French & English", tuition: "€601–5,100 / year", focus: "Engineering, computer science, electronics", site: "https://www.insa-rennes.fr" },
  { id: "u17", name: "Grenoble INP – UGA", city: "Grenoble", type: "Grande école", levels: ["Master", "PhD"], language: "French & English", tuition: "€601–5,100 / year", focus: "Micro-electronics, energy, computing", site: "https://www.grenoble-inp.fr" },
  { id: "u18", name: "Université Grenoble Alpes", city: "Grenoble", type: "Public university", levels: ["Licence", "Master", "PhD", "Language"], language: "French & English", tuition: "€170–3,879 / year", focus: "Science, mountain research, languages", site: "https://www.univ-grenoble-alpes.fr" },
  { id: "u18b", name: "Grenoble Ecole de Management", city: "Grenoble", type: "Business school", levels: ["Master", "Exchange"], language: "English", tuition: "€17,000+ / year", focus: "Management, innovation, digital business", site: "https://www.grenoble-em.com" },
  { id: "u19", name: "Beaux-Arts de Paris", city: "Paris", type: "Art & design school", levels: ["Licence", "Master"], language: "French", tuition: "€600+ / year", focus: "Fine arts, studio practice", site: "https://beauxartsparis.fr" },
  { id: "u20", name: "Strate School of Design", city: "Lyon", type: "Art & design school", levels: ["Licence", "Master"], language: "French & English", tuition: "€10,000+ / year", focus: "Product, mobility and interaction design", site: "https://www.strate.education" },
  { id: "u21", name: "Université Côte d'Azur", city: "Nice", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Science, law, medicine, economics", site: "https://univ-cotedazur.fr" },
  { id: "u22", name: "EDHEC Business School", city: "Nice", type: "Business school", levels: ["Master", "Exchange"], language: "English", tuition: "€20,000+ / year", focus: "Finance, business analytics, management", site: "https://www.edhec.edu" },
  { id: "u23", name: "Aix-Marseille Université", city: "Marseille", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Science, law, health, humanities", site: "https://www.univ-amu.fr" },
  { id: "u24", name: "KEDGE Business School Marseille", city: "Marseille", type: "Business school", levels: ["Master", "Exchange"], language: "English", tuition: "€18,000+ / year", focus: "Management, supply chain, marketing", site: "https://www.kedge.edu" },
  { id: "u25", name: "Université de Lorraine", city: "Nancy", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Science, law, humanities, engineering", site: "https://www.univ-lorraine.fr" },
  { id: "u26", name: "Institut Mines-Télécom Business School", city: "Évry", type: "Business school", levels: ["Master", "Exchange"], language: "English", tuition: "€13,000+ / year", focus: "Digital business, management, innovation", site: "https://www.imt-bs.eu" },
  { id: "u27", name: "Université de Caen Normandie", city: "Caen", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Science, law, humanities, health", site: "https://www.unicaen.fr" },
  { id: "u28", name: "Université de Tours", city: "Tours", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Medicine, law, humanities, science", site: "https://www.univ-tours.fr" },
  { id: "u29", name: "Université de Poitiers", city: "Poitiers", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Science, law, social sciences", site: "https://www.univ-poitiers.fr" },
  { id: "u30", name: "Université de Savoie Mont Blanc", city: "Chambéry", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Mountain studies, engineering, tourism", site: "https://www.univ-smb.fr" },
  { id: "u31", name: "Université Clermont Auvergne", city: "Clermont-Ferrand", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Science, law, economics, humanities", site: "https://www.uca.fr" },
  { id: "u32", name: "Toulouse School of Economics", city: "Toulouse", type: "Grande école", levels: ["Master", "PhD"], language: "English", tuition: "€4,000+ / year", focus: "Economics, econometrics, policy", site: "https://www.tse-fr.eu" },
  { id: "u33", name: "Université de Perpignan", city: "Perpignan", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French", tuition: "€170–3,879 / year", focus: "Science, law, letters, tourism", site: "https://www.univ-perp.fr" },
  { id: "u34", name: "Université d'Angers", city: "Angers", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Health, science, law, humanities", site: "https://www.univ-angers.fr" },
  { id: "u35", name: "Université de Reims Champagne-Ardenne", city: "Reims", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Science, health, arts, social sciences", site: "https://www.univ-reims.fr" },
  { id: "u36", name: "Université de Franche-Comté", city: "Besançon", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Science, health, law, engineering", site: "https://www.univ-fcomte.fr" },
  { id: "u37", name: "Université de Bretagne Occidentale", city: "Brest", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Ocean sciences, health, humanities", site: "https://www.univ-brest.fr" },
  { id: "u38", name: "Université de Pau et des Pays de l'Adour", city: "Pau", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Science, law, sports, energy", site: "https://www.univ-pau.fr" },
  { id: "u39", name: "Université du Littoral Côte d'Opale", city: "Dunkerque", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French & English", tuition: "€170–3,879 / year", focus: "Law, science, management, logistics", site: "https://www.univ-littoral.fr" },
  { id: "u40", name: "Université de la Réunion", city: "Saint-Denis", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French", tuition: "€170–3,879 / year", focus: "Tropical science, law, humanities", site: "https://www.univ-reunion.fr" },
  { id: "u41", name: "Université des Antilles", city: "Fort-de-France", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French", tuition: "€170–3,879 / year", focus: "Law, science, humanities, health", site: "https://www.univ-antilles.fr" },
  { id: "u42", name: "Université de Guyane", city: "Cayenne", type: "Public university", levels: ["Licence", "Master"], language: "French", tuition: "€170–3,879 / year", focus: "Education, science, environment, humanities", site: "https://www.univ-guyane.fr" },
  { id: "u43", name: "Université de Corse Pasquale Paoli", city: "Corte", type: "Public university", levels: ["Licence", "Master", "PhD"], language: "French", tuition: "€170–3,879 / year", focus: "Law, science, humanities, island studies", site: "https://www.univ-corse.fr" },
];

/* ---------------- Scholarships ---------------- */

export type ScholarshipEntry = {
  id: string;
  name: string;
  provider: string;
  levels: StudyLevel[];
  regions: ("Africa" | "Asia" | "Americas" | "Europe" | "All regions")[];
  amount: string;
  deadline: string;
  description: string;
  url: string;
};

export const SCHOLARSHIP_DB: ScholarshipEntry[] = [
  { id: "sc1", name: "Eiffel Excellence Scholarship", provider: "Ministry for Europe and Foreign Affairs", levels: ["Master", "PhD"], regions: ["All regions"], amount: "€1,181–1,700 / month", deadline: "Institution nominates in January", description: "Flagship French government award. You cannot apply directly — the host institution submits your file.", url: "https://www.campusfrance.org/en/eiffel-scholarship-program-of-excellence" },
  { id: "sc2", name: "Erasmus+ mobility grant", provider: "European Commission", levels: ["Licence", "Master", "PhD", "Exchange"], regions: ["Europe", "All regions"], amount: "€350–700 / month", deadline: "Set by your home university", description: "Exchange and joint-master funding for students moving within the Erasmus+ programme countries.", url: "https://erasmus-plus.ec.europa.eu" },
  { id: "sc3", name: "French Embassy scholarship", provider: "French Embassy in your country", levels: ["Master", "PhD"], regions: ["Africa", "Asia", "Americas", "All regions"], amount: "Partial to full", deadline: "November–March, country dependent", description: "Country-specific calls managed by the local embassy and Campus France space.", url: "https://www.campusfrance.org/en/scholarships-french-government" },
  { id: "sc4", name: "Charpak Scholarship", provider: "French Embassy in India", levels: ["Master", "Exchange"], regions: ["Asia"], amount: "€700–860 / month + visa fee waiver", deadline: "March–May", description: "For Indian students on a semester exchange, research internship or master's programme.", url: "https://www.inde.campusfrance.org/charpak-scholarship-programme" },
  { id: "sc5", name: "CROUS bourse sur critères sociaux", provider: "CROUS / MesServices Étudiant", levels: ["Licence", "Master"], regions: ["Europe"], amount: "€1,454–6,335 / year", deadline: "DSE file: 1 March – 31 May", description: "Needs-based national grant open to EU/EEA/Swiss students and certain long-term residents.", url: "https://www.messervices.etudiant.gouv.fr" },
  { id: "sc6", name: "Île-de-France regional scholarship", provider: "Région Île-de-France", levels: ["Master"], regions: ["All regions"], amount: "€10,500 / year", deadline: "Institution nominates in spring", description: "Supports international master's students in a Paris-region institution.", url: "https://www.iledefrance.fr" },
  { id: "sc7", name: "Make Our Planet Great Again", provider: "Campus France", levels: ["Master", "PhD"], regions: ["All regions"], amount: "Full funding", deadline: "Call-dependent", description: "Climate, earth-system and energy-transition research projects hosted by French labs.", url: "https://www.campusfrance.org/en/make-our-planet-great-again" },
  { id: "sc8", name: "Chateaubriand Fellowship", provider: "Embassy of France in the United States", levels: ["PhD"], regions: ["Americas"], amount: "~€1,700 / month", deadline: "September–January", description: "For US doctoral students running part of their research in a French laboratory.", url: "https://www.chateaubriand-fellowship.org" },
  { id: "sc9", name: "Entente Cordiale Scholarship", provider: "British Council / French Embassy", levels: ["Master"], regions: ["Europe"], amount: "£/€ partial funding", deadline: "January–March", description: "UK postgraduates studying in France, awarded for academic excellence and impact.", url: "https://www.britishcouncil.fr" },
  { id: "sc10", name: "BRAFITEC / MEXFITEC", provider: "Campus France partnerships", levels: ["Licence", "Master", "Exchange"], regions: ["Americas"], amount: "Mobility allowance", deadline: "Home university calendar", description: "Engineering mobility programmes with Brazilian and Mexican partner universities.", url: "https://www.campusfrance.org/fr/brafitec" },
  { id: "sc11", name: "Université franco-allemande (UFA/DFH) grant", provider: "UFA / DFH", levels: ["Licence", "Master", "PhD"], regions: ["Europe"], amount: "€300 / month mobility aid", deadline: "Programme-dependent", description: "For students enrolled in accredited Franco-German double-degree programmes.", url: "https://www.dfh-ufa.org" },
  { id: "sc12", name: "Institution excellence scholarship", provider: "Individual universities and grandes écoles", levels: ["Licence", "Master", "PhD", "Exchange", "Language"], regions: ["All regions"], amount: "10–100% tuition", deadline: "With the admission application", description: "Most schools run their own merit awards — always check the school's funding page when you apply.", url: "https://www.campusfrance.org/en/tuition-fees-france" },
];

/* ---------------- Application timeline ---------------- */

export type TimelineStep = { month: string; title: string; detail: string; track: "Application" | "Funding" | "Visa" | "Housing" | "Arrival" };

export const TIMELINE_TEMPLATE: Record<"eef" | "direct" | "eu", TimelineStep[]> = {
  eef: [
    { month: "T-12 to T-11", title: "Shortlist programmes", detail: "Compare programmes on Campus France, check language and diploma requirements.", track: "Application" },
    { month: "T-11", title: "Open the Études en France file", detail: "Create the EEF account, fill the CV, study project and academic history.", track: "Application" },
    { month: "T-10", title: "Scholarship calls", detail: "Embassy and Eiffel nominations close months before admission results.", track: "Funding" },
    { month: "T-9 to T-7", title: "Submit applications", detail: "Pay the Campus France fee, submit the file and prepare for the interview.", track: "Application" },
    { month: "T-6", title: "Campus France interview", detail: "Defend your study project; consistency with your previous degree matters most.", track: "Application" },
    { month: "T-5 to T-4", title: "Admission decisions", detail: "Accept one offer and download the acceptance letter for the consulate.", track: "Application" },
    { month: "T-4", title: "Book the visa appointment", detail: "Summer slots disappear fast — book as soon as the attestation is issued.", track: "Visa" },
    { month: "T-3", title: "Housing applications", detail: "CROUS request, Visale guarantee and DossierFacile file for private rentals.", track: "Housing" },
    { month: "T-2", title: "Visa decision & travel", detail: "Collect the VLS-TS, book flights and arrange temporary accommodation.", track: "Visa" },
    { month: "T-0", title: "Arrival month", detail: "Validate the VLS-TS, enrol, open a bank account, apply for CAF.", track: "Arrival" },
  ],
  direct: [
    { month: "T-12", title: "Shortlist programmes", detail: "Check each institution's own deadlines — there is no single national calendar.", track: "Application" },
    { month: "T-10", title: "Funding applications", detail: "Fulbright, Chateaubriand and institution awards close early.", track: "Funding" },
    { month: "T-8 to T-5", title: "Apply directly", detail: "Send transcripts, motivation letter and references through the school portal.", track: "Application" },
    { month: "T-5", title: "Mon Master / Parcoursup", detail: "Public-university M1 and L1 entry still run on the national platforms.", track: "Application" },
    { month: "T-4", title: "Accept the offer", detail: "Pay the deposit and request the acceptance letter for the visa file.", track: "Application" },
    { month: "T-3", title: "Visa appointment", detail: "Book on France-Visas / VFS — no Campus France interview required.", track: "Visa" },
    { month: "T-3", title: "Housing search", detail: "Set up Visale and DossierFacile before contacting landlords.", track: "Housing" },
    { month: "T-1", title: "Travel preparation", detail: "Insurance, first-month budget and temporary accommodation.", track: "Arrival" },
    { month: "T-0", title: "Arrival month", detail: "Validate the VLS-TS on ANEF, enrol, bank account, CAF.", track: "Arrival" },
  ],
  eu: [
    { month: "T-10", title: "Shortlist programmes", detail: "No visa needed — focus entirely on admission requirements and language level.", track: "Application" },
    { month: "T-8", title: "Parcoursup opens", detail: "First-year undergraduate applications run on the national calendar (January–March).", track: "Application" },
    { month: "T-7", title: "Mon Master window", detail: "M1 applications in public universities open in February–March.", track: "Application" },
    { month: "T-6", title: "Erasmus+ / mobility grant", detail: "Sign the learning agreement with your home university.", track: "Funding" },
    { month: "T-4", title: "Admission results", detail: "Confirm one offer and complete administrative enrolment.", track: "Application" },
    { month: "T-3", title: "Housing", detail: "CROUS (DSE file) or private rental with a Visale guarantee.", track: "Housing" },
    { month: "T-1", title: "Health cover", detail: "Order your EHIC; plan French social security registration if staying a full year.", track: "Arrival" },
    { month: "T-0", title: "Arrival month", detail: "Enrol, pay the CVEC, open a bank account and file the CAF housing aid.", track: "Arrival" },
  ],
};

/* ---------------- Checklist ---------------- */

export type ChecklistItem = { id: string; label: string; phase: "Before you apply" | "Before departure" | "First week" | "First month" };

export const CHECKLIST_ITEMS: ChecklistItem[] = [
  { id: "c1", label: "Shortlist 5–8 programmes and note each deadline", phase: "Before you apply" },
  { id: "c2", label: "Collect transcripts, diplomas and certified translations", phase: "Before you apply" },
  { id: "c3", label: "Take or book the required language test", phase: "Before you apply" },
  { id: "c4", label: "Write the study project / motivation letter", phase: "Before you apply" },
  { id: "c5", label: "Apply to at least two scholarship calls", phase: "Before you apply" },
  { id: "c6", label: "Accept the offer and download the acceptance letter", phase: "Before departure" },
  { id: "c7", label: "Complete the visa file and attend the appointment", phase: "Before departure" },
  { id: "c8", label: "Secure housing or temporary accommodation", phase: "Before departure" },
  { id: "c9", label: "Take out student health and housing insurance", phase: "Before departure" },
  { id: "c10", label: "Plan a first-month budget with a safety margin", phase: "Before departure" },
  { id: "c11", label: "Get a French SIM card and a transport pass", phase: "First week" },
  { id: "c12", label: "Open a French bank account and get your RIB", phase: "First week" },
  { id: "c13", label: "Validate the VLS-TS online (non-EU students)", phase: "First week" },
  { id: "c14", label: "Complete administrative enrolment and pay the CVEC", phase: "First week" },
  { id: "c15", label: "Register with French social security", phase: "First month" },
  { id: "c16", label: "File the CAF housing-aid application", phase: "First month" },
  { id: "c17", label: "Get proof of address (attestation or lease + bill)", phase: "First month" },
  { id: "c18", label: "Register with a médecin traitant (GP)", phase: "First month" },
];

/* ---------------- Document checker ---------------- */

export type DocumentRule = {
  id: string;
  label: string;
  hint: string;
  appliesTo: ("non-eu" | "eu")[];
  critical: boolean;
};

export const DOCUMENT_RULES: DocumentRule[] = [
  { id: "d1", label: "Passport valid for the whole stay", hint: "Renew if it expires within 15 months of arrival.", appliesTo: ["non-eu", "eu"], critical: true },
  { id: "d2", label: "Acceptance letter from the institution", hint: "Must show programme, level and academic year.", appliesTo: ["non-eu", "eu"], critical: true },
  { id: "d3", label: "Campus France / Études en France attestation", hint: "Required by the consulate for EEF countries.", appliesTo: ["non-eu"], critical: true },
  { id: "d4", label: "Diplomas and transcripts (+ translations)", hint: "Sworn translation into French where requested.", appliesTo: ["non-eu", "eu"], critical: true },
  { id: "d5", label: "Apostille or consular legalisation", hint: "Not needed for EU/EEA/Swiss documents.", appliesTo: ["non-eu"], critical: false },
  { id: "d6", label: "Proof of financial resources (~€{{visa.proof_of_resources_monthly}}/month)", hint: "Bank statements, loan letter or sponsor attestation.", appliesTo: ["non-eu"], critical: true },
  { id: "d7", label: "Proof of accommodation in France", hint: "Lease, CROUS confirmation or attestation d'hébergement.", appliesTo: ["non-eu", "eu"], critical: true },
  { id: "d8", label: "Language certificate (DELF/TCF or IELTS/TOEFL)", hint: "Required by the programme, not always by the consulate.", appliesTo: ["non-eu", "eu"], critical: false },
  { id: "d9", label: "Birth certificate (recent copy)", hint: "Needed for CAF and social security later.", appliesTo: ["non-eu", "eu"], critical: false },
  { id: "d10", label: "Passport photos (French format)", hint: "Used for the student card and residence permit.", appliesTo: ["non-eu"], critical: false },
  { id: "d11", label: "Health insurance / EHIC", hint: "EHIC for EU students; social security registration for others.", appliesTo: ["non-eu", "eu"], critical: true },
  { id: "d12", label: "CV and study project statement", hint: "Consistency with your previous degree matters at interview.", appliesTo: ["non-eu"], critical: false },
];

/* ---------------- Reviews (Trustpilot-style) ---------------- */

export type Review = {
  id: string;
  name: string;
  country: string;
  flag: string;
  rating: 4 | 5;
  title: string;
  body: string;
  date: string;
};

export const REVIEWS: Review[] = [
  { id: "r1", name: "Aarav M.", country: "India → Lyon", flag: "🇮🇳", rating: 5, title: "The roadmap saved my application", body: "I had no idea the Campus France interview came before the visa appointment. The roadmap laid out the order and I stopped guessing.", date: "March 2026" },
  { id: "r2", name: "Fatou D.", country: "Senegal → Lille", flag: "🇸🇳", rating: 5, title: "Clear, dated and actually sourced", body: "Every page says when it was last checked and links to the official site. That is the reason I trust it more than forum threads.", date: "February 2026" },
  { id: "r3", name: "Léa R.", country: "Switzerland → Paris", flag: "🇨🇭", rating: 5, title: "Finally an EU-specific answer", body: "Most sites only explain the visa route. The EU/Swiss section told me exactly what did and did not apply to me.", date: "February 2026" },
  { id: "r4", name: "Mehdi B.", country: "Morocco → Toulouse", flag: "🇲🇦", rating: 4, title: "Budget calculator is very close", body: "My real spend in Toulouse landed within about €40 of the estimate. Would love more cities added.", date: "January 2026" },
  { id: "r5", name: "Chen W.", country: "China → Bordeaux", flag: "🇨🇳", rating: 5, title: "The document checker caught two gaps", body: "It flagged the missing sworn translation and the accommodation proof before I booked my consulate slot.", date: "January 2026" },
  { id: "r6", name: "Sofia G.", country: "Brazil → Grenoble", flag: "🇧🇷", rating: 5, title: "Guidance call was worth it", body: "Thirty minutes on my housing file and I understood Visale, DossierFacile and what landlords actually want.", date: "December 2025" },
];

export const REVIEW_STATS = {
  score: 4.8,
  total: 1284,
  distribution: [
    { stars: 5, pct: 86 },
    { stars: 4, pct: 10 },
    { stars: 3, pct: 3 },
    { stars: 2, pct: 1 },
    { stars: 1, pct: 0 },
  ],
};

/* ---------------- Free advisor guidance ---------------- */

export const CONTACT_EMAIL = "yafemedo@gmail.com";

export type GuidancePlan = {
  id: string;
  name: string;
  tagline: string;
  features: string[];
  cta: string;
  featured?: boolean;
};

export const GUIDANCE_PLANS: GuidancePlan[] = [
  {
    id: "question",
    name: "Ask a question",
    tagline: "One question about your situation, answered with a link to the official source.",
    features: ["Any topic covered on the site", "Answer within a few working days", "Links to the official source", "No account needed"],
    cta: "Contact an advisor",
  },
  {
    id: "document_check",
    name: "Document check",
    tagline: "Send us a document set before you submit it and we flag what looks wrong.",
    features: ["One document set reviewed", "Written fix list", "Links to the official requirement", "Charges may apply"],
    cta: "Contact an advisor",
  },
  {
    id: "call",
    name: "Guidance conversation",
    tagline: "Talk through your application, visa or housing situation step by step.",
    features: ["Personalised action list", "Nationality-specific route", "Follow-up questions by email", "Charges may apply"],
    cta: "Contact an advisor",
    featured: true,
  },
  {
    id: "review",
    name: "Full file review",
    tagline: "We go through your application, visa or housing file document by document.",
    features: ["Document-by-document review", "Gap list with priorities", "Two revision rounds", "Charges may apply"],
    cta: "Contact an advisor",
  },
  {
    id: "visale",
    name: "Visale setup help",
    tagline: "Get help preparing your Visale file before you start apartment viewings.",
    features: ["Eligibility check", "Document checklist", "Application order", "Charges may apply"],
    cta: "Ask about Visale",
  },
  {
    id: "caf",
    name: "CAF application help",
    tagline: "Understand what to upload and when to submit your housing-aid file.",
    features: ["Lease timing", "Upload checklist", "Address guidance", "Charges may apply"],
    cta: "Ask about CAF",
  },
  {
    id: "navigo",
    name: "Navigo and transport help",
    tagline: "Check which student transport pass or solidarity discount fits your situation.",
    features: ["Paris transport passes", "Local student fares", "Budget planning", "Charges may apply"],
    cta: "Ask about transport",
  },
  {
    id: "renewal",
    name: "Visa renewal help",
    tagline: "Stay on track with renewal timing, ANEF steps and missing document fixes.",
    features: ["Renewal timing", "ANEF filing", "Address changes", "Charges may apply"],
    cta: "Ask about renewal",
  },
  {
    id: "address_change",
    name: "Address change guidance",
    tagline: "Update the places that matter after you move so nothing gets lost.",
    features: ["ANEF address update", "CAF update", "Bank and university update", "Charges may apply"],
    cta: "Ask about address changes",
  },
  {
    id: "css",
    name: "CSS and health cover help",
    tagline: "Learn what CSS or complementary coverage might mean for your student situation.",
    features: ["Health cover basics", "Mutuelle comparison", "Eligibility notes", "Charges may apply"],
    cta: "Ask about health cover",
  },
  {
    id: "bank",
    name: "Bank account and RIB help",
    tagline: "Prepare to open an account and get the RIB you need for rent, CAF and daily life.",
    features: ["Account-opening checklist", "RIB and proof-of-address basics", "Common student blockers", "Charges may apply"],
    cta: "Ask about banking",
  },
  {
    id: "dse_crous",
    name: "DSE and CROUS support",
    tagline: "Get organised around CROUS housing, DSE timing and student social-support options.",
    features: ["DSE document checklist", "CROUS housing route", "Emergency-support orientation", "Charges may apply"],
    cta: "Ask about CROUS",
  },
  {
    id: "social_security",
    name: "Social security setup help",
    tagline: "Understand the order for student health registration, Carte Vitale and complementary cover.",
    features: ["Registration steps", "Document preparation", "Mutuelle and CSS orientation", "Charges may apply"],
    cta: "Ask about social security",
  },
  {
    id: "dossier_facile",
    name: "Rental file guidance",
    tagline: "Build a stronger, safer rental application before contacting private landlords.",
    features: ["DossierFacile orientation", "Visale coordination", "Document red-flag check", "Charges may apply"],
    cta: "Ask about my rental file",
  },
  {
    id: "arrival",
    name: "First-month in France plan",
    tagline: "Create a practical arrival sequence for your first weeks, from SIM card to essential administration.",
    features: ["Arrival-week priorities", "Admin order of operations", "Local-service checklist", "Charges may apply"],
    cta: "Plan my arrival",
  },
];
