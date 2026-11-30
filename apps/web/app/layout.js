import './style.css';
export const metadata = { title:'Lume — radar de oportunidades', description:'Descubra oportunidades além do óbvio.' };
const themeScript = `(()=>{try{const saved=localStorage.getItem('lume-theme');const theme=saved==='dark'?'dark':'light';document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme}catch{}})()`;
export default function Layout({children}) { return <html lang="pt-BR" data-theme="light" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:themeScript}} /></head><body>{children}</body></html>; }
