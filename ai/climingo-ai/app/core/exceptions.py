from fastapi import Request
from fastapi.responses import JSONResponse


class AiServiceException(Exception):
    def __init__(self, status_code: int, code: str, message: str) -> None:
        self.status_code = status_code
        self.code = code
        self.message = message


async def ai_service_exception_handler(
    request: Request, exc: AiServiceException
) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "statusCode": exc.status_code,
            "message": exc.message,
            "code": exc.code,
        },
    )
