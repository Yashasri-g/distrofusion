import { useEffect } from 'react'
import { TRIAL_PAGE as T } from '../content'
import { Logo } from '../components/Header'

/** Same behavior as the original: hand off to the registration app at /user/register. */
export default function StartTrial() {
  useEffect(() => { window.location.replace('/user/register') }, [])
  return (
    <section className="redirect-screen">
      <div className="container container-narrow center">
        <Logo />
        <h1 className="sr-only">{T.title}</h1>
        <div className="redirect-card" role="status">
          <span className="spinner lg" aria-hidden="true" />
          <a href="/user/register">{T.redirecting}</a>
        </div>
      </div>
    </section>
  )
}
