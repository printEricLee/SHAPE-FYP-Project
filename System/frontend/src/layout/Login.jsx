import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Login({ t, setUser }) {
  const navigate = useNavigate()
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [role, setRole] = useState('')
  const [icon, setIcon] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch(`/api/users?email=${encodeURIComponent(email)}`)
      const json = await res.json()
      if (json.status === 'success') {
        const user = json.data[0]
        if (user.password_hash === password) {
          localStorage.setItem('user', JSON.stringify(user))
          setUser(user)
          navigate('/')
        }
      } else {
        setError(t('login.error'))
        return
      }
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    console.log("Registering user with:", { fullName, email, password, phone, role: 'customer', icon })
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          {
            full_name: fullName,
            email: email,
            password_hash: password,
            phone: phone,
            role: 'customer',
            icon: icon
          }
        )
      })
      const json = await res.json()
      console.log("Server Response:", json);
      if (json.status === 'success') {
        const user = json.data
        // localStorage.setItem('user', JSON.stringify(user))
        // window.location.reload();
        navigate('/login', setIsRegister(false))
      } else if (json.err_message == 'The user could not be created.') {
        setError(t('login.duplicateEmail'))
        return
      } else {
        setError(t('login.error'))
        return
      }
    } finally {
      setLoading(false)
    }
  }


  return (
    <div className="flex items-center justify-center min-h-[75vh] px-4 py-12">
      <div className="w-full max-w-md animate-fade-in-up">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold gradient-text">
            {isRegister ? t('login.registerTitle') : t('login.title')}
          </h2>
          <p className="text-muted text-sm mt-2">
            {isRegister ? 'Create your account to start shopping' : 'Welcome back to Vegetable Market'}
          </p>
        </div>

        {/* Page */}
        <div className="bg-white rounded-2xl shadow-lg p-8 border border-border/30">
          {error && (
            <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm text-center font-medium animate-slide-down">
              ⚠ {error}
            </div>
          )}

          <form className="flex flex-col gap-5" onSubmit={handleLogin}>
            {isRegister == false && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-text mb-1.5">{t('login.email')}</label>
                  <input
                    type="text"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    placeholder="example@example.com"
                    className="w-full px-4 py-3 rounded-xl border border-border/70 bg-bg/40 focus:outline-none focus:border-green focus:bg-white focus:ring-2 focus:ring-green/20 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-text mb-1.5">{t('login.password')}</label>
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="********"
                    className="w-full px-4 py-3 rounded-xl border border-border/70 bg-bg/40 focus:outline-none focus:border-green focus:bg-white focus:ring-2 focus:ring-green/20 transition-all"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-full font-bold text-white bg-gradient-to-r from-green to-green-dark hover:shadow-lg transition-all cursor-pointer disabled:opacity-50 btn-shine text-base mt-2"
                >
                  {loading ? '...' : t('login.loginBtn')}
                </button>
              </>
            )}
          </form>

          <form className="flex flex-col gap-5" onSubmit={handleRegister}>
            {isRegister == true && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-text mb-1.5">{t('login.name')}</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    required
                    placeholder="Chan Tai Man"
                    className="w-full px-4 py-3 rounded-xl border border-border/70 bg-bg/40 focus:outline-none focus:border-green focus:bg-white focus:ring-2 focus:ring-green/20 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-text mb-1.5">{t('login.phone')}</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="9123 4567"
                    className="w-full px-4 py-3 rounded-xl border border-border/70 bg-bg/40 focus:outline-none focus:border-green focus:bg-white focus:ring-2 focus:ring-green/20 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-text mb-1.5">{t('login.icon')}</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => setIcon(e.target.files[0])}
                    className="w-full px-4 py-3 rounded-xl border border-border/70 bg-bg/40 focus:outline-none focus:border-green focus:bg-white focus:ring-2 focus:ring-green/20 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-text mb-1.5">{t('login.email')}</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    placeholder="example@mail.com"
                    className="w-full px-4 py-3 rounded-xl border border-border/70 bg-bg/40 focus:outline-none focus:border-green focus:bg-white focus:ring-2 focus:ring-green/20 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-text mb-1.5">{t('login.password')}</label>
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full px-4 py-3 rounded-xl border border-border/70 bg-bg/40 focus:outline-none focus:border-green focus:bg-white focus:ring-2 focus:ring-green/20 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-text mb-1.5">{t('login.role')}</label>
                  <select
                    value={role}
                    onChange={e => setRole(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-border/70 bg-bg/40 focus:outline-none focus:border-green focus:bg-white focus:ring-2 focus:ring-green/20 transition-all"
                  disabled
                  >
                    <option value="customer">{t('login.role.customer')}</option>
                    <option value="farmer">{t('login.role.farmer')}</option>
                    <option value="admin">{t('login.role.admin')}</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-full font-bold text-white bg-gradient-to-r from-green to-green-dark hover:shadow-lg transition-all cursor-pointer disabled:opacity-50 btn-shine text-base mt-2"
                >
                  {loading ? '...' : t('login.registerBtn')}
                </button>
              </>
            )}
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border/50"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-4 text-muted uppercase tracking-wider">or</span>
            </div>
          </div>

          <p className="text-center text-sm text-muted">
            {isRegister ? t('login.hasAccount') : t('login.noAccount')}{' '}
            <button
              onClick={() => { setIsRegister(!isRegister); setError('') }}
              className="text-green-dark font-bold hover:underline cursor-pointer bg-transparent border-none"
            >
              {isRegister ? t('login.loginBtn') : t('login.registerBtn')}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login