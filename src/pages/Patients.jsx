import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Search, ChevronRight, Users, X, Loader2 } from 'lucide-react';
import Shell from '../components/Shell.jsx';
import { patients as patientsApi } from '../api';
import './Patients.css';

const AVATAR_COLORS = ['#6c5ce7', '#38bdf8', '#f5a524', '#22c55e', '#a855f7'];

function calcAge(birthDate) {
  if (!birthDate) return null;
  const diff = Date.now() - new Date(birthDate).getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25)));
}

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    patientsApi
      .listPatients()
      .then((data) => {
        if (active) setPatients(Array.isArray(data) ? data : data?.data || []);
      })
      .catch((err) => console.error('Erro ao carregar pacientes:', err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!searchTerm.trim()) return patients;
    const term = searchTerm.toLowerCase();
    return patients.filter((p) => p.name?.toLowerCase().includes(term));
  }, [patients, searchTerm]);

  return (
    <Shell activeTab="patients">
      <div className="patients-page">
        <div className="patients-wrap">
          <div className="page-header">
            <div>
              <h1>Pacientes</h1>
              <p>{patients.length} pacientes cadastrados na clínica</p>
            </div>
            <button type="button" className="ion-btn round btn-new" onClick={() => navigate('/patients/new')}>
              <UserPlus size={16} />
              <span>Novo paciente</span>
            </button>
          </div>

          <div className="toolbar-row">
            <div className="orbit-search">
              <Search size={16} className="search-icon" />
              <input
                type="text"
                placeholder="Buscar por nome do paciente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button type="button" className="clear-btn" onClick={() => setSearchTerm('')}>
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="patients-card">
            <div className="table-responsive">
              <div className="table-head">
                <span>Paciente</span>
                <span>Status</span>
                <span>Convênio / Modalidade</span>
                <span style={{ textAlign: 'right' }}>Ação</span>
              </div>

              {loading ? (
                <div className="empty-state">
                  <Loader2 size={28} className="spin-icon" />
                  <p>Carregando pacientes...</p>
                </div>
              ) : filtered.length > 0 ? (
                filtered.map((p, idx) => {
                  const age = calcAge(p.birth_date);
                  const isInactive = p.status === 'inactive' || p.status === 'Inativa';
                  return (
                    <div className="table-row" key={p.id} onClick={() => navigate(`/patients/${p.id}`)}>
                      <div className="patient-cell">
                        <div className="avatar" style={{ background: AVATAR_COLORS[idx % AVATAR_COLORS.length] }}>
                          {p.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div className="patient-name-block">
                          <span className="patient-name">{p.name}</span>
                          <span className="patient-age">{age !== null ? `${age} anos` : p.phone || 'Sem telefone'}</span>
                        </div>
                      </div>

                      <div>
                        <span className={`status-badge ${isInactive ? 'inactive' : 'active'}`}>
                          {isInactive ? 'Inativa' : 'Ativa'}
                        </span>
                      </div>

                      <span className="last-session">{p.insurance || 'Particular'}</span>

                      <div className="action-cell">
                        <ChevronRight className="row-arrow" size={18} />
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="empty-state">
                  <Users size={32} />
                  <p>
                    {searchTerm
                      ? `Nenhum paciente encontrado para "${searchTerm}".`
                      : 'Nenhum paciente cadastrado ainda. Clique em "Novo paciente" para começar.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}