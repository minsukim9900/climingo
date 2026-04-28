from app.schemas.problems import ProblemEmbeddingItem, ProblemImageInput


def create_problem_embeddings(
    problem_id: int, images: list[ProblemImageInput]
) -> list[ProblemEmbeddingItem]:
    # TODO: Download problem images from S3 and replace this stub with problem AI inference.
    return [
        ProblemEmbeddingItem(
            problemEmbeddingId=problem_id * 10 + index,
            s3Key=image.s3Key,
            isPrimary=image.isPrimary,
        )
        for index, image in enumerate(images, start=1)
    ]
