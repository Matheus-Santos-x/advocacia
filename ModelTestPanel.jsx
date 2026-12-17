import React, { useRef } from 'react';
import { Rotate3d, Upload, X } from 'lucide-react';

export function ModelTestPanel({ status, inspectMode, onToggleInspect, onUploadFile, onClose }) {
  const inputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      onUploadFile(file);
    }
    event.target.value = '';
  };

  return (
    <aside className="model-test-panel" aria-label="Painel de teste de modelos 3D">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <h4>Painel ?modelos (teste)</h4>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar painel de testes"
          style={{
            background: 'transparent',
            border: 0,
            cursor: 'pointer',
            padding: 4,
            display: 'inline-flex',
          }}
        >
          <X size={16} />
        </button>
      </div>

      <p className="model-test-status">{status}</p>

      <div className="model-test-actions">
        <button
          type="button"
          className={`btn btn-sm ${inspectMode ? 'btn-accent' : 'btn-ghost'}`}
          onClick={onToggleInspect}
        >
          <Rotate3d size={15} aria-hidden="true" />
          <span>{inspectMode ? 'Sair do 360°' : 'Girar 360°'}</span>
        </button>

        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={() => inputRef.current?.click()}
        >
          <Upload size={15} aria-hidden="true" />
          <span>Testar .GLB</span>
        </button>

        <input
          ref={inputRef}
          type="file"
          accept=".glb,.gltf"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </div>
    </aside>
  );
}
