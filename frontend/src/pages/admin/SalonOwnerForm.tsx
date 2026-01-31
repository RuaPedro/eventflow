import { useState, type FormEvent } from 'react';
import type { TFunction } from '../../i18n/translations';

type SalonOwnerFormProps = {
  t: TFunction;
  loading: boolean;
  onCreate: (payload: {
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    password: string;
    businessName: string;
    isActive: boolean;
  }) => Promise<void>;
};

const SalonOwnerForm = ({ t, onCreate, loading }: SalonOwnerFormProps) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    try {
      await onCreate({
        firstName,
        lastName,
        email,
        username: username || email.split('@')[0],
        password,
        businessName,
        isActive,
      });
      setFirstName('');
      setLastName('');
      setEmail('');
      setUsername('');
      setPassword('');
      setBusinessName('');
      setIsActive(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('admin.error'));
    }
  };

  return (
    <form
      className="admin-card"
      onSubmit={handleSubmit}
      onReset={() => {
        setFirstName('');
        setLastName('');
        setEmail('');
        setUsername('');
        setPassword('');
        setBusinessName('');
        setIsActive(true);
        setError('');
      }}
    >
      <div>
        <h3>{t('admin.ownerForm.title')}</h3>
        <p>{t('admin.ownerForm.subtitle')}</p>
      </div>
      <label>
        {t('admin.ownerForm.firstName')}
        <input type="text" value={firstName} onChange={(event) => setFirstName(event.target.value)} required />
      </label>
      <label>
        {t('admin.ownerForm.lastName')}
        <input type="text" value={lastName} onChange={(event) => setLastName(event.target.value)} required />
      </label>
      <label>
        {t('admin.ownerForm.email')}
        <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
      </label>
      <label>
        {t('admin.ownerForm.username')}
        <input type="text" value={username} onChange={(event) => setUsername(event.target.value)} />
      </label>
      <label>
        {t('admin.ownerForm.password')}
        <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
      </label>
      <label>
        {t('admin.ownerForm.business')}
        <input type="text" value={businessName} onChange={(event) => setBusinessName(event.target.value)} required />
      </label>
      <label className="admin-checkbox">
        <input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} />
        {t('admin.ownerForm.active')}
      </label>
      {error ? <span className="admin-error">{error}</span> : null}
      <div className="admin-actions">
        <button type="reset" className="admin-secondary">
          {t('admin.ownerForm.reset')}
        </button>
        <button type="submit" className="admin-primary" disabled={loading}>
          {t('admin.ownerForm.submit')}
        </button>
      </div>
    </form>
  );
};

export default SalonOwnerForm;
