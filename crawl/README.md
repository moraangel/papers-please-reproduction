# Crawl

The code to crawl the top 1M websites, optionally through a SOCKS proxy.
See also: [`crawler/README.md`](crawler/README.md).

The `run.sh` script is a convenience wrapper around the SLURM scripts.
It may need to be modified to pass the correct arguments in the correct order to the `.sbatch` files (particularly for `ga`, since we did not use a proxy there).

```sh
# the seed path can be configured by setting SEED_PATH=...
# else, a new randomly generated seed will be created and saved

# ./run.sh <sbatch file> <project directory> <proxy hostname> <proxy port> <skip count>
./run.sh ./job.tx.sbatch ~/project/2025-08/tx tx.example.com 27370 0
```
