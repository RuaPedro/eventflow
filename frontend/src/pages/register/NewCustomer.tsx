import { useEffect, useMemo, useState } from 'react';
import styles from './NewCustomer.module.css';
import {
  checkUsernameAvailable,
  listSubscriptionPlans,
  registerSalonOwner,
  type SalonOwnerRegistrationPayload,
} from '../../api/apiUsers';
import type { Language, TFunction } from '../../i18n/translations';
import LanguageToggle from '../../components/LanguageToggle';

type NewCustomerProps = {
  planType: string;
  onBack: () => void;
  onLogin: () => void;
  language: Language;
  onLanguageChange: (language: Language) => void;
  t: TFunction;
};

const NewCustomer = ({ planType, onBack, onLogin, language, onLanguageChange, t }: NewCustomerProps) => {
  const [form, setForm] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    email: '',
    first_name: '',
    last_name: '',
    phone: '',
    timezone: '',
    business_name: '',
    business_description: '',
    website: '',
    billing_cycle: 'monthly' as 'monthly' | 'yearly',
    payment_method: 'card' as SalonOwnerRegistrationPayload['payment_method'],
    plan_id: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [step, setStep] = useState(0);
  const [showPlanOptions, setShowPlanOptions] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [plans, setPlans] = useState<
    Array<{
      id: number;
      code: string;
      name: string;
      tagline?: string;
      description?: string;
      features?: string;
      monthly_price: number | string;
      yearly_price: number | string;
      max_salons: number;
    }>
  >([]);

  useEffect(() => {
    const loadPlans = async () => {
      try {
        const data = (await listSubscriptionPlans()) as typeof plans;
        setPlans(data);
        if (data.length > 0) {
          const preferred = data.find((plan) => plan.code === planType) ?? data[0];
          setForm((prev) => ({ ...prev, plan_id: preferred.id }));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : t('register.error'));
      }
    };
    loadPlans();
  }, [planType, t]);

  useEffect(() => {
    if (form.timezone) {
      return;
    }
    const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (browserTz) {
      setForm((prev) => ({ ...prev, timezone: browserTz }));
    }
  }, [form.timezone]);

  useEffect(() => {
    const value = form.username.trim();
    setUsernameAvailable(null);
    if (!value) {
      setCheckingUsername(false);
      return;
    }

    setCheckingUsername(true);
    const handle = window.setTimeout(async () => {
      try {
        const result = await checkUsernameAvailable(value);
        setUsernameAvailable(result.available);
      } catch {
        setUsernameAvailable(null);
      } finally {
        setCheckingUsername(false);
      }
    }, 400);

    return () => window.clearTimeout(handle);
  }, [form.username]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const selectedPlan = useMemo(
    () => plans.find((plan) => plan.id === form.plan_id) ?? plans[0],
    [form.plan_id, plans]
  );

  const planLabel = selectedPlan?.name ?? t('admin.plan.unknown');
  const planTagline = selectedPlan?.tagline || selectedPlan?.description || '';

  const planPrice = useMemo(() => {
    if (!selectedPlan) {
      return 0;
    }
    return form.billing_cycle === 'yearly' ? selectedPlan.yearly_price : selectedPlan.monthly_price;
  }, [form.billing_cycle, selectedPlan]);

  const planFeatures = useMemo(() => {
    if (!selectedPlan?.features) {
      return [];
    }
    return selectedPlan.features.split('\n').map((item) => item.trim()).filter(Boolean);
  }, [selectedPlan]);

  const isPasswordMatch = Boolean(form.password && form.password === form.confirmPassword);
  const isUserStepComplete = Boolean(
    form.username.trim() &&
      form.password.trim() &&
      isPasswordMatch &&
      (usernameAvailable === null || usernameAvailable)
  );
  const isBusinessStepComplete = Boolean(form.business_name.trim());
  const isPlanStepComplete = Boolean(form.plan_id && form.billing_cycle && form.payment_method);

  const canAccessStep = (targetStep: number) => {
    if (targetStep === 0) {
      return true;
    }
    if (targetStep === 1) {
      return isUserStepComplete;
    }
    return isUserStepComplete && isBusinessStepComplete;
  };

  const canAdvance = step === 0 ? isUserStepComplete : step === 1 ? isBusinessStepComplete : isPlanStepComplete;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step < 2) {
      if (canAdvance) {
        setStep((prev) => Math.min(prev + 1, 2));
      }
      return;
    }
    setError('');
    setLoading(true);
    try {
      await registerSalonOwner(form);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('register.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.topRow}>
          <button className={styles.back} type="button" onClick={onBack}>
            {t('register.back')}
          </button>
          <LanguageToggle
            language={language}
            onLanguageChange={onLanguageChange}
            labels={{ es: t('nav.language.es'), en: t('nav.language.en') }}
          />
        </div>

        <header>
          <h1>{t('register.title')}</h1>
          <p>{t('register.subtitle')}</p>
        </header>

        {submitted ? (
          <div className={styles.success}>
            <p>{t('register.success')}</p>
            <button className={styles.primaryButton} type="button" onClick={onLogin}>
              {t('register.login')}
            </button>
          </div>
        ) : (
          <div className={styles.layout}>
          <form className={styles.form} onSubmit={handleSubmit} autoComplete="off">
              <div className={styles.stepper}>
                {[
                  t('register.section.user'),
                  t('register.section.business'),
                  t('register.section.plan'),
                ].map((label, index) => {
                  const isDisabled = !canAccessStep(index);
                  return (
                    <button
                      key={label}
                      type="button"
                      className={`${index === step ? styles.stepActive : styles.stepButton}${
                        isDisabled ? ` ${styles.stepDisabled}` : ''
                      }`}
                      onClick={() => {
                        if (isDisabled) {
                          return;
                        }
                        setStep(index);
                      }}
                      disabled={isDisabled}
                    >
                      <span className={styles.stepIndex}>{index + 1}</span>
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>

              <div className={styles.stepPanel}>
                {step === 0 ? (
                  <div className={styles.section}>
                    <h2>{t('register.section.user')}</h2>
                  <label>
                    {t('register.username')}
                    <input
                      name="username"
                      value={form.username}
                      onChange={handleChange}
                      required
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="off"
                      spellCheck={false}
                    />
                  </label>
                  {checkingUsername ? (
                    <span className={styles.helper}>{t('register.usernameChecking')}</span>
                  ) : null}
                  {usernameAvailable === false ? (
                    <span className={styles.error}>{t('register.usernameTaken')}</span>
                  ) : null}
                  <div className={styles.inline}>
                    <label>
                      {t('register.password')}
                      <div className={styles.inputWithIcon}>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          value={form.password}
                          onChange={handleChange}
                          required
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          className={styles.eyeButton}
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? t('register.passwordHide') : t('register.passwordShow')}
                        >
                          <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
                        </button>
                      </div>
                    </label>
                    <label>
                      {t('register.passwordConfirm')}
                      <div className={styles.inputWithIcon}>
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          name="confirmPassword"
                          value={form.confirmPassword}
                          onChange={handleChange}
                          required
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          className={styles.eyeButton}
                          onClick={() => setShowConfirmPassword((prev) => !prev)}
                          aria-label={showConfirmPassword ? t('register.passwordHide') : t('register.passwordShow')}
                        >
                          <i className={`bi ${showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
                        </button>
                      </div>
                    </label>
                  </div>
                  {!isPasswordMatch && form.confirmPassword ? (
                    <span className={styles.error}>{t('register.passwordMismatch')}</span>
                  ) : null}
                    <div className={styles.inline}>
                      <label>
                        {t('register.firstName')}
                        <input name="first_name" value={form.first_name} onChange={handleChange} />
                      </label>
                      <label>
                        {t('register.lastName')}
                        <input name="last_name" value={form.last_name} onChange={handleChange} />
                      </label>
                    </div>
                  <div className={styles.inline}>
                    <label>
                      {t('register.email')}
                      <input type="email" name="email" value={form.email} onChange={handleChange} />
                    </label>
                    <label>
                      {t('register.phone')}
                      <input name="phone" value={form.phone} onChange={handleChange} />
                    </label>
                  </div>
                  </div>
                ) : null}

                {step === 1 ? (
                  <div className={styles.section}>
                    <h2>{t('register.section.business')}</h2>
                    <label>
                      {t('register.businessName')}
                      <input name="business_name" value={form.business_name} onChange={handleChange} required />
                    </label>
                    <label>
                      {t('register.businessDescription')}
                      <textarea name="business_description" value={form.business_description} onChange={handleChange} />
                    </label>
                    <label>
                      {t('register.website')}
                      <input name="website" value={form.website} onChange={handleChange} />
                    </label>
                  </div>
                ) : null}

                {step === 2 ? (
                  <div className={styles.section}>
                    <h2>{t('register.section.plan')}</h2>
                    <div className={styles.inline}>
                      <label>
                        {t('register.plan.label')}
                        <select
                          name="plan_id"
                          value={form.plan_id}
                          onChange={(event) =>
                            setForm((prev) => ({ ...prev, plan_id: Number(event.target.value) }))
                          }
                        >
                          {plans.map((plan) => (
                            <option key={plan.id} value={plan.id}>
                              {plan.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        {t('register.billing')}
                        <select name="billing_cycle" value={form.billing_cycle} onChange={handleChange}>
                          <option value="monthly">{t('register.billing.monthly')}</option>
                          <option value="yearly">{t('register.billing.yearly')}</option>
                        </select>
                      </label>
                    </div>
                    <label>
                      {t('register.payment')}
                      <select name="payment_method" value={form.payment_method} onChange={handleChange}>
                        <option value="card">{t('register.payment.card')}</option>
                        <option value="cash">{t('register.payment.cash')}</option>
                        <option value="transfer">{t('register.payment.transfer')}</option>
                        <option value="check">{t('register.payment.check')}</option>
                        <option value="other">{t('register.payment.other')}</option>
                      </select>
                    </label>
                  </div>
                ) : null}
              </div>

              <div className={styles.stepActions}>
                {step > 0 ? (
                  <button
                    className={styles.stepNavButton}
                    type="button"
                    onClick={() => setStep((prev) => Math.max(prev - 1, 0))}
                  >
                    <i className="bi bi-arrow-left" aria-hidden="true" />
                    <span>
                      {step === 1 ? t('register.section.user') : t('register.section.business')}
                    </span>
                  </button>
                ) : (
                  <span />
                )}
                {step < 2 ? (
                  <button
                    className={styles.stepNavButton}
                    type="button"
                    onClick={() => {
                      if (canAdvance) {
                        setStep((prev) => Math.min(prev + 1, 2));
                      }
                    }}
                    disabled={!canAdvance}
                  >
                    <span>
                      {step === 0 ? t('register.section.business') : t('register.section.plan')}
                    </span>
                    <i className="bi bi-arrow-right" aria-hidden="true" />
                  </button>
                ) : (
                  <button className={styles.primaryButton} type="submit" disabled={loading || !isPlanStepComplete}>
                    {loading ? t('register.loading') : t('register.submit')}
                  </button>
                )}
              </div>

              {error ? <span className={styles.error}>{error}</span> : null}
            </form>

            <aside className={styles.planColumn}>
              <div className={styles.planSummary}>
                <span>{t('register.plan.label')}</span>
                <strong>{planLabel}</strong>
              </div>
              <article className={styles.planCard}>
                <div className={styles.planCardContent}>
                  <button
                    className={styles.planToggle}
                    type="button"
                    onClick={() => setShowPlanOptions((prev) => !prev)}
                    aria-label={t('register.plan.label')}
                  >
                    <i
                      className={`bi ${showPlanOptions ? 'bi-chevron-up' : 'bi-chevron-down'}`}
                      aria-hidden="true"
                    />
                  </button>
                  {showPlanOptions ? (
                    <div className={styles.planSwitch}>
                      {plans.map((option) => (
                        <button
                          key={option.id}
                          className={form.plan_id === option.id ? styles.planChoiceActive : styles.planChoice}
                          type="button"
                          onClick={() => {
                            setForm((prev) => ({ ...prev, plan_id: option.id }));
                            setShowPlanOptions(false);
                          }}
                        >
                          <span>{option.name}</span>
                          <small>{option.tagline || option.description}</small>
                        </button>
                      ))}
                    </div>
                  ) : null}
                  <div className={styles.planHeader}>
                    <h3>{selectedPlan?.name ?? t('admin.plan.unknown')}</h3>
                    <span>{planTagline}</span>
                  </div>
                  <div className={styles.planPrice}>
                    <strong>${planPrice}</strong>
                    <span>{form.billing_cycle === 'yearly' ? '/year' : '/month'}</span>
                  </div>
                  <ul>
                    {planFeatures.length > 0 ? (
                      planFeatures.map((feature) => <li key={feature}>{feature}</li>)
                    ) : (
                      <li>{t('home.pricing.feature.emailSupport')}</li>
                    )}
                  </ul>
                </div>
              </article>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewCustomer;
