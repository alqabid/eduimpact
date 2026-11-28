from fastapi.testclient import TestClient


def test_health_and_metadata_endpoints(client: TestClient):
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    assert res.json()["databaseConnected"] is True

    cov = client.get("/api/v1/meta/coverage")
    assert cov.status_code == 200
    assert cov.json()["data"]["countries"] == 2

    countries = client.get("/api/v1/countries")
    assert countries.status_code == 200
    assert len(countries.json()["data"]) == 2


def test_overview_and_education_endpoints(client: TestClient):
    ov = client.get("/api/v1/overview?year=2020")
    assert ov.status_code == 200
    payload = ov.json()
    assert payload["data"]["summary"]["referenceYear"] == 2020
    assert payload["data"]["summary"]["countriesAnalysed"] == 2

    acc = client.get("/api/v1/education/access?country=KEN&year=2020")
    assert acc.status_code == 200
    assert acc.json()["data"]["records"][0]["totalCount"] == 840000

    gen = client.get("/api/v1/education/gender?country=NGA&year=2020")
    assert gen.status_code == 200
    assert gen.json()["data"]["records"][0]["secondaryGpi"] == 0.8

    lrn = client.get("/api/v1/education/learning?country=KEN&year=2020")
    assert lrn.status_code == 200
    assert lrn.json()["data"]["records"][0]["lays"] == 8.5


def test_unavailable_datasets_and_predictions_endpoints(client: TestClient):
    ret = client.get("/api/v1/education/retention")
    assert ret.status_code == 200
    assert ret.json()["data"]["datasetAvailable"] is False

    sust = client.get("/api/v1/sustainability/education")
    assert sust.status_code == 200
    assert sust.json()["data"]["datasetAvailable"] is False

    models = client.get("/api/v1/predictions/models")
    assert models.status_code == 200
    assert len(models.json()["data"]) == 3

    pred = client.post(
        "/api/v1/predictions/out-of-school",
        json={"iso3": "KEN", "modelType": "education_vulnerability", "horizonYears": 3},
    )
    assert pred.status_code == 200
    assert len(pred.json()["data"]["vulnerabilityRankings"]) >= 1


def test_cors_allows_vercel_origins_and_rejects_others(client: TestClient):
    headers = {"Access-Control-Request-Method": "GET"}
    ok = client.options(
        "/api/v1/countries",
        headers={**headers, "Origin": "https://eduimpact-abc123.vercel.app"},
    )
    assert ok.status_code == 200
    assert ok.headers["access-control-allow-origin"] == "https://eduimpact-abc123.vercel.app"

    bad = client.options(
        "/api/v1/countries",
        headers={**headers, "Origin": "https://evil.example.com"},
    )
    assert bad.status_code == 400


def test_interventions_overview_and_plan_endpoints(client: TestClient):
    res = client.get("/api/v1/interventions")
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["countriesAnalysed"] >= 2
    assert len(data["profiles"]) >= 2
    # Nigeria in seeded_db has formal=68, lays=4.8, OOSC=4.5M -> should rank above Kenya
    assert data["profiles"][0]["iso3"] == "NGA"
    assert data["profiles"][0]["matchedInterventionTitle"]

    plan = client.post(
        "/api/v1/interventions/plan",
        json={
            "reusableKits": 10000,
            "sustainabilityCurriculaGrants": 2,
            "focusRegion": "ALL",
            "targetArchetype": "ALL",
            "prioritizeClimate": True,
        },
    )
    assert plan.status_code == 200
    pdata = plan.json()["data"]
    assert pdata["totalKitsAllocated"] == 10000
    assert pdata["estimatedStudentsReached"] == 30000
    assert pdata["estimatedSingleUseSetsAvoided"] == 20000
    assert len(pdata["assumptions"]) >= 3


def test_chat_assistant_endpoint(client: TestClient):
    res = client.post("/api/v1/chat", json={"message": "Analyze Nigeria"})
    assert res.status_code == 200
    data = res.json()["data"]
    assert "Nigeria" in data["reply"]
    assert "NGA" in data["reply"]

    res_ml = client.post("/api/v1/chat", json={"message": "How accurate is the ML model?"})
    assert res_ml.status_code == 200
    assert "0.9888" in res_ml.json()["data"]["reply"]
