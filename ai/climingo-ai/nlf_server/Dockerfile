ARG PYTORCH_IMAGE=pytorch/pytorch:2.5.1-cuda12.4-cudnn9-runtime
FROM ${PYTORCH_IMAGE}

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    TZ=Asia/Seoul \
    NLF_SERVER_PORT=7860 \
    NLF_MODEL_PATH=/models/nlf_l_multi.torchscript

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        ffmpeg \
        libgl1 \
        libglib2.0-0 \
        libsm6 \
        libxext6 \
        libxrender1 \
    && rm -rf /var/lib/apt/lists/*

COPY nlf_server/requirements-colab.txt ./requirements.txt

RUN python -m pip install --upgrade pip \
    && pip install -r requirements.txt

COPY nlf_server ./nlf_server

EXPOSE 7860

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=5 \
    CMD python -c "import os; from urllib.request import urlopen; port=os.getenv('NLF_SERVER_PORT', '7860'); urlopen(f'http://127.0.0.1:{port}/health').read()"

CMD ["sh", "-c", "uvicorn nlf_server.server:app --host 0.0.0.0 --port ${NLF_SERVER_PORT:-7860}"]
