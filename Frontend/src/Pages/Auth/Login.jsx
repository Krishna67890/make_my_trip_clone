import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthLayout from '../../Components/Common/Layout/AuthLayout.jsx';
import { useUser } from '../../Context/UserContext.jsx';
import './Auth.css';

const Login = () => {
  const { login, error, isAuthenticated } = useUser();
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to="/" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    const success = await login(credentials.email, credentials.password);
    setSubmitting(false);
    if (success) navigate('/');
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to manage your trips">
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <p className="auth-error">{error}</p>}

        <label>
          Email
          <input
            type="email"
            required
            value={credentials.email}
            onChange={(e) => setCredentials({ ...credentials, email: e.target.value })}
          />
        </label>

        <label>
          Password
          <input
            type="password"
            required
            value={credentials.password}
            onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
          />
        </label>

        <button type="submit" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>

        <p className="auth-switch">
          No account yet? <Link to="/auth/signup">Create one</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default Login;
