terraform {
  backend "gcs" {
    bucket = "wsi-1-480715-terraform-state"
    prefix = "terraform/state"
  }
}
