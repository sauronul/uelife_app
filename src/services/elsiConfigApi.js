import { apiGet, apiPost, apiPut, apiDelete } from "./api";

export function getIndicators() {
  return apiGet("/elsi_config/indicators");
}

export function getMyConfigs() {
  return apiGet("/elsi_config/my_configs");
}

export function getConfig(id) {
  return apiGet("/elsi_config/" + id);
}

export function saveConfig(data) {
  return apiPost("/elsi_config/save", data);
}

export function activateConfig(id) {
  return apiPut("/elsi_config/activate/" + id);
}

export function deleteConfig(id) {
  return apiDelete(`/elsi_config/${id}`);
}

export function getClustersByYear(year) {
  return apiGet(`/elsi_config/cluster/${year}`);
}

export function getAllClusters() {
  return apiGet(`/elsi_config/cluster/all`);
}