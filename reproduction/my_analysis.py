#!/usr/bin/env python3
"""
Notebook-style analysis of YOUR own Texas crawl results (mine-tx.csv).
Mirrors the reproducible single-state pieces of Minocha's prevalence.ipynb:
prevalence, provider concentration, and prevalence by CrUX rank. Saves figures.

Usage:
  python3 my_analysis.py ~/mine-tx.csv ~/pp/analysis/data/202506.csv ~/figures
"""
import os
import sys
import pandas as pd
import matplotlib
matplotlib.use("Agg")                 # headless: write PNGs, no display
import matplotlib.pyplot as plt

META = {"name", "is_empty", "parse_error", "cloudflare", "rta", "meta_info"}

mine_path = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser("~/mine-tx.csv")
crux_path = sys.argv[2] if len(sys.argv) > 2 else os.path.expanduser("~/pp/analysis/data/202506.csv")
outdir    = sys.argv[3] if len(sys.argv) > 3 else os.path.expanduser("~/figures")
os.makedirs(outdir, exist_ok=True)

df = pd.read_csv(mine_path)
df = df.loc[:, ~df.columns.str.startswith("Unnamed")]
df["name"] = df["name"].astype(str).str.strip().str.lower()
df = df.drop_duplicates("name")
prov = [c for c in df.columns if c not in META]
df[prov] = df[prov].apply(pd.to_numeric, errors="coerce").fillna(0)
df["_av"] = (df[prov].sum(axis=1) > 0).astype(int)

# --- 1. Prevalence ---
n, av = len(df), int(df["_av"].sum())
print("=== Prevalence (your Texas crawl) ===")
print(f"  sites: {n:,}   AV sites: {av:,}   prevalence: {av/n*100:.3f}%\n")

# --- 2. Provider concentration (few providers dominate) ---
av_df = df[df["_av"] == 1]
order = av_df[prov].gt(0).sum().sort_values(ascending=False)
order = order[order > 0]
print("=== Top providers (by AV sites) ===")
print(f"  {'provider':22}{'sites':>7}")
for name, c in order.head(12).items():
    print(f"  {name:22}{int(c):>7}")
print("\n=== Concentration: top-k providers cover what % of AV sites ===")
for k in (1, 3, 5, 10):
    topk = order.head(k).index
    covered = av_df[topk].gt(0).any(axis=1).sum()
    print(f"  top {k:>2}: {covered/len(av_df)*100:5.1f}%  ({covered:,} of {len(av_df):,})")

# --- 3. Prevalence by CrUX rank bucket ---
crux = pd.read_csv(crux_path)
crux["name"] = crux["origin"].str.replace(r"^https?://", "", regex=True).str.strip("/").str.lower()
crux = crux.drop_duplicates("name")[["name", "rank"]]
d = df.merge(crux, on="name", how="left").dropna(subset=["rank"])
by = d.groupby("rank")["_av"].agg(sites="size", av="sum")
by["pct"] = by["av"] / by["sites"] * 100
print("\n=== AV prevalence by CrUX rank bucket ===")
print(f"  {'rank':>10}{'sites':>9}{'AV':>6}{'AV %':>8}")
for r, row in by.iterrows():
    print(f"  {int(r):>10,}{int(row['sites']):>9,}{int(row['av']):>6}{row['pct']:>7.2f}%")

# --- Figures ---
top10 = order.head(10)[::-1]
plt.figure(figsize=(7, 4))
plt.barh(top10.index, top10.values, color="#2a6f97")
plt.xlabel("AV sites"); plt.title("Top age-verification providers (my Texas crawl)")
plt.tight_layout(); f1 = os.path.join(outdir, "providers.png"); plt.savefig(f1, dpi=150); plt.close()

plt.figure(figsize=(7, 4))
plt.plot([str(int(r)) for r in by.index], by["pct"], marker="o", color="#b5651d")
plt.xlabel("CrUX rank bucket"); plt.ylabel("AV prevalence (%)")
plt.title("AV prevalence by site popularity (my Texas crawl)")
plt.xticks(rotation=45); plt.tight_layout()
f2 = os.path.join(outdir, "prevalence_by_rank.png"); plt.savefig(f2, dpi=150); plt.close()

print(f"\nFigures written:\n  {f1}\n  {f2}")