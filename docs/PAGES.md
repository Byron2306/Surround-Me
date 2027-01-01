# Published town demo

Public URL: https://byron2306.github.io/Surround-Me/

The existing GitHub Pages deployment builds the repository root from `main`. The latest update is committed to main after its local checks. The root includes `.nojekyll`, so local module/asset paths are served without Jekyll rewriting. `release.json` identifies the content base and the public demo entry.

`pages-entry.mjs` canonicalises this project's public GitHub Pages URL to `district=town&first-walk=1` before importing the game. Legacy Civic/Fringe query bookmarks on that entry therefore open the current town demo. Old playtest links and Greyline preset buttons are removed from the title HTML. Development URLs on localhost retain their existing review flags. Repository history and source archives are retained; they are not selectable as public title-screen builds.

No save keys are cleared by publication. GitHub Pages and localhost have different browser storage origins, so local progress is not automatically transferred to the hosted site. The public demo uses the existing First Walk save slot. New demo remains an explicit user action.

For a browser that already had the older build open, hard-refresh once after deployment. The public entry and game module have updated release query tags. The latest score, casebook, tree and room-effects update is documented in `docs/THE-LAST-ADMISSION.md`; the preceding enemy update is documented in `docs/FACES-IN-THE-FOG.md`; the preceding encounter update is documented in `docs/REACTIVE-ENCOUNTERS.md`; the preceding atmosphere update is documented in `docs/FOGBOUND-TOWN.md`. Browser/GPU frame rates and an audible mix review remain to be confirmed.
