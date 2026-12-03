;(function () {
  try {
    var setting = localStorage.getItem('pm-theme') || 'system'
    var light =
      setting === 'light' ||
      (setting === 'system' && window.matchMedia('(prefers-color-scheme: light)').matches)
    document.documentElement.setAttribute('data-theme', light ? 'light' : 'dark')
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark')
  }
})()