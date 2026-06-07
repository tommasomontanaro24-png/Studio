#!/usr/bin/env python3
"""
YouTube Podcast Transcript Processor
Fetches transcripts from YouTube channels and generates AI summaries using Claude API.
"""

import json
import os
import re
import sys
import time
from datetime import datetime
from pathlib import Path

import anthropic

# ── Configuration ─────────────────────────────────────────────────────────────

CHANNELS = [
    "https://www.youtube.com/@AcquisitionsAnonymousPodcast/videos",
    "https://www.youtube.com/@AcquiringMinds/videos",
    "https://www.youtube.com/@BuyersAndBuildersPodcast/videos",
]

CHANNEL_NAMES = {
    "AcquisitionsAnonymousPodcast": "AcquisitionsAnonymous",
    "AcquiringMinds": "AcquiringMinds",
    "BuyersAndBuildersPodcast": "BuyersAndBuilders",
}

MODEL = "claude-sonnet-4-6"
OUTPUT_DIR = Path("output")
PROCESSED_FILE = Path("processed.json")

SUMMARY_PROMPT = """Sei un assistant che aiuta a imparare dai podcast/video di business e acquisizioni aziendali. Data la trascrizione seguente, produci un riassunto strutturato in italiano con:
1) Tema principale del video (2-3 righe)
2) Chi è l'ospite e il suo background
3) I 5 concetti o insight più importanti (spiegati in modo contestualizzato, non solo elencati)
4) Deal structure o dettagli pratici menzionati (se presenti)
5) Takeaway applicabili

Trascrizione:
{transcript}"""

# Pricing for claude-sonnet-4-6: $3/1M input, $15/1M output
INPUT_COST_PER_TOKEN = 3.0 / 1_000_000
OUTPUT_COST_PER_TOKEN = 15.0 / 1_000_000

# ── Helpers ───────────────────────────────────────────────────────────────────


def install_deps():
    """Install required dependencies if not present."""
    import importlib
    deps = {
        "yt_dlp": "yt-dlp",
        "youtube_transcript_api": "youtube-transcript-api",
    }
    missing = [pkg for mod, pkg in deps.items() if importlib.util.find_spec(mod) is None]
    if missing:
        print(f"Installing missing dependencies: {', '.join(missing)}")
        import subprocess
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-q"] + missing)


def load_processed() -> dict:
    if PROCESSED_FILE.exists():
        return json.loads(PROCESSED_FILE.read_text())
    return {}


def save_processed(data: dict):
    PROCESSED_FILE.write_text(json.dumps(data, indent=2, ensure_ascii=False))


def channel_slug(url: str) -> str:
    """Extract @ChannelName from URL."""
    m = re.search(r"@([^/]+)", url)
    return m.group(1) if m else "Unknown"


def channel_output_name(slug: str) -> str:
    return CHANNEL_NAMES.get(slug, slug)


def slugify(text: str) -> str:
    """Convert text to filesystem-safe slug."""
    text = re.sub(r"[^\w\s-]", "", text.lower())
    text = re.sub(r"[\s_]+", "-", text)
    return text[:80].strip("-")


def retry_with_backoff(fn, max_retries=4, base_delay=2):
    """Call fn with exponential backoff on failure."""
    for attempt in range(max_retries + 1):
        try:
            return fn()
        except Exception as e:
            if attempt == max_retries:
                raise
            delay = base_delay * (2 ** attempt)
            print(f"  Retry {attempt + 1}/{max_retries} after {delay}s: {e}")
            time.sleep(delay)


# ── YouTube fetching ───────────────────────────────────────────────────────────


def fetch_channel_videos(channel_url: str) -> list[dict]:
    """Return list of {id, title, upload_date} for all videos in channel."""
    import yt_dlp

    ydl_opts = {
        "quiet": True,
        "extract_flat": True,
        "playlist_items": "1-500",  # limit per run; adjust as needed
    }

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(channel_url, download=False)

    entries = info.get("entries", []) or []
    videos = []
    for e in entries:
        if not e:
            continue
        videos.append(
            {
                "id": e.get("id", ""),
                "title": e.get("title", "Untitled"),
                "upload_date": e.get("upload_date", ""),
            }
        )
    return videos


def fetch_transcript(video_id: str) -> str | None:
    """Return plain-text transcript or None if unavailable."""
    from youtube_transcript_api import (
        NoTranscriptFound,
        TranscriptsDisabled,
        VideoUnavailable,
        YouTubeTranscriptApi,
    )

    try:
        # Prefer Italian or English
        transcript_list = YouTubeTranscriptApi.list_transcripts(video_id)
        try:
            transcript = transcript_list.find_transcript(["it", "en"])
        except NoTranscriptFound:
            transcript = transcript_list.find_generated_transcript(["it", "en"])

        entries = transcript.fetch()
        return " ".join(e["text"] for e in entries)
    except (TranscriptsDisabled, NoTranscriptFound, VideoUnavailable):
        return None
    except Exception:
        return None


# ── Claude API ────────────────────────────────────────────────────────────────


def summarize_transcript(client: anthropic.Anthropic, transcript: str, title: str) -> tuple[str, int, int]:
    """
    Generate a structured Italian summary.
    Returns (summary_text, input_tokens, output_tokens).
    """
    prompt = SUMMARY_PROMPT.format(transcript=transcript[:50_000])  # cap at ~50k chars

    def _call():
        return client.messages.create(
            model=MODEL,
            max_tokens=4096,
            messages=[{"role": "user", "content": prompt}],
        )

    response = retry_with_backoff(_call)
    text = response.content[0].text
    return text, response.usage.input_tokens, response.usage.output_tokens


# ── File output ───────────────────────────────────────────────────────────────


def format_date(upload_date: str) -> str:
    """Convert YYYYMMDD to YYYY-MM-DD."""
    if len(upload_date) == 8:
        return f"{upload_date[:4]}-{upload_date[4:6]}-{upload_date[6:]}"
    return upload_date or datetime.today().strftime("%Y-%m-%d")


def write_video_md(channel_dir: Path, video: dict, summary: str):
    date = format_date(video["upload_date"])
    slug = slugify(video["title"])
    filename = f"{date}_{slug}.md"
    filepath = channel_dir / filename

    content = f"""# {video['title']}

**Data:** {date}
**Video ID:** {video['id']}
**URL:** https://www.youtube.com/watch?v={video['id']}

---

{summary}
"""
    filepath.write_text(content, encoding="utf-8")
    return filename


def write_index(channel_dir: Path, entries: list[dict]):
    """Write/update index.md with all processed videos."""
    lines = [f"# {channel_dir.name} — Indice video\n"]
    lines.append(f"*Aggiornato: {datetime.today().strftime('%Y-%m-%d')}*\n")
    lines.append("")

    for e in sorted(entries, key=lambda x: x.get("date", ""), reverse=True):
        lines.append(f"- [{e['title']}]({e['filename']}) — {e['date']}")

    (channel_dir / "index.md").write_text("\n".join(lines), encoding="utf-8")


# ── Main ──────────────────────────────────────────────────────────────────────


def main():
    install_deps()

    api_key = os.environ.get("ANTHROPIC_API_KEY")
    if not api_key:
        print("ERROR: ANTHROPIC_API_KEY environment variable not set.")
        sys.exit(1)

    client = anthropic.Anthropic(api_key=api_key)
    processed = load_processed()

    total_processed = 0
    total_skipped_no_transcript = 0
    total_skipped_already_done = 0
    total_input_tokens = 0
    total_output_tokens = 0

    for channel_url in CHANNELS:
        slug = channel_slug(channel_url)
        out_name = channel_output_name(slug)
        channel_dir = OUTPUT_DIR / out_name
        channel_dir.mkdir(parents=True, exist_ok=True)

        channel_key = slug
        if channel_key not in processed:
            processed[channel_key] = {}

        print(f"\n{'='*60}")
        print(f"Canale: {slug}")
        print(f"Recupero lista video...")

        try:
            videos = retry_with_backoff(lambda: fetch_channel_videos(channel_url))
        except Exception as e:
            print(f"  ERRORE nel recupero dei video: {e}")
            continue

        print(f"  {len(videos)} video trovati")

        index_entries = []

        for i, video in enumerate(videos, 1):
            video_id = video["id"]
            title = video["title"]
            date = format_date(video["upload_date"])

            print(f"\n[{out_name}] {i}/{len(videos)} — \"{title}\"")

            # Skip already processed
            if video_id in processed[channel_key]:
                entry = processed[channel_key][video_id]
                index_entries.append(entry)
                total_skipped_already_done += 1
                print(f"  ↳ Già processato, saltato.")
                continue

            # Fetch transcript
            try:
                transcript = retry_with_backoff(lambda: fetch_transcript(video_id))
            except Exception as e:
                print(f"  ↳ Errore trascrizione: {e} — saltato.")
                total_skipped_no_transcript += 1
                continue

            if not transcript:
                print(f"  ↳ Nessuna trascrizione disponibile — saltato.")
                total_skipped_no_transcript += 1
                continue

            print(f"  ↳ Trascrizione OK ({len(transcript)} caratteri). Generazione riassunto...")

            # Generate summary
            try:
                summary, in_tok, out_tok = summarize_transcript(client, transcript, title)
            except anthropic.RateLimitError as e:
                print(f"  ↳ Rate limit raggiunto: {e}. Attendo 60s...")
                time.sleep(60)
                try:
                    summary, in_tok, out_tok = summarize_transcript(client, transcript, title)
                except Exception as e2:
                    print(f"  ↳ Errore API: {e2} — saltato.")
                    continue
            except Exception as e:
                print(f"  ↳ Errore API: {e} — saltato.")
                continue

            total_input_tokens += in_tok
            total_output_tokens += out_tok

            # Save markdown
            filename = write_video_md(channel_dir, video, summary)

            entry = {
                "id": video_id,
                "title": title,
                "date": date,
                "filename": filename,
            }
            processed[channel_key][video_id] = entry
            index_entries.append(entry)
            save_processed(processed)

            total_processed += 1
            print(f"  ↳ Salvato: {filename} ({in_tok}+{out_tok} token)")

        # Write/update channel index
        if index_entries:
            write_index(channel_dir, index_entries)

    # ── Summary ───────────────────────────────────────────────────────────────
    print(f"\n{'='*60}")
    print("RIEPILOGO FINALE")
    print(f"  Video processati:              {total_processed}")
    print(f"  Video saltati (già fatti):     {total_skipped_already_done}")
    print(f"  Video saltati (no transcript): {total_skipped_no_transcript}")
    print(f"  Token input totali:            {total_input_tokens:,}")
    print(f"  Token output totali:           {total_output_tokens:,}")

    estimated_cost = (
        total_input_tokens * INPUT_COST_PER_TOKEN
        + total_output_tokens * OUTPUT_COST_PER_TOKEN
    )
    print(f"  Costo API stimato:             ${estimated_cost:.4f}")
    print(f"{'='*60}")


if __name__ == "__main__":
    main()
