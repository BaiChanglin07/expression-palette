#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""从 Wikimedia Commons 抓取可再分发(授权白名单内)的真人表情图片。

用途：为 C 组素材库快速获取一批授权干净的初始素材。
只下载许可在白名单内的图片：CC0 / Public domain / CC BY / CC BY-SA。
自动排除 NC / ND 及许可不明的图片。下载后按项目命名规范重命名并生成清单。

用法：
    python tools/fetch_commons.py --limit 100 --out images

依赖：仅用 Python 标准库（urllib + json + re + csv）。
注意：Commons 图片是"真人实拍但多为摆拍/历史资料"，用作算法实验很合适；
      作为绘画参考请人工复核表情是否清晰、是否正面、是否重复。
"""
import argparse
import csv
import html
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "ExpressionPalette-C-DatasetBot/1.0 (course project; contact via repo)"}

# 授权白名单：允许公开再分发。ND/NC/未知一律排除。
LICENSE_WHITELIST = ("cc0", "public domain", "pdm", "cc by", "cc by-sa")

# 分类 -> 表情标签映射。用文件名关键词二次校正。
CATEGORIES = {
    "Category:Anger in humans": "angry",
    "Category:Human sadness": "sad",
    "Category:Laughing": "happy",
    "Category:Surprise in humans": "surprised",
    "Category:Sneers": "contempt",
    "Category:Grimacing": "disgust",
    "Category:Frowning": "angry",
    "Category:Smiling": "smile",
    "Category:Pouting": "sad",
    "Category:Blushing": "happy",
}

# 文件名关键词 -> 表情标签（优先级高于分类默认）
KEYWORD_EXPR = {
    "angry": "angry", "anger": "angry", "frown": "angry", "scowl": "angry",
    "sad": "sad", "sadness": "sad", "cry": "sad", "crying": "sad", "tear": "sad",
    "laugh": "happy", "smile": "smile", "smiling": "smile", "grin": "happy",
    "surpris": "surprised", "shock": "surprised", "amaz": "surprised",
    "sneer": "contempt", "contempt": "contempt", "smug": "contempt", "disdain": "contempt",
    "disgust": "disgust", "grimace": "disgust", "revulsion": "disgust",
    "fear": "fear", "terror": "fear", "fright": "fear",
    "pain": "sad", "weeping": "sad", "shout": "angry",
}


def api_get(params):
    params = dict(params)
    params["format"] = "json"
    url = API + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.loads(resp.read().decode("utf-8"))


def strip_html(s):
    return html.unescape(re.sub(r"<[^>]+>", " ", s or "")).strip()


def license_ok(data):
    em = data.get("extmetadata", {})
    lic = strip_html(em.get("LicenseShortName", {}).get("value", "")).lower()
    return any(w in lic for w in LICENSE_WHITELIST), lic


def guess_expression(title, default):
    t = title.lower()
    for kw, expr in KEYWORD_EXPR.items():
        if kw in t:
            return expr
    return default


# 标题含这些词的多为人群/场景/非人脸特写，不适合作为表情检索素材
TITLE_BLACKLIST = (
    "mob", "protest", "crowd", "police", "soldier", "army", "march", "riot",
    "dog", "cat", "animal", "horse", "bird", "flag", "sign", "poster",
    "street", "building", "statue", "painting", "cartoon", "drawing",
    "screenshot", "logo", "chart", "diagram", "map", "team", "group of",
    "baby", "child", "children", "kid", "funeral", "wedding", "game",
    "film", "movie", "tv", "show", "concert", "festival", "parade",
)


def title_ok(title):
    t = title.lower()
    return not any(bad in t for bad in TITLE_BLACKLIST)


def clean_author(data):
    em = data.get("extmetadata", {})
    return strip_html(em.get("Artist", {}).get("value", ""))[:100] or "unknown"


def download(url, dest, retries=4):
    """带节流与重试的下载：Commons 对高频请求会返回 429。"""
    req = urllib.request.Request(url, headers=UA)
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(req, timeout=120) as resp, open(dest, "wb") as f:
                while True:
                    chunk = resp.read(1 << 16)
                    if not chunk:
                        break
                    f.write(chunk)
            # 校验：0 字节视为失败
            if os.path.getsize(dest) == 0:
                raise IOError("empty file")
            time.sleep(0.4)  # 节流：避免触发 429
            return True
        except Exception as exc:
            if os.path.exists(dest) and os.path.getsize(dest) == 0:
                os.remove(dest)
            if attempt == retries - 1:
                raise
            time.sleep(2 * (attempt + 1))  # 退避重试
    return False


def main():
    ap = argparse.ArgumentParser(description="从 Commons 抓取可再分发表情图片")
    ap.add_argument("--limit", type=int, default=100, help="最多下载张数，默认 100")
    ap.add_argument("--per-category", type=int, default=8,
                    help="每个表情分类最多下载张数，默认 8（保证表情均衡）")
    ap.add_argument("--out", default="images", help="图片输出目录")
    ap.add_argument("--min-size", type=int, default=500, help="短边最小像素，默认 500")
    ap.add_argument("--csv", default="素材清单.csv", help="清单输出路径")
    args = ap.parse_args()

    os.makedirs(args.out, exist_ok=True)
    rows = []
    seen_titles = set()
    person_counter = {}

    for category, default_expr in CATEGORIES.items():
        if len(rows) >= args.limit:
            break
        cat_count = 0  # 本分类已下载数
        cont = {}
        while cat_count < args.per_category and len(rows) < args.limit:
            params = {
                "action": "query", "generator": "categorymembers",
                "gcmtitle": category, "gcmtype": "file", "gcmlimit": "50",
                "prop": "imageinfo", "iiprop": "url|size|extmetadata",
                "iiurlwidth": "1200",  # 请求缩略图，避免下载数 MB 原图
            }
            params.update(cont)
            data = api_get(params)
            pages = data.get("query", {}).get("pages", {})
            if not pages:
                break
            for p in pages.values():
                if cat_count >= args.per_category or len(rows) >= args.limit:
                    break
                title = p.get("title", "")
                if title in seen_titles or "imageinfo" not in p:
                    continue
                if not title_ok(title):
                    continue
                seen_titles.add(title)
                ii = p["imageinfo"][0]
                w, h = ii.get("width", 0), ii.get("height", 0)
                if min(w, h) < args.min_size:
                    continue
                ok, lic = license_ok(ii)
                if not ok:
                    continue
                expr = guess_expression(title, default_expr)
                author = clean_author(ii)
                # 同一作者视为同一人物，便于得到"多表情同一人"和"多人同一表情"
                person_counter[author] = person_counter.get(author, 0) + 1
                pid = "src" + str(sorted(person_counter.keys()).index(author) + 1).zfill(3)
                seq = person_counter[author]
                fname = "%s_%s_front_%02d.jpg" % (pid, expr, seq)
                # 防止同名覆盖：若文件已存在则追加序号
                dest = os.path.join(args.out, fname)
                suffix = 1
                while os.path.exists(dest):
                    fname = "%s_%s_front_%02d_%d.jpg" % (pid, expr, seq, suffix)
                    dest = os.path.join(args.out, fname)
                    suffix += 1
                # 优先用缩略图 URL（体积更小），没有则回退原图
                img_url = ii.get("thumburl") or ii["url"]
                try:
                    download(img_url, dest)
                except Exception as exc:
                    print("下载失败，跳过：%s (%s)" % (title[:50], exc))
                    continue
                em = ii.get("extmetadata", {})
                source_url = strip_html(em.get("DescriptionUrl", {}).get("value", "")) or \
                    "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(title.replace(" ", "_"))
                rows.append({
                    "image_id": os.path.splitext(fname)[0],
                    "file_path": dest.replace("\\", "/"),
                    "person_id": pid,
                    "expression": expr,
                    "angle": "front",
                    "width": w, "height": h, "blur_score": "",
                    "duplicate_of": "",
                    "source": source_url,
                    "license": lic,
                    "status": "ok",
                    "notes": "Commons: " + title[:80] + " | author=" + author,
                })
                print("[%d/%d] %s (%s)" % (len(rows), args.limit, fname, lic))
                cat_count += 1
            if "continue" not in data:
                break
            cont = data["continue"]

    fields = ["image_id", "file_path", "person_id", "expression", "angle",
              "width", "height", "blur_score", "duplicate_of", "source",
              "license", "status", "notes"]
    with open(args.csv, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)
    print("\n完成：下载 %d 张，清单写入 %s" % (len(rows), args.csv))
    print("注意：请运行 build_manifest.py 复查重复/模糊，并人工核对表情标注。")


if __name__ == "__main__":
    main()
