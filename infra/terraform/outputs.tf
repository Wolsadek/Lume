output "public_ip" {
  description = "IP público da VM para acesso SSH e configuração do DNS."
  value       = oci_core_instance.lume.public_ip
}

output "application_url_hint" {
  value = "Configure o DNS para o IP público e use HTTPS pelo Caddy."
}
