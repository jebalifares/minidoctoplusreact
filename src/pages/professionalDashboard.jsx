import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../composants/config/axiosConfig';
import '../styles/professional.css';
import { trackEvent, trackPageView } from '../utils/ga4';

function ProfessionalDashboard() {
  const [professional, setProfessional] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [availabilitySlots, setAvailabilitySlots] = useState([]);
  const [showAddSlot, setShowAddSlot] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newSlot, setNewSlot] = useState({
    date: '',
    startTime: '',
    endTime: '',
    maxPatients: 1
  });
  
  const navigate = useNavigate();
   useEffect(() => {
     trackPageView('/professional-dashboard');
     
     const userId = localStorage.getItem('id');
     if (userId && window.gtag) {
       window.gtag('set', 'user_properties', {
         user_id: userId,
         user_type: 'professional'
       });
     }
   }, []);
   
  useEffect(() => {
	loadProfessionalDetails();
    loadAppointments();
    loadAvailabilitySlots();
  }, []);
  
  const loadProfessionalDetails = async () => {
    try {
      const token = localStorage.getItem('token');
	  const id = localStorage.getItem('id');
      const response = await axiosInstance.get(`/api/auth/professionals/me/${id}`, {
        headers: { 
          'Authorization': `Bearer ${token}`
        }
      });
      setProfessional(response.data);
    } catch (error) {
      console.error('Erreur chargement détails professionnel:', error);
    }
  };

  const loadAppointments = async () => {
	trackEvent('load_appointments', {
	   action: 'start_loading'
	 });
    try {
      const userId = localStorage.getItem('id');
      const response = await axiosInstance.get(`/api/appointments/professional/${userId}`);
      setAppointments(response.data);
    } catch (error) {
      console.error('Erreur chargement rendez-vous:', error);
    }
  };

  const loadAvailabilitySlots = async () => {
    try {
      const userId = localStorage.getItem('id');
      const response = await axiosInstance.get(`/api/availability/professional/${userId}`);
      setAvailabilitySlots(response.data);
    } catch (error) {
      console.error('Erreur chargement créneaux:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
	trackEvent('add_availability_slot', {
	   date: newSlot.date,
	   start_time: newSlot.startTime,
	   end_time: newSlot.endTime,
	   max_patients: newSlot.maxPatients,
	   professional_id: localStorage.getItem('id')
	 });
    try {
      const userId = localStorage.getItem('id');
      const slotData = {
        professionalId: userId,
        date: newSlot.date,
        startTime: newSlot.startTime,
        endTime: newSlot.endTime,
        maxPatients: newSlot.maxPatients
      };
	  const token = localStorage.getItem('token');

	  await axiosInstance.post('/api/availability/add', slotData, {
	    headers: {
	      'Authorization': `Bearer ${token}`
	    }
	  });      setShowAddSlot(false);
      setNewSlot({ date: '', startTime: '', endTime: '', maxPatients: 1 });
      loadAvailabilitySlots();
    } catch (error) {
      setError('Erreur ajout créneau: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDeleteSlot = async (slotId) => {
    if (window.confirm('Supprimer ce créneau ?')) {
		trackEvent('delete_availability_slot', {
		    slot_id: slotId,
		    professional_id: localStorage.getItem('id')
		  });
		  
      try {
        await axiosInstance.delete(`/api/availability/${slotId}`);
        loadAvailabilitySlots();
      } catch (error) {
        setError('Erreur suppression créneau: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
	if (!timeString) return '--:--';
	if (timeString.includes('T')) {
	   const timePart = timeString.split('T')[1];
	   return timePart.substring(0, 5);
	 }
    return timeString.substring(0, 5);
  };

  const getAppointmentStatus = (appointment) => {
    const now = new Date();
    const appointmentDate = new Date(appointment.dateTime);
    
    if (appointment.status === 'CANCELLED') return 'Annulé';
    if (appointmentDate < now) return 'Passé';
    if (appointmentDate > now) return 'À venir';
    return 'En cours';
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Chargement des données...</p>
      </div>
    );
  }
  
  const handleLogout = () => {
	if (window.confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
	   trackEvent('professional_logout', {
	     user_id: localStorage.getItem('id'),
	     timestamp: new Date().toISOString()
	   });
		
      try {
        localStorage.removeItem('token');
        localStorage.removeItem('id');
        localStorage.removeItem('userRole');
        localStorage.removeItem('user');
        sessionStorage.clear();
        navigate('/');
      } catch (error) {
        console.error('Erreur lors de la déconnexion:', error);
        navigate('/login');
      }
    }
  };


  return (
    <div className="professional-dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Tableau de Bord Professionnel</h1>
          <div className="professional-info">
            {professional && (
              <>
                <div className="info-card">
                  <h3>{professional.fullName}</h3>
                  <p className="specialty">{professional.specialty}</p>
                  <div className="score-display">
                    <span className="score-label">Score :</span>
                    <span className="score-value">{professional.score || 0}/100</span>
                  </div>
		  <button 
		               className="btn-logout"
		               onClick={handleLogout}
		               title="Se déconnecter"
		             >
		               <span className="logout-icon">🚪</span>
		               Déconnexion
		             </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="dashboard-content">
        
        {/* Section 1: Créneaux de disponibilité */}
        <section className="dashboard-section">
          <div className="section-header">
            <h2>📅 Créneaux de disponibilité</h2>
            <button 
              className="btn-primary"
              onClick={() => setShowAddSlot(true)}
            >
              + Ajouter un créneau
            </button>
          </div>

          {error && <div className="error-message">{error}</div>}

          {showAddSlot && (
            <div className="add-slot-form">
              <h3>Nouveau créneau</h3>
              <form onSubmit={handleAddSlot}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Date *</label>
                    <input
                      type="date"
                      value={newSlot.date}
                      onChange={(e) => setNewSlot({...newSlot, date: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Heure début *</label>
                    <input
                      type="time"
                      value={newSlot.startTime}
                      onChange={(e) => setNewSlot({...newSlot, startTime: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Heure fin *</label>
                    <input
                      type="time"
                      value={newSlot.endTime}
                      onChange={(e) => setNewSlot({...newSlot, endTime: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Patients max</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={newSlot.maxPatients}
                      onChange={(e) => setNewSlot({...newSlot, maxPatients: parseInt(e.target.value)})}
                    />
                  </div>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn-primary">Ajouter</button>
                  <button 
                    type="button" 
                    className="btn-secondary"
                    onClick={() => setShowAddSlot(false)}
                  >
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="slots-grid">
            {availabilitySlots.length === 0 ? (
              <p className="no-data">Aucun créneau de disponibilité</p>
            ) : (
              availabilitySlots.map(slot => (
                <div key={slot.id} className="slot-card">
                  <div className="slot-info">
                    <h4>{formatDate(slot.date)}</h4>
                    <p className="slot-time">
                      {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                    </p>
                    <p className="slot-patients">
                      {slot.bookedPatients || 0}/{slot.maxPatients} patients
                    </p>
                  </div>
                  <button
                    className="btn-danger"
                    onClick={() => handleDeleteSlot(slot.id)}
                  >
                    Supprimer
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Section 2: Rendez-vous réservés */}
        <section className="dashboard-section">
          <div className="section-header">
            <h2>📋 Rendez-vous réservés ({appointments.length})</h2>
            <button 
              className="btn-secondary"
              onClick={loadAppointments}
            >
              🔄 Actualiser
            </button>
          </div>

          <div className="appointments-table">
            {appointments.length === 0 ? (
              <p className="no-data">Aucun rendez-vous réservé</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Date & Heure</th>
                    <th>Type</th>
                    <th>Statut</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map(appointment => (
                    <tr key={appointment.id}>
                      <td>
                        <div className="patient-info">
                          <span className="patient-name">{appointment.patientName}</span>
                        </div>
                      </td>
                      <td>
                        {formatDate(appointment.appointmentDateTime)}
                        <br />
                        <small>{formatTime(appointment.appointmentDateTime)}</small>
                      </td>
                      <td>{appointment.type || 'Consultation'}</td>
                      <td>
                        <span className={`status-badge status-${getAppointmentStatus(appointment).toLowerCase().replace(' ', '-')}`}>
                          {getAppointmentStatus(appointment)}
                        </span>
                      </td>
                      <td>
                        {appointment.notes ? (
                          <div className="notes-cell">{appointment.notes}</div>
                        ) : (
                          <span className="no-notes">Aucune note</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* Section 3: Classement des professionnels */}
        <section className="dashboard-section">
          <h2>🏆 Classement des professionnels</h2>
          <ProfessionalRanking />
        </section>
      </div>
    </div>
  );
}

function ProfessionalRanking() {
  const [currentProfessional, setCurrentProfessional] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfessionalDetails();
  }, []);

  const loadProfessionalDetails = async () => {
    try {
		const token = localStorage.getItem('token');
		const id = localStorage.getItem('id');
		const response = await axiosInstance.get(`/api/auth/professionals/me/${id}`, {
			headers: {
				'Authorization': `Bearer ${token}`
			}
		});
      setCurrentProfessional(response.data);
    } catch (error) {
      console.error('Erreur chargement détails professionnel:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankFromScore = (score) => {
    if (score >= 90) return "⭐⭐⭐⭐⭐ Excellent";
    if (score >= 80) return "⭐⭐⭐⭐ Très bon";
    if (score >= 70) return "⭐⭐⭐ Bon";
    if (score >= 60) return "⭐⭐ Moyen";
    if (score >= 50) return "⭐ Débutant";
    return "Nouveau";
  };

  const getScoreColor = (score) => {
    if (score >= 90) return "#4CAF50";
    if (score >= 80) return "#8BC34A"; 
    if (score >= 70) return "#FFC107";
    if (score >= 60) return "#FF9800"; 
    if (score >= 50) return "#F44336"; 
    return "#9E9E9E"; // Gris
  };
  if (loading) {
    return <div className="loading">Chargement de votre position...</div>;
  }

  if (!currentProfessional) {
    return <div className="no-data">Impossible de charger vos informations</div>;
  }

  return (
    <div className="ranking-container">
      <h2>🏆 Classement des professionnels</h2>
      
      <div className="current-professional-card">
        <div className="card-header">
          <div className="rank-badge" style={{ 
            backgroundColor: getScoreColor(currentProfessional.score || 50) 
          }}>
            {getRankFromScore(currentProfessional.score || 50)}
          </div>
        </div>
        
        <div className="prof-info-main">
          <div className="prof-avatar">
            <div className="avatar-circle">
              {currentProfessional.fullName?.charAt(0) || 'P'}
            </div>
          </div>
          
          <div className="prof-details">
            <div className="prof-name">{currentProfessional.fullName}</div>
            <div className="prof-specialty">
              <span className="specialty-icon">🎯</span>
              {currentProfessional.specialty}
            </div>
            <div className="prof-experience">
              <span className="experience-icon">📅</span>
              {currentProfessional.experienceYears || 0} ans d'expérience
            </div>
          </div>
        </div>
        
        <div className="prof-stats">
          <div className="stat-item">
            <div className="stat-icon">⭐</div>
            <div className="stat-content">
              <div className="stat-label">Score</div>
              <div className="stat-value">
                <span className="score-number">{currentProfessional.score || 50}</span>
                <span className="score-max">/100</span>
              </div>
              <div className="score-progress">
                <div 
                  className="score-progress-fill"
                  style={{ 
                    width: `${currentProfessional.score || 50}%`,
                    backgroundColor: getScoreColor(currentProfessional.score || 50)
                  }}
                ></div>
              </div>
            </div>
          </div>
          
          <div className="stat-item">
            <div className="stat-icon">📋</div>
            <div className="stat-content">
              <div className="stat-label">Rendez-vous</div>
              <div className="stat-value">
                <span className="appointments-number">{currentProfessional.totalAppointments || 0}</span>
                <span className="appointments-label"> RDV</span>
              </div>
              <div className="appointments-trend">
                {currentProfessional.totalAppointments > 10 ? 
                  "📈 Très actif" : 
                  currentProfessional.totalAppointments > 5 ? 
                  "↗️ En croissance" : 
                  "🆕 Débutant"}
              </div>
            </div>
          </div>
        </div>
        
        <div className="next-level">
          <div className="next-level-label">Prochain niveau à {Math.min(100, (currentProfessional.score || 50) + 10)} points</div>
          <div className="next-level-tips">
            💡 <strong>Conseils pour augmenter votre score :</strong>
            <ul>
              <li>Ajoutez plus de créneaux de disponibilité</li>
              <li>Accueillez plus de patients</li>
              <li>Complétez votre profil avec une bio détaillée</li>
              <li>Gardez vos informations à jour</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
export default ProfessionalDashboard;