import os
import json
import time

import requests

api_endpoint = "https://www.klazify.com/api/categorize"
api_key = os.getenv("KLAZIFY_KEY")

with open("more.csv") as domains_file:
    for domain in domains_file:
        domain = domain.strip()  # watch out

        output_path = f"dump/{domain}.json"

        if os.path.exists(output_path):
            print(f"skipping {domain}...")
            continue

        response = requests.post(
            api_endpoint,
            json={"url": f"https://{domain}"},
            headers={
                "Authorization": f"Bearer {api_key}",
            },
        )

        data = response.json()
        print(domain)
        print(data)

        assert data["success"]

        with open(output_path, "w") as response_data_file:
            response_data_file.write(json.dumps(data))

        time.sleep(5)
