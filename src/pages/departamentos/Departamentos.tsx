import { useState, useEffect, useRef } from 'react';

interface Departamento {
  id: number;
  name: string;
}

const Departamentos = ({ autoOpenAdd, onAutoOpenHandled }: { autoOpenAdd?: boolean; onAutoOpenHandled?: () => void }) => {
  const [departamentos, setDepartamentos] = useState<Departamento[]>([
    { id: 1, name: 'Sistemas' },
    { id: 2, name: 'Recursos Humanos' },
    { id: 3, name: 'Finanzas' },
    { id: 4, name: 'Ventas' }
  ]);

  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (autoOpenAdd) {
      // Defer state updates to avoid synchronous setState within the effect
      setTimeout(() => {
        setEditingId(null);
        setName('');
        setEditingName('');
        inputRef.current?.focus();
        if (onAutoOpenHandled) onAutoOpenHandled();
      }, 50);
    }
  }, [autoOpenAdd, onAutoOpenHandled]);

  const addDepartamento = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!name.trim()) return;
    const nextId = departamentos.length ? Math.max(...departamentos.map(d => d.id)) + 1 : 1;
    setDepartamentos([...departamentos, { id: nextId, name: name.trim() }]);
    setName('');
  };

  const startEdit = (d: Departamento) => {
    setEditingId(d.id);
    setEditingName(d.name);
  };

  const saveEdit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (editingId === null) return;
    setDepartamentos(departamentos.map(d => d.id === editingId ? { ...d, name: editingName.trim() } : d));
    setEditingId(null);
    setEditingName('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };

  const deleteDepartamento = (id: number) => {
    if (!confirm('¿Eliminar departamento?')) return;
    setDepartamentos(departamentos.filter(d => d.id !== id));
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4">
      <h4 className="fw-bold mb-3">Departamentos</h4>

      <form onSubmit={editingId === null ? addDepartamento : saveEdit} className="row g-2 mb-4">
        <div className="col-md-8">
          <input
            ref={inputRef}
            className="form-control"
            placeholder={editingId === null ? 'Nuevo departamento' : 'Editar departamento'}
            value={editingId === null ? name : editingName}
            onChange={e => editingId === null ? setName(e.target.value) : setEditingName(e.target.value)}
          />
        </div>
        <div className="col-md-4 d-flex gap-2">
          {editingId === null ? (
            <button className="btn btn-primary w-100" type="submit">Añadir</button>
          ) : (
            <>
              <button className="btn btn-success w-100" type="submit">Guardar</button>
              <button className="btn btn-secondary w-100" type="button" onClick={cancelEdit}>Cancelar</button>
            </>
          )}
        </div>
      </form>

      <div className="table-responsive">
        <table className="table table-hover">
          <thead className="table-light">
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th className="text-end">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {departamentos.map(d => (
              <tr key={d.id}>
                <td>{d.id}</td>
                <td>{d.name}</td>
                <td className="text-end">
                  <button className="btn btn-sm btn-info me-2" onClick={() => startEdit(d)}>Editar</button>
                  <button className="btn btn-sm btn-danger" onClick={() => deleteDepartamento(d.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Departamentos;
