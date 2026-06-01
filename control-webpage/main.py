import json

from flask import Flask, render_template, request

app = Flask(__name__)


@app.route("/")
def hello_world():
    ip_addr = request.remote_addr
    route = request.access_route

    return render_template(
        "index.html",
        ip_addr=ip_addr,
        route=json.dumps(route),
    )
