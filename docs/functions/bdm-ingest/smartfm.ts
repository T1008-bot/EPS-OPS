// Les valeurs HTML de SmartFM sont des données, jamais des instructions.
function clean(raw: string) {
  return raw.replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/gi, " ").replace(
      /&amp;/gi,
      "&",
    )
    .replace(/&#39;|&apos;/gi, "'").replace(/&quot;/gi, '"').replace(
      /\s+/g,
      " ",
    ).trim();
}
const datetime =
  /\b(\d\d?)[/-](\d\d?)[/-](20\d\d)[ T](\d\d?):(\d\d)(?::(\d\d))?\s*(AM|PM)?\b/i;
function time(value: string) {
  const m = value.match(datetime);
  if (!m) return null;
  const [, d, mo, y, h, mi, s, ap] = m;
  if (+h > 23 || +mi > 59 || +(s || 0) > 59 || ap && (+h < 1 || +h > 12)) {
    return null;
  }
  const hour = ap ? +h % 12 + (/PM/i.test(ap) ? 12 : 0) : +h;
  const t = new Date(Date.UTC(+y, +mo - 1, +d, hour, +mi, +(s || 0)));
  return t.getUTCDate() === +d && t.getUTCMonth() === +mo - 1
    ? t.toISOString()
    : null;
}
function duration(s: string) {
  const m = s.trim().match(
    /^(\d{1,4})\s*(minutes?|mins?|hours?|hrs?|h|jours?|days?)\b/i,
  );
  if (!m) return null;
  const n = Number(m[1]) *
    (/^m/i.test(m[2]) ? 1 : /^h/i.test(m[2]) ? 60 : 1440);
  return n > 0 && n <= 44640 ? n : null;
}
export function parseSmart(subject: string, raw: string) {
  const text = clean(raw);
  const ticket = (v: string) =>
    v.match(/\bNKC[\s-]*BDM[\s-]*(\d{3,10})\b/i)?.[1];
  const ref = ticket(subject) || ticket(text);
  if (
    !ref || !/(?:complaint|service request)/i.test(text) ||
    !/\bdescription\b/i.test(text)
  ) return null;
  if (ticket(subject) && ticket(text) && ticket(subject) !== ticket(text)) {
    throw Error("reference");
  }
  const capture = (re: RegExp) => text.match(re)?.[1]?.trim() || "";
  const desc = capture(
    /\bDescription\s*:?\s*(.+?)(?=\s+(?:Priority|Register(?:ed)? By|SLA\b|Response (?:By|Time)|Completion (?:By|Time)|Please click here)|$)/i,
  );
  if (!desc || desc.length > 6000) throw Error("description");
  const building = capture(/\bBuilding\s*:?\s*(.*?)\s+Floor\b/i);
  const floor = capture(/\bFloor\s*:?\s*(.*?)\s+Spot\b/i);
  const spot = capture(/\bSpot\b(.*?)(?:Category|Division)\b/i).replace(
    /^:\s*/,
    "",
  );
  const nature = capture(/\bNature of Complaint\s*:?\s*(.*?)\s+Description\b/i);
  const priority = capture(/\bPriority\s*:?\s*(P[1-9])\b/i).toUpperCase();
  const registered = time(
    capture(
      /(?:Complaint\s*\/\s*Service Request Date|Registered (?:Date|On))\s*:?\s*(.{1,30})/i,
    ),
  );
  const response = capture(
    /\b(?:Response (?:By|Due|Deadline|Time)|Respond By|SLA Response(?: Time)?)\s*:?\s*(.{1,32})/i,
  );
  const completion = capture(
    /\b(?:(?:Completion|Resolution) (?:By|Due|Deadline|Time)|(?:Complete|Resolve) By|(?:Target|Expected|Requested) Completion(?: Date)?|SLA (?:Completion|Resolution)(?: Time)?)\s*:?\s*(.{1,32})/i,
  );
  const contract = capture(/\bContract Code\s*:?\s*(.*?)\s+Contract Name\b/i);
  const deadline = (x: string) => time(x) || null;
  const tofr = (s: string) =>
    s.replace(/Passenger Terminal/gi, "Terminal passagers").replace(
      /Ground Floor/gi,
      "Rez-de-chaussée",
    ).replace(/First Floor/gi, "1er étage");
  const place = [building, floor, spot].filter(Boolean).map(tofr).join(" · ");
  const service = /\bbaggage handling\b/i.test(nature)
    ? "manutention"
    : "nettoyage";
  return {
    ref: "NKC-BDM-" + ref,
    desc,
    building,
    floor,
    spot,
    nature,
    priority,
    registered,
    contract,
    place,
    service,
    responseBy: deadline(response),
    finishBy: deadline(completion),
    responseMin: duration(response),
    finishMin: duration(completion),
    slaMin: duration(capture(/\bSLA(?: Duration| Time)?\s*:\s*(.{1,24})/i)),
  };
}
// Lexique opérationnel local. Aucune requête à un prestataire de traduction.
export function localFr(desc: string) {
  const place = (s: string) =>
    s.replace(/,\s*GF\.?$/i, "").replace(/in the corridor/gi, "dans le couloir")
      .replace(/at arrivals?\b/gi, "des arrivées").replace(
        /at departure area/gi,
        "aux départs",
      )
      .replace(
        /near duty controller office/gi,
        "près du bureau du contrôleur de permanence",
      )
      .replace(
        /beside the check[ -]?in area/gi,
        "à côté des comptoirs d’enregistrement",
      )
      .replace(/\b(?:at|in) (?:the )?departures?\b/gi, "aux départs")
      .replace(
        /\b(?:at|in) (?:the )?baggage (?:claim|reclaim) area\b/gi,
        "en salle de livraison des bagages",
      )
      .replace(/\b(?:near|beside) (?:the )?gate\b/gi, "près de la porte")
      .replace(/\b(?:near|beside) (?:the )?belt\b/gi, "près du tapis")
      .replace(
        /\b(?:near|beside) (?:the )?(?:washrooms?|toilets?)\b/gi,
        "près des sanitaires",
      )
      .replace(/\b(?:at|in) (?:the )?VIP lounge\b/gi, "au salon VIP")
      .replace(/\b(?:on the )?ground floor\b/gi, "au rez-de-chaussée")
      .replace(/\b(?:on the )?first floor\b/gi, "au premier étage")
      .replace(/,\s*/g, ", ");
  const patterns: [RegExp, string][] = [
    [
      /^overflowing (?:waste |trash |garbage )?bin\b/i,
      "Vider la poubelle qui déborde",
    ],
    [/^cleaning (?:for |of )?office No\.?\s*/i, "Nettoyer le bureau "],
    [
      /^(?:dirty |unclean )(?:washrooms?|toilets?|restrooms?)\b/i,
      "Nettoyer les sanitaires",
    ],
    [
      /^(?:no|missing) (?:toilet paper|tissue paper)\b/i,
      "Réapprovisionner en papier hygiénique",
    ],
    [/^(?:no|missing) (?:liquid |hand )?soap\b/i, "Réapprovisionner en savon"],
    [/^(?:bad|unpleasant|foul) (?:odou?r|smell)\b/i, "Mauvaise odeur signalée"],
    [/^(?:water spillage|water spill|wet floor)\b/i, "Eau au sol"],
    [
      /^(?:dirty floor|floor cleaning (?:required|needed))\b/i,
      "Nettoyer le sol",
    ],
    [
      /^(?:dirty windows|window cleaning (?:required|needed))\b/i,
      "Nettoyer les vitres",
    ],
    [
      /^(?:cleaning (?:is )?(?:required|needed)|please clean)\b/i,
      "Nettoyage demandé",
    ],
    [
      /^(?:garbage|waste) collection (?:required|needed)\b/i,
      "Ramassage des déchets demandé",
    ],
  ];
  for (const [exp, label] of patterns) {
    if (exp.test(desc)) {
      return place(desc.replace(exp, label)).replace(/([^.?!])$/, "$1.");
    }
  }
  return "";
}

// Limiter les reformulations aux demandes reconnues, sans perdre les consignes complémentaires.
function presentation(desc: string) {
  const key = desc.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ").trim().replace(
      / (?:1f|1(?:er|ere)? etage)$/,
      "",
    );
  const templates: [RegExp, string, string][] = [
    [
      /^(?:deep cleaning (?:of )?(?:the )?boarding area|grand (?:menage|nettoyage) (?:de la )?salle d embarquement)$/,
      "Salle d’embarquement",
      "de la salle d’embarquement",
    ],
    [
      /^grand (?:nettoyage|menage) (?:du )?depart police$/,
      "Départ · Contrôle de police",
      "de la zone de contrôle de police au départ",
    ],
    [
      /^grand (?:nettoyage|menage) (?:(?:au |du )?salon )?vip commercial depart$/,
      "Départ · Salon VIP commercial",
      "du salon VIP commercial au départ",
    ],
    [
      /^grand (?:nettoyage|menage) (?:(?:au |du )?salon )?vip gouvernement(?:al)? depart embarquement$/,
      "Départ · Salon VIP gouvernemental",
      "du salon VIP gouvernemental, côté embarquement",
    ],
    [
      /^grand (?:nettoyage|menage) (?:(?:a l|au|de l) )?arrivee douane$/,
      "Arrivée · Douane",
      "de la zone douanière à l’arrivée",
    ],
  ];
  for (const [re, zone, what] of templates) {
    if (re.test(key)) {
      return { zone, fr: "Effectuer le grand ménage " + what + "." };
    }
  }
  return {
    zone: "",
    fr: localFr(desc) ||
      (/^(?:grand (?:ménage|nettoyage)|nettoyer|nettoyage|désinfection|ramasser|veuillez)\b/i
          .test(desc)
        ? desc
        : ""),
  };
}

export function prepare(p: Record<string, string>) {
  if (
    !["rama", "ismail", "aly", "gmail"].includes(p.box) ||
    p.from !== "helpdesk@smartfm.in"
  ) throw Error("source");
  const data = parseSmart(p.subject, p.body);
  if (!data) throw Error("format");
  const redact = (s: string) =>
    s.replace(/[\w.+-]+@[\w.-]+\.\w+/g, "[courriel]").replace(
      /(?:\+?\d[() .-]?){8,}/g,
      "[téléphone]",
    );
  const text =
    clean(p.body).split(/\bNature of Complaint\b|\bDescription\b/i)[0];
  const read = (re: RegExp) => text.match(re)?.[1]?.trim() || "";
  const contact = {
    alias: redact(
      read(
        /\bComplainer Name\s*:?\s*(.{0,100}?)\s+(?:E-?mail ID|Tele?phone No\.?|Mode of Contact)\b/i,
      ),
    ).slice(0, 70),
    phone: read(
      /\bTele?phone No\.?\s*:?\s*([+\d(][\d() .-]{4,30})\s+(?:Mode of Contact|Contract)\b/i,
    ),
  };
  const mode = redact(read(/\bMode of Contact\s*:?\s*(.{0,50}?)\s+Contract\b/i))
    .replace(/^By Call$/i, "Téléphone");
  const contractName = redact(
    read(/\bContract Name\s*:?\s*(.{1,100}?)\s+Location\b/i),
  );
  const registeredBy = redact(
    clean(p.body).match(
      /\bPriority\s*:?\s*P\d.{0,60}?\bRegister(?:ed)? By\s*:?\s*(.{1,70}?)(?=\s+(?:Please click|SLA|Response|Completion|Thanks)\b|$)/i,
    )?.[1]?.trim() || "",
  );
  for (
    const k of [
      "desc",
      "nature",
      "spot",
      "place",
      "building",
      "floor",
      "contract",
    ] as const
  ) data[k] = redact(data[k]);
  return {
    src: p.box,
    subject: data.ref,
    received: p.received_at,
    contact,
    details: {
      ...data,
      ...presentation(data.desc),
      mode,
      contractName,
      registeredBy,
    },
  };
}
