#!/bin/bash

redis-server &


# Start Celery beat in the background
celery -A celery_app beat --loglevel=info &

# Start Uvicorn in the foreground
exec uvicorn main:app --host 0.0.0.0 --port 8000
