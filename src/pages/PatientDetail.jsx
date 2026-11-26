import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  CheckCircle2,
  Phone,
  Mail,
  ShieldCheck,
  User,
  Calendar,
  FileText,
  Loader2,
} from 'lucide-react';
import Shell from '../components/Shell.jsx';
import { patients as patientsApi } from '../api';
import './PatientDetail.css';

function calcAge(birthDate) {
  if (!birthDate) return null;
  const diff = Date.now() - new Date(birthDate).getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25)));
}

function formatDateBr(dateStr) {
  if (!dateStr) return 'Não informada';
  const [y, m, d] = dateStr.split('T')[0].split('-');
  return y && m && d ? `${d}/${m}/${y}` : dateStr;
}

export default function PatientDetail() {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('resumo');
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    patientsApi
      .getPatient(id)
      .then((data) => {
        if (active) setPatient(data);
      })
      .catch((err) => console.error('Erro ao buscar paciente:', err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <Shell activeTab="patients">
        <div className="patient-detail-page">
          <div className="detail-wrap" style={{ textAlign: 'center', paddingTop: 60 }}>
            <Loader2 size={28} className="spin-icon" />
            <p>Carregando prontuário do paciente...</p>
          </div>
        </div>
      </Shell>
    );
  }

  if (!patient) {
    return (
      <Shell activeTab="patients">
        <div className="patient-detail-page">
          <div className="detail-wrap">
            <button type="button" className="btn-back" onClick={() => navigate('/patients')}>
              <ArrowLeft size={16} />
              <span>Voltar para Pacientes</span>
            </button>
            <p>Paciente não encontrado.</p>
          </div>
        </div>
      </Shell>
    );
  }

  const age = calcAge(patient.birth_date);

  return (
    <Shell activeTab="patients">
      <div className="patient-detail-page">
        <div className="detail-wrap">
          <button type="button" className="btn-back" onClick={() => navigate('/patients')}>
            <ArrowLeft size={16} />
            <span>Voltar para Pacientes</span>
          </button>

          {/* Header Principal do Paciente */}
          <div className="patient-header-card">
            <div className="header-avatar">{patient.name?.charAt(0)?.toUpperCase()}</div>

            <div className="header-info">
              <div className="patient-title-row">
                <h1>{patient.name}</h1>
                <span className="badge-active">{patient.status === 'inactive' ? 'Inativa' : 'Ativa'}</span>
              </div>
              <p>
                {age !== null ? `${age} anos • ` : ''}
                Nasc: {formatDateBr(patient.birth_date)} • Psicólogo: Sávio Gomes
              </p>
            </div>

            <button
              type="button"
              className="ion-btn round btn-new-record"
              onClick={() => navigate('/reports')}
            >
              <FileText size={16} />
              <span>Emitir Guia / Declaração</span>
            </button>
          </div>

          {/* Abas de Navegação */}
          <div className="tabs-bar">
            {[
              ['resumo', 'Resumo Geral'],
              ['prontuario', 'Medicação & Dependentes'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`tab-btn ${activeTab === key ? 'active' : ''}`}
                onClick={() => setActiveTab(key)}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Aba 1: Resumo */}
          {activeTab === 'resumo' && (
            <div className="tab-content">
              <div className="content-grid">
                <div className="panel info-panel">
                  <div className="panel-header">
                    <h2>Dados de Contato</h2>
                  </div>
                  <div className="info-list">
                    <div className="info-row">
                      <span className="info-label">
                        <Phone size={15} /> Telefone
                      </span>
                      <b className="info-val">{patient.phone || 'Não informado'}</b>
                    </div>
                    <div className="info-row">
                      <span className="info-label">
                        <Mail size={15} /> E-mail
                      </span>
                      <b className="info-val">{patient.email || 'Não informado'}</b>
                    </div>
                    <div className="info-row">
                      <span className="info-label">
                        <ShieldCheck size={15} /> Modalidade
                      </span>
                      <b className="info-val">{patient.insurance || 'Particular'}</b>
                    </div>
                    <div className="info-row">
                      <span className="info-label">
                        <User size={15} /> CPF
                      </span>
                      <b className="info-val">{patient.cpf || 'Não informado'}</b>
                    </div>
                  </div>
                </div>

                <div className="panel session-highlight-panel">
                  <div className="panel-header">
                    <h2>Documentos &amp; Guias</h2>
                  </div>
                  <div className="last-session-card">
                    <Calendar size={20} className="icon-calendar" />
                    <div>
                      <span className="session-card-title">Prontuário Ativo</span>
                      <p className="last-session-text">
                        Paciente sincronizado com o banco de dados. Pronto para emissão de declarações e relatórios.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="ion-btn outline block round btn-view-records"
                    onClick={() => navigate('/reports')}
                  >
                    <FileText size={15} />
                    Ir para Emissão de PDF
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Aba 2: Medicação e Dependentes */}
          {activeTab === 'prontuario' && (
            <div className="tab-content">
              <div className="panel evolutions-panel">
                <div className="panel-header-action">
                  <div>
                    <h2>Medicação &amp; Dependentes</h2>
                    <p className="panel-sub">Informações clínicas vinculadas ao cadastro</p>
                  </div>
                </div>

                <div className="evo-body" style={{ marginBottom: 16 }}>
                  <p className="evo-summary">
                    <b>Uso de medicação contínua:</b> {patient.takes_medication ? 'Sim' : 'Não'}
                  </p>
                  {patient.medication_details && (
                    <p className="evo-plan">
                      <b>Detalhes:</b> {patient.medication_details}
                    </p>
                  )}
                </div>

                {patient.dependents?.length > 0 ? (
                  <div className="sessions-list">
                    {patient.dependents.map((dep) => (
                      <div className="session-row" key={dep.id}>
                        <div className="session-icon-wrap">
                          <CheckCircle2 className="session-icon" size={18} />
                        </div>
                        <div className="session-info">
                          <span className="session-date">{dep.name}</span>
                          <span className="session-type">{dep.relationship || 'Dependente'}</span>
                        </div>
                        <span className="session-status">{dep.cpf || 'Sem CPF'}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="panel-sub">Nenhum dependente cadastrado para este paciente.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}