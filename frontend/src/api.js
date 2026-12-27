export const API_BASE = (window.__API_BASE__ || '').replace(/\/$/, '') + '/api';

export async function getData() {
  const response = await fetch(`${API_BASE}/data`);
  if (!response.ok) throw new Error('Could not load dashboard data');
  return response.json();
}

export async function createRecord(project, section, payload) {
  const response = await fetch(`${API_BASE}/${project}/${section}`, {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload)
  });
  if (!response.ok) throw new Error('Could not create record');
  return response.json();
}

export async function updateRecord(project, section, id, payload) {
  const response = await fetch(`${API_BASE}/${project}/${section}/${id}`, {
    method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload)
  });
  if (!response.ok) throw new Error('Could not update record');
  return response.json();
}

export async function deleteRecord(project, section, id) {
  const response = await fetch(`${API_BASE}/${project}/${section}/${id}`, {method: 'DELETE'});
  if (!response.ok) throw new Error('Could not delete record');
  return response.json();
}

export async function restoreData(payload) {
  const response = await fetch(`${API_BASE}/restore`, {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload)
  });
  if (!response.ok) throw new Error('Could not restore backup');
  return response.json();
}

export async function getActivity() {
  const response = await fetch(`${API_BASE}/activity`);
  if (!response.ok) throw new Error('Could not load activity');
  return response.json();
}

export async function clearActivity() {
  const response = await fetch(`${API_BASE}/activity`, {method: 'DELETE'});
  if (!response.ok) throw new Error('Could not clear activity');
  return response.json();
}

export async function resetData() {
  const response = await fetch(`${API_BASE}/reset`, {method: 'POST'});
  if (!response.ok) throw new Error('Could not reset data');
  return response.json();
}
