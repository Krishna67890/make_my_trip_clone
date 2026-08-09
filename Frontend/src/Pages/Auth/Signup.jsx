import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../Components/Common/Layout/AuthLayout.jsx';
import { useUser } from '../../Context/UserContext.jsx';
import './Auth.css';

const Signup = () => {
  const { signUp, error } = useUser();
  const navigate = useNavigate();
  const [details, setDetails] = useState({ name: '', email: '', phone: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (event) => setDetails({ ...details, [field]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    const success = await signUp(details);
    setSubmitting(false);
    if (success) navigate('/');
  };

  return (
    <AuthLayout title="Create your account" subtitle="Book flights, hotels, trains and more">
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <p className="auth-error">{error}</p>}

        <label>
          Full name
          <input type="text" required value={details.name} onChange={update('name')} />
        </label>

        <label>
          Email
          <input type="email" required value={details.email} onChange={update('email')} />
        </label>

        <label>
          Phone
          <input type="tel" value={details.phone} onChange={update('phone')} />
        </label>

        <label>
          Password
          <input
            type="password"
            required
            minLength={8}
            value={details.password}
            onChange={update('password')}
          />
        </label>

        <button type="submit" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>

        <p className="auth-switch">
          Already registered? <Link to="/auth/login">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default Signup;
