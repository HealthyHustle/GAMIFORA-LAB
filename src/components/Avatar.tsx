export type Mood = 'wave' | 'cheer' | 'jump' | 'pose1' | 'pose2' | 'pose3' | 'pose4'

const BASE = import.meta.env.BASE_URL
const CHARACTER_SRC = `${BASE}assets/fora_character.png`
export const FORA_AI_FACE_SRC = `${BASE}assets/fora_ai_face.png`
const LOGO_SRC = `${BASE}assets/logo.png`

interface AvatarProps {
  mood?: Mood
  cycle?: boolean
  className?: string
  animation?: 'idle' | 'jump' | 'none'
  alt?: string
}

export function Avatar({
  mood = 'wave',
  className = '',
  animation = 'idle',
  alt = 'Karakter Fora GAMIFORA',
}: AvatarProps) {
  const effectiveAnimation = animation === 'jump' || mood === 'jump' ? 'jump' : animation
  const moodClass = mood === 'cheer' ? 'avatar--cheer' : ''

  return (
    <div className={`avatar avatar--${effectiveAnimation} ${moodClass} ${className}`.trim()}>
      <span className="avatar__shadow" aria-hidden="true" />
      <div className="avatar__body">
        <img className="avatar__img" src={CHARACTER_SRC} alt={alt} draggable={false} />
      </div>
    </div>
  )
}

export function ForaAiLogo({
  className = '',
  alt = 'Logo FORA AI',
}: {
  className?: string
  alt?: string
}) {
  return (
    <img
      className={`ai-face-img ${className}`.trim()}
      src={FORA_AI_FACE_SRC}
      alt={alt}
      draggable={false}
    />
  )
}

export function Logo({ className = '' }: { className?: string }) {
  return <img className={`logo ${className}`} src={LOGO_SRC} alt="Logo GAMIFORA" draggable={false} />
}

export function Frog() {
  return null
}
