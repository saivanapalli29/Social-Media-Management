FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install dependencies
RUN apt-get update && apt-get install -y \
    libpq-dev \
    build-essential \
    redis-server && \
    apt-get clean

# Copy the backend code
COPY backend/ /app/
RUN chmod +x /app/entrypoint.sh

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Expose the necessary port
EXPOSE 8000 6379

# Command to run both Uvicorn and Celery
ENTRYPOINT ["/app/entrypoint.sh"]
