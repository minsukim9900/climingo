from fastapi import UploadFile

from app.schemas.walls import WallEmbeddingItem, WallSearchMatch


def create_wall_embeddings(wall_id: int, s3_keys: list[str]) -> list[WallEmbeddingItem]:
    # TODO: Download wall images from S3 and replace this stub with wall AI inference.
    return [
        WallEmbeddingItem(wallEmbeddingId=wall_id * 10 + index, s3Key=s3_key)
        for index, s3_key in enumerate(s3_keys, start=1)
    ]


async def search_similar_walls(image: UploadFile) -> list[WallSearchMatch]:
    # TODO: Read multipart image, run wall embedding extraction, and search persisted vectors.
    await image.read()
    matches = [
        WallSearchMatch(wallId=1, wallEmbeddingId=11, score=0.85),
        WallSearchMatch(wallId=3, wallEmbeddingId=31, score=0.42),
        WallSearchMatch(wallId=2, wallEmbeddingId=21, score=0.37),
    ]
    return sorted(matches, key=lambda match: match.score, reverse=True)[:5]
