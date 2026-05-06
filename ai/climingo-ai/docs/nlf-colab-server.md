# NLF Colab Server Runbook

Use Colab first for NLF because it gives us a GPU quickly while keeping the
main `climingo-ai` Docker image light.

Official NLF notes:

- Project: https://github.com/isarandi/nlf
- Demo notebook uses `torch.jit.load(...)` and
  `model.detect_smpl_batched(frame_batch)`.
- Models are provided under the NLF GitHub Releases for noncommercial research
  use. Confirm licensing before production/commercial deployment.

## Architecture

```mermaid
sequenceDiagram
    participant Spring as "Spring backend"
    participant AI as "climingo-ai FastAPI"
    participant Storage as "MinIO/S3"
    participant Colab as "Colab NLF server"
    participant DB as "Postgres"

    Spring->>AI: "POST /ai/body-embedding {userId, height, reach, weight, objectKey}"
    AI->>Storage: "Read image bytes"
    AI->>Colab: "POST /embed-bytes multipart image"
    Colab->>Colab: "NLF detect_smpl_batched"
    Colab->>Colab: "Convert joints3d to pose-free body ratios"
    Colab-->>AI: "{ok: true, vector: [7 floats]}"
    AI->>DB: "UPDATE users.body_embedding"
    AI-->>Spring: "{statusCode: 200, message: OK}"
```

For Colab/local experiments, prefer:

```env
NLF_BACKEND=remote
NLF_REMOTE_INPUT=bytes
NLF_REMOTE_URL=https://your-colab-tunnel.trycloudflare.com
```

`bytes` mode avoids presigned URL access issues between local Docker, MinIO,
and a public Colab tunnel.

## Colab Steps

1. Open Colab.
2. Set runtime to GPU.
3. Clone or upload this repo.
4. Install server dependencies.
5. Launch `nlf_server/colab_launcher.py`.
6. Copy the printed tunnel URL to local `.env`.
7. Restart local Docker compose.
8. Call `/ai/body-embedding`.

Example Colab cells:

```python
!git clone <your-repo-url>
%cd S14P31A402/ai/climingo-ai
!pip install -r nlf_server/requirements-colab.txt
```

```python
!python nlf_server/colab_launcher.py
```

Keep the second cell running.

## Local climingo-ai Steps

Edit `.env`:

```env
NLF_BACKEND=remote
NLF_REMOTE_INPUT=bytes
NLF_REMOTE_URL=https://your-colab-tunnel.trycloudflare.com
```

Restart:

```powershell
docker compose --profile local down
docker compose --profile local up --build
```

Upload a body image to MinIO with an object key such as:

```text
images/body/1/test.jpg
```

Call:

```powershell
curl -X POST http://localhost:8000/ai/body-embedding `
  -H "Content-Type: application/json" `
  -d "{\"userId\":1,\"height\":170,\"reach\":172,\"weight\":68,\"objectKey\":\"images/body/1/test.jpg\"}"
```

Expected response:

```json
{
  "statusCode": 200,
  "message": "OK"
}
```

## Body Vector Rule

The NLF server must not return a pose embedding.

Allowed:

- Shoulder width ratio
- Hip width ratio
- Torso length ratio
- Upper arm length ratio
- Forearm length ratio
- Thigh length ratio
- Shin length ratio

Not allowed:

- Joint angles
- Hand or foot frame positions
- Camera crop position
- Facing direction
- Current climbing movement

Those are useful later for movement/video analysis, but they do not belong in
`users.body_embedding`.
