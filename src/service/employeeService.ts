
export interface Employee {
  employee_id?: number;
  identification: string;
  first_name: string;
  last_name: string;
  department_name: string;
  status: 'Autorizado' | 'Denegado';
}

export const processCSV = (content: string): Employee[] => {
  const lines = content.split('\n').filter(line => line.trim() !== '');
  const dataLines = lines.slice(1); // Omitir encabezado

  return dataLines.map((line, index) => {
    const [id, firstName, lastName, dept, status] = line.split(',');
    return {
      employee_id: Date.now() + index,
      identification: id?.trim(),
      first_name: firstName?.trim(),
      last_name: lastName?.trim(),
      department_name: dept?.trim() || 'General',
      status: status?.trim() === 'Autorizado' ? 'Autorizado' : 'Denegado'
    };
  });
};
