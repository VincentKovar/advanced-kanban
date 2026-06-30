from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel

from app.db import Database

router = APIRouter(prefix="/api/auth")


def _get_db(request: Request) -> Database:
    return request.app.state.db


class LoginRequest(BaseModel):
    username: str
    password: str


class LoginResponse(BaseModel):
    user_id: str


@router.post("/login", response_model=LoginResponse)
def login(body: LoginRequest, db: Database = Depends(_get_db)) -> LoginResponse:
    user = db.authenticate(body.username, body.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return LoginResponse(user_id=user.id)
