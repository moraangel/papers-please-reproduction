#!/usr/bin/env python3
"""
Score YOUR crawl's detection output the way the paper counts age verification,
instead of the naive "any provider column > 0" rule we used before.

Usage:
    python3 score_mine.py mine-tx.csv
    python3 score_mine.py mine-tx.csv --released /path/to/tx.csv.gz

What the paper's prevalence.ipynb (process_dfs) actually does:
  1. DROP control/sentinel rows -- names beginning with "_".  These are the
     authors' injected test sites and they trip every detector at once; they
     are the ~3,600 "co-firing cluster" that wrecked our earlier naive count.
  2. Count only the 57 CURATED providers (PROVIDER_NAMES).  The broad
     `CatchAll` / `Generic` buckets are NOT detections and never count.
  3. Zero out Yoti's low-confidence "subdomain_or_path_catchall" matches.
  4. (Paper only) subset to the sites shared across GA+TX+NY.  You crawled one
     state so you can't do this; on the released TX file it trims 1,853 -> 1,602
     (~14%), so read your single-state number as a slight over-count of what the
     full intersection would give.

Paper TX headline: 1,602 / 780,391 = 0.21%.  Your sample is a RANDOM draw across
CrUX ranks, not the top-ranked shared set, so your rate need not equal 0.21%
even counted identically -- prevalence varies by rank.  What's now
apples-to-apples is the COUNTING RULE, not the site population.
"""
import sys, json
import pandas as pd

PROVIDER_NAMES = ['1Account','Acuant','AgeChecked','AgeChecker.net','AgeGo','AgeVerif',
'Aristotle','Authenteq','Aware','BioID','BlueCheck','BorderAge','ComplyCube','Daon',
'EarthID','Emblem','GBG','Hyperverge','ID RnD','ID.me','IProov','IdNow','Idemia',
'Idenfy','Identomat','Idology','Ike','Incode','Jumio','KidsWebServices','Luciditi',
'Mitek','Ondato','OneID','OneSpan','Onfido','Opale','Paravision','Persona','Privately',
'Privo','ROC','Regula','Scytales','ShareRing','Shufti','Socure','Sumsub','SurePassIo',
'TokenOfTrust','Trulioo','Trustmatic','Veratad','Veridas','Veriff','VerifyMyAge','Yoti']


def load(path):
    df = pd.read_csv(path)
    return df.loc[:, ~df.columns.str.startswith('Unnamed')]


def yoti_catchall_mask(df):
    """Rows whose only Yoti evidence is the low-confidence path/subdomain match."""
    if 'meta_info' not in df.columns:
        return pd.Series(False, index=df.index)
    def f(b):
        try:
            m = json.loads(b) if isinstance(b, str) else {}
        except Exception:
            return False
        if not isinstance(m, dict):
            return False
        return json.dumps(m.get('Yoti', [])) == '["subdomain_or_path_catchall"]'
    return df['meta_info'].fillna('{}').apply(f)


def score(df, label):
    raw = len(df)
    # step 1: drop control/sentinel sites (authors' process_dfs does this first)
    df = df[~df['name'].astype(str).str.startswith('_')].copy()
    n = len(df)

    present = [c for c in PROVIDER_NAMES if c in df.columns]
    all_cols = [c for c in df.columns
                if c not in {'name','is_empty','parse_error','cloudflare','rta','meta_info'}]
    for c in set(present) | set(all_cols):
        df[c] = pd.to_numeric(df[c], errors='coerce').fillna(0)

    naive = int(df[all_cols].sum(axis=1).astype(bool).sum())          # old rule
    df.loc[yoti_catchall_mask(df), 'Yoti'] = 0
    valid = int(df[present].sum(axis=1).astype(bool).sum())           # paper's rule

    print(f"\n==== {label} ====")
    print(f"rows in file:                        {raw:,}  (control '_' rows dropped: {raw-n:,})")
    print(f"sites counted:                       {n:,}")
    print(f"naive  (any column>0, buckets in):   {naive:,}  ({naive/n*100:.3f}%)   <- old, inflated")
    print(f"VALID  (57 providers, Yoti cleaned): {valid:,}  ({valid/n*100:.3f}%)   <- paper's rule")

    missing = [c for c in PROVIDER_NAMES if c not in df.columns]
    if missing:
        print(f"note: {len(missing)} provider column(s) absent from this file: "
              f"{', '.join(missing[:8])}{'...' if len(missing)>8 else ''}")
    counts = {c: int((df[c] > 0).sum()) for c in present}
    top = [f"{k} {v}" for k, v in sorted(counts.items(), key=lambda x:-x[1])[:12] if v]
    print("top providers (validated):", ", ".join(top))
    return valid, n


def main():
    if len(sys.argv) < 2:
        sys.exit("usage: python3 score_mine.py mine-tx.csv [--released tx.csv.gz]")
    score(load(sys.argv[1]), f"MY CRAWL  ({sys.argv[1]})")
    if '--released' in sys.argv:
        rel = sys.argv[sys.argv.index('--released') + 1]
        score(load(rel), f"RELEASED {rel}  (single-state, no 3-way intersection)")


if __name__ == '__main__':
    main()