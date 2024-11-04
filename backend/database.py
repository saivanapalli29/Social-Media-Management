from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models import Base  # Adjust this import to where your Base is defined

# Database URL for PostgreSQL
DB_URL = 'postgresql://postgres:postgres@localhost/calendar_db'

# Create the SQLAlchemy engine
engine = create_engine(DB_URL, echo=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
# Create the tables in the database
Base.metadata.create_all(bind=engine)

print("Tables created successfully.")