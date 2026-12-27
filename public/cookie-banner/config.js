(() => {
  const toggleMaps = enabled => {
    const map = document.getElementById('google-map')
    if (!map?.dataset.embed) return
    map.hidden = !enabled
    if (enabled) map.src = map.dataset.embed
    else map.removeAttribute('src')
  }

  window.silktideCookieBannerManager?.updateCookieBannerConfig({
    background: { showBackground: false },
    cookieIcon: { position: 'bottomLeft' },
    cookieTypes: [
      { id: 'necessary', name: 'Necessary', required: true,
        description: '<p>Remembers your privacy choices on this device.</p>' },
      { id: 'functional', name: 'Embedded maps', required: false,
        description: '<p>Allow Google Maps to load on our contact page. Directions are available separately.</p>',
        onAccept: () => toggleMaps(true), onReject: () => toggleMaps(false) }
    ],
    text: {
      banner: { description: '<p>We save your privacy choices on this device. Allow optional Google Maps to see the warehouse map. <a href="/cookie-policy.html">Cookie policy</a></p>' },
      preferences: { title: 'Privacy preferences', description: '<p>Choose which optional services can load.</p>' }
    }
  })
})()
