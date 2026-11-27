export const THEME_STORAGE_KEY = 'airwise-theme'

export type ThemeMode = 'light' | 'dark'

export const themeInitScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t==='dark'){var root=document.documentElement;root.classList.add('theme-dark','dark');root.dataset.theme='dark';root.style.colorScheme='dark'}}catch(e){}})();`
