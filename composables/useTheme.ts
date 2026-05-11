export const useTheme = () => {
  const isDark = useState<boolean>('theme-dark', () => true)

  function applyTheme(dark: boolean) {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('rra-theme', dark ? 'dark' : 'light')
  }

  function toggle() {
    isDark.value = !isDark.value
    applyTheme(isDark.value)
  }

  function init() {
    const saved = localStorage.getItem('rra-theme')
    const prefersDark = saved === null
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : saved === 'dark'
    isDark.value = prefersDark
    applyTheme(prefersDark)
  }

  return { isDark, toggle, init }
}
