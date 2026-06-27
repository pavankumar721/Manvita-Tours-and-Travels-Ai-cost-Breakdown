const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }

  const { hostname, protocol, port } = window.location;
  const isLocal = 
    hostname === 'localhost' || 
    hostname === '127.0.0.1' || 
    hostname.startsWith('192.168.') || 
    hostname.startsWith('10.') || 
    hostname.startsWith('172.16.') || 
    hostname.endsWith('.local');
    
  if (isLocal) {
    if (port && port !== '5000') {
      return `${protocol}//${hostname}:5000`;
    }
    return window.location.origin;
  }
  return 'https://trip-cost-backend.onrender.com';
};

const API_BASE_URL = getApiBaseUrl();

/**
 * Helper to handle fetch responses and handle custom backend error formats.
 */
async function handleResponse(response) {
  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    // Extract exact backend error message if available
    const errorMsg = (data && data.error) || (data && data.message) || `HTTP error! Status: ${response.status}`;
    const error = new Error(errorMsg);
    error.status = response.status;
    throw error;
  }

  return data;
}

/**
 * Fetch with a client-side timeout in milliseconds.
 */
async function fetchWithTimeout(resource, options = {}) {
  const { timeout = 30000 } = options;
  
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(resource, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    if (error.name === 'AbortError') {
      throw new Error('Request timed out. The server is taking too long to respond. Please try again.', { cause: error });
    }
    throw error;
  }
}

/**
 * API Wrapper for the AI Trip Cost Breakdown Narrator Backend
 */
export const api = {
  /**
   * POST /api/generate
   * Generates a new cost narration explanation.
   */
  async getRouteInfo(from, to) {
    const response = await fetchWithTimeout(`${API_BASE_URL}/api/route-info?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
    return handleResponse(response);
  },

  async generateNarration(customer, from, to, distance, amount, tone = 'standard', tollsCount = 0, tollCharges = 0) {
    let finalFrom = from;
    let finalTo = to;
    let finalDistance = distance;
    let finalAmount = amount;
    let finalTone = tone;

    if (typeof to === 'number' || !to) {
      // Compatibility fallback: generateNarration(customer, destination, amount, tone)
      const destination = from;
      const amountVal = to || 0;
      const toneVal = distance || 'standard';
      const parts = (destination || '').split(' to ');
      finalFrom = parts[0] || 'Hyderabad';
      finalTo = parts[1] || destination || 'Goa';
      finalDistance = Math.round(Number(amountVal) * 0.08) || 1;
      finalAmount = amountVal;
      finalTone = toneVal;
    }

    const response = await fetchWithTimeout(`${API_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        customer,
        from: finalFrom,
        to: finalTo,
        distance: Number(finalDistance),
        destination: `${finalFrom} to ${finalTo}`,
        certain: `${finalFrom} to ${finalTo}`,
        amount: Number(finalAmount),
        tone: finalTone,
        tolls_count: Number(tollsCount),
        toll_charges: Number(tollCharges)
      })
    });

    const data = await handleResponse(response);

    // Workaround: if the backend does not return the generation_id, fetch history and use the newest ID
    let generationId = data.generation_id || data.id;
    if (!generationId) {
      try {
        const history = await this.getHistory();
        if (history && history.length > 0) {
          // Verify that this history matches our input (as a safeguard)
          const latest = history[0];
          if (latest.customer === customer && (latest.destination === `${finalFrom} to ${finalTo}` || latest.destination === finalFrom)) {
            generationId = latest.id;
          }
        }
      } catch (err) {
        console.error('Workaround: Failed to fetch history to resolve generation ID:', err);
      }
    }

    return {
      success: true,
      generation_id: generationId,
      narration: data.narration,
      response_time_ms: data.response_time_ms || 0
    };
  },

  /**
   * GET /api/history
   * Retrieves all generated history logs.
   */
  async getHistory() {
    const response = await fetchWithTimeout(`${API_BASE_URL}/api/history`);
    return handleResponse(response);
  },

  /**
   * GET /api/history/:id
   * Retrieves a specific history log details.
   */
  async getHistoryById(id) {
    const response = await fetchWithTimeout(`${API_BASE_URL}/api/history/${id}`);
    return handleResponse(response);
  },

  /**
   * DELETE /api/history/:id
   * Deletes a specific history log record.
   */
  async deleteHistoryLog(id) {
    const response = await fetchWithTimeout(`${API_BASE_URL}/api/history/${id}`, {
      method: 'DELETE'
    });
    return handleResponse(response);
  },

  /**
   * POST /api/feedback
   * Submits star rating and optional comments.
   */
  async submitFeedback(generationId, rating, comment) {
    const response = await fetchWithTimeout(`${API_BASE_URL}/api/feedback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        generation_id: Number(generationId),
        rating: Number(rating),
        comment: comment || ''
      })
    });
    return handleResponse(response);
  },

  /**
   * GET /api/admin/analytics
   * Retrieves analytics for dashboard overview.
   */
  async getAdminAnalytics() {
    const response = await fetchWithTimeout(`${API_BASE_URL}/api/admin/analytics`);
    return handleResponse(response);
  },

  /**
   * GET /api/templates
   * Retrieves available preset templates.
   */
  async getTemplates() {
    const response = await fetchWithTimeout(`${API_BASE_URL}/api/templates`);
    return handleResponse(response);
  },

  /**
   * DELETE /api/templates/:id
   * Deletes a specific preset template.
   */
  async deleteTemplate(id) {
    const response = await fetchWithTimeout(`${API_BASE_URL}/api/templates/${id}`, {
      method: 'DELETE'
    });
    return handleResponse(response);
  },

  /**
   * POST /api/templates
   * Saves current inputs as a preset template.
   */
  async createTemplate(name, customer, from, to, distance, amount, tollsCount = 0, tollCharges = 0) {
    let finalFrom = from;
    let finalTo = to;
    let finalDistance = distance;
    let finalAmount = amount;

    if (arguments.length === 4) {
      // Compatibility fallback: createTemplate(name, customer, destination, amount)
      const destination = from;
      const amountVal = to;
      const parts = (destination || '').split(' to ');
      finalFrom = parts[0] || 'Hyderabad';
      finalTo = parts[1] || destination || 'Goa';
      finalDistance = Math.round(Number(amountVal) * 0.08) || 1;
      finalAmount = amountVal;
    }

    const response = await fetchWithTimeout(`${API_BASE_URL}/api/templates`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name,
        customer,
        from: finalFrom,
        to: finalTo,
        distance: Number(finalDistance),
        destination: `${finalFrom} to ${finalTo}`,
        certain: `${finalFrom} to ${finalTo}`,
        amount: Number(finalAmount),
        tolls_count: Number(tollsCount),
        toll_charges: Number(tollCharges)
      })
    });
    return handleResponse(response);
  }
};
