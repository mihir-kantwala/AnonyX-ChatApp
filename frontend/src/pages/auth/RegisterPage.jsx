import './auth.css';

import { useState } from 'react';
import { registerUser } from '../../apis/authApis';
import { Link, useNavigate } from 'react-router-dom';

function RegisterPage() {
  const navigate = useNavigate();

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [registerForm, setRegisterForm] = useState({
    username: '',
    password: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setRegisterForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      const data = await registerUser(registerForm);

      // Registration successful
      navigate('/login', {
        replace: true,
        state: {
          message: data.message || 'Registration successful. Please login.',
        },
      });
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="font-login flex justify-center items-center min-h-screen bg-[#1e1e1e] p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 rounded-[20px] overflow-hidden border-10 bg-black login-shadow border-black">
        {/* Info section */}
        <div className="flex flex-col justify-between p-10 min-h-160 max-w-150 relative text-white">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full z-0 object-cover"
          >
            <source src="/From1.mp4" type="video/mp4" />
          </video>

          <div className="absolute inset-0 bg-black/40 z-1" />

          <div className="relative flex flex-col justify-between h-full z-10">
            <div>
              <p className="text-2xl mb-2">Welcome to</p>

              <p className="text-7xl font-bold mb-6">
                Anony<span className="text-red-500">X</span>
              </p>

              <p className="text-md text-[#adadad]">
                An anonymous real-time user-friendly chatting application. The
                system ensures that identities remain hidden where required,
                promoting unbiased and secure conversations.
              </p>
            </div>

            <div className="grid grid-rows-3 gap-3 mt-10">
              <div className="bg-[#1e1e1ebb] p-3 border-2 rounded-[10px] border-[#575757]">
                <p className="text-sm text-[#adadad]">Step 1</p>
                <p>Create your unique username.</p>
              </div>

              <div className="bg-[#1e1e1ebb] p-3 border-2 rounded-[10px] border-[#575757]">
                <p className="text-sm text-[#adadad]">Step 2</p>
                <p>Secure your account with a password.</p>
              </div>

              <div className="bg-[#1e1e1ebb] p-3 border-2 rounded-[10px] border-[#575757]">
                <p className="text-sm text-[#adadad]">Step 3</p>
                <p>Start anonymous conversations.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Register section */}
        <div className="flex flex-col justify-center items-center relative p-6 md:p-10 text-white">
          <h1 className="mb-5 text-4xl font-bold">Register</h1>

          <p className="text-sm text-[#adadad] text-center">
            Create your AnonyX account and start chatting.
          </p>

          <div className="w-full border-t border-[#444] my-5" />

          <form onSubmit={handleSubmit} className="w-full max-w-100">
            <div className="flex flex-col justify-center">
              {/* Username */}
              <label className="ml-3">Username :</label>

              <input
                type="text"
                name="username"
                value={registerForm.username}
                placeholder="Enter your username..."
                className="bg-[#202020] p-3 rounded-[10px] pl-3 mt-2 w-full outline-none border border-[#444] focus:border-white"
                onChange={handleChange}
                required
                minLength={3}
              />

              {/* Password */}
              <label className="ml-3 mt-5">Password :</label>

              <input
                type="password"
                name="password"
                value={registerForm.password}
                placeholder="Enter your password..."
                className="bg-[#202020] p-3 rounded-[10px] pl-3 mt-2 w-full outline-none border border-[#444] focus:border-white"
                onChange={handleChange}
                required
                minLength={4}
              />
            </div>

            <button
              type="submit"
              disabled={
                !registerForm.username.trim() ||
                !registerForm.password ||
                loading
              }
              className="w-full bg-white text-black rounded-[10px] py-3 mt-10 font-bold cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Creating Account...' : 'Register'}
            </button>

            <p className="text-sm text-[#adadad] mt-5 text-center">
              Already have an account?{' '}
              <Link className="text-white underline" to="/login">
                Login.
              </Link>
            </p>

            {error && (
              <p className="text-red-400 mt-5 bg-red-500/10 border border-red-500 p-3 rounded-xl text-sm">
                {error}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
