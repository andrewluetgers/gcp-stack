variable "project_id" {
  type = string
}

# Auth secret for JWT signing
resource "google_secret_manager_secret" "auth_secret" {
  secret_id = "auth-secret"
  project   = var.project_id

  replication {
    auto {}
  }
}

output "auth_secret_id" {
  value = google_secret_manager_secret.auth_secret.id
}

output "auth_secret_name" {
  value = google_secret_manager_secret.auth_secret.secret_id
}
