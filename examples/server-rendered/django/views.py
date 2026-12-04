"""Copy-owned GET-only example; wire into a host Django app, not production data."""
from django.shortcuts import render
from django.urls import path
from django.views.decorators.http import require_GET

PROJECTS = (
    {"name": "Station expansion", "owner": "Operations", "status": "Active"},
    {"name": "Airport displays", "owner": "Sales", "status": "Planned"},
    {"name": "Downtown refresh", "owner": "Creative", "status": "Complete"},
)


@require_GET
def projects(request):
    query = request.GET.get("q", "").strip()[:100]
    term = query.casefold()
    results = [project for project in PROJECTS
               if term in " ".join(project.values()).casefold()]
    return render(request, "syntyr/projects.html", {"query": query, "projects": results})


urlpatterns = [path("syntyr/projects/", projects, name="syntyr-projects")]
