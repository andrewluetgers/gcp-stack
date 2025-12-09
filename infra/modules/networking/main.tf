variable "project_id" {
  type = string
}

variable "region" {
  type = string
}

# VPC Network
resource "google_compute_network" "main" {
  name                    = "wsi-cohort-builder-vpc"
  auto_create_subnetworks = false
  project                 = var.project_id
}

# Subnet (using 10.1.x.x to avoid conflict with private IP range 10.0.x.x)
resource "google_compute_subnetwork" "main" {
  name          = "wsi-cohort-builder-subnet"
  ip_cidr_range = "10.1.0.0/24"
  region        = var.region
  network       = google_compute_network.main.id
  project       = var.project_id

  private_ip_google_access = true
}

# Private IP range for Cloud SQL
resource "google_compute_global_address" "private_ip_range" {
  name          = "wsi-cohort-builder-private-ip"
  purpose       = "VPC_PEERING"
  address_type  = "INTERNAL"
  prefix_length = 16
  network       = google_compute_network.main.id
  project       = var.project_id
}

# Private services connection for Cloud SQL
resource "google_service_networking_connection" "private_vpc_connection" {
  network                 = google_compute_network.main.id
  service                 = "servicenetworking.googleapis.com"
  reserved_peering_ranges = [google_compute_global_address.private_ip_range.name]
}

# VPC Connector for Cloud Run
resource "google_vpc_access_connector" "connector" {
  name          = "cloudrun-connector"
  region        = var.region
  project       = var.project_id
  ip_cidr_range = "10.8.0.0/28"
  network       = google_compute_network.main.name
}

output "network_id" {
  value = google_compute_network.main.id
}

output "subnet_id" {
  value = google_compute_subnetwork.main.id
}

output "private_ip_range" {
  value = google_compute_global_address.private_ip_range.name
}

output "vpc_connector_id" {
  value = google_vpc_access_connector.connector.id
}
