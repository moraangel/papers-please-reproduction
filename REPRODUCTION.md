# Reproduction: *Papers, Please: A First Look at Age Verification on the Web*

Standalone reproduction by Angel Mora (COSC 5300), based on the artifact
repository by Shreyas Minocha et al. (IEEE S&P 2026):
https://github.com/shreyasminocha/papers-please

Minocha's original LICENSE and source are retained. This repo adds a
single-state (Texas) reproduction and the scripts below.

## Artifacts reproduced
1. **CrUX crawl** — partial: ~44k of 1,000,000 domains, single state (TX) on a
   Vultr VPS rather than the full inter-state crawl (not required of evaluators).
2. **AVP detection** — ran the provided detectors over the crawled pages.
3. **Analytical replication** — ran `analysis/prevalence.ipynb` on the authors'
   released CSVs; statistics and figures match (e.g., TX 1,602 sites = 0.21%).
4. **Yoti selfie bypass** — extension installed; the authors' live demo was
   retired, so the toDataURL image-swap mechanism was reconstructed in a local
   HTML demo rather than run against Yoti's production service.

## Changes to the original source
- `crawl/crawler/crawl.py` — crawler fixes to run under the VPS/container:
  SOCKS5 proxy flag, Chrome binary path, pinned chromedriver, X11/ozone flag,
  per-run profile cleanup, and large-page handling. *(verify against git diff)*
- `crawl/crawler/main.py` — capped `NUM_TARGETS` at 100,000 for the run.
- `analysis/src/prevalence/run_detectors.py` — detector-run tweak
  (resume / skip already-processed pages). *(verify against git diff)*

## Added scripts (`reproduction/`)
- `score_mine.py` — scores a crawl's detection CSV using the paper's validated
  rule (curated providers only, control rows dropped, Yoti catch-all zeroed),
  vs. the naive "any column > 0" count.
- `plot_providers.py` — per-provider prevalence figure.
- `compare_tx.py` — compares this crawl's detections against the released TX CSV.
- `my_analysis.py` — prevalence / rank-distribution analysis of the TX crawl.

## Not included
Raw crawled HTML, collated CSVs, `mine-tx.csv`, figures, logs, and build
artifacts (container image, .venv, Chrome .deb) — see `.gitignore`.
