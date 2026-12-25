(() => {
  const links = document.querySelectorAll('a[data-platform][href^="https://"]');
  // Une annonce sans destination reste en prévisualisation.
  if (!links.length) return;

  const id = document.documentElement.dataset.releaseId;
  const params = new URLSearchParams(location.search);
  const value = name => params.get(name)?.trim() || null;
  const source = value("utm_source")?.toLowerCase();
  // Avec les anciens liens, Medium désigne la campagne et Campaign la partie.
  const legacy = params.has("utm_medium") && !params.has("utm_music_part");
  const utm = {
    utm_source: !source || ["unknown", "inconnu", "inconnue", "null", "(not set)"].includes(source)
      ? null : source,
    utm_campaign: value(legacy ? "utm_medium" : "utm_campaign"),
    utm_music_part: value(legacy ? "utm_campaign" : "utm_music_part"),
    utm_content: value("utm_content") || value("utm_creative")
  };
  // track v6 conserve les colonnes historiques. Les vues privées les renomment.
  const storageFields = {
    utm_source: utm.utm_source,
    utm_medium: utm.utm_campaign,
    utm_campaign: utm.utm_music_part,
    utm_content: utm.utm_content
  };
  window.releaseTracking = { id, links, utm };

  const endpoint = "https://minondxdissssqrzhwuu.supabase.co/functions/v1/track";
  const key = "release_session:" + id;
  const attribution = JSON.stringify(utm);
  let session;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.attribution === attribution && saved.id && Date.now() - saved.time < 1800000) {
      session = saved;
    }
  } catch { /* Stockage indisponible ou illisible. */ }

  async function send(type, platform) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, session_id: session.id, release_id: id, platform, ...storageFields }),
        keepalive: true
      });
      if (!response.ok) console.error("Analytics", type, response.status);
    } catch {
      console.error("Analytics failed", type);
    }
  }

  function refreshSession() {
    const now = Date.now();
    const expired = !session || now - session.time >= 1800000;
    if (expired) session = { id: crypto.randomUUID(), attribution };
    session.time = now;
    try {
      localStorage.setItem(key, JSON.stringify(session));
    } catch { /* La session reste en mémoire. */ }
    return expired;
  }

  if (!window.crypto?.randomUUID) return;
  refreshSession();
  send("session");
  for (const link of links) {
    link.addEventListener("click", () => {
      if (refreshSession()) send("session");
      send("click", link.dataset.platform);
    });
  }
})();
