import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import sessionmaker

from app.api.dependencies import get_db
from app.db.session import engine
from app.main import app


@pytest.fixture
def client():
    connection = engine.connect()
    outer_transaction = connection.begin()
    testing_sessions = sessionmaker(
        bind=connection,
        autoflush=False,
        expire_on_commit=False,
        join_transaction_mode="create_savepoint",
    )

    def override_get_db():
        with testing_sessions() as session:
            yield session

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app, raise_server_exceptions=False) as test_client:
            app.state.testing_sessions = testing_sessions
            yield test_client
    finally:
        app.dependency_overrides.clear()
        app.state.testing_sessions = None
        outer_transaction.rollback()
        connection.close()
