from pydantic import BaseModel, ConfigDict, Field

from app.schemas.common import OkResponse


class BodyEmbeddingRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "userId": 1,
                    "height": 170,
                    "reach": 170,
                    "weight": 70,
                    "objectKey": "images/body/1/27c3f87e-294d-4f00-b6b1-c4442b532295.png",
                }
            ]
        }
    )

    userId: int = Field(..., ge=1)
    # 범위는 ERD SSAFY_A402.sql 의 users 테이블 컬럼 주석 그대로:
    # height SMALLINT [100~250], reach SMALLINT [100~250], weight SMALLINT [30~200]
    height: int = Field(..., ge=100, le=250)
    reach: int = Field(..., ge=100, le=250)
    weight: int = Field(..., ge=30, le=200)
    objectKey: str = Field(..., min_length=1)


class BodyEmbeddingResponse(OkResponse):
    """Body embedding 응답 — 디버그 vector 미포함 (privacy).

    DB 에는 정상 적재됨.
    """
