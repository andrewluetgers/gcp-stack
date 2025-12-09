variable "project_id" {
  type = string
}

variable "region" {
  type = string
}

variable "github_owner" {
  type = string
}

variable "github_repo" {
  type = string
}

variable "repository_name" {
  description = "Artifact Registry repository name"
  type        = string
}

variable "staging_service_account_email" {
  description = "Service account email for staging Cloud Run service"
  type        = string
}

variable "production_service_account_email" {
  description = "Service account email for production Cloud Run service"
  type        = string
}

# Enable Cloud Build API
resource "google_project_service" "cloudbuild" {
  service            = "cloudbuild.googleapis.com"
  disable_on_destroy = false
}

# Cloud Build 2nd-gen connection (created manually via gcloud)
# Connection: gcp-stack-connection
# Repository: gcp-stack
#
# NOTE: Triggers were created manually via gcloud because Terraform's
# google_cloudbuild_trigger resource requires service_account for 2nd-gen triggers
# but the provider version may not support it properly.
#
# Triggers created:
#   - staging-deploy: dev branch -> wsi-cohort-builder-staging
#   - production-deploy: v*.*.* tags -> wsi-cohort-builder
#
# To recreate triggers manually:
# gcloud builds triggers create github \
#   --name="staging-deploy" \
#   --repository="projects/wsi-1-480715/locations/us-central1/connections/gcp-stack-connection/repositories/gcp-stack" \
#   --branch-pattern="^dev$" \
#   --build-config="cloudbuild.yaml" \
#   --region="us-central1" \
#   --service-account="projects/wsi-1-480715/serviceAccounts/562842101810@cloudbuild.gserviceaccount.com" \
#   --substitutions="_REGION=us-central1,_REPOSITORY=wsi-cohort-builder,_SERVICE_NAME=wsi-cohort-builder-staging,_ENVIRONMENT=staging"

# Grant Cloud Build service account necessary permissions
data "google_project" "project" {
  project_id = var.project_id
}

# Cloud Build service account
locals {
  cloudbuild_sa = "serviceAccount:${data.google_project.project.number}@cloudbuild.gserviceaccount.com"
}

# Allow Cloud Build to push to Artifact Registry
resource "google_artifact_registry_repository_iam_member" "cloudbuild_writer" {
  project    = var.project_id
  location   = var.region
  repository = var.repository_name
  role       = "roles/artifactregistry.writer"
  member     = local.cloudbuild_sa
}

# Allow Cloud Build to deploy to Cloud Run
resource "google_project_iam_member" "cloudbuild_run_admin" {
  project = var.project_id
  role    = "roles/run.admin"
  member  = local.cloudbuild_sa
}

# Allow Cloud Build to act as the production app service account
resource "google_service_account_iam_member" "cloudbuild_sa_user_production" {
  service_account_id = "projects/${var.project_id}/serviceAccounts/${var.production_service_account_email}"
  role               = "roles/iam.serviceAccountUser"
  member             = local.cloudbuild_sa
}

# Allow Cloud Build to act as the staging app service account
resource "google_service_account_iam_member" "cloudbuild_sa_user_staging" {
  service_account_id = "projects/${var.project_id}/serviceAccounts/${var.staging_service_account_email}"
  role               = "roles/iam.serviceAccountUser"
  member             = local.cloudbuild_sa
}

# Allow Cloud Build to access secrets
resource "google_secret_manager_secret_iam_member" "cloudbuild_auth_secret" {
  secret_id = "auth-secret"
  role      = "roles/secretmanager.secretAccessor"
  member    = local.cloudbuild_sa
  project   = var.project_id
}

# Triggers are managed manually - see comments above
# To list triggers: gcloud builds triggers list --region=us-central1 --project=wsi-1-480715
