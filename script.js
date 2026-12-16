// =====================================================================
//  Numéro WhatsApp qui reçoit les confirmations (format 221XXXXXXXXX,
//  sans "+" ni espaces). Laissez vide pour masquer les boutons WhatsApp.
// =====================================================================
const WHATSAPP = "";

// Les autres réglages (Google Form, horaires, adresses, contacts) sont dans config.js
{
  const cfg = window.APP_CONFIG || {};
  const JOURS = Array.isArray(cfg.JOURS) && cfg.JOURS.length ? cfg.JOURS : [
    { titre: "Jour 1", date: "2027-01-23", lieu: "Jaxaay", recherche: "Jaxaay, Sénégal" },
    { titre: "Jour 2", date: "2027-01-24", lieu: "ZAC Mbao", recherche: "ZAC Mbao, Sénégal" },
  ];
  const EVENT = cfg.EVENT_TITLE || "Mariage Mamadou & Dieynaba";

  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const digits = s => String(s || "").replace(/\D/g, "");
  const isTime = t => /^\d{1,2}:\d{2}$/.test(String(t || "").trim());
  const hm = t => String(t).trim().split(":").map(Number);
  const fmtTime = t => { const [h, m] = hm(t); return h + "h" + String(m).padStart(2, "0"); };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Ne pas rouvrir la page là où on l'avait quittée : on repart toujours de l'accueil
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  const WA = digits(WHATSAPP);
  const HAS_WA = WA.length >= 9;

  // Vérifie qu'un fichier existe (photos, musique) sans le télécharger en entier
  async function exists(url) {
    try {
      const r = await fetch(url, { method: "HEAD", cache: "no-store" });
      return r.ok;
    } catch {
      // Ouverture directe du fichier (file://) : on teste en chargeant l'image
      if (!/\.(jpe?g|png|webp)$/i.test(url)) return false;
      return new Promise(res => { const i = new Image(); i.onload = () => res(true); i.onerror = () => res(false); i.src = url; });
    }
  }

  // =================== Invitation personnalisée (#Prenom-Nom) ===================
  const SECTIONS = ["accueil", "date", "lieu", "rsvp", "contacts", "histoire", "album"];
  function greet() {
    let h = "";
    try { h = decodeURIComponent(location.hash.slice(1)); } catch {}
    const spots = document.querySelectorAll(".js-greet"); // sur l'enveloppe
    if (/^\p{L}[\p{L}0-9'-]{1,40}$/u.test(h) && !SECTIONS.includes(h.toLowerCase())) {
      const name = h.replace(/-/g, " ");
      spots.forEach(g => { g.textContent = "Cher(e) " + name + ","; g.hidden = false; });
      if (!$("f-name").value) $("f-name").value = name;
    } else spots.forEach(g => { g.hidden = true; });
  }
  greet();
  addEventListener("hashchange", greet);

  // =================== Musique ===================
  const audio = $("music");
  const musicBtn = $("music-btn");
  let hasMusic = false;
  audio.volume = 0.35;
  exists("audio/musique.m4a").then(ok => {
    hasMusic = ok;
    if (ok && document.body.classList.contains("opened")) musicBtn.hidden = false;
  });
  function setMusic(on) {
    if (on) audio.play().catch(() => setMusic(false));
    else audio.pause();
    musicBtn.setAttribute("aria-pressed", String(on));
    musicBtn.setAttribute("aria-label", on ? "Couper la musique" : "Activer la musique");
  }
  musicBtn.addEventListener("click", () => setMusic(audio.paused));

  // =================== Écran d'ouverture ===================
  const cover = $("cover");
  function openInvitation(playMusic) {
    // L'invité découvre toujours le site par l'accueil (pas là où le navigateur s'était arrêté)
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.body.classList.remove("locked");
    document.body.classList.add("opened");
    cover.classList.add("opened");
    setTimeout(() => { cover.hidden = true; }, REDUCED ? 0 : 1000);
    $("dock").classList.add("show");
    if (hasMusic) musicBtn.hidden = false;
    if (playMusic) setMusic(true); // la musique démarre au clic (autorisé par les navigateurs)
    else musicBtn.setAttribute("aria-pressed", "false");
  }
  // Toucher le sceau : le cachet se brise, le rabat s'ouvre, puis l'écran
  // d'ouverture glisse et dévoile directement l'accueil.
  // La musique démarre ici (geste de l'invité, autorisé par les navigateurs).
  let envOpened = false;
  function openEnvelope() {
    if (envOpened) return;
    envOpened = true;
    cover.classList.add("unsealed");
    setTimeout(() => openInvitation(true), REDUCED ? 0 : 1250);
  }
  $("seal-btn").addEventListener("click", openEnvelope);
  $("env").addEventListener("click", e => { if (!e.target.closest(".seal")) openEnvelope(); });
  $("seal-btn").focus({ preventScroll: true });

  // Aperçu technique : index.html?apercu ouvre directement l'invitation
  if (new URLSearchParams(location.search).has("apercu")) openInvitation(false);

  // =================== Apparition au défilement ===================
  const io = "IntersectionObserver" in window && !REDUCED
    ? new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }), { rootMargin: "0px 0px -8% 0px", threshold: 0.12 })
    : null;
  const reveal = el => io ? io.observe(el) : el.classList.add("in");
  const revealAll = root => root.querySelectorAll(".reveal").forEach(reveal);
  revealAll(document);

  // =================== Feuilles qui tombent (12 max) ===================
  if (!REDUCED) {
    const colors = ["#c79a4a", "#e9c98a", "#d8a5ad", "#b8838f", "#a87a2e"];
    const box = $("leaves");
    const n = innerWidth < 480 ? 8 : 12;
    for (let i = 0; i < n; i++) {
      const s = 12 + Math.random() * 12;
      const leaf = document.createElement("span");
      leaf.className = "leaf";
      leaf.style.cssText =
        `left:${Math.random() * 95}%;width:${s}px;` +
        `animation-duration:${16 + Math.random() * 14}s;animation-delay:${-Math.random() * 30}s;` +
        `--dx:${(Math.random() * 120 - 60).toFixed(0)}px;--o:${(0.3 + Math.random() * 0.35).toFixed(2)}`;
      leaf.innerHTML = `<svg viewBox="0 0 20 28" style="animation-duration:${3 + Math.random() * 3}s"><path fill="${colors[i % colors.length]}" d="M10 0C16 6 19 12 18 18C17 24 13 27 10 28C7 27 3 24 2 18C1 12 4 6 10 0Z"/><path d="M10 3V27" stroke="rgba(255,255,255,.45)" stroke-width=".8" fill="none"/></svg>`;
      box.append(leaf);
    }
  }

  // =================== Photo d'accueil ===================
  exists("images/album-1.jpg").then(ok => {
    if (!ok) return;
    const img = new Image();
    img.src = "images/album-1.jpg";
    img.alt = "Mamadou et Dieynaba";
    img.decoding = "async";
    img.onload = () => { $("hero-fallback").remove(); };
    $("hero-frame").querySelector(".arch-inner").append(img);
  });

  // =================== Calendrier ===================
  (function calendar() {
    const [y, m] = JOURS[0].date.split("-").map(Number);
    const marked = new Set(JOURS.filter(j => j.date.startsWith(JOURS[0].date.slice(0, 7))).map(j => Number(j.date.slice(8, 10))));
    const first = new Date(Date.UTC(y, m - 1, 1));
    const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const offset = (first.getUTCDay() + 6) % 7; // lundi = 0
    const month = first.toLocaleDateString("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });
    $("cal-head").textContent = cap(month);
    $("cal-grid").setAttribute("aria-label", "Calendrier de " + month);
    const cells = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map(d => `<span class="dow" aria-hidden="true">${d.toUpperCase()}</span>`);
    for (let i = 0; i < offset; i++) cells.push("<span></span>");
    for (let d = 1; d <= days; d++) {
      const on = marked.has(d);
      cells.push(`<span class="d${on ? " mark" : ""}"${on ? ` aria-label="${d} ${month}, jour du mariage"` : ""}>${d}</span>`);
    }
    $("cal-grid").innerHTML = cells.join("");
  })();

  // =================== Compte à rebours (heure de Dakar = UTC) ===================
  const startTime = isTime(JOURS[0].heure_debut) ? JOURS[0].heure_debut : (cfg.COMPTE_A_REBOURS_HEURE || "10:00");
  const [sy, sm, sd] = JOURS[0].date.split("-").map(Number);
  const START = new Date(Date.UTC(sy, sm - 1, sd, ...hm(startTime)));
  const pad = n => String(n).padStart(2, "0");
  const tick = () => {
    let s = Math.max(0, Math.floor((START - Date.now()) / 1000));
    if (s === 0) { $("count").innerHTML = '<p class="card done">C\'est le grand jour !</p>'; clearInterval(timer); return; }
    $("cd-d").textContent = Math.floor(s / 86400); s %= 86400;
    $("cd-h").textContent = pad(Math.floor(s / 3600)); s %= 3600;
    $("cd-m").textContent = pad(Math.floor(s / 60));
    $("cd-s").textContent = pad(s % 60);
  };
  const timer = setInterval(tick, 1000);
  tick();

  // =================== Lieux : Google Maps, adresse ===================
  const hasCoords = j => typeof j.lat === "number" && typeof j.lng === "number";
  const query = j => j.adresse || j.recherche || (j.lieu + ", Sénégal");
  function mapsUrl(j) {
    if (j.lien_maps) return j.lien_maps;
    if (hasCoords(j)) return "https://www.google.com/maps/search/?api=1&query=" + j.lat + "," + j.lng;
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query(j));
  }

  const dayLabel = (j, i) => {
    const d = new Date(j.date + "T12:00:00Z");
    const txt = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
    return (j.titre || "Jour " + (i + 1)) + " · " + txt;
  };
  const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';

  $("places").innerHTML = JOURS.map((j, i) => {
    const hours = isTime(j.heure_debut)
      ? (isTime(j.heure_fin) ? "De " + fmtTime(j.heure_debut) + " à " + fmtTime(j.heure_fin) : "À partir de " + fmtTime(j.heure_debut))
      : "Horaire bientôt précisé";
    const addr = j.adresse || (hasCoords(j) ? "Localisation exacte sur Google Maps" : "Adresse exacte bientôt précisée");
    return `<article class="card place reveal">
      <span class="pin">${PIN}</span>
      <p class="day-label">${esc(dayLabel(j, i))}</p>
      <p class="venue">${esc(j.lieu)}</p>
      <p class="info">${esc(addr)}<br>${esc(hours)}</p>
      <a class="btn btn-dark" href="${esc(mapsUrl(j))}" target="_blank" rel="noopener">Itinéraire Google Maps</a>
      <div class="row">
        <button class="btn btn-line sm" type="button" data-copy="${i}">Copier l'adresse</button>
      </div>
    </article>`;
  }).join("");
  revealAll($("places"));

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const t = document.createElement("textarea");
      t.value = text; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;opacity:0";
      document.body.append(t); t.select();
      const ok = document.execCommand("copy"); t.remove(); return ok;
    }
  }
  function flash(btn, ok, label) {
    btn.textContent = ok ? "Copié ✓" : "Copie impossible";
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn.textContent = label; }, 2000);
  }
  $("places").addEventListener("click", async e => {
    const b = e.target.closest("[data-copy]");
    if (!b) return;
    const j = JOURS[+b.dataset.copy];
    // Avec des coordonnées GPS, on copie le lien Google Maps exact (facile à partager)
    const link = hasCoords(j) ? "https://maps.google.com/?q=" + j.lat + "," + j.lng : "";
    const text = [j.adresse ? j.lieu + ", " + j.adresse : (link ? j.lieu : query(j)), link].filter(Boolean).join(" — ");
    flash(b, await copyText(text), "Copier l'adresse");
  });

  // =================== Agenda ===================
  const ymd = iso => iso.replace(/-/g, "");
  const addDays = (iso, n) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const hhmmss = t => hm(t).map(x => String(x).padStart(2, "0")).join("") + "00";
  const last = JOURS[JOURS.length - 1];
  const allPlaces = JOURS.map(j => j.lieu).join(" — ") + ", Sénégal";
  const details = JOURS.map(j => {
    const h = isTime(j.heure_debut) ? " à " + fmtTime(j.heure_debut) : "";
    return dayLabel(j, JOURS.indexOf(j)) + h + " — " + j.lieu + (j.adresse ? ", " + j.adresse : "") + "\nItinéraire : " + mapsUrl(j);
  }).join("\n\n");

  // Google Agenda : un événement sur les deux jours, pré-rempli
  (function googleCalendar() {
    let dates;
    if (isTime(JOURS[0].heure_debut) && isTime(last.heure_fin)) {
      let endDate = last.date;
      if (hhmmss(last.heure_fin) <= hhmmss(last.heure_debut || "00:00")) endDate = addDays(last.date, 1);
      dates = ymd(JOURS[0].date) + "T" + hhmmss(JOURS[0].heure_debut) + "/" + ymd(endDate) + "T" + hhmmss(last.heure_fin);
    } else {
      dates = ymd(JOURS[0].date) + "/" + ymd(addDays(last.date, 1)); // journées entières
    }
    const p = new URLSearchParams({ action: "TEMPLATE", text: EVENT, dates, details, location: allPlaces, ctz: "Africa/Dakar" });
    $("gcal-btn").href = "https://calendar.google.com/calendar/render?" + p.toString();
  })();

  // Fichier .ics (iPhone, Outlook) : un événement par jour
  const icsEsc = s => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  const enc = new TextEncoder();
  const fold = line => {
    const out = []; let cur = "", n = 0;
    for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 74) { out.push(cur); cur = " "; n = 1; } cur += ch; n += b; }
    out.push(cur); return out.join("\r\n");
  };
  function buildIcs() {
    const now = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Mamadou et Dieynaba//Invitation//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
    JOURS.forEach((j, i) => {
      L.push("BEGIN:VEVENT", "UID:mariage-mamadou-dieynaba-" + ymd(j.date) + "@invitation", "DTSTAMP:" + now);
      if (isTime(j.heure_debut)) {
        const s = hhmmss(j.heure_debut);
        let e, ed = j.date;
        if (isTime(j.heure_fin)) { e = hhmmss(j.heure_fin); if (e <= s) ed = addDays(j.date, 1); }
        else e = String(Math.min(hm(j.heure_debut)[0] + 4, 23)).padStart(2, "0") + s.slice(2);
        L.push("DTSTART:" + ymd(j.date) + "T" + s + "Z", "DTEND:" + ymd(ed) + "T" + e + "Z"); // Dakar = UTC
      } else {
        L.push("DTSTART;VALUE=DATE:" + ymd(j.date), "DTEND;VALUE=DATE:" + ymd(addDays(j.date, 1)));
      }
      L.push("SUMMARY:" + icsEsc(EVENT + " — " + (j.titre || "Jour " + (i + 1)) + " (" + j.lieu + ")"));
      L.push("LOCATION:" + icsEsc([j.lieu, j.adresse].filter(Boolean).join(", ")));
      L.push("DESCRIPTION:" + icsEsc("Itinéraire : " + mapsUrl(j)), "END:VEVENT");
    });
    L.push("END:VCALENDAR");
    return L.map(fold).join("\r\n") + "\r\n";
  }
  $("ics-btn").addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([buildIcs()], { type: "text/calendar;charset=utf-8" }));
    a.download = "mariage-mamadou-dieynaba.ics";
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  // Album photo : images/album-1.jpg, album-2.jpg… (jusqu'à 40), seules celles présentes s'affichent.
  // On cherche dans l'ordre et on s'arrête après deux numéros manquants de suite
  // (évite des dizaines de requêtes inutiles sur les données mobiles des invités).
  const ALBUM_MAX = 40;
  // Photos privées : chiffrées (AES-GCM) dans images/prive/album-N.bin.
  // Elles ne s'affichent qu'avec le code d'accès, qui sert de clé de déchiffrement.
  const PRIVEES = [2, 3, 4, 6];
  const CODE_KEY = "md-album-code";
  let entries = [];   // { n, src } — src vide tant qu'une photo privée est verrouillée
  let album = [];     // adresses des photos visibles (pour la visionneuse)

  function renderAlbum(animate) {
    album = entries.filter(e => e.src).map(e => e.src);
    let v = 0;
    $("album-grid").innerHTML = entries.map((e, i) => e.src
      ? `<button class="tile${animate ? " reveal" : ""}" type="button" data-i="${v++}" style="transition-delay:${(i % 3) * 110}ms" aria-label="Agrandir la photo ${i + 1} de l'album">
          <img src="${e.src}" alt="Album, photo ${i + 1}" loading="lazy" decoding="async">
        </button>`
      : `<button class="tile locked${animate ? " reveal" : ""}" type="button" data-lock="1" style="transition-delay:${(i % 3) * 110}ms" aria-label="Photo privée : entrer le code pour la voir">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span>Privée</span>
        </button>`).join("");
    // Les photos en paysage occupent toute la largeur (pour ne couper personne)
    $("album-grid").querySelectorAll("img").forEach(img => {
      const mark = () => { if (img.naturalWidth > img.naturalHeight * 1.1) img.parentElement.classList.add("wide"); };
      img.complete ? mark() : img.addEventListener("load", mark);
    });
    $("album-unlock").hidden = !entries.some(e => !e.src);
    if (animate) revealAll($("album-grid"));
  }

  // Déchiffre une photo privée avec le code (échoue si le code est faux)
  async function decryptPhoto(n, code) {
    const buf = new Uint8Array(await (await fetch(`images/prive/album-${n}.bin`)).arrayBuffer());
    const salt = buf.slice(4, 20), iv = buf.slice(20, 32), data = buf.slice(32);
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 200000, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
    return URL.createObjectURL(new Blob([plain], { type: "image/jpeg" }));
  }
  async function unlockAlbum(code) {
    const locked = entries.filter(e => !e.src);
    const urls = await Promise.all(locked.map(e => decryptPhoto(e.n, code)));
    locked.forEach((e, i) => { e.src = urls[i]; });
    try { sessionStorage.setItem(CODE_KEY, code); } catch {}
    renderAlbum(false);
  }

  (async () => {
    let misses = 0;
    for (let i = 1; i <= ALBUM_MAX && misses < 2; i++) {
      if (PRIVEES.includes(i)) { entries.push({ n: i, src: "" }); misses = 0; continue; }
      const src = `images/album-${i}.jpg`;
      if (await exists(src)) { entries.push({ n: i, src }); misses = 0; } else misses++;
    }
  })().then(async () => {
    if (!entries.length) return; // aucune photo : message « bientôt »
    renderAlbum(true);
    $("album-grid").hidden = false;
    $("album-empty").hidden = true;
    // Code déjà saisi pendant cette visite : on déverrouille directement
    let saved = null; try { saved = sessionStorage.getItem(CODE_KEY); } catch {}
    if (saved) unlockAlbum(saved).catch(() => { try { sessionStorage.removeItem(CODE_KEY); } catch {} });
  });

  // Fenêtre du code d'accès
  const codeDlg = $("code-dlg"), codeIn = $("code-in"), codeErr = $("code-err");
  let codeFocus = null;
  function openCode() {
    codeFocus = document.activeElement;
    codeErr.textContent = ""; codeIn.value = "";
    codeDlg.hidden = false; document.body.classList.add("locked");
    setTimeout(() => codeIn.focus(), 50);
  }
  function closeCode() {
    codeDlg.hidden = true; document.body.classList.remove("locked");
    if (codeFocus) codeFocus.focus({ preventScroll: true });
  }
  $("album-unlock").addEventListener("click", openCode);
  $("code-cancel").addEventListener("click", closeCode);
  codeDlg.addEventListener("click", e => { if (e.target === codeDlg) closeCode(); });
  codeDlg.addEventListener("keydown", e => { if (e.key === "Escape") closeCode(); });
  codeIn.addEventListener("input", () => { codeIn.value = codeIn.value.replace(/\D/g, "").slice(0, 4); codeErr.textContent = ""; });
  $("code-form").addEventListener("submit", async e => {
    e.preventDefault();
    const code = codeIn.value.trim();
    if (code.length !== 4) { codeErr.textContent = "Le code contient 4 chiffres."; return; }
    if (!window.crypto || !crypto.subtle) { codeErr.textContent = "Ouvrez le site depuis son adresse internet (https) pour voir ces photos."; return; }
    const ok = $("code-ok"); ok.disabled = true; ok.textContent = "Vérification…";
    try {
      await unlockAlbum(code);
      closeCode();
    } catch {
      codeErr.textContent = "Code incorrect. Réessayez.";
      const box = $("code-form"); box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
      codeIn.select();
    } finally { ok.disabled = false; ok.textContent = "Déverrouiller"; }
  });

  // Visionneuse plein écran de l'album
  const lb = $("lightbox"), lbImg = $("lb-img");
  let list = [], cur = 0, lastFocus = null;
  function show(i) {
    cur = (i + list.length) % list.length;
    lbImg.src = list[cur];
    lbImg.alt = "Mamadou et Dieynaba, photo " + (cur + 1);
    $("lb-count").textContent = (cur + 1) + " / " + list.length;
  }
  function openLb(photos, i) {
    list = photos;
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.classList.add("locked");
    $("lb-close").focus();
  }
  function closeLb() {
    lb.hidden = true;
    document.body.classList.remove("locked");
    if (lastFocus) lastFocus.focus();
  }
  $("album-grid").addEventListener("click", e => {
    const t = e.target.closest(".tile"); if (!t) return;
    if (t.dataset.lock) openCode(); else openLb(album, +t.dataset.i);
  });
  $("lb-close").addEventListener("click", closeLb);
  $("lb-prev").addEventListener("click", () => show(cur - 1));
  $("lb-next").addEventListener("click", () => show(cur + 1));
  lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
  addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") show(cur - 1);
    if (e.key === "ArrowRight") show(cur + 1);
  });
  let x0 = null, y0 = null;
  lb.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  lb.addEventListener("touchend", e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1));
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) closeLb(); // glisser vers le bas pour fermer
    x0 = y0 = null;
  });

  // =================== Notre histoire : s'ouvre pour la lecture au clic ===================
  (function storyEntry() {
    const body = $("story-body"), openBtn = $("story-open"), closeBtn = $("story-close");
    if (!body || !openBtn) return;
    const label = openBtn.firstChild; // nœud texte du bouton
    const set = open => {
      body.hidden = !open;
      openBtn.setAttribute("aria-expanded", String(open));
      label.textContent = open ? "Refermer l'histoire " : "Lire notre histoire ";
    };
    openBtn.addEventListener("click", () => {
      if (!body.hidden) { set(false); return; }
      set(true);
      if (!REDUCED) { body.classList.remove("opening"); void body.offsetWidth; body.classList.add("opening"); }
      dispatchEvent(new Event("resize")); // redessine la ligne dorée
      const first = body.querySelector(".ch");
      setTimeout(() => first && first.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" }), 60);
    });
    if (closeBtn) closeBtn.addEventListener("click", () => {
      set(false);
      $("histoire").scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
      openBtn.focus({ preventScroll: true });
    });
  })();

  // =================== Notre histoire : la ligne se dessine au défilement ===================
  (function saga() {
    const box = $("saga"), fill = $("saga-fill");
    if (!box || !fill) return;
    if (REDUCED) { fill.style.transform = "scaleY(1)"; return; }
    let pending = false;
    const draw = () => {
      pending = false;
      const r = box.getBoundingClientRect();
      if (!r.height) return; // histoire refermée
      const p =Math.min(1, Math.max(0, (innerHeight * 0.65 - r.top) / r.height));
      fill.style.transform = "scaleY(" + p.toFixed(4) + ")";
    };
    addEventListener("scroll", () => { if (!pending) { pending = true; requestAnimationFrame(draw); } }, { passive: true });
    addEventListener("resize", draw);
    draw();
  })();

  // =================== Contacts ===================
  const people = (Array.isArray(cfg.CONTACTS) ? cfg.CONTACTS : []).filter(c => c && c.nom && digits(c.numero).length >= 9);
  if (people.length) {
    $("people").innerHTML = people.map(c => {
      const n = digits(c.numero);
      const pretty = n.length === 12 && n.startsWith("221")
        ? "+221 " + n.slice(3).replace(/^(\d{2})(\d{3})(\d{2})(\d{2})$/, "$1 $2 $3 $4")
        : "+" + n;
      return `<article class="card person reveal">
        <p class="name">${esc(c.nom)}</p>
        ${c.role ? `<p class="role">${esc(c.role)}</p>` : ""}
        <p class="num">${esc(pretty)}</p>
        <div class="row">
          <a class="btn btn-line sm" href="https://wa.me/${n}" target="_blank" rel="noopener" aria-label="Écrire sur WhatsApp à ${esc(c.nom)}">WhatsApp</a>
          <a class="btn btn-line sm" href="tel:+${n}" aria-label="Appeler ${esc(c.nom)}">Appeler</a>
        </div>
      </article>`;
    }).join("");
    $("people").hidden = false;
    $("contacts-intro").textContent = "Pour toute question, n'hésitez pas à nous joindre.";
    revealAll($("people"));
  }

  // =================== Menu flottant ===================
  document.querySelectorAll("[data-go]").forEach(b =>
    b.addEventListener("click", () => $(b.dataset.go).scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" })));

  // Met en valeur la section visible (la dernière dont le haut a dépassé le milieu de l'écran)
  const dockBtns = [...document.querySelectorAll("#dock [data-go]")];
  function updateDock() {
    const mid = innerHeight * 0.45;
    let active = "accueil";
    for (const b of dockBtns) {
      const sec = $(b.dataset.go);
      if (!b.hidden && !sec.hidden && sec.getBoundingClientRect().top <= mid) active = b.dataset.go;
    }
    dockBtns.forEach(b => b.classList.toggle("on", b.dataset.go === active));
  }
  let ticking = false;
  addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { updateDock(); ticking = false; });
  }, { passive: true });
  addEventListener("resize", updateDock);
  function observeSections() { updateDock(); }
  updateDock();

  // =================== Confirmation de présence ===================
  const L23 = cfg.DATE_23_LABEL || "Le 23 janvier";
  const L24 = cfg.DATE_24_LABEL || "Le 24 janvier";
  const PRESENCE_TXT = {
    "23_et_24": "Présent(e) les deux jours (23 et 24 janvier)",
    "23": "Présent(e) " + L23.toLowerCase() + " uniquement (Jaxaay)",
    "24": "Présent(e) " + L24.toLowerCase() + " uniquement (ZAC Mbao)",
    "absent": "Ne pourra malheureusement pas venir",
  };

  // --- Envoi vers un Google Form (aucune base de données ni serveur à gérer) ---
  // Dans config.js, GOOGLE_FORM_LIEN_PREREMPLI contient le « lien prérempli » du
  // Google Form, où chaque champ a été rempli avec son mot-clé :
  // NOM, TELEPHONE, PRESENCE, NOMBRE, MESSAGE. On en déduit l'adresse d'envoi
  // et l'identifiant (entry.XXXX) de chaque question.
  const GFORM = (function parseGoogleForm(link) {
    try {
      if (!link || !/docs\.google\.com\/forms\//.test(link)) return null;
      const u = new URL(link);
      const action = u.origin + u.pathname.replace(/\/(viewform|formResponse)\/?$/, "") + "/formResponse";
      const keys = {};
      u.searchParams.forEach((v, k) => { if (k.startsWith("entry.")) keys[v.trim().toUpperCase()] = k; });
      if (!keys.NOM || !keys.PRESENCE) return null;
      return { action, keys };
    } catch { return null; }
  })(cfg.GOOGLE_FORM_LIEN_PREREMPLI);

  // Texte envoyé dans la colonne « Présence » du Google Sheets
  const PRESENCE_SHEET = {
    "23_et_24": "Les deux jours (23 et 24 janvier)",
    "23": "Le 23 janvier uniquement (Jaxaay)",
    "24": "Le 24 janvier uniquement (ZAC Mbao)",
    "absent": "Absent(e)",
  };

  async function sendToGoogleForm(d) {
    if (!GFORM) throw new Error("FORM_NOT_CONFIGURED");
    const body = new URLSearchParams();
    const put = (key, val) => { if (GFORM.keys[key]) body.append(GFORM.keys[key], val); };
    put("NOM", d.nom);
    put("TELEPHONE", d.telephone);
    put("PRESENCE", PRESENCE_SHEET[d.presence]);
    put("NOMBRE", String(d.nombre_personnes));
    put("MESSAGE", d.message || "");
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 15000);
    try {
      // Google n'autorise pas la lecture de sa réponse (mode no-cors) : si la requête
      // part sans erreur réseau, la réponse est enregistrée dans le Google Sheets.
      await fetch(GFORM.action, { method: "POST", mode: "no-cors", body, signal: ctrl.signal });
    } finally { clearTimeout(t); }
  }

  // Nombre de personnes masqué si l'invité ne vient pas
  $("f-att").addEventListener("change", () => {
    const att = document.querySelector('input[name="att"]:checked');
    $("f-n-wrap").hidden = !!att && att.value === "absent";
  });

  function readForm() {
    const att = document.querySelector('input[name="att"]:checked');
    const presence = att ? att.value : "";
    return {
      nom: $("f-name").value.trim(),
      telephone: $("f-tel").value.trim(),
      presence,
      nombre_personnes: presence === "absent" ? 0 : parseInt($("f-n").value, 10),
      message: $("f-msg").value.trim() || null,
    };
  }
  function validate(d) {
    if (d.nom.length < 2) return ["Merci d'indiquer votre nom.", "f-name"];
    if (digits(d.telephone).length < 6) return ["Merci d'indiquer votre numéro de téléphone.", "f-tel"];
    if (!d.presence) return ["Merci d'indiquer si vous serez présent(e).", null];
    return null;
  }
  const recap = d => [
    "Confirmation – " + EVENT,
    "Nom : " + d.nom,
    d.telephone ? "Téléphone : " + d.telephone : "",
    "Réponse : " + PRESENCE_TXT[d.presence],
    d.presence === "absent" ? "" : "Nombre de personnes : " + d.nombre_personnes,
    d.message ? "Message : " + d.message : "",
  ].filter(Boolean).join("\n");
  const waLink = text => "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);

  function isNetworkError(err) {
    if (!navigator.onLine) return true;
    const m = String((err && (err.message || err.details)) || err || "").toLowerCase();
    return !!err && (err.name === "AbortError" || err.name === "TypeError" ||
      /failed to fetch|network|load failed|abort|timeout/.test(m));
  }

  function showOnly(id) {
    ["form", "done", "fail"].forEach(x => { $(x).hidden = x !== id; });
    $("rsvp").scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" });
  }

  // Avec un numéro WhatsApp : le bouton ouvre WhatsApp avec la réponse déjà rédigée
  // vers ce numéro ; l'invité n'a plus qu'à appuyer sur « Envoyer ».
  // (Si un Google Form est aussi configuré, la réponse y est enregistrée en plus.)
  const SUBMIT_LABEL = HAS_WA ? "Envoyer ma réponse par WhatsApp" : "Envoyer ma réponse";
  $("f-submit").textContent = SUBMIT_LABEL;
  function sendViaWhatsApp(d) {
    const link = waLink(recap(d));
    window.open(link, "_blank"); // dans le geste de l'invité : pas bloqué par le navigateur
    if (GFORM) sendToGoogleForm(d).catch(err => console.error("Google Form :", err));
    $("d-title").textContent = "Plus qu'une étape !";
    $("d-text").textContent = "WhatsApp s'est ouvert avec votre réponse : appuyez sur « Envoyer » pour nous la transmettre. S'il ne s'est pas ouvert, utilisez le bouton ci-dessous.";
    $("d-wa").href = link;
    $("d-wa").textContent = "Ouvrir WhatsApp";
    $("d-wa").hidden = false;
    showOnly("done");
  }

  let lastData = null;
  async function send(d) {
    const btns = [$("f-submit"), $("x-retry")];
    btns.forEach(b => { b.disabled = true; });
    $("f-submit").textContent = "Envoi en cours…";
    try {
      await sendToGoogleForm(d);

      const first = d.nom.split(" ")[0];
      $("d-text").textContent = d.presence === "absent"
        ? "Merci " + first + " de nous avoir prévenus. Vous serez dans nos pensées."
        : "À très bientôt, " + first + " !";
      if (HAS_WA) { $("d-wa").href = waLink(recap(d)); $("d-wa").hidden = false; }
      showOnly("done");
    } catch (err) {
      console.error("Erreur d'envoi :", err);
      const network = err.message !== "FORM_NOT_CONFIGURED" && isNetworkError(err);
      $("x-title").textContent = network ? "Connexion impossible" : "Votre réponse n'a pas pu être enregistrée";
      $("x-text").textContent = (network
        ? "Votre réponse n'a pas été envoyée : il semble y avoir un problème de connexion internet. "
        : "Un problème technique a empêché l'enregistrement. ")
        + (HAS_WA
          ? "Envoyez-la directement par WhatsApp à la place, ou réessayez dans un instant."
          : "Réessayez dans un instant, ou copiez le message ci-dessous pour nous l'envoyer.");
      $("x-msg").textContent = recap(d);
      if (HAS_WA) { $("x-wa").href = waLink(recap(d)); $("x-wa").hidden = false; }
      showOnly("fail");
    } finally {
      btns.forEach(b => { b.disabled = false; });
      $("f-submit").textContent = SUBMIT_LABEL;
    }
  }

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const d = readForm();
    const problem = validate(d);
    if (problem) {
      $("err").textContent = problem[0];
      if (problem[1]) $(problem[1]).focus();
      return;
    }
    $("err").textContent = "";
    lastData = d;
    if (HAS_WA) sendViaWhatsApp(d); else send(d);
  });
  $("x-retry").addEventListener("click", () => lastData && send(lastData));
  $("x-back").addEventListener("click", () => showOnly("form"));
  $("x-copy").addEventListener("click", async () => flash($("x-copy"), await copyText($("x-msg").textContent), "Copier"));
}
