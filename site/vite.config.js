import { defineConfig } from 'vite';
// base relatif : le build fonctionne sous n'importe quel chemin (prévisualisation, sous-dossier…)
// deux entrées : la page d'accueil animée (index.html) et les pages de contenu (seite.html, routeur par ancre)
export default defineConfig({ base: './', build: { rollupOptions: { input: { main: 'index.html', seite: 'seite.html' } } } });
