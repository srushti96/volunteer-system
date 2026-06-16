import { useState } from 'react';

const PRESET_SKILLS = [
  'Teaching', 'First Aid', 'Coding', 'Design', 'Cooking', 'Logistics',
  'Counseling', 'Languages', 'Leadership', 'Event Management',
  'Medical', 'Legal', 'Finance', 'Photography', 'Music', 'Sports',
];

const SkillsInput = ({ value = [], onChange }) => {
  const [custom, setCustom] = useState('');

  const toggle = (skill) => {
    onChange(value.includes(skill) ? value.filter(s => s !== skill) : [...value, skill]);
  };

  const addCustom = () => {
    const t = custom.trim();
    if (t && !value.includes(t)) { onChange([...value, t]); setCustom(''); }
  };

  return (
    <div>
      {/* Preset chips */}
      <div className="skills-wrap" style={{ marginBottom: 8 }}>
        {PRESET_SKILLS.map(skill => {
          const selected = value.includes(skill);
          return (
            <button
              key={skill} type="button"
              className="skill-chip"
              style={selected ? { background: 'var(--teal-50)', borderColor: 'var(--teal-400)', color: 'var(--teal-600)' } : {}}
              onClick={() => toggle(skill)}
            >
              {skill}
            </button>
          );
        })}
      </div>

      {/* Custom skill entry */}
      <div style={{ display: 'flex', gap: 6 }}>
        <input
          className="form-input"
          placeholder="Add a custom skill…"
          value={custom}
          onChange={e => setCustom(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCustom())}
          style={{ flex: 1 }}
        />
        <button type="button" className="btn btn-outline btn-sm" onClick={addCustom}>Add</button>
      </div>

      {/* Selected custom (non-preset) skills */}
      {value.filter(s => !PRESET_SKILLS.includes(s)).length > 0 && (
        <div className="skills-wrap" style={{ marginTop: 8 }}>
          {value.filter(s => !PRESET_SKILLS.includes(s)).map(s => (
            <span key={s} className="skill-chip" style={{ background: 'var(--teal-50)', borderColor: 'var(--teal-400)', color: 'var(--teal-600)' }}>
              {s}
              <button
                type="button"
                onClick={() => onChange(value.filter(x => x !== s))}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', padding: '0 0 0 2px', lineHeight: 1 }}
              >×</button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default SkillsInput;
