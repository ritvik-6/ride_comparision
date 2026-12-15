"""Safe connected-account capability response models.

Tokens are deliberately absent from these public response models. Account
linking remains unavailable until a provider-authorized flow and RideCompare
user identity are configured.
"""

from datetime import datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel


class ProviderAccountStatus(str, Enum):
    NOT_CONFIGURED = "NOT_CONFIGURED"
    AVAILABLE_TO_CONNECT = "AVAILABLE_TO_CONNECT"
    CONNECTED = "CONNECTED"
    EXPIRED = "EXPIRED"
    UNAVAILABLE = "UNAVAILABLE"


class ProviderAccountState(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        extra="forbid",
    )

    provider: str
    status: ProviderAccountStatus
    message: str
    connected_at: datetime | None = None
    expires_at: datetime | None = None


class ProviderAccountsResponse(BaseModel):
    providers: list[ProviderAccountState]
