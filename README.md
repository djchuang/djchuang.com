# djchuang.com

The site is built with [Astro](https://astro.build) and edited with [Sveltia CMS](https://sveltiacms.app). Every post and page is a Markdown file in this repository.

| Where | What |
| --- | --- |
| `src/content/posts/` | Blog posts. `my-post.md` is djchuang.com/my-post/ |
| `src/content/pages/` | Pages. The folder is the address: `about/family.md` is djchuang.com/about/family/ |
| `src/content/home.md`, `src/data/site.json` | Home page greeting, site title and menus |
| `src/data/colors.json` | Color scheme, chosen in the CMS under **Site > Colors** |
| `src/data/redirects.json` | Short links and old addresses, and where each one goes |
| `src/layouts/Base.astro` | The frame around every page, including the Google Analytics ID |
| `public/docs/` | Old documents, at the addresses they have always had |
| `public/admin/` | Sveltia CMS and its settings |
| `cms/` | Our change to Sveltia CMS: bulk delete on search results |
| `public/wp-content/uploads/` | Images and audio, at the addresses WordPress used. GitHub refuses files over 100 MB, and the whole site must stay under 1 GB |

## Run it on your computer

Needs Node 22.12 or newer.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # writes the finished site, with its search index, to dist/
npm run preview  # serves dist/
```

## Put it online

The workflow in `.github/workflows/astro.yml` publishes the site to GitHub Pages. It works at the plain Pages address, djchuang.github.io/djchuang.com/, and at your own domain once you set one under **Settings > Pages**.

Any other static host works too: use build command `npm run build` and output folder `dist`.

Each change saved to `main`, including from the CMS, then republishes the site. That also rewrites `/sitemap.xml`, the list of every published page for search engines.

## Edit with Sveltia CMS

Open `/admin/` on the published site and choose **Sign In Using Access Token**. The page links to GitHub, where you create a personal access token that can read and write this repository. Nothing else needs setting up.

To get a one-click **Sign In with GitHub** button instead, set up [Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth) and add its address to `public/admin/config.yml` as `base_url`, under `backend`.

To edit files on your own computer, run `npm run dev`, open http://localhost:4321/admin/index.html in Chrome or Edge, and choose **Work with Local Repository**.

This repository is public, so a post marked as a draft is hidden from the site but can still be read on GitHub.

### The editor's own copy

`public/admin/cms/` is a copy of Sveltia CMS with one addition, `cms/search-bulk-delete.patch`: checkboxes, Select All and Delete on search results. Being a copy, it doesn't update itself. To move to a newer version, on a Mac or Linux:

```sh
sh scripts/build-cms.sh 5.27.1
```

To go back to the standard, self-updating Sveltia CMS, point the script in `public/admin/index.html` at `https://unpkg.com/@sveltia/cms/dist/sveltia-cms.js`.

## Import from WordPress again

```sh
npm run import:wordpress -- djchuang.com.xml --alt djchuang.wordpress.com.*.xml
npm run import:media
```

The first command **replaces everything** in `src/content/posts` and `src/content/pages`, so only use it before you start editing here. The second copies images from the two live WordPress blogs, so run it before either is switched off. Everything from the second blog, djchuang.wordpress.com, is tagged `alt`.

Never commit the `.xml` file: it holds drafts, private pages, and commenters' email and IP addresses.
