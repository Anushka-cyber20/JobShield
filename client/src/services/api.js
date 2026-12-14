import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 90000,
});

function formatApiError(error) {
  const serverPayload = error?.response?.data;
  const status = error?.response?.status || 500;
  let message =
    serverPayload?.error ||
    error?.message ||
    'Failed to connect to JobShield analysis server.';
  if (!serverPayload?.error && status === 404) {
    message = `Endpoint not found (404) for ${error?.config?.url || 'request'}. Please restart the JobShield backend server so all new detection routes are loaded.`;
  }
  const err = new Error(message);
  err.code = serverPayload?.code || (status === 404 ? 'ROUTE_NOT_FOUND' : 'REQUEST_FAILED');
  err.status = status;
  return err;
}

export async function checkHealth() {
  const response = await apiClient.get('/api/health');
  return response.data;
}

export async function analyzeOfferLetter({
  text,
  file,
  companyName,
  companyWebsite,
  jobPortalUrl,
}) {
  const formData = new FormData();
  if (text) formData.append('text', text);
  if (companyName) formData.append('companyName', companyName);
  if (companyWebsite) formData.append('companyWebsite', companyWebsite);
  if (jobPortalUrl) formData.append('jobPortalUrl', jobPortalUrl);
  if (file) formData.append('file', file);

  try {
    const response = await apiClient.post('/api/analyze', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  } catch (error) {
    throw formatApiError(error);
  }
}

export async function scanJobListing({
  title,
  companyName,
  compensation,
  jobPortalUrl,
  description,
  file,
}) {
  const formData = new FormData();
  if (title) formData.append('title', title);
  if (companyName) formData.append('companyName', companyName);
  if (compensation) formData.append('compensation', compensation);
  if (jobPortalUrl) formData.append('jobPortalUrl', jobPortalUrl);
  if (description) formData.append('description', description);
  if (file) formData.append('file', file);

  try {
    const response = await apiClient.post('/api/scan-listing', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  } catch (error) {
    throw formatApiError(error);
  }
}

export async function inspectJobUrl({ url, companyName, notes, file }) {
  const formData = new FormData();
  if (url) formData.append('url', url);
  if (companyName) formData.append('companyName', companyName);
  if (notes) formData.append('notes', notes);
  if (file) formData.append('file', file);

  try {
    const response = await apiClient.post('/api/inspect-url', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  } catch (error) {
    throw formatApiError(error);
  }
}

export async function sendAiAgentMessage({ messages, file }) {
  const formData = new FormData();
  formData.append('messages', JSON.stringify(messages));
  if (file) formData.append('file', file);

  try {
    const response = await apiClient.post('/api/ai-agent', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  } catch (error) {
    throw formatApiError(error);
  }
}
