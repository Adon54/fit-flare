'use client';

import { useRef, useState } from 'react';

import { useRouter } from 'next/navigation';

import { signup, login, forgetPassword } from '../../services/auth';

import '../../styles/auth.css';
import { useErrorStore } from '../../lib/error';

export default function AuthPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [forgetPass, setForgetPass] = useState(false);

  const [error, setError] = useState(false);

  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const usernameRef = useRef(null);

  const [submitting, setSubmitting] = useState(false);

  const showError = useErrorStore.getState().showError;

  const toggleMode = () => {
    setIsLogin((prev) => !prev);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (submitting) {
      return;
    }

    const email = emailRef.current.value;
    const password = passwordRef.current?.value;

    setSubmitting(true);

    if (forgetPass) {
      forgetPassword(email)
        .then(() => {
          setSubmitting(false);
        })
        .catch((err) => {
          setError(err);
          setSubmitting(false);
        });

      return;
    }

    const submissionFn = isLogin ? login : signup;

    const response = await submissionFn(
      email,
      password,
      usernameRef.current?.value,
    );

    setSubmitting(false);

    if (response.error) {
      showError(response.error);
    } else {
      router.replace('/user');
    }
  };

  return (
    <div className="container-bg">
      {error && <p className="sign-error">{error}</p>}
      <div className="auth-card">
        {!forgetPass && (
          <h1 className="auth-title">
            {isLogin ? 'Sign In' : 'Create Account'}
          </h1>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <input
            type="email"
            name="email"
            placeholder="Email"
            required
            className="form-input"
            pattern="^[^\s@]+@[^\s@]+\.[^\s@]+$"
            title="Invalid email format"
            ref={emailRef}
          />

          {!isLogin && !forgetPass && (
            <input
              type="text"
              name="username"
              placeholder="Username"
              required
              className="form-input"
              ref={usernameRef}
            />
          )}

          {!forgetPass && (
            <input
              type="password"
              name="password"
              placeholder="Password"
              required
              className="form-input"
              pattern="^(?=.*[A-Z])(?=.*\d).{6,}$"
              title="Atleast include an upper and lower case letter and a number"
              ref={passwordRef}
            />
          )}

          {!forgetPass && (
            <button type="submit" className="form-submit">
              {submitting ? (
                <i className="fa-solid fa-spinner fa-spin"></i>
              ) : (
                `${isLogin ? 'Login' : 'Sign Up'}`
              )}
            </button>
          )}
          {forgetPass && (
            <button type="submit" className="form-submit">
              {submitting ? (
                <i className="fa-solid fa-spinner fa-spin"></i>
              ) : (
                'Send Link'
              )}
            </button>
          )}

          {!forgetPass && (
            <p className="auth-toggle-text">
              {isLogin ? (
                <>
                  Don’t have an account?{' '}
                  <span onClick={toggleMode} className="auth-toggle-link">
                    Click here to sign up
                  </span>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <span onClick={toggleMode} className="auth-toggle-link">
                    Click here to sign in
                  </span>
                </>
              )}
            </p>
          )}
          {forgetPass && (
            <p className="auth-fp-text">
              <span
                className="auth-toggle-link fp"
                onClick={() => setForgetPass(false)}
              >
                Login / signup
              </span>
            </p>
          )}
          {!forgetPass && (
            <p className="auth-fp-text">
              <span
                className="auth-toggle-link fp"
                onClick={() => setForgetPass(true)}
              >
                Forget Password
              </span>
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
