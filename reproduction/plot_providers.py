#!/usr/bin/env python3
"""
Recreate the paper's per-provider prevalence figure for YOUR crawl.

Usage:
    python3 plot_providers.py mine-tx.csv
    python3 plot_providers.py mine-tx.csv --released pp/analysis/data/tx.csv.gz
    python3 plot_providers.py mine-tx.csv --top 25 --out providers.png

Counts a site under a provider using the paper's validated rule (same as
score_mine.py): control rows dropped, 57 curated providers only, Yoti's
low-confidence subdomain/path match zeroed. Bars show PREVALENCE (% of the
counted sites), so a small sample and the full released file sit on one axis;
each bar is labelled with the raw site count too.
"""
import sys, json
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

PROVIDER_NAMES = ['1Account','Acuant','AgeChecked','AgeChecker.net','AgeGo','AgeVerif',
'Aristotle','Authenteq','Aware','BioID','BlueCheck','BorderAge','ComplyCube','Daon',
'EarthID','Emblem','GBG','Hyperverge','ID RnD','ID.me','IProov','IdNow','Idemia',
'Idenfy','Identomat','Idology','Ike','Incode','Jumio','KidsWebServices','Luciditi',
'Mitek','Ondato','OneID','OneSpan','Onfido','Opale','Paravision','Persona','Privately',
'Privo','ROC','Regula','Scytales','ShareRing','Shufti','Socure','Sumsub','SurePassIo',
'TokenOfTrust','Trulioo','Trustmatic','Veratad','Veridas','Veriff','VerifyMyAge','Yoti']

NAVY, VERMILLION = "#013E7D", "#D55E00"   # colorblind-safe, high-contrast pair


def yoti_catchall_mask(df):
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


def provider_counts(path):
    """-> (counts Series indexed by provider, n_sites) under the validated rule."""
    df = pd.read_csv(path)
    df = df.loc[:, ~df.columns.str.startswith('Unnamed')]
    df = df[~df['name'].astype(str).str.startswith('_')].copy()
    present = [c for c in PROVIDER_NAMES if c in df.columns]
    for c in present:
        df[c] = pd.to_numeric(df[c], errors='coerce').fillna(0)
    df.loc[yoti_catchall_mask(df), 'Yoti'] = 0
    counts = pd.Series({c: int((df[c] > 0).sum()) for c in present})
    return counts, len(df)


def main():
    if len(sys.argv) < 2:
        sys.exit("usage: python3 plot_providers.py mine-tx.csv "
                 "[--released tx.csv.gz] [--top N] [--out file.png]")
    mine_path = sys.argv[1]
    rel_path = sys.argv[sys.argv.index('--released') + 1] if '--released' in sys.argv else None
    top = int(sys.argv[sys.argv.index('--top') + 1]) if '--top' in sys.argv else 20
    out = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else "provider_prevalence.png"

    mine_c, mine_n = provider_counts(mine_path)
    mine_pct = mine_c / mine_n * 100
    order = mine_pct.sort_values(ascending=True)          # ascending -> biggest at top in barh
    order = order[order > 0]
    if len(order) > top:
        order = order.iloc[-top:]
    provs = list(order.index)

    rel_c = rel_n = None
    if rel_path:
        rel_c, rel_n = provider_counts(rel_path)
        rel_pct = rel_c.reindex(provs).fillna(0) / rel_n * 100

    fig, ax = plt.subplots(figsize=(9, max(4, 0.42 * len(provs) + 1.5)))
    y = range(len(provs))
    h = 0.4 if rel_path else 0.68

    if rel_path:
        ax.barh([i + h/2 for i in y], [mine_pct[p] for p in provs], h,
                color=NAVY, label=f"My crawl (n={mine_n:,})")
        ax.barh([i - h/2 for i in y], [rel_pct[p] for p in provs], h,
                color=VERMILLION, alpha=0.9, label=f"Released TX (n={rel_n:,})")
        for i, p in zip(y, provs):
            ax.text(mine_pct[p], i + h/2, f" {mine_c[p]:,}", va='center', ha='left', fontsize=7)
            ax.text(rel_pct[p],  i - h/2, f" {int(rel_c.get(p,0)):,}", va='center', ha='left', fontsize=7)
        ax.legend(frameon=False, fontsize=9)
    else:
        ax.barh(list(y), [mine_pct[p] for p in provs], h, color=NAVY)
        for i, p in zip(y, provs):
            ax.text(mine_pct[p], i, f" {mine_c[p]:,}", va='center', ha='left', fontsize=8)

    ax.set_yticks(list(y)); ax.set_yticklabels(provs, fontsize=9)
    ax.set_xlabel("Prevalence (% of sites)")
    ax.set_title(f"Age-verification provider prevalence — my TX crawl"
                 + (" vs released" if rel_path else ""), fontsize=12)
    ax.spines[['top', 'right']].set_visible(False)
    ax.grid(axis='x', color="#E6E6E6", linewidth=0.8)
    ax.set_axisbelow(True)
    fig.tight_layout()
    fig.savefig(out, dpi=200, bbox_inches='tight')
    print(f"wrote {out}")
    print(f"my crawl: {mine_n:,} sites, {int((mine_c>0).sum())} providers detected, "
          f"top: {', '.join(provs[::-1][:5])}")


if __name__ == '__main__':
    main()