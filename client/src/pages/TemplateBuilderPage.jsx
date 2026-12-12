import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';

export default function TemplateBuilderPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  
  const [templateName, setTemplateName] = useState('');
  const [description, setDescription] = useState(''); // Added missing state
  const [fields, setFields] = useState([]);
  const [activeField, setActiveField] = useState(null); 

  // Fetch template if in edit mode
  useEffect(() => {
    if (isEditMode) {
      api.get(`/templates/${id}`).then(res => {
        setTemplateName(res.data.name);
        setDescription(res.data.description || '');
        // Sort fields by order before setting state
        const sortedFields = (res.data.fields || []).sort((a,b) => a.order - b.order);
        setFields(sortedFields); 
      }).catch(err => {
        alert("Failed to load template");
        navigate('/templates');
      });
    }
  }, [id, isEditMode, navigate]);

  const handleAddField = (type) => {
    const newField = {
      id: `field_${Date.now()}`,
      label: type === 'image' ? 'Company Logo' : 'New Field',
      type: type,
      required: false,
      order: fields.length,
      align: 'left',
      marginTop: 10, marginBottom: 10, marginLeft: 0, marginRight: 0,
      width: '100%',
      placeholder: '',
      options: [], modelSource: null, modelLabelField: 'name',
      imageUrl: null, imageWidth: '150px', imageHeight: 'auto'
    };
    setFields([...fields, newField]);
    setActiveField(newField.id);
  };

  const updateActiveField = (key, value) => {
    setFields(fields.map(f => f.id === activeField ? { ...f, [key]: value } : f));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    
    try {
      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      updateActiveField('imageUrl', res.data.url);
    } catch (err) {
      alert('Upload failed');
    }
  };

  const handleSaveTemplate = async () => {
    if (!templateName) return alert('Template name is required');
    try {
      const payload = { 
        name: templateName, 
        description, 
        // Ensure fields are saved in their visual order
        fields: fields.map((f, i) => ({ ...f, order: i })) 
      };
      
      if (isEditMode) {
        await api.put(`/templates/${id}`, payload); 
      } else {
        await api.post('/templates', payload); 
      }
      navigate('/templates');
    } catch (err) { 
      alert(err.response?.data?.error || 'Failed to save template'); 
    }
  };
  
  const moveField = (currentIndex, direction) => {
    const newFields = [...fields];
    const targetIndex = currentIndex + direction;
    
    if (targetIndex < 0 || targetIndex >= newFields.length) return;

    // Swap positions
    const temp = newFields[currentIndex];
    newFields[currentIndex] = newFields[targetIndex];
    newFields[targetIndex] = temp;
    
    // Re-assign order property to match new array index
    newFields.forEach((f, i) => f.order = i);
    setFields(newFields);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: '20px' }}>
      
      {/* LEFT SIDEBAR: TOOLBOX & PROPERTIES */}
      <div>
        <div className="card">
          <h3>Add Elements</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}>
            <button className="btn-secondary" onClick={() => handleAddField('text')}>Text</button>
            <button className="btn-secondary" onClick={() => handleAddField('textarea')}>Paragraph</button>
            <button className="btn-secondary" onClick={() => handleAddField('date')}>Date</button>
            <button className="btn-secondary" onClick={() => handleAddField('select')}>Dropdown</button>
            <button className="btn-secondary" onClick={() => handleAddField('model_select')}>Model Select</button>
            <button className="btn-secondary" onClick={() => handleAddField('image')}>Image</button>
          </div>
        </div>

        {activeField && (
          <div className="card" style={{ marginTop: '20px', maxHeight: '60vh', overflowY: 'auto' }}>
            <h3>Field Properties</h3>
            
            <div className="form-group">
              <label>Label</label>
              <input value={fields.find(f=>f.id===activeField)?.label || ''} onChange={e => updateActiveField('label', e.target.value)} />
            </div>
            
            <div className="form-group">
              <label>Alignment</label>
              <select value={fields.find(f=>f.id===activeField)?.align} onChange={e => updateActiveField('align', e.target.value)}>
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div className="form-group">
                <label>Width</label>
                <input value={fields.find(f=>f.id===activeField)?.width} onChange={e => updateActiveField('width', e.target.value)} placeholder="e.g. 100%, 50%, 300px" />
              </div>
              <div className="form-group">
                <label>Top Margin (px)</label>
                <input type="number" value={fields.find(f=>f.id===activeField)?.marginTop} onChange={e => updateActiveField('marginTop', Number(e.target.value))} />
              </div>
              <div className="form-group">
                <label>Left Margin (px)</label>
                <input type="number" value={fields.find(f=>f.id===activeField)?.marginLeft} onChange={e => updateActiveField('marginLeft', Number(e.target.value))} />
              </div>
            </div>

            {fields.find(f=>f.id===activeField)?.type === 'model_select' && (
              <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', marginTop: '10px' }}>
                <div className="form-group">
                  <label>Model Source</label>
                  <select value={fields.find(f=>f.id===activeField)?.modelSource || ''} onChange={e => updateActiveField('modelSource', e.target.value)}>
                    <option value="">Select...</option>
                    <option value="User">Users</option>
                    <option value="Office">Offices</option>
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Display Field Name</label>
                  <input value={fields.find(f=>f.id===activeField)?.modelLabelField} onChange={e => updateActiveField('modelLabelField', e.target.value)} placeholder="e.g. fullName or name" />
                </div>
              </div>
            )}

            {fields.find(f=>f.id===activeField)?.type === 'image' && (
              <div className="form-group" style={{ marginTop: '10px' }}>
                <label>Upload Image</label>
                <input type="file" onChange={handleImageUpload} accept="image/*" style={{ fontSize: '12px' }} />
                {fields.find(f=>f.id===activeField)?.imageUrl && (
                  <img src={`http://localhost:5000${fields.find(f=>f.id===activeField)?.imageUrl}`} alt="preview" style={{ width: '100px', marginTop: '10px', border: '1px solid #ccc' }} />
                )}
                <div style={{ marginTop: '10px' }}>
                  <label>Image Width</label>
                  <input value={fields.find(f=>f.id===activeField)?.imageWidth} onChange={e => updateActiveField('imageWidth', e.target.value)} placeholder="e.g. 150px, 50%" />
                </div>
              </div>
            )}
          </div>
        )}
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}>
          <div className="form-group">
            <label>Font Size</label>
            <select value={fields.find(f=>f.id===activeField)?.fontSize} onChange={e => updateActiveField('fontSize', e.target.value)}>
              <option value="10pt">10pt (Small)</option>
              <option value="12pt">12pt (Standard)</option>
              <option value="14pt">14pt (Medium)</option>
              <option value="18pt">18pt (Title)</option>
              <option value="24pt">24pt (Header)</option>
            </select>
          </div>
          <div className="form-group">
            <label>Font Weight</label>
            <select value={fields.find(f=>f.id===activeField)?.fontWeight} onChange={e => updateActiveField('fontWeight', e.target.value)}>
              <option value="normal">Normal</option>
              <option value="bold">Bold</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '15px', marginTop: '10px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <input type="checkbox" checked={fields.find(f=>f.id===activeField)?.fontStyle === 'italic'} 
              onChange={e => updateActiveField('fontStyle', e.target.checked ? 'italic' : 'normal')} /> 
            Italic
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <input type="checkbox" checked={fields.find(f=>f.id===activeField)?.textDecoration === 'underline'} 
              onChange={e => updateActiveField('textDecoration', e.target.checked ? 'underline' : 'none')} /> 
            Underline
          </label>
        </div>
      </div>

      {/* RIGHT SIDE: THE CANVAS (A4 Page Simulation) */}
      <div>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '10px', background: 'white', padding: '15px', borderRadius: '8px', alignItems: 'center' }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: '12px', fontWeight: 'bold' }}>Template Name</label>
            <input className="form-control" style={{ width: '100%', padding: '8px' }} placeholder="e.g. Official Warning Letter" value={templateName} onChange={e => setTemplateName(e.target.value)} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: '12px', fontWeight: 'bold' }}>Description</label>
            <input className="form-control" style={{ width: '100%', padding: '8px' }} placeholder="Brief description" value={description} onChange={e => setDescription(e.target.value)} />
          </div>
          <button className="btn-primary" onClick={handleSaveTemplate} style={{ marginTop: '15px', padding: '10px 20px' }}>
            {isEditMode ? 'Update Template' : 'Save Template'}
          </button>
        </div>

        <div style={{ background: '#e2e8f0', padding: '40px', display: 'flex', justifyContent: 'center', minHeight: '600px', overflowX: 'auto' }}>
          
          {/* A4 Paper Simulation */}
          <div style={{ background: 'white', width: '210mm', minHeight: '297mm', padding: '20mm', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            
            {fields.map((f, index) => (
              <div 
                key={f.id} 
                onClick={() => setActiveField(f.id)}
                style={{
                  marginTop: `${f.marginTop}px`,
                  marginBottom: `${f.marginBottom}px`,
                  marginLeft: `${f.marginLeft}px`,
                  marginRight: `${f.marginRight}px`,
                  width: f.width,
                  textAlign: f.align,
                  display: 'block', // Changed to block to respect margins better
                  border: activeField === f.id ? '2px dashed #3b82f6' : '1px dashed transparent',
                  padding: '10px',
                  cursor: 'pointer',
                  position: 'relative'
                }}
              >
                {/* Reorder Controls */}
                <div style={{ position: 'absolute', left: '-50px', top: '10px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  <button 
                    onClick={(e) => {e.stopPropagation(); moveField(index, -1)}} 
                    disabled={index === 0}
                    style={{ padding: '4px 8px', cursor: index === 0 ? 'not-allowed' : 'pointer' }}
                  >▲</button>
                  <button 
                    onClick={(e) => {e.stopPropagation(); moveField(index, 1)}} 
                    disabled={index === fields.length - 1}
                    style={{ padding: '4px 8px', cursor: index === fields.length - 1 ? 'not-allowed' : 'pointer' }}
                  >▼</button>
                </div>

                <div style={{ marginBottom: '5px', fontSize: '14px', fontWeight: 'bold', color: '#64748b' }}>
                  {f.label} {f.required && <span style={{color:'red'}}>*</span>}
                </div>
                
                {/* Render Previews based on type */}
                {f.type === 'image' ? (
                  f.imageUrl 
                    ? <img src={`http://localhost:5000${f.imageUrl}`} alt="uploaded" style={{ width: f.imageWidth }} /> 
                    : <div style={{ background: '#f1f5f9', height: '100px', border: '1px dashed #ccc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>No Image Uploaded</div>
                ) : f.type === 'model_select' ? (
                  <select disabled style={{ width: '100%', padding: '8px', background: '#f8fafc' }}>
                    <option>Fetching from {f.modelSource || 'Model'} (Display: {f.modelLabelField})...</option>
                  </select>
                ) : f.type === 'textarea' ? (
                  <textarea disabled placeholder={f.label} style={{ width: '100%', padding: '8px', minHeight: '80px', background: '#f8fafc' }} />
                ) : (
                  <input type={f.type} disabled placeholder={f.label} style={{ width: '100%', padding: '8px', background: '#f8fafc' }} />
                )}
              </div>
            ))}
            
            {fields.length === 0 && (
              <div style={{ textAlign: 'center', color: '#94a3b8', marginTop: '100px' }}>
                Your canvas is empty. Add elements from the left panel.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}