import { FormEvent, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../lib/api';
import { Brand } from '../components/Brand';
export function Login() {
  const [email, setEmail] = useState('test@test.com');
  const [password, setPassword] = useState('1234567890');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await signIn(email, password);
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-background relative flex min-h-screen items-center justify-between px-4 py-8 sm:px-6 lg:px-[12%]">
      <div className="absolute inset-0 bg-black/40" />

      {/* Welcome text - hidden on mobile */}
      <div className="relative z-10 mb-8 hidden max-w-[600px] self-center text-white lg:mb-0 lg:block">
        <h1 className="text-4xl font-semibold leading-tight drop-shadow-md md:text-[38px]">
          Welcome to the
          <br />
          Crowd Management System
        </h1>
      </div>

      {/* Login Card */}
      <div className="relative z-10 mx-auto w-full max-w-[450px] overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="flex h-[110px] items-center justify-center bg-[#064b48] sm:h-[137px]">
          <Brand dark />
        </div>

        <form onSubmit={submit} className="space-y-5 p-6 sm:space-y-6 sm:p-8">
          <label className="block">
            <span className="mb-1 block text-sm text-gray-500">Log In *</span>
            <input
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email / Login ID"
              className="w-full border border-gray-300 px-4 py-4 text-sm outline-none focus:border-[#009b92]"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm text-gray-500">Password *</span>

            <div className="flex border border-gray-300 focus-within:border-[#009b92]">
              <input
                required
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-w-0 flex-1 px-4 py-4 text-sm outline-none"
              />

              <button type="button" onClick={() => setShow(!show)} className="px-4 text-gray-700">
                {show ? <EyeOff size={21} /> : <Eye size={21} />}
              </button>
            </div>
          </label>

          {error && (
            <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            disabled={busy}
            className="w-full rounded-lg bg-[#009b92] py-3.5 text-lg text-white transition hover:bg-[#07877f] disabled:opacity-60"
          >
            {busy ? 'Logging in…' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}
