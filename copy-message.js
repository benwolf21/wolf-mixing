(() => {
  const button = document.getElementById('fb-copy')
  const message = document.getElementById('fb-text')
  const status = document.getElementById('copy-status')
  const fr = document.documentElement.lang === 'fr'
  let revision = 0
  document.getElementById('startform').addEventListener('submit', () => {
    revision++
    status.textContent = ''
  })
  button.addEventListener('click', async () => {
    const attempt = revision
    const text = message.value
    if (!text || button.disabled) return
    button.disabled = true
    status.textContent = fr ? 'Copie en cours…' : 'Copying…'
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        message.select()
        if (!document.execCommand('copy')) throw new Error('Copy unavailable')
      }
      if (attempt === revision) status.textContent = fr ? 'Message copié.' : 'Message copied.'
    } catch {
      if (attempt !== revision) return
      message.focus()
      message.select()
      status.textContent = fr
        ? 'Copie automatique impossible. Utilise la commande Copier sur le texte sélectionné.'
        : 'Automatic copy failed. Use Copy on the selected text.'
    } finally {
      button.disabled = false
    }
  })
})()
