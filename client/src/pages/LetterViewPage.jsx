import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';

export default function LetterViewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get(`/letters/${id}`).then(res => setData(res.data));
  }, [id]);

  if (!data) return <div>Loading...</div>;
  const { letter } = data;
  const template = letter.templateId;

  return (
    <div style={{ background: '#e2e8f0', minHeight: '100vh', padding: '20px' }}>
      
      <div style={{ maxWidth: '210mm', margin: '0 auto', display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' }}>
        <button onClick={() => window.print()} style={{ background: '#2563eb', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
          🖨️ Print / Save as PDF
        </button>
      </div>

      <div className="a4-paper" id="print-area">
        
        <div style={{ borderBottom: '2px solid #000', paddingBottom: '10px', marginBottom: '30px', display: 'flex', justifyContent: 'space-between' }}>
          <div><strong>Ref:</strong> {letter.referenceNo}</div>
          <div><strong>Date:</strong> {new Date(letter.createdAt).toLocaleDateString()}</div>
        </div>

        <h1 style={{ textAlign: 'center', fontSize: '24pt', marginBottom: '20px' }}>{letter.title}</h1>

        {template.fields.sort((a,b) => a.order - b.order).map(field => {
          const value = letter.data[field.id];
          const fieldStyle = {
            marginTop: `${field.marginTop}px`, 
            marginBottom: `${field.marginBottom}px`, 
            marginLeft: `${field.marginLeft}px`, 
            width: field.width, 
            textAlign: field.align,
            fontSize: field.fontSize,
            fontWeight: field.fontWeight,
            fontFamily: field.fontFamily
          };

          return (
            <div key={field.id} style={fieldStyle}>
              {field.label && <div style={{ fontSize: '10pt', color: '#64748b', fontWeight: 'bold' }}>{field.label}</div>}

              {/* RENDER HTML CONTENT */}
              {(field.type === 'text' || field.type === 'textarea') && (
                <div dangerouslySetInnerHTML={{ __html: value || '' }} />
              )}

              {/* RENDER SELECTED MODELS */}
              {field.type === 'model_select' && (
                <div style={{ borderBottom: '1px solid #000', paddingBottom: '5px' }}>
                  {Array.isArray(value) 
                    ? value.join(', ') // For multi-select, you'd need to map IDs to names
                    : value}
                </div>
              )}

              {/* RENDER IMAGE */}
              {field.type === 'image' && value && (
                <img src={`http://localhost:5000${value}`} style={{ width: field.imageWidth }} alt="stamp" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}