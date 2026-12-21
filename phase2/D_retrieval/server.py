# -*- coding: utf-8 -*-
"""
Flask 后端服务 —— 第三阶段联调用（给 B 的前端调）

启动：  python server.py
接口：  POST http://localhost:5000/api/search
数据：  {"query": {...}, "options": {...}}
返回：  {"source":"backend","status":"ok","results":[...],"meta":{...}}

素材库：读同目录 features.jsonl —— C 的 129 张真实图（52维向量 + 真实姿态 + 43项 active_dims）。
图片：  结果里带 imageUrl，指向仓库里 phase2/C_dataset/dev_sample/images/ 的真实图，
        前端直接 <img src> 即可打开（图片已在仓库，不依赖飞书、不依赖网络）。
"""

import json
from pathlib import Path

from flask import Flask, request, jsonify, send_from_directory

from search_engine import search

BASE = Path(__file__).resolve().parent
LIBRARY_FILE = BASE / "features.jsonl"

# C 的图片目录：phase2/C_dataset/dev_sample/images。
# 脚本可能放在 D_retrieval/backend/ 里，也可能直接和文档一起放在 D_retrieval/ 里，两种都兼容。
def _find_image_dir():
    for candidate in (
        BASE.parent / "C_dataset" / "dev_sample" / "images",         # 脚本在 D_retrieval/
        BASE.parent.parent / "C_dataset" / "dev_sample" / "images",  # 脚本在 D_retrieval/backend/
        BASE / "C_dataset" / "dev_sample" / "images",
    ):
        if candidate.exists():
            return candidate
    return BASE.parent / "C_dataset" / "dev_sample" / "images"

IMAGE_DIR = _find_image_dir()

app = Flask(__name__)

# 允许前端跨域调用（用 Flask 自带机制，不用额外装 flask_cors）
@app.after_request
def add_cors(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    return response


def load_library():
    """启动时把 C 的素材库读进内存（129 条，几毫秒）。"""
    records = []
    if not LIBRARY_FILE.exists():
        return records
    with open(LIBRARY_FILE, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            d = json.loads(line)
            records.append({
                "assetId": d.get("image_id"),
                "vector": d.get("vector"),
                "pose": d.get("pose"),
                "path": d.get("path"),
                "expression": d.get("expression"),
                "pose_reliable": d.get("pose_reliable", True),
            })
    return records


LIBRARY = load_library()


@app.route("/api/health", methods=["GET"])
def health():
    """健康检查：确认服务活着、素材读到了几条、图片目录在不在。"""
    return jsonify({
        "status": "ok",
        "librarySize": len(LIBRARY),
        "imageDirExists": IMAGE_DIR.exists(),
    })


@app.route("/api/image/<image_id>", methods=["GET"])
def api_image(image_id):
    """
    图片接口：B 的网页可直接 <img src="http://localhost:5000/api/image/IMG000001"> 打开真实图。
    图片来自仓库本地目录，不依赖网络/飞书。
    """
    filename = image_id if image_id.endswith(".jpg") else image_id + ".jpg"
    if not IMAGE_DIR.exists():
        return jsonify({"status": "error", "message": "图片目录不存在"}), 404
    try:
        return send_from_directory(str(IMAGE_DIR), filename)
    except Exception:
        return jsonify({"status": "error", "message": "找不到图片 " + filename}), 404


@app.route("/api/search", methods=["POST"])
def api_search():
    """检索主接口。"""
    try:
        body = request.get_json(force=True) or {}
        query = body.get("query") or {}
        options = body.get("options") or {}
        if not LIBRARY:
            return jsonify({
                "source": "backend", "status": "error", "results": [],
                "meta": {"message": "素材库为空，请先放入 features.jsonl"}
            }), 200
        result = search(query, options, LIBRARY)
        # 给每条结果加一个可直接打开的图片 URL（B 的网页直接用）
        for r in result.get("results", []):
            r["imageUrl"] = "http://localhost:5000/api/image/" + str(r["assetId"])
        return jsonify(result)
    except ValueError as e:
        return jsonify({
            "source": "backend", "status": "error", "results": [],
            "meta": {"message": str(e)}
        }), 200
    except Exception as e:
        return jsonify({
            "source": "backend", "status": "error", "results": [],
            "meta": {"message": "检索出错：%s" % e}
        }), 200


if __name__ == "__main__":
    print("检索服务启动中 ... 素材库 %d 条" % len(LIBRARY))
    print("图片目录：%s （%s）" % (IMAGE_DIR, "存在" if IMAGE_DIR.exists() else "不存在"))
    print("检索接口：http://localhost:5000/api/search")
    print("健康检查：http://localhost:5000/api/health")
    print("图片接口：http://localhost:5000/api/image/<图片编号>")
    app.run(host="0.0.0.0", port=5000, debug=True)
