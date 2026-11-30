# Wilde Creative

Custom lifestyle blog for Cloudflare Pages, with a Pages CMS visual editor.

## Publish on Cloudflare (free)
1. In Cloudflare, choose Workers & Pages → Create → Pages → Connect to Git.
2. Choose GitHub repository `alainawilde/Wilde-Creative-` and branch `main`.
3. Framework preset: None. Build command: `npm run build`. Build output directory: `dist`.
4. Deploy. Cloudflare gives you a free `*.pages.dev` address.

## Publish blog posts (free)
1. Sign in at https://app.pagescms.org with GitHub and grant access to this repository.
2. Open Blog posts → New. Write, upload photos, and Save.
3. Pages CMS commits content in `content/posts`; Cloudflare automatically publishes changes.

Edit images in Pages CMS or swap out the temporary Unsplash placeholders used in the starter design. Review the sample articles before sharing them widely. The contact page is informational; a live email signup service is not connected yet.

Local preview: `npm run build` (requires Node 18+). Built pages are in `dist`.
