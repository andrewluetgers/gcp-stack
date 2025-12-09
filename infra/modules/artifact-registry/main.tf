variable "project_id" {
  type = string
}

variable "region" {
  type = string
}

resource "google_artifact_registry_repository" "main" {
  location      = var.region
  repository_id = "wsi-cohort-builder"
  description   = "Docker repository for WSI Cohort Builder"
  format        = "DOCKER"
  project       = var.project_id
}

output "repository_name" {
  value = google_artifact_registry_repository.main.repository_id
}

output "repository_url" {
  value = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.main.repository_id}"
}
