# 영상 편집 도구 (HyperFrames + Whisper + FFmpeg)

Claude Code 클라우드 환경의 설정 스크립트가 아래를 설치합니다.

| 도구 | 설치 방식 | 명령 |
| --- | --- | --- |
| FFmpeg | Ubuntu apt (기본 포함) | `ffmpeg`, `ffprobe` |
| HyperFrames | `npm install -g hyperframes` + `hyperframes skills update` | `hyperframes` (Claude Code 스킬: `/hyperframes`) |
| openai-whisper | `/opt/whisper-venv` 가상환경에 `pip install -U openai-whisper` | `whisper` |

## 자막 파이프라인

openai-whisper의 JSON은 HyperFrames가 바로 읽지 못하므로 `whisper-to-hf.py`로 변환합니다.

```bash
whisper input.mp4 --model small --language ko --word_timestamps True --output_format json --output_dir out
python3 tools/video/whisper-to-hf.py out/input.json out/input.hf.json   # 단어 단위 [{text,start,end}]
hyperframes transcribe out/input.hf.json                                # transcript.json 생성
```

SRT 자막만 필요하면 `whisper ... --output_format srt` 결과를 `hyperframes transcribe file.srt`로 바로 가져올 수 있습니다.

참고: GPU가 없는 환경이라 Whisper는 CPU로 동작합니다. 긴 영상은 `base`/`small` 모델을 권장합니다.
모델은 첫 사용 시 `openaipublic.azureedge.net`에서 내려받습니다(환경 허용 호스트에 추가됨).
