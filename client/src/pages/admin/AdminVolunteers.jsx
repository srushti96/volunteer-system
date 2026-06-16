import { useState, useCallback } from 'react';
import { adminAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import useFetch from '../../hooks/useFetch';
import Avatar from '../../components/common/Avatar';
import StatusBadge from '../../components/common/StatusBadge';
import Icon from '../../components/common/Icon';
import { formatDate, downloadCSV } from '../../utils/helpers';

const VolunteerDetailModal = ({ volunteerId, onClose }) => {
  const { data, loading } = useFetch(() => adminAPI.getVolunteer(volunteerId), [volunteerId]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Volunteer details</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><Icon name="x" size={16} /></button>
        </div>
        <div className="modal-body">
          {loading && <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--gray-400)' }}>Loading…</div>}
          {data && (() => {
            const { volunteer, activities } = data;
            return (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: '1.5rem' }}>
                  <Avatar name={volunteer.name} size={52} />
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 700 }}>{volunteer.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--gray-400)', marginTop: 2 }}>{volunteer.email}</div>
                    <div style={{ marginTop: 6 }}><StatusBadge status={volunteer.status} /></div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: '1.25rem' }}>
                  {[['Phone', volunteer.phone || '—'], ['Availability', volunteer.availability], ['Address', volunteer.address || '—'], ['Member since', formatDate(volunteer.createdAt)]].map(([label, value]) => (
                    <div key={label} style={{ background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)', padding: '0.75rem' }}>
                      <div style={{ fontSize: 11, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>{label}</div>
                      <div style={{ fontSize: 13.5 }}>{value}</div>
                    </div>
                  ))}
                </div>

                {volunteer.skills?.length > 0 && (
                  <div style={{ marginBottom: '1.25rem' }}>
                    <div style={{ fontSize: 11, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Skills</div>
                    <div className="skills-wrap">{volunteer.skills.map(s => <span key={s} className="skill-chip">{s}</span>)}</div>
                  </div>
                )}

                {activities?.length > 0 && (
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Activities ({activities.length})</div>
                    {activities.map(a => (
                      <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0', borderBottom: '1px solid var(--gray-50)' }}>
                        <span style={{ fontSize: 13.5 }}>{a.eventName}</span>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <span style={{ fontSize: 12, color: 'var(--gray-400)' }}>{formatDate(a.participationDate)}</span>
                          <StatusBadge status={a.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            );
          })()}
        </div>
      </div>
    </div>
  );
};

const AdminVolunteers = () => {
  const toast = useToast();
  const [search, setSearch]           = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage]               = useState(1);
  const [detailId, setDetailId]       = useState(null);

  const fetchVolunteers = useCallback(
    () => adminAPI.getVolunteers({ search, status: statusFilter, page, limit: 10 }),
    [search, statusFilter, page]
  );

  const { data, loading, refetch } = useFetch(fetchVolunteers, [search, statusFilter, page]);
  const volunteers  = data?.volunteers  || [];
  const pagination  = data?.pagination  || {};

  const handleSearch = (e) => { setSearch(e.target.value); setPage(1); };
  const handleFilter = (e) => { setStatusFilter(e.target.value); setPage(1); };

  const handleStatus = async (id, status) => {
    try {
      await adminAPI.updateStatus(id, status);
      toast(`Volunteer ${status}`);
      refetch();
    } catch (err) { toast(err.message, 'error'); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name}? This cannot be undone.`)) return;
    try {
      await adminAPI.deleteVolunteer(id);
      toast('Volunteer deleted');
      refetch();
    } catch (err) { toast(err.message, 'error'); }
  };

  const handleExport = () => {
    if (!volunteers.length) return;
    downloadCSV(
      volunteers.map(v => ({ Name: v.name, Email: v.email, Phone: v.phone, Status: v.status, Availability: v.availability, Skills: v.skills?.join('; '), Joined: formatDate(v.createdAt) })),
      'volunteers.csv'
    );
    toast('CSV exported');
  };

  return (
    <div className="page-body">
      <div className="page-header-row">
        <div>
          <div className="page-title">Volunteers</div>
          <div className="page-sub">{pagination.total ?? 0} total registrations</div>
        </div>
        <button className="btn btn-outline" onClick={handleExport}>
          <Icon name="download" size={14} /> Export CSV
        </button>
      </div>

      {/* Filter bar */}
      <div className="filter-bar">
        <div className="search-wrap">
          <Icon name="search" size={15} className="search-icon-pos" />
          <input className="form-input search-input" placeholder="Search name, email…" value={search} onChange={handleSearch} />
        </div>
        <select className="form-input" style={{ width: 'auto', minWidth: 150 }} value={statusFilter} onChange={handleFilter}>
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="card">
        <div className="table-wrap">
          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--gray-400)' }}>Loading…</div>
          ) : volunteers.length === 0 ? (
            <div className="empty-state">
              <Icon name="users" size={40} />
              <div className="empty-title">No volunteers found</div>
              <p style={{ fontSize: 13 }}>Try adjusting your filters</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr><th>Volunteer</th><th>Skills</th><th>Availability</th><th>Status</th><th>Joined</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {volunteers.map(v => (
                  <tr key={v.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Avatar name={v.name} size={30} />
                        <div>
                          <button
                            className="btn btn-ghost"
                            style={{ padding: 0, fontSize: 13.5, fontWeight: 500, color: 'var(--gray-800)' }}
                            onClick={() => setDetailId(v.id)}
                          >{v.name}</button>
                          <div style={{ fontSize: 12, color: 'var(--gray-400)' }}>{v.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="skills-wrap">
                        {v.skills?.slice(0, 2).map(s => <span key={s} className="skill-chip">{s}</span>)}
                        {v.skills?.length > 2 && <span className="skill-chip">+{v.skills.length - 2}</span>}
                      </div>
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--gray-500)' }}>{v.availability}</td>
                    <td><StatusBadge status={v.status} /></td>
                    <td style={{ fontSize: 13, color: 'var(--gray-500)' }}>{formatDate(v.createdAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {v.status === 'pending' && (
                          <>
                            <button className="btn btn-sm" style={{ background: 'var(--green-50)', color: 'var(--green-400)', border: '1px solid rgba(100,153,34,0.3)' }}
                              onClick={() => handleStatus(v.id, 'active')}>
                              <Icon name="check" size={12} /> Approve
                            </button>
                            <button className="btn btn-sm btn-danger" onClick={() => handleStatus(v.id, 'rejected')}>
                              <Icon name="x" size={12} /> Reject
                            </button>
                          </>
                        )}
                        {v.status === 'active' && (
                          <button className="btn btn-sm btn-outline" onClick={() => handleStatus(v.id, 'pending')}>Suspend</button>
                        )}
                        {v.status === 'rejected' && (
                          <button className="btn btn-sm btn-outline" onClick={() => handleStatus(v.id, 'active')}>Reinstate</button>
                        )}
                        <button className="btn btn-sm btn-ghost" onClick={() => handleDelete(v.id, v.name)} title="Delete">
                          <Icon name="trash" size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {pagination.totalPages > 1 && (
          <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--gray-100)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13, color: 'var(--gray-400)' }}>
              Showing {((page - 1) * 10) + 1}–{Math.min(page * 10, pagination.total)} of {pagination.total}
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Previous</button>
              <button className="btn btn-outline btn-sm" disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          </div>
        )}
      </div>

      {detailId && <VolunteerDetailModal volunteerId={detailId} onClose={() => setDetailId(null)} />}
    </div>
  );
};

export default AdminVolunteers;
