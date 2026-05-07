from pydantic import BaseModel, ConfigDict, Field

from app.schemas.common import OkResponse


class ClimbingWallImageInput(BaseModel):
    climbingCenterWallId: int | None = Field(default=None, ge=1)
    climbingCenterWallImageId: int = Field(..., ge=1)
    objectKey: str = Field(..., min_length=1)


class WallEmbeddingRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "climbingWallImages": [
                        {
                            "climbingCenterWallId": 1,
                            "climbingCenterWallImageId": 101,
                            "objectKey": "images/walls/1/101/front-uuid.png",
                        },
                        {
                            "climbingCenterWallId": 1,
                            "climbingCenterWallImageId": 102,
                            "objectKey": "images/walls/1/102/left-uuid.png",
                        },
                    ]
                }
            ]
        }
    )

    climbingWallImages: list[ClimbingWallImageInput] = Field(..., min_length=1)


class WallEmbeddingResponse(OkResponse):
    pass


class WallSearchRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "objectKey": "images/walls/search/27c3f87e-294d-4f00-b6b1-c4442b532295.png"
                }
            ]
        }
    )

    objectKey: str = Field(..., min_length=1)


class WallSearchData(BaseModel):
    climbingCenterWallId: int
    wallImageObjectKey: str
    matchScore: float = Field(..., ge=0, le=1)
    embedding: str


class WallSearchResponse(OkResponse):
    data: WallSearchData
