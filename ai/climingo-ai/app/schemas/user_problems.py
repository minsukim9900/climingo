from pydantic import BaseModel, ConfigDict, Field


class VideoClassificationRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {"userProblemId": 1, "objectKey": "videos/23/2026/04/22/a-uuid.mp4"}
            ]
        }
    )

    userProblemId: int = Field(..., ge=1)
    objectKey: str = Field(..., min_length=1)
