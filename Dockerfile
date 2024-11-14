FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    libpq-dev \
    build-essential \
    python3-venv && \
    apt-get clean

# Create a Python virtual environment
RUN python3 -m venv myenv

# Activate the virtual environment and upgrade pip
RUN . myenv/bin/activate && pip install --upgrade pip

# Copy the backend code
COPY backend/ /app/
RUN chmod +x /app/entrypoint.sh

# Install Python dependencies in the virtual environment
RUN . myenv/bin/activate && pip install --no-cache-dir -r requirements.txt

# Expose the necessary ports
EXPOSE 8000 6379

# Use the virtual environment in the PATH
ENV PATH="/app/myenv/bin:$PATH"

# Command to run the entrypoint script
ENTRYPOINT ["/app/entrypoint.sh"]

~
~
"Dockerfile" 34L, 790B
