variable "compartment_ocid" { type = string }
variable "region" { type = string }
variable "availability_domain" { type = string }
variable "image_ocid" { type = string }
variable "ssh_public_key" { type = string, sensitive = true }

variable "project_name" {
  type    = string
  default = "lume"
}

variable "instance_shape" {
  type    = string
  default = "VM.Standard.A1.Flex"
}

variable "instance_ocpus" {
  type    = number
  default = 1
}

variable "instance_memory_gbs" {
  type    = number
  default = 6
}

variable "admin_cidr" {
  description = "IP ou rede autorizada a acessar SSH. Não use 0.0.0.0/0."
  type        = string
}
