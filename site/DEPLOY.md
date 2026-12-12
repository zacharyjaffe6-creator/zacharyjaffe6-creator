# Déploiement de l'aperçu privé — Cloudflare Workers

L'aperçu est servi par un **Worker Cloudflare avec static assets** (pas Cloudflare Pages) :

- `dist/` (build Vite) contient les fichiers du site ;
- `worker.js` s'exécute **avant** chaque fichier (`run_worker_first`) et exige une **Basic Auth** ;
- sans les secrets `BASIC_USER` et `BASIC_PASS`, le site reste **fermé (503)** ;
- **noindex** partout : balise `<meta name="robots">`, en-tête `X-Robots-Tag` sur chaque réponse, `/robots.txt` en `Disallow: /`.
  Seul `/robots.txt` répond sans mot de passe (il ne révèle rien et indique aux robots de ne rien indexer).
- Nom du Worker : `sn-apercu-de113eb9` (aléatoire). Adresse après déploiement :
  `https://sn-apercu-de113eb9.<ton-sous-domaine>.workers.dev` (Wrangler l'affiche à la fin).

## Prérequis sur le Mac

- Node.js 20 ou plus récent (`node -v` pour vérifier ; sinon l'installer depuis nodejs.org).
- Un compte Cloudflare (gratuit suffit).
- Un accès GitHub au dépôt (s'il est privé, `git clone` demandera de s'identifier).

## Commandes, dans l'ordre (Terminal)

```bash
mkdir -p ~/Projets
git clone --branch claude/jolly-wozniak-iofkup --single-branch https://github.com/zacharyjaffe6-creator/zacharyjaffe6-creator.git ~/Projets/sn-sneakers
cd ~/Projets/sn-sneakers/site
npm install
npx wrangler login
npx wrangler secret put BASIC_USER
npx wrangler secret put BASIC_PASS
npm run cf:deploy
```

- `npx wrangler login` ouvre le navigateur pour autoriser Wrangler sur ton compte Cloudflare (une seule fois).
- Les deux `secret put` demandent la valeur à taper (elle n'apparaît pas et n'est jamais écrite dans le dépôt).
  Si Wrangler propose de créer le Worker `sn-apercu-de113eb9` parce qu'il n'existe pas encore, réponds **Y**.
- `npm run cf:deploy` = `vite build` puis `wrangler deploy`.

## Mettre à jour l'aperçu plus tard

```bash
cd ~/Projets/sn-sneakers
git pull
cd site
npm install
npm run cf:deploy
```

## Changer le mot de passe

```bash
cd ~/Projets/sn-sneakers/site
npx wrangler secret put BASIC_PASS
```

(effet immédiat, sans redéployer)

## Tester en local avant de publier (facultatif)

```bash
cd ~/Projets/sn-sneakers/site
printf 'BASIC_USER=test\nBASIC_PASS=test\n' > .dev.vars
npm run cf:dev
```

puis ouvrir http://localhost:8787 (identifiant `test` / `test`). Le fichier `.dev.vars` est ignoré par git.

## Retirer l'aperçu

```bash
cd ~/Projets/sn-sneakers/site
npx wrangler delete
```
