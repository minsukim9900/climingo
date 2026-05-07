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


class NlfErrorCode:
    INFERENCE_TIMEOUT = ("INFERENCE_TIMEOUT", 504)
    INFERENCE_UNAVAILABLE = ("INFERENCE_UNAVAILABLE", 503)
    INFERENCE_BAD_RESPONSE = ("INFERENCE_BAD_RESPONSE", 502)
    BODY_NOT_DETECTED = ("BODY_NOT_DETECTED", 422)
    DB_UPDATE_FAILED = ("DB_UPDATE_FAILED", 500)
    USER_NOT_FOUND = ("USER_NOT_FOUND", 404)


def nlf_error(code_pair: tuple[str, int], message: str) -> AiServiceException:
    code, status = code_pair
    return AiServiceException(status_code=status, code=code, message=message)
