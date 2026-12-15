"""Provider account capabilities and safe disconnect boundary.

This build has neither RideCompare user authentication nor an authorized
provider OAuth configuration. It therefore reports every provider as not
configured and never stores or claims a linked account.
"""

from typing import Literal

from fastapi import APIRouter, HTTPException, status

from app.schemas.accounts import (
    ProviderAccountState,
    ProviderAccountStatus,
    ProviderAccountsResponse,
)

router = APIRouter(prefix="/api/v1/accounts", tags=["connected accounts"])

ProviderName = Literal["uber", "ola", "rapido"]
NOT_CONFIGURED_MESSAGE = (
    "Official provider account linking is not configured yet. RideCompare does "
    "not collect provider passwords or OTPs."
)


def _not_configured(provider: ProviderName) -> ProviderAccountState:
    return ProviderAccountState(
        provider=provider,
        status=ProviderAccountStatus.NOT_CONFIGURED,
        message=NOT_CONFIGURED_MESSAGE,
    )


@router.get("/providers", response_model=ProviderAccountsResponse)
async def get_provider_accounts() -> ProviderAccountsResponse:
    """Return provider linking availability without exposing credentials."""

    return ProviderAccountsResponse(
        providers=[
            _not_configured(provider)
            for provider in ("uber", "ola", "rapido")
        ]
    )


@router.delete("/providers/{provider}", response_model=ProviderAccountState)
async def disconnect_provider_account(provider: ProviderName) -> ProviderAccountState:
    """Refuse disconnect while account storage and authorized linking are absent."""

    raise HTTPException(
        status_code=status.HTTP_409_CONFLICT,
        detail=NOT_CONFIGURED_MESSAGE,
    )
