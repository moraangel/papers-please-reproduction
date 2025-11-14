# Prevalence Analysis

See [`prevalence.ipynb`](./prevalence.ipynb) for a presentation of the data that closely follows the text of the paper as submitted in November.

## Setup

- Install [`uv`](https://docs.astral.sh/uv/)
- Run `uv sync`
- Run the ipynb in the python environment created by uv

## Data processing pipeline

For each state crawl dataset:

1. Run the detectors defined here against the data using a SLURM script like `job.sbatch.example` to generate JSON files, one for each website.
  This uses `prevalence/main.py`.
2. Use `prevalence/combine.py` to combine the data from the JSON files into a single CSV file that includes results of all detectors across all websites.

Once the CSV files are prepared, further analysis can interpret those.

## Usage

The script `prevalence/prod.py` generates "production" PGF graphs for use in the paper.
It has in-file flags that can be toggled to control which graphs get generated.

The files `prevalence/interpret.py` and `prevalence/plots.py` define useful functions for interpreting the data.
The `prevalence.ipynb` notebook is set up to use these functions to reproduce the major statistical statements of the paper.

## Checks, tests, benchmarks

- Tests: `just test`
- All checks (including formatting, types etc): `just check`
- Benchmark: `just benchmark` (requires [hyperfine](https://github.com/sharkdp/hyperfine))
