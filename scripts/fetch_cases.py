"""每日從免費公開 RSS/Atom 來源抓取 AI 工作流與自動化案例，
並透過 OpenRouter（預設免費路由 openrouter/free，香港直接可用）
或選用 Gemini API，一次過批次改寫成繁體中文（香港職場易讀語氣）結構化卡片。

使用方式：
  python -u scripts/fetch_cases.py --limit 5
  python -u scripts/fetch_cases.py --dry-run
"""

from __future__ import annotations

import argparse
import hashlib
import html
import json
import os
import re
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Callable, Type, TypeVar
from urllib.parse import parse_qsl, urlencode, urljoin, urlsplit, urlunsplit

import feedparser
import requests
from pydantic import BaseModel, Field, model_validator

ROOT_DIR = Path(__file__).resolve().parent.parent
SOURCES_PATH = ROOT_DIR / "scripts" / "sources.json"
CASES_PATH = ROOT_DIR / "public" / "data" / "cases.json"

CATEGORIES = [
    "文書與會議",
    "內容與營銷",
    "數據與報表",
    "客戶與營運",
    "個人效率",
    "自動化串接",
    "影音與剪片",
    "排版與設計",
]

MAX_CASES = 200
MAX_PER_FEED = 5
MAX_CANDIDATES = 24
HKT = timezone(timedelta(hours=8))

OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
DEFAULT_OPENROUTER_MODELS = [
    "google/gemma-4-26b-a4b-it:free",
    "z-ai/glm-5.3:free",
    "google/gemma-4-31b-it:free",
    "nvidia/nemotron-3.5-lightning:free",
    "openrouter/free",
]

DEFAULT_GEMINI_MODELS = [
    "gemini-3.6-flash",
    "gemini-3.5-flash-lite",
    "gemini-2.5-flash",
]

TRACKING_PARAMS = {"ref", "source", "fbclid", "gclid"}
USER_AGENT = "HK-AI-Workflow-Hub/1.0 (+https://github.com)"

T = TypeVar("T", bound=BaseModel)


def log(msg: str, err: bool = False) -> None:
    """即時輸出日誌（flush=True），確保 GitHub Actions 畫面即刻睇到進度。"""
    stream = sys.stderr if err else sys.stdout
    print(msg, file=stream, flush=True)


class BatchCardItem(BaseModel):
    source_index: int = Field(
        default=-1,
        description="0-based index of the chosen article from the candidate list.",
    )
    title: str = Field(
        default="",
        description="Concise, practical Traditional Chinese (Hong Kong) card title, 12 to 28 characters.",
    )
    category: str = Field(
        default="個人效率",
        description=(
            "Exactly one category chosen from: 文書與會議, 內容與營銷, 數據與報表, "
            "客戶與營運, 個人效率, 自動化串接, 影音與剪片, 排版與設計."
        ),
    )
    audience: str = Field(
        default="一般職場人士",
        description="Who benefits most in Hong Kong workplace, e.g. 行政、HR 及項目經理.",
    )
    pain_point: str = Field(
        default="",
        description="1 to 2 short sentences describing the concrete workplace problem solved.",
    )
    steps: list[str] = Field(
        default_factory=list,
        description="Exactly 3 concise, actionable steps in Traditional Chinese without numbering prefixes.",
    )
    prompt: str = Field(
        default="",
        description="A ready-to-copy Traditional Chinese prompt template with [佔位符] placeholders.",
    )

    @model_validator(mode="before")
    @classmethod
    def normalize_aliases(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        out = dict(data)

        if "source_index" not in out:
            for alias in ("index", "article_index"):
                if alias in out:
                    out["source_index"] = out[alias]
                    break

        if isinstance(out.get("source_index"), str):
            raw_idx = out["source_index"].strip()
            if raw_idx.lstrip("-").isdigit():
                out["source_index"] = int(raw_idx)

        if not out.get("pain_point"):
            for alias in ("painPoint", "problem", "pain"):
                if out.get(alias):
                    out["pain_point"] = out[alias]
                    break

        if not out.get("prompt"):
            for alias in (
                "prompt_template",
                "copyable_prompt",
                "example_prompt",
                "template",
                "ai_prompt",
                "提示詞",
            ):
                if out.get(alias):
                    out["prompt"] = out[alias]
                    break

        raw_steps = out.get("steps")
        if isinstance(raw_steps, str):
            out["steps"] = [
                line.strip() for line in raw_steps.splitlines() if line.strip()
            ]
        elif isinstance(raw_steps, list):
            coerced_steps: list[str] = []
            for s in raw_steps:
                if isinstance(s, dict):
                    val = s.get("text") or s.get("step") or s.get("description") or ""
                    if str(val).strip():
                        coerced_steps.append(str(val).strip())
                elif s is not None and str(s).strip():
                    coerced_steps.append(str(s).strip())
            out["steps"] = coerced_steps

        return out


class BatchCardsOutput(BaseModel):
    cards: list[BatchCardItem] = Field(
        description="List of selected and rewritten Traditional Chinese workflow cards."
    )


def normalize_url(url: str) -> str:
    """正規化 URL，移除追蹤參數、fragment 同尾斜線，方便準確去重。"""
    raw = (url or "").strip()
    if not raw:
        return ""

    parts = urlsplit(raw)
    scheme = parts.scheme.lower()
    netloc = parts.netloc.lower()
    path = parts.path.rstrip("/") or "/"

    filtered_query = [
        (k, v)
        for k, v in parse_qsl(parts.query, keep_blank_values=True)
        if not k.lower().startswith("utm_") and k.lower() not in TRACKING_PARAMS
    ]
    query = urlencode(filtered_query)
    return urlunsplit((scheme, netloc, path, query, ""))


def make_id(norm_url: str) -> str:
    return hashlib.sha256(norm_url.encode("utf-8")).hexdigest()[:12]


def clean_text(raw: str, max_len: int = 400) -> str:
    if not raw:
        return ""
    text = re.sub(r"<[^>]+>", " ", raw)
    text = html.unescape(text)
    text = re.sub(r"\s+", " ", text).strip()
    if len(text) > max_len:
        return text[: max_len - 1].rstrip() + "…"
    return text


def extract_entry_snippet(entry: Any) -> str:
    raw = ""
    if getattr(entry, "summary", None):
        raw = entry.summary
    elif getattr(entry, "description", None):
        raw = entry.description
    elif getattr(entry, "content", None):
        content_list = entry.content
        if isinstance(content_list, list) and content_list:
            raw = content_list[0].get("value", "")
    return clean_text(raw, max_len=360)


def extract_entry_image(entry: Any) -> str:
    """從 RSS/Atom 條目抽出文章圖片網址（media_content、enclosure、內文 img）。"""
    candidates: list[str] = []

    for attr in ("media_content", "media_thumbnail", "enclosures"):
        items = getattr(entry, attr, None)
        if isinstance(items, list):
            for it in items:
                if not isinstance(it, dict):
                    continue
                url = str(it.get("url") or it.get("href") or "").strip()
                mime = str(it.get("type") or "").lower()
                if url and (
                    mime.startswith("image/")
                    or any(
                        url.lower().split("?")[0].endswith(ext)
                        for ext in (".png", ".jpg", ".jpeg", ".webp", ".gif")
                    )
                    or attr in ("media_content", "media_thumbnail")
                ):
                    candidates.append(url)

    links = getattr(entry, "links", None)
    if isinstance(links, list):
        for lk in links:
            if not isinstance(lk, dict):
                continue
            mime = str(lk.get("type") or "").lower()
            href = str(lk.get("href") or "").strip()
            if mime.startswith("image/") and href:
                candidates.append(href)

    raw_html_parts: list[str] = []
    if getattr(entry, "summary", None):
        raw_html_parts.append(str(entry.summary))
    if getattr(entry, "content", None) and isinstance(entry.content, list):
        raw_html_parts.append(str(entry.content[0].get("value", "")))
    if raw_html_parts:
        joined = " ".join(raw_html_parts)
        for m in re.finditer(r'<img[^>]+src=["\']([^"\']+)["\']', joined, flags=re.IGNORECASE):
            candidates.append(html.unescape(m.group(1).strip()))

    for url in candidates:
        lower = url.lower()
        if lower.startswith(("http://", "https://")) and "1x1" not in lower and "pixel" not in lower:
            return url
    return ""


def fetch_og_image(url: str) -> str:
    """輕量抓取原文 HTML 頂部 og:image / twitter:image 作為卡片封面圖，失敗時靜默回傳空字串。"""
    if not url or not url.lower().startswith(("http://", "https://")):
        return ""
    try:
        resp = requests.get(
            url,
            headers={
                "User-Agent": (
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
                )
            },
            timeout=(4, 6),
            stream=True,
        )
        if resp.status_code >= 400:
            resp.close()
            return ""
        chunks: list[bytes] = []
        total = 0
        for chunk in resp.iter_content(chunk_size=8192):
            chunks.append(chunk)
            total += len(chunk)
            if total >= 49152:
                break
        resp.close()
        page_html = b"".join(chunks).decode("utf-8", errors="ignore")

        patterns = (
            r'<meta[^>]+property=["\']og:image(?::secure_url)?["\'][^>]+content=["\']([^"\']+)["\']',
            r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:image(?::secure_url)?["\']',
            r'<meta[^>]+name=["\']twitter:image(?::src)?["\'][^>]+content=["\']([^"\']+)["\']',
            r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+name=["\']twitter:image(?::src)?["\']',
        )
        for pat in patterns:
            match = re.search(pat, page_html, flags=re.IGNORECASE)
            if match:
                img = html.unescape(match.group(1).strip())
                if img.startswith("//"):
                    img = "https:" + img
                elif not img.lower().startswith(("http://", "https://")):
                    img = urljoin(url, img)
                if img.lower().startswith(("http://", "https://")):
                    return img
    except Exception:
        return ""
    return ""


def extract_published_date(entry: Any, fallback_date: str) -> str:
    struct_time = getattr(entry, "published_parsed", None) or getattr(
        entry, "updated_parsed", None
    )
    if struct_time:
        try:
            dt = datetime(*struct_time[:6], tzinfo=timezone.utc).astimezone(HKT)
            return dt.strftime("%Y-%m-%d")
        except Exception:
            pass
    return fallback_date


def load_existing_cases() -> tuple[list[dict[str, Any]], set[str], set[str], set[str]]:
    if not CASES_PATH.exists():
        return [], set(), set(), set()

    with CASES_PATH.open("r", encoding="utf-8") as f:
        data = json.load(f)

    cases = data.get("cases", []) if isinstance(data, dict) else []
    seen_ids: set[str] = set()
    seen_urls: set[str] = set()
    seen_titles: set[str] = set()

    for item in cases:
        if not isinstance(item, dict):
            continue
        item_id = str(item.get("id", "")).strip()
        if item_id:
            seen_ids.add(item_id)
        norm_url = normalize_url(str(item.get("source_url", "")))
        if norm_url:
            seen_urls.add(norm_url)
        title = str(item.get("title", "")).strip().lower()
        if title:
            seen_titles.add(title)

    return cases, seen_ids, seen_urls, seen_titles


def load_sources() -> list[dict[str, Any]]:
    with SOURCES_PATH.open("r", encoding="utf-8") as f:
        sources = json.load(f)
    return [s for s in sources if isinstance(s, dict) and s.get("enabled", True)]


def fetch_candidates(
    seen_ids: set[str],
    seen_urls: set[str],
    seen_titles: set[str],
) -> list[dict[str, str]]:
    """抓取所有啟用中的 RSS/Atom 來源，去重並輪流交錯抽出候選文章。"""
    sources = load_sources()
    if not sources:
        raise RuntimeError("scripts/sources.json 入面冇啟用任何 RSS 來源。")

    today_hkt = datetime.now(HKT).strftime("%Y-%m-%d")
    per_feed_buckets: list[list[dict[str, str]]] = []
    local_seen_urls = set(seen_urls)
    local_seen_titles = set(seen_titles)
    local_seen_ids = set(seen_ids)
    succeeded_feeds = 0

    for src in sources:
        name = str(src.get("name", "Unknown Source")).strip()
        url = str(src.get("url", "")).strip()
        if not url:
            continue

        try:
            resp = requests.get(
                url,
                headers={"User-Agent": USER_AGENT},
                timeout=(5, 10),
            )
            resp.raise_for_status()
            parsed = feedparser.parse(resp.content)
            succeeded_feeds += 1
        except Exception as exc:
            log(f"[WARN] 抓取失敗 {name} ({url}): {exc}", err=True)
            continue

        bucket: list[dict[str, str]] = []
        for entry in parsed.entries:
            link = str(getattr(entry, "link", "")).strip()
            raw_title = clean_text(str(getattr(entry, "title", "")), max_len=180)
            if not link or not raw_title:
                continue

            if not link.lower().startswith(("http://", "https://")):
                continue

            norm_url = normalize_url(link)
            item_id = make_id(norm_url)
            title_key = raw_title.lower()

            if (
                item_id in local_seen_ids
                or norm_url in local_seen_urls
                or title_key in local_seen_titles
            ):
                continue

            local_seen_ids.add(item_id)
            local_seen_urls.add(norm_url)
            local_seen_titles.add(title_key)

            bucket.append(
                {
                    "id": item_id,
                    "source_name": name,
                    "source_url": link,
                    "norm_url": norm_url,
                    "raw_title": raw_title,
                    "snippet": extract_entry_snippet(entry),
                    "image_url": extract_entry_image(entry),
                    "published_date": extract_published_date(entry, today_hkt),
                }
            )
            if len(bucket) >= MAX_PER_FEED:
                break

        log(f"[INFO] {name}: 找到 {len(bucket)} 篇未收錄文章")
        if bucket:
            per_feed_buckets.append(bucket)

    if succeeded_feeds == 0:
        raise RuntimeError("全部啟用中的 RSS 來源都抓取失敗，請檢查網絡或來源網址。")

    # 輪流交錯每個來源，避免單一來源佔滿全部名額
    candidates: list[dict[str, str]] = []
    round_idx = 0
    while len(candidates) < MAX_CANDIDATES:
        added_this_round = False
        for bucket in per_feed_buckets:
            if round_idx < len(bucket):
                candidates.append(bucket[round_idx])
                added_this_round = True
                if len(candidates) >= MAX_CANDIDATES:
                    break
        if not added_this_round:
            break
        round_idx += 1

    return candidates


def extract_json_object(raw_text: str) -> str:
    """從模型回覆文字中抽取最外層 JSON 物件，容忍 markdown code fence 或頂層陣列。"""
    text = (raw_text or "").strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text, flags=re.IGNORECASE)
        text = re.sub(r"\s*```$", "", text).strip()

    if text.startswith("{") and text.endswith("}"):
        return text

    obj_start = text.find("{")
    obj_end = text.rfind("}")
    arr_start = text.find("[")
    arr_end = text.rfind("]")

    # 如果模型直接回傳頂層 JSON 陣列 [{...}, {...}]，自動包成 {"cards": [...]}
    if arr_start != -1 and arr_end > arr_start and (obj_start == -1 or arr_start < obj_start):
        arr_text = text[arr_start : arr_end + 1]
        return f'{{"cards": {arr_text}}}'

    if obj_start != -1 and obj_end != -1 and obj_end > obj_start:
        return text[obj_start : obj_end + 1]
    return text


def build_openrouter_models() -> list[str]:
    env_model = os.environ.get("OPENROUTER_MODEL", "").strip()
    raw = ([env_model] if env_model else []) + DEFAULT_OPENROUTER_MODELS
    deduped: list[str] = []
    for model in raw:
        if model and model not in deduped:
            deduped.append(model)
    return deduped


def build_gemini_models() -> list[str]:
    env_model = os.environ.get("GEMINI_MODEL", "").strip()
    raw = ([env_model] if env_model else []) + DEFAULT_GEMINI_MODELS
    deduped: list[str] = []
    for model in raw:
        if model and model not in deduped:
            deduped.append(model)
    return deduped


def call_openrouter_structured(
    api_key: str,
    models: list[str],
    prompt: str,
    schema: Type[T],
    temperature: float = 0.3,
) -> T:
    """呼叫 OpenRouter Chat Completions API，關閉冗長推理並支援多免費模型快速切換。"""
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://github.com",
        "X-Title": "HK AI Workflow Hub",
    }
    system_prompt = (
        "You must respond with ONLY a single valid JSON object. "
        "Do NOT include markdown code fences, explanations, or extra text."
    )

    last_error: Exception | None = None
    backoffs = [3]

    for model_name in models:
        for attempt in range(len(backoffs) + 1):
            base_payload: dict[str, Any] = {
                "model": model_name,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": prompt},
                ],
                "temperature": temperature,
                "max_tokens": 4500,
                "reasoning": {"enabled": False},
            }

            t0 = time.monotonic()
            log(f"[INFO] 呼叫 OpenRouter ({model_name}) 第 {attempt + 1} 次嘗試…")
            try:
                resp = requests.post(
                    OPENROUTER_URL,
                    headers=headers,
                    json=base_payload,
                    timeout=(10, 45),
                )

                # 若模型強制啟用推理而拒絕 enabled=False，改以低強度推理 + 較大輸出上限重試一次
                if resp.status_code == 400:
                    log(
                        f"[WARN] {model_name} 唔接受關閉推理，改用 effort=low 重試一次…",
                        err=True,
                    )
                    fallback_payload = dict(base_payload)
                    fallback_payload["reasoning"] = {"effort": "low", "exclude": True}
                    fallback_payload["max_tokens"] = 8000
                    resp = requests.post(
                        OPENROUTER_URL,
                        headers=headers,
                        json=fallback_payload,
                        timeout=(10, 45),
                    )

                elapsed = time.monotonic() - t0

                if resp.status_code in (429, 500, 502, 503, 504):
                    raise requests.HTTPError(
                        f"HTTP {resp.status_code}: {resp.text[:240]}", response=resp
                    )
                resp.raise_for_status()

                data = resp.json()
                routed_model = data.get("model", model_name)
                choices = data.get("choices") or []
                if not choices:
                    raise ValueError(f"OpenRouter 回傳空 choices：{str(data)[:240]}")

                first_choice = choices[0]
                finish_reason = first_choice.get("finish_reason", "unknown")
                content = first_choice.get("message", {}).get("content")
                if isinstance(content, list):
                    content = "".join(
                        part.get("text", "") if isinstance(part, dict) else str(part)
                        for part in content
                    )

                if content is None or not str(content).strip():
                    raise ValueError(
                        f"回傳空白 content（finish_reason={finish_reason}，模型可能耗盡推理額度）"
                    )

                json_text = extract_json_object(str(content))
                parsed = schema.model_validate_json(json_text)
                log(
                    f"[INFO] OpenRouter 回覆成功（實際模型：{routed_model}，"
                    f"finish_reason={finish_reason}，耗時 {elapsed:.1f} 秒）"
                )
                return parsed
            except Exception as exc:
                elapsed = time.monotonic() - t0
                last_error = exc
                if attempt < len(backoffs):
                    wait_s = backoffs[attempt]
                    log(
                        f"[WARN] OpenRouter ({model_name}) 耗時 {elapsed:.1f} 秒後失敗（{exc}），{wait_s} 秒後再試一次…",
                        err=True,
                    )
                    time.sleep(wait_s)
                    continue
                log(
                    f"[WARN] OpenRouter ({model_name}) 略過，轉試下一個免費模型：{exc}",
                    err=True,
                )
                break

    raise RuntimeError(f"所有 OpenRouter 模型都無法完成呼叫：{last_error}")


def _is_model_not_found(exc: Exception) -> bool:
    msg = str(exc).lower()
    return "404" in msg or "not found" in msg or "unsupported" in msg


def _is_retryable_error(exc: Exception) -> bool:
    msg = str(exc).lower()
    return (
        "429" in msg
        or "503" in msg
        or "quota" in msg
        or "rate" in msg
        or "resource_exhausted" in msg
        or "temporarily unavailable" in msg
        or "overloaded" in msg
    )


def call_gemini_structured(
    client: Any,
    types_mod: Any,
    models: list[str],
    prompt: str,
    schema: Type[T],
    temperature: float = 0.3,
) -> T:
    """呼叫 Gemini 並回傳經過 Pydantic 驗證的結構化結果，支援自動退避重試與模型後備。"""
    last_error: Exception | None = None
    backoffs = [5, 15]

    for model_name in models:
        for attempt in range(len(backoffs) + 1):
            t0 = time.monotonic()
            log(f"[INFO] 呼叫 Gemini ({model_name}) 第 {attempt + 1} 次嘗試…")
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=types_mod.GenerateContentConfig(
                        response_mime_type="application/json",
                        response_schema=schema,
                        temperature=temperature,
                    ),
                )
                elapsed = time.monotonic() - t0
                if getattr(response, "parsed", None) is not None:
                    parsed = response.parsed
                    if isinstance(parsed, schema):
                        log(f"[INFO] Gemini 回覆成功（{model_name}，耗時 {elapsed:.1f} 秒）")
                        return parsed
                text = getattr(response, "text", "") or ""
                parsed = schema.model_validate_json(extract_json_object(text))
                log(f"[INFO] Gemini 回覆成功（{model_name}，耗時 {elapsed:.1f} 秒）")
                return parsed
            except Exception as exc:
                last_error = exc
                if _is_model_not_found(exc):
                    log(
                        f"[WARN] 模型 {model_name} 暫時不可用，改試下一個後備模型。",
                        err=True,
                    )
                    break
                if _is_retryable_error(exc) and attempt < len(backoffs):
                    wait_s = backoffs[attempt]
                    log(
                        f"[WARN] 模型 {model_name} 遇到限流或暫時錯誤，{wait_s} 秒後重試…",
                        err=True,
                    )
                    time.sleep(wait_s)
                    continue
                log(
                    f"[WARN] 模型 {model_name} 呼叫失敗：{exc}",
                    err=True,
                )
                break

    raise RuntimeError(f"所有 Gemini 模型都無法完成呼叫：{last_error}")


StructuredCaller = Callable[[str, Type[T], float], T]


def strip_step_prefix(step: str) -> str:
    cleaned = step.strip()
    cleaned = re.sub(r"^(?:步驟[一二三123]\s*[:：、.\-]\s*)", "", cleaned)
    cleaned = re.sub(r"^(?:[123]\s*[.)、:：]\s*)", "", cleaned)
    return cleaned.strip()


def normalize_steps(raw_steps: list[str]) -> list[str]:
    steps = [strip_step_prefix(str(s)) for s in raw_steps if strip_step_prefix(str(s))]
    if len(steps) >= 3:
        return steps[:3]

    fallbacks = [
        "開啟對應 AI 工具並貼上原文重點及下面 Prompt。",
        "根據公司或個人場景替換 [佔位符] 內容並執行。",
        "檢查輸出結果後微調語氣，儲存成日常重複使用範本。",
    ]
    while len(steps) < 3:
        steps.append(fallbacks[len(steps)])
    return steps


def generate_cards_batch(
    call_ai: StructuredCaller,
    candidates: list[dict[str, str]],
    limit: int,
) -> list[dict[str, Any]]:
    """一次過呼叫 AI，從候選文章選出最多 limit 篇並直接改寫成香港繁體中文卡片。"""
    target_count = min(limit, len(candidates))
    categories_text = "、".join(CATEGORIES)

    lines = []
    for idx, item in enumerate(candidates):
        snippet = item["snippet"][:180]
        lines.append(
            f"[{idx}] ({item['source_name']}) {item['raw_title']} — {snippet}"
        )

    prompt = (
        f"你係一位熟悉香港職場效率工具嘅 AI 編輯。以下有 {len(candidates)} 篇最新嘅英文文章：\n\n"
        + "\n".join(lines)
        + f"\n\n請一次過完成兩件事：\n"
        f"1. 從上面選出 {target_count} 篇「最實用、具體可落地嘅 AI 工作流、影音剪片、排版設計或自動化應用案例」（盡量涵蓋唔同分類同來源，避開純融資/人事/空泛評論）。\n"
        "2. 將每一篇直接改寫成繁體中文（香港職場易讀語氣）結構化卡片。\n\n"
        "每張卡片嘅寫作要求：\n"
        "- source_index：對應上面清單嘅 0-based 整數編號（唔好重複）。\n"
        "- 必須使用「繁體中文」，語氣自然、精簡（香港職場用語如：工作流、範本、跟進、慳時間、一鍵、資訊、工具、自動串接、試算表；避免內地用語如：賦能、抓手、視頻、信息、閉環、拉齊）。\n"
        "- title：12–28 字，一眼睇明可以做咩。\n"
        f"- category：必須從以下 8 個分類揀一個（原字照抄）：{categories_text}。\n"
        "- audience：適合邊類香港職場角色（例如：行政、HR、項目經理、數碼營銷）。\n"
        "- pain_point：1–2 句講清楚平時做嘢遇到咩麻煩。\n"
        "- steps：恰好 3 個簡潔實戰步驟（唔好加「1.」「步驟一：」前綴）。\n"
        "- prompt：可直接複製去 ChatGPT / Gemini / Claude 用嘅繁體中文 Prompt 範本，用 [佔位符] 標示需要自己填嘅位置。每張卡片必須包含 \"prompt\" 欄位，切勿漏掉 \"prompt\" 欄位。\n\n"
        "請嚴格只回傳以下 JSON 物件（唔好加任何額外文字或 markdown）：\n"
        '{"cards": [{"source_index": 0, "title": "...", "category": "文書與會議", '
        '"audience": "...", "pain_point": "...", '
        '"steps": ["第一步...", "第二步...", "第三步..."], "prompt": "..."}]}'
    )

    result = call_ai(prompt, BatchCardsOutput, 0.3)

    today_hkt = datetime.now(HKT).strftime("%Y-%m-%d")
    new_cases: list[dict[str, Any]] = []
    used_indices: set[int] = set()

    for item in result.cards:
        idx = item.source_index
        if not isinstance(idx, int) or idx < 0 or idx >= len(candidates) or idx in used_indices:
            continue
        used_indices.add(idx)

        candidate = candidates[idx]
        category = item.category.strip()
        if category not in CATEGORIES:
            category = "個人效率"

        title_text = item.title.strip() or candidate["raw_title"]
        audience_text = item.audience.strip() or "一般職場人士"
        pain_text = item.pain_point.strip() or "減少重複人手處理，提升日常工作效率。"
        prompt_text = item.prompt.strip()
        if not prompt_text:
            prompt_text = (
                f"你係一位熟悉香港職場效率嘅 AI 顧問。請針對「{title_text}」呢個主題，"
                f"協助【{audience_text}】解決以下痛點：{pain_text}\n"
                "請根據以下資料，用繁體中文列出：\n"
                "1. 最簡單易上手嘅執行流程（3 步內）\n"
                "2. 可以即刻套用嘅檢核清單或範本草稿\n"
                "3. 避免出錯嘅注意事項\n\n"
                "我的實際工作內容／資料：\n[貼上你的資料]"
            )

        image_url = candidate.get("image_url", "").strip()
        if not image_url:
            image_url = fetch_og_image(candidate["source_url"])

        card = {
            "id": candidate["id"],
            "title": title_text,
            "category": category,
            "audience": audience_text,
            "pain_point": pain_text,
            "steps": normalize_steps(item.steps),
            "prompt": prompt_text,
            "image_url": image_url,
            "source_url": candidate["source_url"],
            "source_name": candidate["source_name"],
            "published_date": candidate["published_date"],
            "added_date": today_hkt,
        }
        new_cases.append(card)
        log(f"  -> 生成：{card['title']} [{card['category']}]（{card['source_name']}）")
        if len(new_cases) >= target_count:
            break

    return new_cases


def save_cases(existing_cases: list[dict[str, Any]], new_cases: list[dict[str, Any]]) -> None:
    combined: list[dict[str, Any]] = []
    seen_ids: set[str] = set()

    for item in new_cases + existing_cases:
        item_id = str(item.get("id", "")).strip()
        if not item_id or item_id in seen_ids:
            continue
        seen_ids.add(item_id)
        combined.append(item)
        if len(combined) >= MAX_CASES:
            break

    payload = {
        "updated_at": datetime.now(HKT).isoformat(timespec="seconds"),
        "total": len(combined),
        "cases": combined,
    }

    CASES_PATH.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = CASES_PATH.with_suffix(".json.tmp")
    with tmp_path.open("w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
        f.write("\n")
    os.replace(tmp_path, CASES_PATH)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="抓取並批次改寫 AI 應用案例卡片")
    parser.add_argument(
        "--limit",
        type=int,
        default=5,
        help="每次最多新增幾張案例卡片（預設：5）",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="只測試抓取 RSS 同去重，唔會呼叫 AI 或寫入檔案",
    )
    return parser.parse_args()


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        try:
            sys.stdout.reconfigure(line_buffering=True)
        except Exception:
            pass

    args = parse_args()
    limit = max(1, min(args.limit, 15))

    existing_cases, seen_ids, seen_urls, seen_titles = load_existing_cases()
    log(f"[INFO] 現有已收錄案例：{len(existing_cases)} 張")

    candidates = fetch_candidates(seen_ids, seen_urls, seen_titles)
    log(f"[INFO] 去重後候選文章：{len(candidates)} 篇")

    if not candidates:
        log("[INFO] 今次冇新文章需要處理，保持現有資料。")
        return 0

    if args.dry_run:
        log("[DRY-RUN] 以下係去重後準備交給 AI 挑選嘅候選清單：")
        for idx, item in enumerate(candidates):
            log(f"  [{idx}] ({item['source_name']}) {item['raw_title']} | {item['source_url']}")
        return 0

    openrouter_key = os.environ.get("OPENROUTER_API_KEY", "").strip()
    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()

    if openrouter_key:
        models = build_openrouter_models()
        log(f"[INFO] 使用 OpenRouter 模型：{', '.join(models)}")

        def call_ai(prompt: str, schema: Type[T], temperature: float) -> T:
            return call_openrouter_structured(
                api_key=openrouter_key,
                models=models,
                prompt=prompt,
                schema=schema,
                temperature=temperature,
            )

    elif gemini_key:
        try:
            from google import genai
            from google.genai import types
        except ImportError as exc:
            log(f"[ERROR] 搵唔到 google-genai 套件：{exc}", err=True)
            return 1

        models = build_gemini_models()
        log(f"[INFO] 使用 Gemini 模型順序：{', '.join(models)}")
        client = genai.Client(api_key=gemini_key)

        def call_ai(prompt: str, schema: Type[T], temperature: float) -> T:
            return call_gemini_structured(
                client=client,
                types_mod=types,
                models=models,
                prompt=prompt,
                schema=schema,
                temperature=temperature,
            )

    else:
        log(
            "[ERROR] 未設定 OPENROUTER_API_KEY（或備用 GEMINI_API_KEY）環境變數。",
            err=True,
        )
        return 1

    log(f"[INFO] 準備一次過批次選出並改寫最多 {limit} 張卡片…")
    try:
        new_cases = generate_cards_batch(call_ai, candidates, limit)
    except Exception as exc:
        log(f"[ERROR] 批次生成失敗：{exc}", err=True)
        return 1

    if not new_cases:
        log("[INFO] 今次冇成功新增任何卡片，唔覆寫現有 cases.json。")
        return 0

    save_cases(existing_cases, new_cases)
    log(f"[INFO] 完成！今次新增 {len(new_cases)} 張卡片，已更新 {CASES_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
