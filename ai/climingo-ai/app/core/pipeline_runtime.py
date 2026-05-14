"""모델 weight 를 lifespan 시점에 미리 로드하여 cold-start 제거."""
import logging

log = logging.getLogger(__name__)


def warmup_pipeline_models() -> None:
    log.info("Warming up climbing pipeline models...")
    try:
        from app.pipeline.holds import _load_yolo, _load_embedder
        from app.pipeline.hands import _load_pose_model
        from app.services.image_embedding_provider import Dinov2ImageEmbeddingProvider

        _load_yolo(); log.info("  YOLOv8 ready")
        _load_embedder(); log.info("  image embedder (ResNet50) ready")
        _load_pose_model(); log.info("  YOLO-Pose ready")
        # main thread 에서 사전 load. background task 의 lazy import race + meta tensor 회피.
        Dinov2ImageEmbeddingProvider._load(); log.info("  DINOv2 wall embedder ready")
        log.info("All pipeline models ready.")
    except Exception:
        log.exception("Pipeline warmup failed; first request will pay cold-start.")
