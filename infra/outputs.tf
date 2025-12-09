output "cloud_run_service_name" {
  description = "The name of the production Cloud Run service"
  value       = module.cloud_run.service_name
}

output "cloud_run_staging_service_name" {
  description = "The name of the staging Cloud Run service"
  value       = module.cloud_run_staging.service_name
}

output "database_connection_name" {
  description = "Cloud SQL instance connection name"
  value       = module.database.connection_name
}

output "artifact_registry_url" {
  description = "Artifact Registry repository URL"
  value       = module.artifact_registry.repository_url
}

output "github_wif_provider" {
  description = "Workload Identity Federation provider for GitHub Actions"
  value       = module.github_wif.provider_name
}

output "github_service_account" {
  description = "Service account for GitHub Actions"
  value       = module.github_wif.service_account_email
}
