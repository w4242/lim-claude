#!/usr/bin/env python3
"""openai-whisper JSON(--word_timestamps True) -> HyperFrames 정규화 transcript 변환.

사용법: whisper-to-hf <whisper.json> [출력.json]
출력 형식: [{"text": "...", "start": 0.0, "end": 0.5}, ...]  (단어 단위)
단어 타임스탬프가 없으면 세그먼트 단위로 내보낸다.
그 다음: hyperframes transcribe <출력.json>
"""
import json
import sys
from pathlib import Path


def convert(data):
    out = []
    for seg in data.get("segments", []):
        words = seg.get("words")
        if words:
            for w in words:
                text = w.get("word", "").strip()
                if text:
                    out.append({"text": text, "start": round(w["start"], 3), "end": round(w["end"], 3)})
        else:
            text = seg.get("text", "").strip()
            if text:
                out.append({"text": text, "start": round(seg["start"], 3), "end": round(seg["end"], 3)})
    return out


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src = Path(sys.argv[1])
    dst = Path(sys.argv[2]) if len(sys.argv) > 2 else src.with_name(src.stem + ".hf.json")
    items = convert(json.loads(src.read_text(encoding="utf-8")))
    if not items:
        sys.exit(f"오류: {src}에서 텍스트를 찾지 못했습니다.")
    dst.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(items)}개 항목 -> {dst}")


if __name__ == "__main__":
    main()
