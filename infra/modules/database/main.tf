variable "project_id" {
  type = string
}

variable "region" {
  type = string
}

variable "network_id" {
  type = string
}

variable "private_ip_range" {
  type = string
}

# Cloud SQL PostgreSQL instance
resource "google_sql_database_instance" "main" {
  name             = "wsi-cohort-builder"
  database_version = "POSTGRES_15"
  region           = var.region
  project          = var.project_id

  settings {
    tier = "db-custom-2-4096"

    ip_configuration {
      ipv4_enabled                                  = false
      private_network                               = var.network_id
      enable_private_path_for_google_cloud_services = true
    }

    database_flags {
      name  = "cloudsql.iam_authentication"
      value = "on"
    }

    backup_configuration {
      enabled                        = true
      point_in_time_recovery_enabled = true
      start_time                     = "03:00"
    }

    maintenance_window {
      day  = 7
      hour = 3
    }
  }

  deletion_protection = true
}

# Database
resource "google_sql_database" "main" {
  name     = "wsi_cohort_builder"
  instance = google_sql_database_instance.main.name
  project  = var.project_id
}

# Service account for Cloud Run to access database
resource "google_service_account" "app" {
  account_id   = "wsi-cohort-builder-app"
  display_name = "WSI Cohort Builder App"
  project      = var.project_id
}

# IAM database user for the service account
# Note: Cloud IAM service account users must be created without the .gserviceaccount.com suffix
resource "google_sql_user" "app" {
  name     = trimsuffix(google_service_account.app.email, ".gserviceaccount.com")
  instance = google_sql_database_instance.main.name
  type     = "CLOUD_IAM_SERVICE_ACCOUNT"
  project  = var.project_id
}

# Grant Cloud SQL Client role
resource "google_project_iam_member" "sql_client" {
  project = var.project_id
  role    = "roles/cloudsql.client"
  member  = "serviceAccount:${google_service_account.app.email}"
}

output "connection_name" {
  value = google_sql_database_instance.main.connection_name
}

output "database_name" {
  value = google_sql_database.main.name
}

output "service_account_email" {
  value = google_service_account.app.email
}
