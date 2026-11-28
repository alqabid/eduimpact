"""Run analytics verification summary against the configured database."""
from app.database.connection import SessionLocal
from app.database.repositories.education_repo import EducationRepository
from app.services.overview_service import OverviewService

if __name__ == "__main__":
    with SessionLocal() as db:
        repo = EducationRepository(db)
        overview = OverviewService(repo).get_overview()
        print("Countries Analysed:", overview.summary.countriesAnalysed)
        print("Total Out-of-School (Count):", overview.summary.totalOutOfSchoolPopulation)
        print("Average LAYS:", overview.summary.averageLays)
        print("Average Primary GPI:", overview.summary.averagePrimaryGpi)
        print("Average Formal Share (%):", overview.summary.averageFormalEducationShare)
