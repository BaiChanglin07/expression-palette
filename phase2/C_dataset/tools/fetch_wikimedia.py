# -*- coding: utf-8 -*-
"""阶段三 C：从 Wikimedia Commons 表情分类批量采集开放授权真人表情候选。

用法（Python 3.9+，需 cv2/numpy）：
    python phase2/C_dataset/tools/fetch_wikimedia.py \
        --out-dir phase2/C_dataset/images/pool --min-id 335 --per-category 30

产出与 fetch_candidates.py 兼容的候选图（IMGxxxxx.jpg）与 候选清单.csv，
可直接交给 build_local_library.py --extra-manifest 做姿态筛选与增量入库。
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import html
import json
import re
import sys
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import cv2
import numpy as np

API = "https://commons.wikimedia.org/w/api.php"
UA = "ExpressionPaletteResearch/1.0 (https://github.com/BaiChanglin07/expression-palette; education dataset collection)"

# 分类 -> 归类表情；只取与真人表情强相关的精准子分类
CATEGORY_EXPRESSION = {
    "Anger": "angry",
    "Disdain": "contempt",
    "Smirking": "contempt",
    "Smugness": "contempt",
    "Rolling eyes": "contempt",
    "Contempt": "contempt",
    "Sneers": "contempt",
    "Pouting": "contempt",
    "Snarl": "disgust",
    "Disgust": "disgust",
    "Grimacing": "disgust",
    "Fear": "fear",
    "Bulging eyes": "fear",
    "Sadness": "sad",
    "Regret": "sad",
    "Human sadness": "sad",
    "Crying": "sad",
    "Shocked": "surprised",
    "Surprise": "surprised",
    "Surprise in humans": "surprised",
    "Surprised men": "surprised",
    "Surprised women": "surprised",
    "Wide open eyes": "surprised",
    "Portrait photographs of people smiling": "smile",
    "Smiles": "smile",
    "Facial expressions": "neutral",
    "Visual Storytelling with Human Expressions": "neutral",
    "Faces from Wiki Indaba 2023": "neutral",
    "Faces from Wiki Indaba 2019": "neutral",
    "Faces from Wiki Indaba 2018": "neutral",
    "Frowning": "angry",
    "Frustration": "angry",
    "Anxiety": "fear",
    "Confusion": "thinking",
    "Boredom": "thinking",
    "Thinking": "thinking",
    "Embarrassment": "sad",
    "Shame": "sad",
    "Yawning": "neutral",
    "People grimacing": "disgust",
    "Shyness": "fear",
    "Gloominess": "sad",
    "Panic (emotion)": "fear",
    "Kubrick stare": "angry",
    "Women looking up": "neutral",
    "Men looking up": "neutral",
    "Women looking down": "neutral",
    "Men looking down": "neutral",
    "Human head tilting (left)": "neutral",
    "Human head tilting (right)": "neutral",
    "Human chin up": "neutral",
    "Women with chin up": "neutral",
    "Men with chin up": "neutral",
    "Chin up": "neutral",
    "Women tilting head back": "neutral",
    "Head tilting": "neutral",
    "Human head tilting": "neutral",
    "Looking up": "neutral",
    "Looking down": "neutral",
    "Looking up (eyes)": "surprised",
    "People looking up (eyes)": "surprised",
    "Female people grimacing": "disgust",
    "Screaming": "fear",
    "Worry": "fear",
    "Grief": "sad",
    "Horror (emotion)": "fear",
    "Women looking up in the United States": "neutral",
    "Men looking up in the United States": "neutral",
    "Men looking up in South Korea": "neutral",
    "Men looking up in Ukraine": "neutral",
    "Women looking up in Ukraine": "neutral",
    "Photo challenge/2023 - April - Looking up": "neutral",
    "Women looking down in Ukraine": "neutral",
    "Men looking down in Ukraine": "neutral",
    "Women looking down in Japan": "neutral",
    "Men looking down in Japan": "neutral",
    "Raised eyebrows": "surprised",
    "Selfies of women smiling": "smile",
    "Selfies of men smiling": "smile",
    "Duckface": "contempt",
    "Sideways pursed-lips expression": "contempt",
    "Females frowning": "angry",
    "Laughing men in Taiwan": "happy",
    "People sticking out the tongue": "disgust",
    "Women sticking out the tongue": "disgust",
    "People crying in sports": "sad",
    "People looking at viewer": "neutral",
    # 第十九批：抬头角度与稀缺表情（fear/thinking/sad/angry/surprised）新分类
    "Female heads looking up": "neutral",
    "People looking up (eyes)": "surprised",
    "People crying": "sad",
    "Tears": "sad",
    "Despair": "sad",
    "Desperation": "sad",
    "Sorrow": "sad",
    "Guilt (emotion)": "sad",
    "Remorse": "sad",
    "Disappointment": "sad",
    "Sympathy": "sad",
    "Stress": "fear",
    "Helplessness": "fear",
    "Hesitation": "thinking",
    "Perplexity": "thinking",
    "Puzzled": "thinking",
    "Doubt": "thinking",
    "Interest (emotion)": "thinking",
    "Rage (emotion)": "angry",
    "Indignation": "angry",
    "Hostility": "angry",
    "Annoyance": "angry",
    "Astonishment": "surprised",
    "Shock (emotion)": "surprised",
    "Wonder (emotion)": "surprised",
    "Amusement": "happy",
    "Cheering": "happy",
    "Excitement": "happy",
    "Mockery": "contempt",
    "Sarcasm": "contempt",
    # 第二十批：低头角度与精准表情子分类
    "Women looking down in the United States": "neutral",
    "Men looking down in the United States": "neutral",
    "Women looking down in New York City": "neutral",
    "Men looking down in New York (state)": "neutral",
    "Men facing the viewer and looking down in the United States": "neutral",
    "Anger in humans": "angry",
    "Females with angry facial expression": "angry",
    "Rage in humans": "angry",
    "People screaming": "fear",
    "Female people screaming": "fear",
    "Male people screaming": "fear",
    "People smirking": "contempt",
    "Smugness in humans": "contempt",
    "Seduction (facial expression)": "contempt",
    "Expressionless": "neutral",
    "Blank look": "neutral",
    "Ambiguous facial expressions": "thinking",
    "Dreaming people": "thinking",
    "Crossed eyes": "thinking",
    "One raised eyebrow": "thinking",
    "Human eye contact": "neutral",
    "Staring eyes": "neutral",
    "Squinting": "neutral",
    "Closed mouths in humans": "neutral",
    "Half-closed eyes of humans": "thinking",
    "Adult humans with closed eyes": "thinking",
    "Front view portrait photographs of male people": "neutral",
    "People smiling with closed mouths": "smile",
    "Adult humans smiling": "smile",
    "Rolling the tongue": "disgust",
    "Bulging eyes in humans": "fear",
    "Upswept lips": "smile",
}

TITLE_HINT = [
    ("smil", "smile"), ("laugh", "happy"), ("grin", "smile"),
    ("angry", "angry"), ("scowl", "angry"), ("frown", "angry"), ("anger", "angry"),
    ("sad", "sad"), ("cry", "sad"), ("tear", "sad"), ("sorrow", "sad"),
    ("surpris", "surprised"), ("shock", "surprised"), ("astonish", "surprised"),
    ("fear", "fear"), ("scared", "fear"), ("terror", "fear"), ("afraid", "fear"),
    ("disgust", "disgust"), ("sick", "disgust"), ("gag", "disgust"),
    ("smirk", "contempt"), ("contempt", "contempt"), ("disdain", "contempt"),
    ("sneer", "contempt"), ("scorn", "contempt"), ("pout", "contempt"),
    ("think", "thinking"), ("pensive", "thinking"), ("ponder", "thinking"),
]

# 明显非真人摄影/非表情素材的标题关键词，减少无效下载与目视复核负担
TITLE_EXCLUDE = re.compile(
    r"(painting|engraving|etching|lithograph|woodcut|drawing|sketch|caricature|"
    r"cartoon|illustration|statue|sculpture|bust of|manuscript|woodblock|"
    r"darwin|wellcome|plate [ivx\d]|expression of the emotions|met dp|"
    r"sgn-|sign language|diagram|chart|logo|emoji|meme|ai[- ]generated|"
    r"midjourney|stable diffusion|dall-e|cat\b|dog\b|horse\b|bird\b|"
    r"cow\b|monkey\b|lion\b|tiger\b|frog\b|animal|puppy|kitten|"
    r"vector|stained-glass|taxonomy|cognitive biases|"
    r"le brun|daguerreotype|panoramio|word cloud|ambigram|"
    r"title screen|commode|poem found|family tree|grave|tombstone|"
    r"bikini|lingerie|topless|nude|porn|exxxotica|playboy|"
    r"\.(pdf|ogg|wav|flac|ogv|webm|svg|gif|tif|tiff)$)",
    re.I,
)

ALLOWED_LICENSE = re.compile(r"^(public domain|cc0|cc by(?:-sa)?(?:\s+\d[\d.]*)?|pdm)", re.I)
TAG_RE = re.compile(r"<[^>]+>")


def api_get(params: dict) -> dict:
    url = API + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def clean_text(value: str) -> str:
    return html.unescape(TAG_RE.sub("", value or "")).strip().replace("\n", " ")


def normalize_license(name: str) -> str:
    s = clean_text(name)
    if not s:
        return ""
    if re.search(r"public domain|pdm", s, re.I):
        return "Public Domain Mark 1.0"
    if re.search(r"cc0", s, re.I):
        return "CC0 1.0"
    m = re.search(r"(CC BY(?:-SA)?)(?:\s+(\d[\d.]*))?", s, re.I)
    if m:
        return (m.group(1) + " " + (m.group(2) or "4.0")).replace("cc", "CC").replace("by", "BY").replace("sa", "SA")
    return ""


def fetch_category(cat: str, limit: int, pages: int = 1) -> list[dict]:
    out = []
    cont = None
    for _ in range(pages):
        params = {
            "action": "query",
            "generator": "categorymembers",
            "gcmtitle": "Category:" + cat,
            "gcmtype": "file",
            "gcmlimit": str(limit),
            "prop": "imageinfo",
            "iiprop": "url|size|extmetadata",
            "iiurlwidth": "1024",
            "format": "json",
        }
        if cont:
            params["gcmcontinue"] = cont
        data = api_get(params)
        if "error" in data:
            print("分类 %s API 错误: %s" % (cat, data["error"].get("info")), file=sys.stderr)
            break
        for page in data.get("query", {}).get("pages", {}).values():
            ii = (page.get("imageinfo") or [{}])[0]
            w, h = int(ii.get("width") or 0), int(ii.get("height") or 0)
            if w < 400 or h < 400:
                continue
            thumb = ii.get("thumburl") or ii.get("url") or ""
            if not re.search(r"\.(jpe?g|png)(?:\?|$)", thumb, re.I):
                continue
            em = ii.get("extmetadata", {})
            lic_raw = em.get("LicenseShortName", {}).get("value", "")
            lic = normalize_license(lic_raw)
            if not lic or not ALLOWED_LICENSE.match(lic_raw.strip()):
                continue
            artist = clean_text(em.get("Artist", {}).get("value", ""))[:120] or "Wikimedia Commons contributor"
            title = page.get("title", "")[5:]
            if TITLE_EXCLUDE.search(title):
                continue
            expr = CATEGORY_EXPRESSION[cat]
            if expr == "neutral":
                low = title.lower()
                for kw, hint in TITLE_HINT:
                    if kw in low:
                        expr = hint
                        break
            out.append({
                "expression": expr,
                "category": cat,
                "title": title,
                "url": thumb,
                "page_url": ii.get("descriptionurl", ""),
                "creator": artist,
                "license": lic,
                "license_raw": clean_text(lic_raw),
            })
        cont = data.get("continue", {}).get("gcmcontinue")
        if not cont:
            break
    return out


def blur_score(bgr: np.ndarray) -> float:
    g = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY).astype(np.float32)
    lap = -4 * g[1:-1, 1:-1] + g[:-2, 1:-1] + g[2:, 1:-1] + g[1:-1, :-2] + g[1:-1, 2:]
    return round(float(lap.var()), 1) if lap.size else 0.0


def download_one(item: tuple[str, dict, Path]) -> dict | None:
    image_id, it, dest = item
    try:
        req = urllib.request.Request(it["url"], headers={"User-Agent": UA, "Referer": "https://commons.wikimedia.org/"})
        with urllib.request.urlopen(req, timeout=25) as resp:
            data = resp.read()
        bgr = cv2.imdecode(np.frombuffer(data, dtype=np.uint8), cv2.IMREAD_COLOR)
        if bgr is None:
            return None
        h, w = bgr.shape[:2]
        if min(w, h) < 240 or w * h < 90000:
            return None
        bs = blur_score(bgr)
        if bs < 30:
            return None
        dest.write_bytes(data)
        return {
            "image_id": image_id,
            "expression": it["expression"],
            "angle": "",
            "width": str(w),
            "height": str(h),
            "blur_score": str(bs),
            "source": it["page_url"],
            "license": it["license"],
            "status": "candidate",
            "notes": "Wikimedia Commons | Category:%s | %s | %s" % (it["category"], it["title"], it["creator"]),
            "sha256": hashlib.sha256(data).hexdigest(),
            "storage": "local",
            "feishu_url": "",
            "url": it["url"],
            "creator": it["creator"],
        }
    except Exception as e:
        print("跳过 %s: %s" % (image_id, str(e)[:80]), file=sys.stderr)
        return None


def main() -> None:
    ap = argparse.ArgumentParser(description="Wikimedia Commons 表情分类候选采集")
    ap.add_argument("--out-dir", default=None)
    ap.add_argument("--min-id", type=int, required=True)
    ap.add_argument("--per-category", type=int, default=30)
    ap.add_argument("--pages", type=int, default=1, help="每个分类最多翻页数")
    ap.add_argument("--workers", type=int, default=5)
    ap.add_argument("--only", default="", help="仅采指定分类（逗号分隔）")
    ap.add_argument("--audit-name", default="batch5_wikimedia.json")
    args = ap.parse_args()

    repo = Path(__file__).resolve().parents[3]
    pool = Path(args.out_dir) if args.out_dir else repo / "phase2" / "C_dataset" / "images" / "pool"
    pool.mkdir(parents=True, exist_ok=True)

    cats = [c.strip() for c in args.only.split(",") if c.strip()] if args.only else list(CATEGORY_EXPRESSION)
    candidates: list[dict] = []
    seen = set()
    for cat in cats:
        got = fetch_category(cat, args.per_category, args.pages)
        fresh = [g for g in got if g["url"] not in seen]
        seen.update(g["url"] for g in fresh)
        candidates.extend(fresh)
        print("分类 %-42s 合规候选 %d（去重后 %d）" % (cat, len(got), len(fresh)))

    # 与已交付候选去重
    cand_dir = repo / "phase2" / "C_dataset" / "candidates"
    for fp in cand_dir.glob("batch*.json"):
        try:
            old = {x["url"] for x in json.loads(fp.read_text(encoding="utf-8"))}
        except Exception:
            continue
        candidates = [c for c in candidates if c["url"] not in old]

    tasks = []
    for idx, it in enumerate(candidates):
        image_id = "IMG%06d" % (args.min_id + idx)
        tasks.append((image_id, it, pool / (image_id + ".jpg")))

    rows = []
    with ThreadPoolExecutor(max_workers=args.workers) as ex:
        futs = [ex.submit(download_one, t) for t in tasks]
        for i, fut in enumerate(as_completed(futs), 1):
            r = fut.result()
            if r:
                rows.append(r)
            if i % 50 == 0:
                print("下载进度 %d/%d，合格 %d" % (i, len(tasks), len(rows)))

    # 与已交付库 SHA 去重，避免重复图换编号入库
    local_csv = repo / "phase2" / "C_dataset" / "dev_sample" / "本地素材清单.csv"
    known_sha: set[str] = set()
    if local_csv.exists():
        with local_csv.open(encoding="utf-8-sig", newline="") as f:
            known_sha = {r.get("sha256", "") for r in csv.DictReader(f) if r.get("sha256")}
    before = len(rows)
    dup = [r for r in rows if r["sha256"] in known_sha]
    for r in dup:
        (pool / (r["image_id"] + ".jpg")).unlink(missing_ok=True)
    rows = [r for r in rows if r["sha256"] not in known_sha]
    if dup:
        print("与现有库 SHA 去重剔除 %d 张" % len(dup))

    rows.sort(key=lambda r: r["image_id"])
    fields = ["image_id", "expression", "angle", "width", "height", "blur_score",
              "source", "license", "status", "notes", "sha256", "storage", "feishu_url"]
    with (pool / "候选清单.csv").open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)
    # 同时保存候选来源 JSON 供审计
    audit = [{"image_id": r["image_id"], "expression": r["expression"],
              "url": r["url"], "source": r["source"], "license": r["license"],
              "creator": r["creator"], "notes": r["notes"]} for r in rows]
    (cand_dir / args.audit_name).write_text(
        json.dumps(audit, ensure_ascii=False, indent=2), encoding="utf-8")
    print("\n下载合格 %d/%d 张 -> %s" % (len(rows), len(tasks), pool))


if __name__ == "__main__":
    main()
