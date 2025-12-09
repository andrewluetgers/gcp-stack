terraform {
  required_version = ">= 1.5"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
    google-beta = {
      source  = "hashicorp/google-beta"
      version = "~> 5.0"
    }
  }
}

provider "google" {
  project = var.project_id
  region  = var.region
}

provider "google-beta" {
  project = var.project_id
  region  = var.region
}

# Enable required APIs
resource "google_project_service" "apis" {
  for_each = toset([
    "run.googleapis.com",
    "sqladmin.googleapis.com",
    "secretmanager.googleapis.com",
    "artifactregistry.googleapis.com",
    "vpcaccess.googleapis.com",
    "servicenetworking.googleapis.com",
    "iam.googleapis.com",
    "cloudresourcemanager.googleapis.com",
  ])

  service            = each.value
  disable_on_destroy = false
}

# VPC for private connectivity
module "networking" {
  source = "./modules/networking"

  project_id = var.project_id
  region     = var.region

  depends_on = [google_project_service.apis]
}

# Cloud SQL PostgreSQL
module "database" {
  source = "./modules/database"

  project_id       = var.project_id
  region           = var.region
  network_id       = module.networking.network_id
  private_ip_range = module.networking.private_ip_range

  depends_on = [google_project_service.apis, module.networking]
}

# Secret Manager for sensitive values
module "secrets" {
  source = "./modules/secrets"

  project_id = var.project_id

  depends_on = [google_project_service.apis]
}

# Artifact Registry for Docker images
module "artifact_registry" {
  source = "./modules/artifact-registry"

  project_id = var.project_id
  region     = var.region

  depends_on = [google_project_service.apis]
}

# Cloud Run service (production)
module "cloud_run" {
  source = "./modules/cloud-run"

  project_id         = var.project_id
  region             = var.region
  vpc_connector_id   = module.networking.vpc_connector_id
  db_connection_name = module.database.connection_name
  db_name            = module.database.database_name
  image_url          = "${var.region}-docker.pkg.dev/${var.project_id}/${module.artifact_registry.repository_name}/wsi-cohort-builder:latest"
  environment        = "production"

  depends_on = [
    google_project_service.apis,
    module.networking,
    module.database,
    module.secrets,
    module.artifact_registry,
  ]
}

# Cloud Run service (staging)
module "cloud_run_staging" {
  source = "./modules/cloud-run"

  project_id         = var.project_id
  region             = var.region
  vpc_connector_id   = module.networking.vpc_connector_id
  db_connection_name = module.database.connection_name
  db_name            = module.database.database_name
  image_url          = "${var.region}-docker.pkg.dev/${var.project_id}/${module.artifact_registry.repository_name}/wsi-cohort-builder:latest"
  environment        = "staging"

  depends_on = [
    google_project_service.apis,
    module.networking,
    module.database,
    module.secrets,
    module.artifact_registry,
  ]
}

# Workload Identity Federation for GitHub Actions (optional, for GitHub Actions integration)
module "github_wif" {
  source = "./modules/github-wif"

  project_id                = var.project_id
  project_number            = var.project_number
  github_org                = var.github_org
  github_repo               = var.github_repo
  repository_name           = module.artifact_registry.repository_name
  region                    = var.region
  app_service_account_email = module.database.service_account_email

  depends_on = [google_project_service.apis, module.database]
}

# Cloud Build triggers for CI/CD
module "cloudbuild" {
  source = "./modules/cloudbuild"

  project_id                       = var.project_id
  region                           = var.region
  github_owner                     = var.github_org
  github_repo                      = var.github_repo
  repository_name                  = module.artifact_registry.repository_name
  staging_service_account_email    = module.cloud_run_staging.service_account_email
  production_service_account_email = module.cloud_run.service_account_email

  depends_on = [
    google_project_service.apis,
    module.artifact_registry,
    module.secrets,
    module.cloud_run,
    module.cloud_run_staging,
  ]
}
