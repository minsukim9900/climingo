from pydantic import BaseModel, Field


class ErrorResponse(BaseModel):
    statusCode: int
    message: str
    code: str


class OkResponse(BaseModel):
    statusCode: int = Field(default=200, description="HTTP status code")
    message: str = Field(default="OK", description="Result message")

