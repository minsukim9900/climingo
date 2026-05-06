# NLF Local Docker Runbook

Use this path first on the RTX 4070 laptop. It avoids Colab tunnels and keeps
the same remote inference contract used by `climingo-ai`.

## Requirements

- Docker Desktop with WSL2 backend
- NVIDIA driver installed on Windows
- NVIDIA GPU support enabled for Docker

Quick GPU check:

```powershell
docker run --rm --gpus all nvidia/cuda:12.4.1-base-ubuntu22.04 nvidia-smi
```

If this does not show the RTX 4070, fix Docker/NVIDIA setup before starting NLF.

## Start climingo-ai + NLF

```powershell
cd C:\Terry\01.project\00.자율a402\S14P31A402\ai\climingo-ai
Copy-Item .env.example .env
docker compose -f compose.yml -f compose-nlf.yml --profile local up --build
```

The override file does three things:

- Starts `nlf-server` from `nlf_server/Dockerfile`
- Sets `climingo-ai` to call `http://nlf-server:7860`
- Uses `NLF_REMOTE_INPUT=bytes`, so `climingo-ai` sends image bytes directly

Local URLs:

| Service | URL |
| --- | --- |
| climingo-ai Swagger | http://localhost:8000/docs |
| NLF health | http://localhost:7860/health |
| MinIO console | http://localhost:9001 |

## Warm Up NLF

The first NLF call downloads and loads the model. Warm it up explicitly:

```powershell
curl -X POST http://localhost:7860/warmup
```

Expected:

```json
{
  "ok": true,
  "device": "cuda",
  "model_path": "/models/nlf_l_multi.torchscript"
}
```

The model is stored in the Docker volume `climingo-ai_nlf-models`.

## Test Body Embedding

1. Open MinIO: http://localhost:9001
2. Login with `minioadmin` / `minioadmin`
3. Upload a body image to bucket `climingo`
4. Use an object key like:

```text
images/body/1/test.jpg
```

Call:

```powershell
curl -X POST http://localhost:8000/ai/body-embedding `
  -H "Content-Type: application/json" `
  -d "{\"userId\":1,\"height\":170,\"reach\":172,\"weight\":68,\"objectKey\":\"images/body/1/test.jpg\"}"
```

Expected:

```json
{
  "statusCode": 200,
  "message": "OK"
}
```

## Colab Compatibility

This Docker path uses the same `nlf_server/server.py` as Colab.

For Colab, run `nlf_server/colab_launcher.py` and set:

```env
NLF_BACKEND=remote
NLF_REMOTE_INPUT=bytes
NLF_REMOTE_URL=https://your-colab-tunnel.trycloudflare.com
```

For local Docker, use the compose override instead:

```text
docker compose -f compose.yml -f compose-nlf.yml --profile local up --build
```

## Troubleshooting

- `device` is `cpu`: Docker cannot see the GPU. Run the `nvidia-smi` Docker
  check above.
- First request times out: call `/warmup` first, or increase
  `REQUEST_TIMEOUT_SECONDS`.
- `BODY_NOT_DETECTED`: use a clear full-body image with one main person.
