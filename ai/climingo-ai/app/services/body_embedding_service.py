from hashlib import sha256

from app.schemas.users import BodyEmbeddingRequest, BodyEmbeddingResponse
from app.services.storage_service import StorageService


def extract_body_embedding(
    request: BodyEmbeddingRequest,
    storage: StorageService,
) -> BodyEmbeddingResponse:
    media = storage.load_object(request.objectKey)
    digest = sha256(
        b"body"
        + media.object_key.encode("utf-8")
        + str(media.size_bytes).encode("utf-8")
        + str(request.height).encode("utf-8")
        + str(request.reach).encode("utf-8")
        + str(request.weight).encode("utf-8")
        + media.sample
    ).digest()

    profile_values = [
        request.height / 250,
        request.reach / 300,
        request.weight / 250,
    ]
    visual_values = [value / 255 for value in digest[:4]]
    embedding = [round(value, 6) for value in [*profile_values, *visual_values]]

    # TODO: Update users.body_embedding after the DB schema is finalized.
    return BodyEmbeddingResponse(
        body_embedding="{" + ",".join(f"{value:.6f}" for value in embedding) + "}",
    )
