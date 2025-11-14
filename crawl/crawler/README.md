# Page crawler

This package provides an interface to browse and save index pages of websites through a Selenium browser with a virtual display.

## Setup

- Install [`uv`](https://docs.astral.sh/uv/)
- Run `uv sync`

## Usage

```txt
usage: main.py [-h] [-n NUM_WORKERS] [-w WORKER] [--seed-file SEED_FILE] [--container-output-dir CONTAINER_OUTPUT_DIR] [--proxy PROXY] [--skip SKIP] domain_csv_path

positional arguments:
  domain_csv_path       path to the (rank, domain) csv of domains

options:
  -h, --help            show this help message and exit
  -n, --num-workers NUM_WORKERS
                        number of workers
  -w, --worker WORKER   worker id
  --seed-file SEED_FILE
                        path to a file with the hex-encoded randomness seed
  --container-output-dir CONTAINER_OUTPUT_DIR
                        in-container path to the output directory
  --proxy PROXY         port to use socks5 proxy on (if any)
  --skip SKIP           number of pages to skip
```
