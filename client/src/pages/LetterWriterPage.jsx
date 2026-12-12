import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { Editor } from '@tinymce/tinymce-react';

export default function LetterWriterPage() {
  const { templateId } = useParams();
  const navigate = useNavigate();
  
  const [template, setTemplate] = useState(null);
  const [modelData, setModelData] = useState({});
  
  // Core Metadata for saving/tracking
  const [title, setTitle] = useState('');
  
  // We store ALL template field values here
  const [formData, setFormData] = useState({});

  useEffect(() => {
    const loadData = async () => {
      try {
        const tRes = await api.get(`/templates/${templateId}`);
        setTemplate(tRes.data);

        // Fetch dynamic dropdown data safely
        const dynamicSources = new Set();
        tRes.data.fields?.forEach(f => {
          if (f.type === 'model_select' && f.modelSource) dynamicSources.add(f.modelSource);
        });

        if (dynamicSources.size > 0) {
          const promises = Array.from(dynamicSources).map(source => 
            api.get(`/dropdowns/${source}`).then(res => ({ source, data: res.data }))
          );
          const resolved = await Promise.all(promises);
          const map = {};
          resolved.forEach(item => { map[item.source] = item.data; });
          setModelData(map);
        }
      } catch (err) {
        console.error("Failed to load data:", err);
      }
    };
    loadData();
  }, [templateId]);

  const handleInputChange = (fieldId, value) => {
    setFormData(prev => ({ ...prev, [fieldId]: value }));
  };

  const handleImageUpload = async (blobInfo) => {
    const formData = new FormData();
    formData.append('image', blobInfo.blob(), blobInfo.filename());
    try {
      const res = await api.post('/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      return `http://localhost:5000${res.data.url}`; 
    } catch (err) { return ''; }
  };

  const handleDispatch = async () => {
    if (!title) return alert("Please enter a Document Title for the tracking system.");
    
    // Auto-route: Find the first 'Office' selected in the template for tracking
    let routingOfficeId = null;
    template.fields.forEach(f => {
      if (f.modelSource === 'Office' && formData[f.id]) {
        routingOfficeId = Array.isArray(formData[f.id]) ? formData[f.id][0] : formData[f.id];
      }
    });

    if (!routingOfficeId) return alert("Template must have an Office selected in the 'To' field to dispatch.");
    
    try {
      await api.post('/letters', {
        templateId, 
        title, 
        data: formData, 
        targetOfficeId: routingOfficeId
      });
      alert('Letter Saved & Dispatched!');
      navigate('/letters'); 
    } catch (err) { alert('Failed to process letter'); }
  };

  if (!template) return <div style={{ padding: '40px' }}>Loading Template...</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#e2e8f0' }}>
      
      {/* 1. TOP DISPATCH BAR (Replaces the right sidebar) */}
      <div style={{ 
        background: '#f2f3f5', color: '#000', padding: '15px 30px', 
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)', zIndex: 10
      }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '18px' }}>{template.name}</h2>
          <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8' }}>Fill the letter directly on the paper.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
          <input 
            placeholder="Document Title (For Search Tracking)" 
            value={title} 
            onChange={e => setTitle(e.target.value)} 
            style={{ padding: '10px', width: '300px', borderRadius: '4px', border: 'none' }}
          />
          <button 
            onClick={handleDispatch}
            style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            🚀 Dispatch Letter
          </button>
        </div>
      </div>

      {/* 2. THE A4 PAPER CANVAS */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '40px', display: 'flex', justifyContent: 'center' }}>
        
        <div style={{ 
          background: 'white', width: '210mm', minHeight: '297mm', padding: '20mm', 
          boxShadow: '0 10px 25px rgba(0,0,0,0.1)', fontFamily: 'Times New Roman, serif',
          position: 'relative'
        }}>
          
          {/* DYNAMIC FIELDS FROM TEMPLATE */}
          {(template.fields || []).sort((a,b) => a.order - b.order).map(field => {
            const value = formData[field.id] || '';
            
            return (
              <div 
                key={field.id} 
                style={{ 
                  marginTop: `${field.marginTop}px`, 
                  marginBottom: `${field.marginBottom}px`,
                  marginLeft: `${field.marginLeft}px`,
                  width: field.width
                }}
              >
                {field.label && (
                  <label style={{ display: 'block', fontSize: '10pt', fontWeight: 'bold', color: '#94a3b8', marginBottom: '2px' }}>
                    {field.label}
                  </label>
                )}

                {/* INLINE RICH TEXT (Typing on the paper) */}
                {(field.type === 'text' || field.type === 'textarea') && (
                 <Editor
                  tinymceScriptSrc="/tinymce/tinymce.min.js"  // <--- Point to local file
                  licenseKey="gpl"                            // <--- Keep this for self-hosted
                  value={value}
                  onEditorChange={(newContent) => handleInputChange(field.id, newContent)}
                  init={{
                    height: 120,
                    menubar: false,
                    plugins: 'lists link image table code help wordcount',
                    toolbar: 'undo redo | blocks | bold italic underline forecolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image',
                    images_upload_handler: handleImageUpload,
                    branding: false,
                    statusbar: false
                  }}
                />
                )}

                {/* INLINE MODEL SELECT (Users/Offices) */}
                {field.type === 'model_select' && (
                  <select 
                    value={value} 
                    onChange={e => handleInputChange(field.id, e.target.value)}
                    style={{ width: '100%', padding: '4px', border: 'none', borderBottom: '1px dashed #cbd5e1', fontFamily: 'inherit', fontSize: '12pt', background: 'transparent' }}
                  >
                    <option value="">Select {field.modelSource}...</option>
                    {(modelData[field.modelSource] || []).map(item => (
                      <option key={item._id} value={item._id}>
                        {item[field.modelLabelField] || item.name || item.email}
                      </option>
                    ))}
                  </select>
                )}

                {/* IMAGE UPLOAD */}
                {field.type === 'image' && (
                  <div style={{ marginTop: '10px' }}>
                    {value ? (
                      <img src={value} alt="Stamp/Logo" style={{ width: field.imageWidth, border: '1px dashed #ccc' }} />
                    ) : (
                      <input type="file" accept="image/*" onChange={async (e) => {
                        const file = e.target.files[0];
                        if (!file) return;
                        const fd = new FormData(); fd.append('image', file);
                        const res = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
                        handleInputChange(field.id, `http://localhost:5000${res.data.url}`);
                      }} />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}