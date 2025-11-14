# Klazify API querying

For completeness, here we share the code used to query the Klazify API for web categorization data.

## Usage

Copy `.env.example` to `.env` and replace the placeholder key with a real API key.

Create `non-rta-with-av.csv`:

```txt
foo.example.com
bar.example.com
baz.example.com
```

Finally, run:

```sh
uv run --env-file .env klazify.py
```
