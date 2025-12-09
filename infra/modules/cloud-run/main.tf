variable "project_id" {
  type = string
}

variable "region" {
  type = string
}

variable "vpc_connector_id" {
  type = string
}

variable "db_connection_name" {
  type = string
}

variable "db_name" {
  type = string
}

variable "image_url" {
  type = string
}

variable "environment" {
  description = "Environment name (staging, production)"
  type        = string
  default     = "production"
}

locals {
  service_name = var.environment == "production" ? "wsi-cohort-builder" : "wsi-cohort-builder-${var.environment}"
  sa_name      = var.environment == "production" ? "wsi-cohort-builder-app" : "wsi-cohort-builder-${var.environment}"
}

# Get the app service account created by the database module (production)
data "google_service_account" "app" {
  account_id = "wsi-cohort-builder-app"
  project    = var.project_id
}

# Create staging service account if needed
resource "google_service_account" "staging" {
  count        = var.environment == "staging" ? 1 : 0
  account_id   = local.sa_name
  display_name = "WSI Cohort Builder App (${var.environment})"
  project      = var.project_id
}

# Grant Cloud SQL Client role to staging service account
resource "google_project_iam_member" "staging_sql_client" {
  count   = var.environment == "staging" ? 1 : 0
  project = var.project_id
  role    = "roles/cloudsql.client"
  member  = "serviceAccount:${google_service_account.staging[0].email}"
}

# IAM database user for staging service account
# Note: Cloud IAM service account users must be created without the .gserviceaccount.com suffix
resource "google_sql_user" "staging" {
  count    = var.environment == "staging" ? 1 : 0
  name     = trimsuffix(google_service_account.staging[0].email, ".gserviceaccount.com")
  instance = "wsi-cohort-builder"
  type     = "CLOUD_IAM_SERVICE_ACCOUNT"
  project  = var.project_id
}

# Grant Secret Manager access for auth secret (production)
resource "google_secret_manager_secret_iam_member" "auth_secret" {
  count     = var.environment == "production" ? 1 : 0
  secret_id = "auth-secret"
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${data.google_service_account.app.email}"
  project   = var.project_id
}

# Grant Secret Manager access for auth secret (staging)
resource "google_secret_manager_secret_iam_member" "auth_secret_staging" {
  count     = var.environment == "staging" ? 1 : 0
  secret_id = "auth-secret"
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.staging[0].email}"
  project   = var.project_id
}

output "service_name" {
  value       = local.service_name
  description = "Cloud Run service name"
}

output "service_account_email" {
  value       = var.environment == "staging" ? google_service_account.staging[0].email : data.google_service_account.app.email
  description = "Service account email for the Cloud Run service"
}
