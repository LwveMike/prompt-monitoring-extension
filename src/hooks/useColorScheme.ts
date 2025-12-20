import { useMediaQuery } from './useMediaQuery'

export function useColorScheme(): 'dark' | 'light' {
  const isDarkMode = useMediaQuery('(prefers-color-scheme: dark)')

  return isDarkMode ? 'dark' : 'light'
}
