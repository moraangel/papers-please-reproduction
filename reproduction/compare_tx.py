#!/usr/bin/env python3
"""
Compare your crawl's collated detector output against Minocha's released data.

Usage:
    python3 compare_tx.py mine-tx.csv tx.csv.gz

- mine-tx.csv : output of `collate-results` on YOUR crawled HTML
- tx.csv.gz   : the authors' released Texas file (analysis/data/tx.csv.gz)

Both files share the same schema: a `name` column (domain), the metadata
columns is_empty/parse_error/cloudflare/rta/meta_info, then one column per
age-verification provider (0/1 or a count). Comparison is done on the inner
join of domains present in BOTH crawls.
"""
import sys
import pandas as pd

META = {"name", "is_empty", "parse_error", "cloudflare", "rta", "meta_info"}


def load(path):
    df = pd.read_csv(path)
    df = df.loc[:, ~df.columns.str.startswith("Unnamed")]  # drop leading index col
    df["name"] = df["name"].astype(str).str.strip().str.lower()
    df = df.drop_duplicates(subset="name")
    return df


def main():
    if len(sys.argv) != 3:
        sys.exit("usage: python3 compare_tx.py mine-tx.csv tx.csv.gz")

    mine = load(sys.argv[1])
    theirs = load(sys.argv[2])

    provider_cols = [c for c in theirs.columns if c not in META]
    shared = [c for c in provider_cols if c in mine.columns]
    missing = [c for c in provider_cols if c not in mine.columns]
    if missing:
        print(f"note: {len(missing)} provider column(s) absent from your CSV "
              f"(detector set differs?): {', '.join(missing[:8])}"
              f"{' ...' if len(missing) > 8 else ''}\n")

    for df in (mine, theirs):
        for c in shared:
            df[c] = pd.to_numeric(df[c], errors="coerce").fillna(0)

    def has_av(df):
        return (df[shared].sum(axis=1) > 0).astype(int)

    mine["_av"] = has_av(mine)
    theirs["_av"] = has_av(theirs)

    j = mine[["name", "_av"] + shared].merge(
        theirs[["name", "_av"] + shared],
        on="name", suffixes=("_mine", "_theirs"), how="inner",
    )

    print(f"your sites: {len(mine):,}   their sites: {len(theirs):,}   "
          f"overlap (compared): {len(j):,}\n")
    if len(j) == 0:
        sys.exit("No overlapping domains yet.")

    print("AV prevalence on the overlap:")
    print(f"  yours:   {j['_av_mine'].mean()*100:.3f}%  "
          f"({int(j['_av_mine'].sum()):,} sites)")
    print(f"  theirs:  {j['_av_theirs'].mean()*100:.3f}%  "
          f"({int(j['_av_theirs'].sum()):,} sites)\n")

    both = int(((j._av_mine == 1) & (j._av_theirs == 1)).sum())
    only_mine = int(((j._av_mine == 1) & (j._av_theirs == 0)).sum())
    only_theirs = int(((j._av_mine == 0) & (j._av_theirs == 1)).sum())
    neither = int(((j._av_mine == 0) & (j._av_theirs == 0)).sum())
    print("Has-any-AV agreement:")
    print(f"  both flag AV:     {both:,}")
    print(f"  only yours:       {only_mine:,}")
    print(f"  only theirs:      {only_theirs:,}")
    print(f"  neither:          {neither:,}")
    print(f"  overall agreement:{(both+neither)/len(j)*100:>8.3f}%")
    if both + only_mine + only_theirs:
        jac = both / (both + only_mine + only_theirs) * 100
        print(f"  agreement on AV sites (Jaccard): {jac:.1f}%\n")

    print("Per-provider positive counts on the overlap (sorted by theirs):")
    rows = []
    for c in shared:
        th = int((j[f"{c}_theirs"] > 0).sum())
        mi = int((j[f"{c}_mine"] > 0).sum())
        if th or mi:
            rows.append((c, th, mi))
    rows.sort(key=lambda r: -r[1])
    print(f"  {'provider':24}{'theirs':>9}{'yours':>9}")
    for name, th, mi in rows:
        print(f"  {name:24}{th:>9}{mi:>9}")


if __name__ == "__main__":
    main()
