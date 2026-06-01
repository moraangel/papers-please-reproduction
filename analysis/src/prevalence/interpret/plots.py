from typing import Optional, Callable

import matplotlib.pyplot as plt
import pandas as pd
import numpy as np

from ..avp import COLUMN_NAMES
from ..interpret import count_sites_with_at_least_one_provider

plt.style.use("seaborn-v0_8-colorblind")
plt.rcParams.update(
    {
        "font.family": "Latin Modern Roman",
        # "font.family": "serif",
        "font.size": 18,
    }
)


def plot_counts_side_by_side(
    frames: dict[str, pd.DataFrame],
    providers: list[str] | None = None,
    title="Detection counts",
    production: bool = True,
    df_filter: Optional[Callable[[pd.DataFrame], pd.DataFrame]] = None,
    top_k: int = 20,
    figure_size: tuple[int, int] = (15, 8),
) -> plt.Figure:
    """
    Create a bar chart showing counts from each DataFrame side by side for each provider.
    """
    regions = list(frames.keys())

    combined = pd.concat(frames, ignore_index=True)

    if production:
        # drop cols that never appear in any of the original dfs
        combined = filter_insignificant_cols(combined)

        # should hopefully make it use the body font for the pgf versions
        plt.rcParams.update({"font.family": "serif"})

    candidate_cols = list(providers) if providers is not None else COLUMN_NAMES
    present_cols = [c for c in candidate_cols if c in combined.columns]

    # sort cols first based on the counts in `frame[0]`
    df = list(frames.values())[0]  # pick the first one arbitrarily
    if df_filter is not None:
        df = df_filter(df)
    sum_series = df[present_cols].sum().astype(int)
    sum_dict = dict(list(sum_series.items()))
    present_cols = sorted(present_cols, key=lambda p: sum_dict[p], reverse=True)

    if production:
        present_cols = present_cols[:top_k]  # top `top_k` based on `frames[0]`

    counts_data = {}
    for i, df in enumerate(frames.values()):
        if df_filter is not None:
            df = df_filter(df)

        sum_series = df[present_cols].sum().astype(int)
        sum_dict = dict(list(sum_series.items()))

        counts_data[regions[i]] = [sum_dict[p] for p in present_cols]

    fig, ax = plt.subplots(figsize=figure_size)

    x = range(len(present_cols))
    width = 0.8 / len(frames)

    for i, (state, provider_counts) in enumerate(counts_data.items()):
        offset = (i - len(frames) / 2 + 0.5) * width
        ax.bar(
            [xi + offset for xi in x],
            provider_counts,
            width,
            label=state.upper(),
            alpha=0.8,
        )

    ax.set_ylabel("Number of websites")
    ax.set_xlabel("Provider")
    ax.set_title(title)
    ax.set_xticks(x)
    ax.set_xticklabels(present_cols, rotation=45, ha="right")
    ax.legend()

    fig.tight_layout()
    return fig


def plot_rta_vs_non_rta(
    frames: dict[str, pd.DataFrame],
    providers: list[str] | None = None,
    title="Detection counts across states",
    production: bool = True,
    df_filter: Optional[Callable[[pd.DataFrame], pd.DataFrame]] = None,
    figure_size: tuple[int, int] = (15, 8),
) -> plt.Figure:
    regions = list(frames.keys())

    if production:
        # should hopefully make it use the body font for the pgf versions
        plt.rcParams.update({"font.family": "serif"})

    def have_rta(df):
        return df["rta"] == 1

    def do_not_have_rta(df):
        return df["rta"] == 0

    rta_counts = {
        s: count_sites_with_at_least_one_provider(df, condition=have_rta)
        for s, df in frames.items()
    }
    non_rta_counts = {
        s: count_sites_with_at_least_one_provider(df, condition=do_not_have_rta)
        for s, df in frames.items()
    }

    assert rta_counts.keys() == non_rta_counts.keys()

    fig, (ax_top, ax_bottom) = plt.subplots(
        2,
        1,
        sharex=True,
        sharey=True,
        figsize=figure_size,
        gridspec_kw={"hspace": 0.08},
    )

    colors = plt.rcParams["axes.prop_cycle"].by_key()["color"]
    region_colors = {r: colors[i % len(colors)] for i, r in enumerate(regions)}

    y = np.arange(len(regions))
    y_labels = [f"{r.upper()}" for r in regions]
    rta_values = [rta_counts[r] for r in regions]
    non_rta_values = [non_rta_counts[r] for r in regions]
    bar_colors = [region_colors[r] for r in regions]

    bar_height = 1.0
    ax_top.barh(y, rta_values, height=bar_height, color=bar_colors, alpha=0.8)
    ax_bottom.barh(y, non_rta_values, height=bar_height, color=bar_colors, alpha=0.8)

    ax_top.set_yticks(y, labels=y_labels)
    ax_bottom.set_yticks(y, labels=y_labels)
    ax_top.set_ylim(-0.5, len(regions) - 0.5)
    ax_bottom.set_ylim(-0.5, len(regions) - 0.5)
    ax_top.invert_yaxis()

    ax_top.xaxis.set_ticks_position("top")
    ax_top.xaxis.set_label_position("top")
    ax_top.tick_params(axis="x", labeltop=True, labelbottom=False)
    ax_top.set_xlabel("Number of RTA websites with AVPS ($\\sim$5,500 total)")

    ax_bottom.xaxis.set_ticks_position("bottom")
    ax_bottom.xaxis.set_label_position("bottom")
    ax_bottom.tick_params(axis="x", labeltop=False, labelbottom=True)
    ax_bottom.set_xlabel("Number of non-RTA websites with AVPS ($\\sim$775,000 total)")

    max_val = max([0, *rta_values, *non_rta_values])
    ax_bottom.set_xlim(0, max_val * 1.05 if max_val else 1)

    return fig


def filter_insignificant_cols(df: pd.DataFrame) -> pd.DataFrame:
    return df.loc[:, df.any()]
