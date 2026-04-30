from hashlib import sha256

from app.schemas.problems import ProblemTopImageInput
from app.services.storage_service import MediaObject, StorageService


def create_problem_embeddings(
    problem_top_images: list[ProblemTopImageInput],
    storage: StorageService,
) -> None:
    for image in problem_top_images:
        media = storage.load_object(image.objectKey)
        _build_embedding(media)
        # TODO: Persist problem_top_embedding after the DB schema is finalized.


def _build_embedding(media: MediaObject, dimensions: int = 8) -> list[float]:
    digest = sha256(
        b"problem"
        + media.object_key.encode("utf-8")
        + str(media.size_bytes).encode("utf-8")
        + media.sample
    ).digest()
    return [round(value / 255, 6) for value in digest[:dimensions]]
