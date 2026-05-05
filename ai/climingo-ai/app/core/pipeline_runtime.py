"""모델 weight 를 lifespan 시점에 미리 로드하여 cold-start 제거."""
import logging

log = logging.getLogger(__name__)


def warmup_pipeline_models() -> None:
    log.info("Warming up climbing pipeline models...")
    try:
        from app.pipeline.holds import _load_yolo, _load_embedder
        from app.pipeline.stickers import _load_paddleocr
        from app.pipeline.hands import _load_rtmpose

        _load_yolo(); log.info("  YOLOv8 ready")
        _load_embedder(); log.info("  image embedder ready")
        _load_paddleocr(); log.info("  PaddleOCR ready")
        _load_rtmpose(); log.info("  RTMPose ready")
        log.info("All pipeline models ready.")
    except Exception:
        log.exception("Pipeline warmup failed; first request will pay cold-start.")
