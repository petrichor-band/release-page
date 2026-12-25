(() => {
  const release = window.releaseTracking;
  if (!release) return;
  const pixelId = {
    stay: "1399439901620275",
    toyk: null // Identifiant du pixel dédié à TOYK, à renseigner avant la sortie.
  }[release.id];
  if (!/^[0-9]+$/.test(pixelId)) return;

  !function(f,b,e,v,n,t,s) {
    if(f.fbq)return;
    n=f.fbq=function(){
      n.callMethod
        ? n.callMethod.apply(n,arguments)
        : n.queue.push(arguments)
    };
    if(!f._fbq)f._fbq=n;
    n.push=n;
    n.loaded=!0;
    n.version='2.0';
    n.queue=[];
    t=b.createElement(e);
    t.async=!0;
    t.src=v;
    s=b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t,s);
  }(
    window,
    document,
    'script',
    'https://connect.facebook.net/en_US/fbevents.js'
  );

  fbq("init", pixelId);
  fbq("track", "PageView");
  const details = {
    content_name: document.getElementById("title").textContent,
    release_id: release.id,
    ...release.utm
  };
  fbq("track", "ViewContent", { ...details, content_category: "music_release_page" });
  for (const link of release.links) {
    link.addEventListener("click", () => {
      fbq("trackCustom", "StreamingClick", {
        ...details, content_type: "music", platform: link.dataset.platform
      });
    });
  }
})();
