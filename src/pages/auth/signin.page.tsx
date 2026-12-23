import { Link } from 'react-router-dom';
import { useLoginPageService } from './service/signin.service';
import { useState } from 'react';
import { EyeIcon, EyeSlashIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import note from '../../assets/smiling_postit.svg';
import background from '../../assets/Flying_background.png';

export function SignInPage() {
  const { mutation, formik, rememberMe, setRememberMe } = useLoginPageService();
  const [visible, toggle] = useState(false);
  const Eye = visible ? EyeSlashIcon : EyeIcon;
  return (
    <main className="welcome">
      <div className="welcome-art" style={{ backgroundImage: 'url(' + background + ')' }}>
        <div>
          <img src={note} width="76" alt="" />
          <h1>
            Notez tous
            <br />
            les progrès<span>.</span>
          </h1>
        </div>
      </div>
      <form onSubmit={formik.handleSubmit}>
        <h2>Connexion</h2>
        <p>Élève ou professeur, connectez-vous à votre espace.</p>
        <label htmlFor="login">E-mail ou identifiant</label>
        <input
          id="login"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          {...formik.getFieldProps('email')}
        />
        {formik.touched.email && formik.errors.email && (
          <small role="alert">{formik.errors.email}</small>
        )}
        <label htmlFor="password">Mot de passe</label>
        <div className="password-field">
          <input
            id="password"
            autoComplete="current-password"
            required
            type={visible ? 'text' : 'password'}
            {...formik.getFieldProps('password')}
          />
          <button
            type="button"
            aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            onClick={() => toggle(!visible)}
          >
            <Eye className="w-5 h-5" />
          </button>
        </div>
        <label className="remember">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
          />
          Mémoriser mon identifiant
        </label>
        <button className="login-button" disabled={mutation.isPending}>
          {mutation.isPending ? 'Connexion en cours…' : 'Me connecter'}
          <ArrowRightIcon className="w-5 h-5" />
        </button>
        <Link to="/signup">Créer un compte professeur</Link>
      </form>
    </main>
  );
}
