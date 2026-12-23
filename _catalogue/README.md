# Cobalt catalogue source

The homepage and Games page are generated from the shared bilingual catalogue.
This folder contains the renderer, verified page dates, styles, JavaScript, fonts
and prepared thumbnails used in this release.

From this folder run `python3 scripts/build_catalogue.py`. Python 3 and R with the
`yaml` and `jsonlite` packages are required. The output is written to `html/`.
Publish its `index.html` and versioned `assets/portfolio/` directory at the domain
root, then publish `games.html` as `index.html` in the Games repository.

The feature selection is in `data/project_catalog.yml`. Update indicators refer
to the linked projects' verified deployments. Rebuilding this catalogue does not
advance those dates. The canonical working source is the local Web workspace.

## Order of the projects

"All projects" on the homepage runs newest first by `first_published`: the day the
page first went live (Europe/Madrid). Never change it when a project is updated, so
updates do not move cards. `last_published` is only the date shown on the card.
Every new project needs both fields; the build fails without them. The Games page
keeps the hand-set order of the `games` section in `data/project_catalog.yml`.

## Newsletter text for new projects

Every new project added to `data/project_catalog.yml` also gets an optional
`newsletter` field, with `en` and `es` in that order. Write 2 or 3 warm, plain
sentences in the first person, saying what the project is and why it is worth
opening. Show Daniel both texts before publishing.

```yaml
        newsletter:
          en: "…"
          es: "…"
```

The field is optional: existing projects without it stay valid. It does not appear
on the homepage or the Games page.
