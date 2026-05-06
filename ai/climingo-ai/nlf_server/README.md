# Climingo NLF Server

Small FastAPI server for running NLF on Colab or a GPU host.

The server implements the contract used by `climingo-ai`:

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Check CUDA/model status |
| `POST` | `/warmup` | Download/load NLF model |
| `POST` | `/embed-bytes` | Receive multipart `image` and return body vector |
| `POST` | `/embed-url` | Download `image_url` and return body vector |

The returned vector is 7-dimensional and pose-free. It uses only body segment
length ratios from NLF `joints3d`.

## Colab Quick Start

1. Open a Colab notebook and select `Runtime > Change runtime type > T4 GPU`.

2. Clone or upload this repo folder, then install dependencies:

```bash
pip install -r nlf_server/requirements-colab.txt
```

3. Start the server and tunnel:

```bash
python nlf_server/colab_launcher.py
```

4. Copy the printed `https://...trycloudflare.com` URL into `climingo-ai/.env`:

```env
NLF_BACKEND=remote
NLF_REMOTE_INPUT=bytes
NLF_REMOTE_URL=https://your-colab-tunnel.trycloudflare.com
```

5. Restart local `climingo-ai` and call `/ai/body-embedding`.

## Manual Colab Cells

If cloning the repo into Colab:

```python
!git clone <your-repo-url>
%cd S14P31A402/ai/climingo-ai
!pip install -r nlf_server/requirements-colab.txt
```

Then:

```python
!python nlf_server/colab_launcher.py
```

Keep the launcher cell running while local FastAPI is testing.

## Local Docker Quick Start

On a laptop with an NVIDIA GPU and Docker GPU support:

```powershell
docker compose -f compose.yml -f compose-nlf.yml --profile local up --build
```

Then warm up the model:

```powershell
curl -X POST http://localhost:7860/warmup
```

The compose override sets `climingo-ai` to call:

```env
NLF_BACKEND=remote
NLF_REMOTE_INPUT=bytes
NLF_REMOTE_URL=http://nlf-server:7860
```

More detail: `docs/nlf-local-docker.md`.

## Response Shape

Success:

```json
{
  "ok": true,
  "vector": [0.12, 0.10, 0.31, 0.18, 0.15, 0.36, 0.33],
  "feature_names": [
    "shoulder_w_norm",
    "hip_w_norm",
    "torso_norm",
    "upper_arm_norm",
    "forearm_norm",
    "thigh_norm",
    "shin_norm"
  ],
  "device": "cuda"
}
```

Failure:

```json
{
  "ok": false,
  "error": "no person detected",
  "device": "cuda"
}
```
