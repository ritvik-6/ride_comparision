"""Connected-account status remains honest until provider OAuth is configured."""

from fastapi.testclient import TestClient

from app.main import create_app


def test_initial_provider_status_is_not_configured_and_contains_no_tokens() -> None:
    response = TestClient(create_app()).get("/api/v1/accounts/providers")

    assert response.status_code == 200
    payload = response.json()
    assert [item["provider"] for item in payload["providers"]] == [
        "uber",
        "ola",
        "rapido",
    ]
    assert all(item["status"] == "NOT_CONFIGURED" for item in payload["providers"])
    assert all("not configured" in item["message"].lower() for item in payload["providers"])
    assert all("token" not in str(item).lower() for item in payload["providers"])


def test_expired_status_is_part_of_the_public_account_contract() -> None:
    from app.schemas.accounts import ProviderAccountState, ProviderAccountStatus

    expired = ProviderAccountState(
        provider="uber",
        status=ProviderAccountStatus.EXPIRED,
        message="Provider authorization expired.",
        connected_at="2026-12-01T00:00:00Z",
        expires_at="2026-12-14T00:00:00Z",
    )

    payload = expired.model_dump(mode="json", by_alias=True)
    assert payload["status"] == "EXPIRED"
    assert payload["connectedAt"] == "2026-12-01T00:00:00Z"
    assert payload["expiresAt"] == "2026-12-14T00:00:00Z"


def test_disconnect_is_rejected_until_a_real_connection_can_exist() -> None:
    client = TestClient(create_app())

    response = client.delete("/api/v1/accounts/providers/uber")

    assert response.status_code == 409
    assert "not configured" in response.json()["detail"].lower()
    after = client.get("/api/v1/accounts/providers").json()
    assert all(item["status"] == "NOT_CONFIGURED" for item in after["providers"])


def test_disconnect_rejects_unknown_provider_ids() -> None:
    response = TestClient(create_app()).delete("/api/v1/accounts/providers/lyft")
    assert response.status_code == 422
