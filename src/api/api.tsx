
export interface Empleado {
  employee_id: number;
  identification: string;
  firstName: string;
  lastName: string;
  department_name: string;
  status: 'Autorizado' | 'Denegado';
}

let BASE = '/api/employees';
let authToken: string | null = null;

export function setBaseUrl(url: string) {
  BASE = url.replace(/\/+$/, ''); // quitar slash final
}


export function setAuthToken(token: string | null) {
  authToken = token;
}

function defaultHeaders() {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
  return headers;
}

async function handleResponse(res: Response) {
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    // intenta parsear JSON con detalle de error
    try {
      const json = JSON.parse(text || '{}');
      const message = json.message || json.error || text || `${res.status} ${res.statusText}`;
      throw new Error(message);
    } catch {
      throw new Error(text || `${res.status} ${res.statusText}`);
    }
  }

  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    return res.json();
  }
  return null;
}

export async function fetchEmployees(signal?: AbortSignal): Promise<Empleado[]> {
  const res = await fetch(BASE, {
    method: 'GET',
    headers: defaultHeaders(),
    signal,
    credentials: 'same-origin', // ajusta si usas cookies cross-site
  });
  return (await handleResponse(res)) as Empleado[] || [];
}

export async function createEmployee(payload: Omit<Empleado, 'employee_id'>): Promise<Empleado> {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: defaultHeaders(),
    body: JSON.stringify(payload),
    credentials: 'same-origin',
  });
  return (await handleResponse(res)) as Empleado;
}

export async function updateEmployee(id: number, payload: Partial<Empleado>): Promise<Empleado> {
  const res = await fetch(`${BASE}/${encodeURIComponent(String(id))}`, {
    method: 'PUT',
    headers: defaultHeaders(),
    body: JSON.stringify(payload),
    credentials: 'same-origin',
  });
  return (await handleResponse(res)) as Empleado;
}

export async function deleteEmployee(id: number): Promise<void> {
  const res = await fetch(`${BASE}/${encodeURIComponent(String(id))}`, {
    method: 'DELETE',
    headers: defaultHeaders(),
    credentials: 'same-origin',
  });
  
  await handleResponse(res);


  
}