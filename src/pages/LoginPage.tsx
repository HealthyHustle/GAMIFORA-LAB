import { useRef, useState } from 'react'
import type { FormEvent, ChangeEvent, ReactNode, InputHTMLAttributes } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, LogIn, Mail, User as UserIcon, TriangleAlert } from 'lucide-react'
import { Avatar, Logo } from '../components/Avatar.tsx'
import { GameButton } from '../components/GameButton.tsx'
import { Parchment } from '../components/Panels.tsx'
import { useGame } from '../context/GameContext.tsx'
import type { FieldErrors } from '../lib/auth.ts'
import { validateLogin } from '../lib/auth.ts'

const FIELD_ORDER: Array<'email' | 'name' | 'password'> = ['email', 'name', 'password']

export default function LoginPage() {
  const { user, login } = useGame()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', name: '', password: '' })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [busy, setBusy] = useState(false)
  const inputRefs = useRef<Record<'email' | 'name' | 'password', HTMLInputElement | null>>({
    email: null,
    name: null,
    password: null,
  })

  if (user) return <Navigate to="/selamat-datang" replace />

  const focusFirstError = (errs: FieldErrors) => {
    const first = FIELD_ORDER.find((k) => Boolean(errs[k]))
    if (first) inputRefs.current[first]?.focus()
  }

  const set = (k: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
    setFormError('')
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    const v = validateLogin(form)
    if (Object.keys(v).length) {
      setErrors(v)
      setFormError('Data belum lengkap atau belum valid. Periksa kolom yang ditandai.')
      focusFirstError(v)
      return
    }
    setBusy(true)
    const res = await login(form)
    setBusy(false)
    if (!res.ok) {
      setErrors(res.errors)
      setFormError(res.message)
      focusFirstError(res.errors)
      return
    }
    navigate('/selamat-datang', { replace: true })
  }

  const field = (
    k: keyof typeof form,
    label: string,
    icon: ReactNode,
    props: InputHTMLAttributes<HTMLInputElement>,
    extra?: ReactNode
  ) => (
    <div className={`field ${errors[k] ? 'field--error' : ''}`}>
      <label htmlFor={`login-${k}`}>{label}</label>
      <div className="field__box">
        <span className="field__icon">{icon}</span>
        <input
          ref={(el) => {
            inputRefs.current[k] = el
          }}
          id={`login-${k}`}
          name={k}
          value={form[k]}
          onChange={set(k)}
          required
          aria-invalid={!!errors[k]}
          aria-describedby={errors[k] ? `login-${k}-err` : undefined}
          {...props}
        />
        {extra}
      </div>
      {errors[k] && (
        <p className="field__error" id={`login-${k}-err`} role="alert">
          {errors[k]}
        </p>
      )}
    </div>
  )

  return (
    <main className="screen screen--login">
      <div className="login__hero">
        <Avatar mood="wave" animation="idle" className="login__avatar" alt="Karakter Fora menyapa" />
        <Logo className="logo--hero" />
      </div>

      <Parchment className="login__panel">
        <h1 className="display">GAMIFORA</h1>
        <p className="login__sub">Masuk untuk Memulai Petualangan Belajarmu!</p>

        <form onSubmit={onSubmit} noValidate aria-label="Formulir login akun GAMIFORA">
          {field('email', 'Email', <Mail size={20} />, {
            type: 'email',
            placeholder: 'nama@email.com',
            autoComplete: 'username',
            inputMode: 'email',
            spellCheck: false,
            autoCorrect: 'off',
            autoCapitalize: 'none',
            enterKeyHint: 'next',
          })}
          {field('name', 'Nama Akun', <UserIcon size={20} />, {
            type: 'text',
            placeholder: 'Masukkan nama akun',
            autoComplete: 'nickname',
            maxLength: 40,
            enterKeyHint: 'next',
          })}
          {field(
            'password',
            'Password',
            <Lock size={20} />,
            {
              type: showPw ? 'text' : 'password',
              placeholder: 'Minimal 6 karakter',
              autoComplete: 'current-password',
              enterKeyHint: 'done',
            },
            <button
              type="button"
              className="field__toggle"
              onClick={() => setShowPw((v) => !v)}
              aria-label={showPw ? 'Sembunyikan password' : 'Tampilkan password'}
              aria-pressed={showPw}
            >
              {showPw ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          )}

          {formError && (
            <div className="alert alert--error" role="alert">
              <TriangleAlert size={18} /> {formError}
            </div>
          )}

          <GameButton type="submit" size="lg" block iconRight={<LogIn size={20} />} disabled={busy} id="btn-masuk">
            {busy ? 'Memproses…' : 'Masuk'}
          </GameButton>
        </form>

        <p className="login__hint">
          Belum punya akun? Isi email, nama akun, dan password lalu tekan <strong>Masuk</strong> — akun dibuat otomatis.
        </p>
        <p className="login__note">
          Progres dan XP kamu tersimpan otomatis. Jangan memakai password yang sama dengan akun pentingmu.
        </p>
      </Parchment>
    </main>
  )
}

