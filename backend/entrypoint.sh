#!/bin/bash

# Start Uvicorn server
uvicorn main:app --host 0.0.0.0 --port 8000 &

# Start Celery ,worker and beat
celery -A celery_app worker --loglevel=info &
celery -A celery_app beat --loglevel=info
