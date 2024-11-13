#!/bin/bash

# Start the Uvicorn server with nohup
nohup uvicorn main:app --host 0.0.0.0 --port 8000 &

# Start the Celery worker with nohup
nohup celery -A celery_app beat --loglevel=info &

# Wait for any background processes (so the container keeps running)
wait -n
