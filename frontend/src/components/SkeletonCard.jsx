export function SkeletonProductGrid({ count = 4 }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(255px, 1fr))',
      gap: '22px',
    }}>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            padding: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div className="skeleton" style={{ height: '210px', width: '100%' }} />
          <div className="skeleton" style={{ height: '14px', width: '35%' }} />
          <div className="skeleton" style={{ height: '18px', width: '85%' }} />
          <div className="skeleton" style={{ height: '14px', width: '50%' }} />
          <div className="skeleton" style={{ height: '38px', width: '100%', marginTop: '4px' }} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonCategoryGrid({ count = 4 }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
      gap: '20px',
    }}>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            overflow: 'hidden',
          }}
        >
          <div className="skeleton" style={{ height: '150px', width: '100%', borderRadius: 0 }} />
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div className="skeleton" style={{ height: '18px', width: '60%' }} />
            <div className="skeleton" style={{ height: '14px', width: '90%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}
