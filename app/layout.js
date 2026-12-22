import '@fontsource/manrope/latin-500.css'
import '@fontsource/manrope/latin-700.css'
import '@fontsource/bodoni-moda/latin-400.css'
import '@fontsource/bodoni-moda/latin-400-italic.css'
import './style.css'
export const metadata={title:'MONOLITH — Private Residences',description:'Explore material, light and space in three residential studies across Europe.'}
export default function Layout({children}){return <html lang="en"><head><link rel="preload" href="/monolith/villa.glb" as="fetch" crossOrigin="anonymous"/><link rel="icon" href="/monolith/icon.svg"/></head><body>{children}</body></html>}
