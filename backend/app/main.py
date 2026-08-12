from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from app.core.config import settings
from app.core.database import engine, Base
from app.api import meetings

# Initialize DB tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.PROJECT_VERSION,
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for local evaluation & testing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom exception handler for uniform error shapes (PRD Section 11.1)
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = exc.errors()
    first_error = errors[0]["msg"] if errors else "Invalid request input"
    field = errors[0]["loc"][-1] if errors and "loc" in errors[0] else ""
    msg = f"{field}: {first_error}" if field else first_error
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": msg, "code": "VALIDATION_ERROR"}
    )

# Include API Routers
app.include_router(meetings.router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "message": "Zoom Clone API service is running",
        "docs": "/docs",
        "health": "OK"
    }

# Auto seed database if empty on startup
@app.on_event("startup")
def startup_seed_check():
    try:
        from seed import run_seed
        run_seed()
    except Exception as e:
        print(f"Startup seed notice: {e}")
