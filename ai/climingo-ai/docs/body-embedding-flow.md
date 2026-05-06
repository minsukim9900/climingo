# Body Embedding Flow

This document describes the NLF body embedding pipeline and how the embedding
should be used for "successful climb videos from climbers with similar bodies".

## Goal

The body embedding must represent the user's body proportions, not the pose in
the uploaded image. A climber standing straight, bending an arm, or slightly
turning should not become a different body type just because the photo pose is
different.

## API

Endpoint:

```http
POST /ai/body-embedding
Content-Type: application/json
```

Request:

```json
{
  "userId": 1,
  "height": 170,
  "reach": 172,
  "weight": 68,
  "objectKey": "images/body/1/body.jpg"
}
```

Response:

```json
{
  "statusCode": 200,
  "message": "OK"
}
```

The vector is not returned to clients. FastAPI updates the database.

## NLF Execution Modes

`NLF_BACKEND=remote` is the default and recommended mode.

Remote URL mode:

- `NLF_REMOTE_INPUT=url`
- FastAPI generates a short-lived presigned GET URL.
- FastAPI calls `{NLF_REMOTE_URL}/embed-url`.
- Best for Colab or a GPU server that can access the object URL.

Remote bytes mode:

- `NLF_REMOTE_INPUT=bytes`
- FastAPI downloads the image from storage.
- FastAPI posts the image file to `{NLF_REMOTE_URL}/embed-bytes`.
- Best for laptop-local experiments where Docker/MinIO hostnames are awkward.
- Also the recommended first Colab integration mode.

Local mode:

- `NLF_BACKEND=local`
- FastAPI loads a mounted TorchScript model from `NLF_MODEL_PATH`.
- This requires torch, torchvision, model weights, and usually CUDA.
- It is not the default because it makes the FastAPI image heavy.

## Remote Server Contract

Reference implementation:

- `nlf_server/server.py`
- `docs/nlf-colab-server.md`
- `docs/nlf-local-docker.md`

URL mode:

```http
POST /embed-url
Content-Type: application/json
```

```json
{
  "image_url": "https://short-lived-presigned-get-url"
}
```

Bytes mode:

```http
POST /embed-bytes
Content-Type: multipart/form-data
```

```text
image=<uploaded image file>
```

Response:

```json
{
  "ok": true,
  "vector": [0.12, 0.10, 0.31, 0.18, 0.15, 0.36, 0.33]
}
```

Failure:

```json
{
  "ok": false,
  "error": "no person detected"
}
```

## Vector Definition

Current vector length: `7`.

The vector is based on NLF `joints3d`, but it must not encode pose. It only uses
Euclidean segment lengths:

| Feature | Meaning |
| --- | --- |
| `shoulder_w_norm` | Shoulder width divided by body chain scale |
| `hip_w_norm` | Hip width divided by body chain scale |
| `torso_norm` | Pelvis-to-neck length divided by body chain scale |
| `upper_arm_norm` | Average upper arm length divided by body chain scale |
| `forearm_norm` | Average forearm length divided by body chain scale |
| `thigh_norm` | Average thigh length divided by body chain scale |
| `shin_norm` | Average shin length divided by body chain scale |

Normalization scale:

```text
body_chain = torso + thigh + shin
```

This keeps absolute height out of the NLF vector. That is intentional: actual
height, reach, and weight should come from user-entered profile fields, not from
single-image scale estimation.

## Similar Body Search Strategy

Do not search successful videos using only `body_embedding`.

Recommended search:

1. Hard filter by measured profile values.
2. Rank by NLF body proportion similarity.
3. Rerank with climbing context.

Initial hard filters:

```sql
ABS(candidate.height - me.height) <= 5
ABS(candidate.reach - me.reach) <= 7
ABS(candidate.weight - me.weight) <= 8
```

If too few candidates are found, expand gradually:

```text
height: +/-5 -> +/-8 -> +/-12
reach:  +/-7 -> +/-10 -> +/-15
weight: +/-8 -> +/-12 -> +/-16
```

Suggested final score:

```text
final_score =
  0.45 * nlf_body_ratio_similarity
+ 0.25 * reach_height_ratio_similarity
+ 0.20 * weight_bmi_similarity
+ 0.10 * climbing_context_score
```

Why this split:

- User-entered height/reach/weight are more reliable than monocular scale.
- NLF body ratio is useful for proportions, not absolute size.
- Climbing context prevents body similarity from beating route relevance.

## What Must Not Go Into The Body Embedding

Do not include:

- Joint angles
- Hand/foot positions in the frame
- Camera crop position
- Pose direction
- Current climbing movement

Those are pose or action features. If needed later, store them separately as
`pose_embedding` or route/video analysis features, not as `body_embedding`.
