import json
import os
from functools import lru_cache
from pathlib import Path

from flask import Flask, abort, jsonify, request
from flask_cors import CORS

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "public" / "data"

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": ["http://127.0.0.1:5173", "http://localhost:5173"]}})


@lru_cache(maxsize=32)
def dataset(name: str):
    with open(DATA_DIR / f"{name}.json", encoding="utf-8") as handle:
        return json.load(handle)


def normalize(value) -> str:
    return " ".join(str(value or "").lower().split())


def score(entry: dict, query: str) -> int:
    q = normalize(query)
    if not q:
        return 0
    title = normalize(entry.get("title"))
    subtitle = normalize(entry.get("subtitle"))
    text = normalize(entry.get("text"))
    keywords = [normalize(item) for item in entry.get("keywords", [])]
    value = 0
    if title == q:
        value += 120
    if title.startswith(q):
        value += 60
    if q in title:
        value += 40
    if any(keyword == q for keyword in keywords):
        value += 34
    if any(q in keyword for keyword in keywords):
        value += 20
    if q in subtitle:
        value += 12
    if q in text:
        value += 6
    for token in q.split(" "):
        if not token:
            continue
        if token in title:
            value += 8
        if token in text:
            value += 2
    return value


@app.get("/api/health")
def health():
    return jsonify({"ok": True, "dataDir": str(DATA_DIR), "source": "flask"})


@app.get("/api/overview")
def overview():
    return jsonify(dataset("site"))


@app.get("/api/modules")
def modules():
    return jsonify(dataset("modules"))


@app.get("/api/modules/<module_id>")
def module_detail(module_id: str):
    for module in dataset("modules"):
        if module["id"] == module_id:
            return jsonify(module)
    abort(404, description=f"unknown module: {module_id}")


@app.get("/api/flows")
def flows():
    return jsonify(dataset("flows"))


@app.get("/api/flows/<flow_id>")
def flow_detail(flow_id: str):
    for flow in dataset("flows"):
        if flow["id"] == flow_id:
            return jsonify(flow)
    abort(404, description=f"unknown flow: {flow_id}")


@app.get("/api/architecture")
def architecture():
    return jsonify(dataset("architecture"))


@app.get("/api/tree")
def tree():
    return jsonify(dataset("tree"))


@app.get("/api/media")
def media():
    return jsonify(dataset("media"))


@app.get("/api/search-index")
def search_index():
    return jsonify(dataset("search-index"))


@app.get("/api/search")
def search():
    query = request.args.get("q", "")
    if not query.strip():
        return jsonify({"query": query, "results": []})
    ranked = []
    for entry in dataset("search-index"):
        value = score(entry, query)
        if value > 0:
            ranked.append({**entry, "score": value})
    ranked.sort(key=lambda item: item["score"], reverse=True)
    return jsonify({"query": query, "results": ranked[:24]})


@app.errorhandler(404)
def not_found(error):
    return jsonify({"error": "not_found", "message": getattr(error, "description", "resource not found")}), 404


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="127.0.0.1", port=port, debug=False)
