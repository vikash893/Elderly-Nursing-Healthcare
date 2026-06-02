import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const initialForm = {
  name: '',
  phone: '',
  email: '',
  password: '',
  role: 'patient',
  gender: 'female',
  lat: '',
  lng: ''
};

function App() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(initialForm);
  const [user, setUser] = useState(null);
  const [nearestHelpers, setNearestHelpers] = useState([]);
  const [helperRequests, setHelperRequests] = useState([]);
  const [patientRequests, setPatientRequests] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchNearestHelpers = useCallback(async () => {
    if (!user?.email) return;
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE}/calculate/getallnearest`, {
        params: { email: user.email }
      });
      setNearestHelpers(response.data.helpers || []);
      if (!response.data.helpers?.length) {
        showMessage('No nearby helpers found within 5 km.');
      }
    } catch (err) {
      showError(err.response?.data?.error || 'Unable to fetch helpers');
    } finally {
      setLoading(false);
    }
  }, [user?.email]);

  const fetchHelperRequests = useCallback(async () => {
    if (!user?.email) return;
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE}/requests/helper-requests`, {
        params: { email: user.email }
      });
      setHelperRequests(response.data || []);
    } catch (err) {
      showError(err.response?.data?.error || 'Unable to fetch requests');
    } finally {
      setLoading(false);
    }
  }, [user?.email]);

  const fetchPatientRequests = useCallback(async () => {
    if (!user?.email) return;
    try {
      const response = await axios.get(`${API_BASE}/requests/patient-requests`, {
        params: { email: user.email }
      });
      setPatientRequests(response.data || []);
    } catch (err) {
      showError(err.response?.data?.error || 'Unable to fetch your request history');
    }
  }, [user?.email]);

  useEffect(() => {
    if (!user) return;
    if (user.role === 'patient') {
      fetchNearestHelpers();
      fetchPatientRequests();
    } else {
      fetchHelperRequests();
    }
  }, [user, fetchNearestHelpers, fetchHelperRequests, fetchPatientRequests]);

  const clearAlerts = () => {
    setMessage('');
    setError('');
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    clearAlerts();
  };

  const showError = (text) => {
    setError(text);
    setMessage('');
  };

  const showMessage = (text) => {
    setMessage(text);
    setError('');
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);
      const response = await axios.post(`${API_BASE}/auth/register`, {
        ...form,
        lat: Number(form.lat),
        lng: Number(form.lng)
      });
      showMessage(response.data.message || 'Registration successful. Please login.');
      setMode('login');
      setForm(initialForm);
    } catch (err) {
      showError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);
      const response = await axios.post(`${API_BASE}/auth/login`, {
        email: form.email,
        password: form.password
      });
      setUser(response.data.user);
      setMode('dashboard');
      showMessage('Welcome back, ' + response.data.user.name);
      setForm(initialForm);
    } catch (err) {
      showError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setMode('login');
    setNearestHelpers([]);
    setHelperRequests([]);
    setPatientRequests([]);
    setMessage('You have been logged out.');
    setForm(initialForm);
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      showError('Geolocation is not supported by your browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((prev) => ({
          ...prev,
          lat: position.coords.latitude.toFixed(6),
          lng: position.coords.longitude.toFixed(6)
        }));
        showMessage('Location loaded successfully.');
      },
      () => {
        showError('Unable to retrieve location. Please enter coordinates manually.');
      }
    );
  };

  const handleSendRequest = async (helperEmail) => {
    try {
      setLoading(true);
      const response = await axios.post(`${API_BASE}/requests/send-request`, {
        patientEmail: user.email,
        helperEmail
      });
      showMessage(response.data.message || 'Request sent successfully');
      await fetchPatientRequests();
    } catch (err) {
      showError(err.response?.data?.error || 'Unable to send request');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestAction = async (requestId, action) => {
    try {
      setLoading(true);
      await axios.put(`${API_BASE}/requests/${action}/${requestId}`);
      showMessage(`Request ${action}ed successfully.`);
      fetchHelperRequests();
    } catch (err) {
      showError(err.response?.data?.error || 'Unable to update request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <div className="app-panel">
        <header className="app-header">
          <div>
            <h1>Elderly Nursing & Healthcare</h1>
            <p>Patient-helper matching and request management.</p>
          </div>
          {user && (
            <button className="btn btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          )}
        </header>

        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}

        {!user && (
          <section className="card auth-card">
            <div className="section-title">{mode === 'login' ? 'Login' : 'Register'}</div>
            <form onSubmit={mode === 'login' ? handleLogin : handleRegister}>
              {mode === 'register' && (
                <>
                  <label>Name</label>
                  <input name="name" value={form.name} onChange={handleChange} required />

                  <label>Phone</label>
                  <input name="phone" value={form.phone} onChange={handleChange} required />
                </>
              )}

              <label>Email</label>
              <input name="email" value={form.email} onChange={handleChange} type="email" required />

              <label>Password</label>
              <input name="password" value={form.password} onChange={handleChange} type="password" required minLength={6} />

              {mode === 'register' && (
                <>
                  <label>Role</label>
                  <select name="role" value={form.role} onChange={handleChange}>
                    <option value="patient">Patient</option>
                    <option value="helper">Helper</option>
                  </select>

                  <label>Gender</label>
                  <select name="gender" value={form.gender} onChange={handleChange}>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="other">Other</option>
                  </select>

                  <label>Latitude</label>
                  <input name="lat" value={form.lat} onChange={handleChange} type="number" step="0.000001" required />

                  <label>Longitude</label>
                  <input name="lng" value={form.lng} onChange={handleChange} type="number" step="0.000001" required />

                  <button type="button" className="btn btn-secondary" onClick={getCurrentLocation}>
                    Use Current Location
                  </button>
                </>
              )}

              <button className="btn btn-primary" type="submit" disabled={loading}>
                {loading ? 'Saving...' : mode === 'login' ? 'Login' : 'Register'}
              </button>
            </form>
            <div className="switch-line">
              {mode === 'login' ? (
                <span>
                  New user? <button className="link-button" onClick={() => { setMode('register'); clearAlerts(); }}>Create account</button>
                </span>
              ) : (
                <span>
                  Already registered? <button className="link-button" onClick={() => { setMode('login'); clearAlerts(); }}>Login</button>
                </span>
              )}
            </div>
          </section>
        )}

        {user && (
          <section className="dashboard-grid">
            <div className="card dashboard-card">
              <div className="section-title">Welcome, {user.name}</div>
              <p>
                <strong>Role:</strong> {user.role}
              </p>
              <p>
                <strong>Email:</strong> {user.email}
              </p>
              <p>
                <strong>Location:</strong> {user.lat}, {user.lng}
              </p>
            </div>

            {user.role === 'patient' && (
              <div className="card dashboard-card">
                <div className="section-title">Nearby Helpers</div>
                <button className="btn btn-primary small" onClick={fetchNearestHelpers} disabled={loading}>
                  Refresh Nearby Helpers
                </button>
                {nearestHelpers.length ? (
                  <div className="list-box">
                    {nearestHelpers.map((helper) => (
                      <div className="list-item" key={helper.email}>
                        <div>
                          <strong>{helper.name}</strong>
                          <div>{helper.email}</div>
                          <div>{helper.phone}</div>
                          <div>{helper.distance}</div>
                        </div>
                        <button className="btn btn-secondary small" onClick={() => handleSendRequest(helper.email)}>
                          Send Request
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>No nearby helpers found yet.</p>
                )}
              </div>
            )}

            {user.role === 'helper' && (
              <div className="card dashboard-card">
                <div className="section-title">Pending Requests</div>
                {helperRequests.length ? (
                  <div className="list-box">
                    {helperRequests.map((request) => (
                      <div className="list-item" key={request._id}>
                        <div>
                          <strong>Patient:</strong> {request.patientEmail}
                          <div>Request ID: {request._id}</div>
                          <div>Status: {request.status}</div>
                        </div>
                        <div className="action-buttons">
                          <button className="btn btn-primary small" onClick={() => handleRequestAction(request._id, 'accept')}>
                            Accept
                          </button>
                          <button className="btn btn-danger small" onClick={() => handleRequestAction(request._id, 'reject')}>
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>No pending requests right now.</p>
                )}
              </div>
            )}

            {user.role === 'patient' && (
              <div className="card dashboard-card">
                <div className="section-title">Your Requests</div>
                {patientRequests.length ? (
                  <div className="list-box">
                    {patientRequests.map((request) => (
                      <div className="list-item" key={request._id}>
                        <div>
                          <strong>Helper:</strong> {request.helperEmail}
                          <div>Status: {request.status}</div>
                          <div>Created: {new Date(request.createdAt).toLocaleString()}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>No requests created yet.</p>
                )}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export default App;
