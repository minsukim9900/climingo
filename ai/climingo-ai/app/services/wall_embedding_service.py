from hashlib import sha256

from app.schemas.walls import (
    ClimbingWallImageInput,
    WallSearchData,
)
from app.services.storage_service import MediaObject, StorageService


def create_wall_embeddings(
    images: list[ClimbingWallImageInput],
    storage: StorageService,
) -> None:
    for image in images:
        media = storage.load_object(image.objectKey)
        _build_embedding(media)
        # TODO: Persist wall_embedding after the DB schema is finalized.


def search_similar_walls(object_key: str, storage: StorageService) -> WallSearchData:
    media = storage.load_object(object_key)
    digest = sha256(media.object_key.encode("utf-8") + media.sample).digest()
    climbing_center_wall_id = int.from_bytes(digest[:4], "big") % 10_000 + 1

    return WallSearchData(
        climbingCenterWallId=climbing_center_wall_id,
        wallImageObjectKey=media.object_key,
    )


def _build_embedding(media: MediaObject, dimensions: int = 8) -> list[float]:
    digest = sha256(
        media.object_key.encode("utf-8")
        + str(media.size_bytes).encode("utf-8")
        + media.sample
    ).digest()
    return [round(value / 255, 6) for value in digest[:dimensions]]
