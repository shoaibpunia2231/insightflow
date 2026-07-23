"""
InsightFlow AI Platform — JWT Authentication Utilities.

Provides FastAPI dependencies for extracting and validating JWT
bearer tokens.  Works with any standard JWT issuer (Clerk, Auth0,
custom, etc.).
"""

from __future__ import annotations

import logging
from functools import lru_cache
from typing import Any

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt

from app.config import settings

logger = logging.getLogger(__name__)

# Reusable security scheme — attached to OpenAPI docs automatically.
_bearer_scheme = HTTPBearer(auto_error=True)


# ── Token helpers ────────────────────────────────────────────────────

def _decode_token(token: str) -> dict[str, Any]:
    """Decode and validate a JWT, returning its payload.

    Raises:
        HTTPException 401: If the token is expired, malformed, or the
            signature cannot be verified.
    """
    try:
        payload: dict[str, Any] = jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
            options={"verify_aud": False},
        )
        return payload
    except JWTError as exc:
        logger.warning("JWT validation failed: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc


# ── FastAPI dependencies ─────────────────────────────────────────────

class CurrentUser:
    """Lightweight user context extracted from a verified JWT.

    Attributes:
        user_id: Subject claim (``sub``).
        email:   Email claim.
        role:    Application role (defaults to ``"user"``).
        raw:     Full decoded payload for advanced use-cases.
    """

    __slots__ = ("user_id", "email", "role", "raw")

    def __init__(self, payload: dict[str, Any]) -> None:
        self.user_id: str = payload.get("sub", "")
        self.email: str = payload.get("email", "")
        self.role: str = payload.get("role", "user")
        self.raw: dict[str, Any] = payload

    def __repr__(self) -> str:  # pragma: no cover
        return f"<CurrentUser id={self.user_id!r} role={self.role!r}>"


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(_bearer_scheme),
) -> CurrentUser:
    """FastAPI dependency — decode bearer token and return a ``CurrentUser``.

    Usage::

        @router.get("/me")
        async def me(user: CurrentUser = Depends(get_current_user)):
            return {"user_id": user.user_id}
    """
    payload = _decode_token(credentials.credentials)
    user = CurrentUser(payload)

    if not user.user_id:
        logger.warning("Token payload missing 'sub' claim.")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token missing required 'sub' claim.",
        )

    return user


def require_role(*allowed_roles: str):
    """Factory that returns a dependency enforcing role-based access.

    Usage::

        admin_only = require_role("admin")

        @router.delete("/users/{uid}", dependencies=[Depends(admin_only)])
        async def delete_user(uid: str): ...
    """

    async def _role_checker(
        user: CurrentUser = Depends(get_current_user),
    ) -> CurrentUser:
        if user.role not in allowed_roles:
            logger.warning(
                "Access denied for user %s (role=%s). Required: %s",
                user.user_id,
                user.role,
                allowed_roles,
            )
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role '{user.role}' is not authorised. Required: {', '.join(allowed_roles)}.",
            )
        return user

    return _role_checker
