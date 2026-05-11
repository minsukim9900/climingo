import os

# 테스트 시 외부 의존성 (모델 다운로드, DB 연결) 끔.
os.environ.setdefault("PIPELINE_WARMUP_ON_STARTUP", "false")
os.environ.setdefault("DATABASE_URL", "")
os.environ.setdefault("STORAGE_BACKEND", "local")
os.environ.setdefault("MEDIA_ALLOW_MISSING_OBJECTS", "true")
os.environ.setdefault("S3_BUCKET", "climingo-test")
