from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models import Base  # Adjust this import to where your Base is defined

# Database URL 
#DB_URL = 'postgresql://postgres:probot29@13.201.21.110:5432/ninesoftech'
DB_URL = 'postgresql://postgres:Ninesoftech@database-1.ch0kuwg8ejf8.ap-south-1.rds.amazonaws.com:5432/probot'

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
