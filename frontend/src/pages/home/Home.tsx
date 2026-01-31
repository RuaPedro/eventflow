import { useEffect, useMemo, useState } from 'react';
import styles from './Home.module.css';
import type { Language, TFunction } from '../../i18n/translations';
import HomeNavbar from './HomeNavbar';
import { listSubscriptionPlans } from '../../api/apiUsers';

type HomeProps = {
  onLogin: () => void;
  onSelectPlan: (plan: string) => void;
  language: Language;
  onLanguageChange: (language: Language) => void;
  t: TFunction;
};

const Home = ({ onLogin, onSelectPlan, language, onLanguageChange, t }: HomeProps) => {
  const [plans, setPlans] = useState<
    Array<{
      id: number;
      code: string;
      name: string;
      tagline?: string;
      features?: string;
      monthly_price: number | string;
      yearly_price: number | string;
    }>
  >([]);

  useEffect(() => {
    const loadPlans = async () => {
      try {
        const data = (await listSubscriptionPlans()) as typeof plans;
        setPlans(data);
      } catch {
        setPlans([]);
      }
    };
    loadPlans();
  }, []);

  const formatPlanPrice = (value: number | string) => {
    const numeric = typeof value === 'number' ? value : Number.parseFloat(String(value));
    if (!Number.isFinite(numeric)) {
      return '$0';
    }
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: 'MXN',
      maximumFractionDigits: 0,
    }).format(numeric);
  };

  const planCards = useMemo(() => {
    if (plans.length === 0) {
      return [
        {
          planType: 'free',
          name: t('home.pricing.starter'),
          price: '$29',
          cycle: '/month',
          highlight: t('home.pricing.starterTag'),
          features: [
            t('home.pricing.feature.oneSalon'),
            t('home.pricing.feature.basicScheduling'),
            t('home.pricing.feature.emailSupport'),
          ],
        },
        {
          planType: 'basic',
          name: t('home.pricing.growth'),
          price: '$79',
          cycle: '/month',
          highlight: t('home.pricing.growthTag'),
          features: [
            t('home.pricing.feature.threeSalons'),
            t('home.pricing.feature.teamManagement'),
            t('home.pricing.feature.hostProfiles'),
          ],
        },
        {
          planType: 'pro',
          name: t('home.pricing.premier'),
          price: '$149',
          cycle: '/month',
          highlight: t('home.pricing.premierTag'),
          features: [
            t('home.pricing.feature.unlimitedSalons'),
            t('home.pricing.feature.prioritySupport'),
            t('home.pricing.feature.analytics'),
          ],
        },
      ];
    }

    return plans.map((plan) => ({
      planType: plan.code,
      name: plan.name,
      price: formatPlanPrice(plan.monthly_price),
      cycle: '/month',
      highlight: plan.tagline ?? '',
      features: (plan.features ?? '')
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean),
    }));
  }, [plans, t]);
  const highlights = [
    {
      title: t('home.features.smart.title'),
      description: t('home.features.smart.description'),
    },
    {
      title: t('home.features.plan.title'),
      description: t('home.features.plan.description'),
    },
    {
      title: t('home.features.event.title'),
      description: t('home.features.event.description'),
    },
  ];

  const steps = [
    {
      step: t('home.process.step1.label'),
      title: t('home.process.step1.title'),
      description: t('home.process.step1.description'),
    },
    {
      step: t('home.process.step2.label'),
      title: t('home.process.step2.title'),
      description: t('home.process.step2.description'),
    },
    {
      step: t('home.process.step3.label'),
      title: t('home.process.step3.title'),
      description: t('home.process.step3.description'),
    },
  ];

  const testimonials = [
    {
      name: t('home.trust.quote1.name'),
      role: t('home.trust.quote1.role'),
      quote: t('home.trust.quote1'),
    },
    {
      name: t('home.trust.quote2.name'),
      role: t('home.trust.quote2.role'),
      quote: t('home.trust.quote2'),
    },
  ];

  const handleScrollPricing = () => {
    const section = document.getElementById('pricing');
    section?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className={styles.page}>
      <HomeNavbar onLogin={onLogin} language={language} onLanguageChange={onLanguageChange} t={t} />

      <main>
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <span className={styles.eyebrow}>{t('home.eyebrow')}</span>
            <h1 className={styles.title}>{t('home.title')}</h1>
            <p className={styles.lead}>{t('home.lead')}</p>
            <div className={styles.stats}>
              <div>
                <h3>{t('home.stats.free')}</h3>
                <p>{t('home.stats.freeLabel')}</p>
              </div>
              <div>
                <h3>{t('home.stats.availability')}</h3>
                <p>{t('home.stats.availabilityLabel')}</p>
              </div>
              <div>
                <h3>{t('home.stats.speed')}</h3>
                <p>{t('home.stats.speedLabel')}</p>
              </div>
            </div>
          </div>
          <div className={styles.heroCard}>
            <div className={styles.cardBadge}>{t('home.card.badge')}</div>
            <h3>{t('home.card.title')}</h3>
            <p>{t('home.card.salon')}</p>
            <div className={styles.cardRow}>
              <span>{t('home.card.hostLabel')}</span>
              <strong>{t('home.card.hostValue')}</strong>
            </div>
            <div className={styles.cardRow}>
              <span>{t('home.card.statusLabel')}</span>
              <strong className={styles.status}>{t('home.card.statusValue')}</strong>
            </div>
            <div className={styles.cardList}>
              <div>
                <p>{t('home.card.staffLabel')}</p>
                <h4>{t('home.card.staffValue')}</h4>
              </div>
              <div>
                <p>{t('home.card.guestsLabel')}</p>
                <h4>{t('home.card.guestsValue')}</h4>
              </div>
              <div>
                <p>{t('home.card.setupLabel')}</p>
                <h4>{t('home.card.setupValue')}</h4>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section} id="features">
          <div className={styles.sectionHeader}>
            <h2>{t('home.features.title')}</h2>
            <p>{t('home.features.subtitle')}</p>
          </div>
          <div className={styles.cardGrid}>
            {highlights.map((item) => (
              <article className={styles.card} key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section} id="process">
          <div className={styles.sectionHeader}>
            <h2>{t('home.process.title')}</h2>
            <p>{t('home.process.subtitle')}</p>
          </div>
          <div className={styles.stepGrid}>
            {steps.map((item) => (
              <div className={styles.stepCard} key={item.step}>
                <span>{item.step}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section} id="pricing">
          <div className={styles.sectionHeader}>
            <h2>{t('home.pricing.title')}</h2>
            <p>{t('home.pricing.subtitle')}</p>
          </div>
          <div className={styles.pricingGrid}>
            {planCards.map((tier) => (
              <article className={styles.priceCard} key={tier.name}>
                <div className={styles.priceHeader}>
                  <h3>{tier.name}</h3>
                  <span>{tier.highlight}</span>
                </div>
                <div className={styles.priceTag}>
                  <strong>{tier.price}</strong>
                  <span>{tier.cycle}</span>
                </div>
                <ul>
                  {tier.features.length > 0 ? (
                    tier.features.map((feature) => <li key={feature}>{feature}</li>)
                  ) : (
                    <li>{t('home.pricing.feature.emailSupport')}</li>
                  )}
                </ul>
                <button className={styles.primaryButton} type="button" onClick={() => onSelectPlan(tier.planType)}>
                  {t('home.pricing.cta')}
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>{t('home.trust.title')}</h2>
            <p>{t('home.trust.subtitle')}</p>
          </div>
          <div className={styles.testimonialGrid}>
            {testimonials.map((item) => (
              <article className={styles.testimonial} key={item.name}>
                <p>"{item.quote}"</p>
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.role}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div>
          <strong>Eventflow</strong>
          <p>{t('home.footer.tagline')}</p>
        </div>
        <button className={styles.ghostButton} type="button" onClick={onLogin}>
          {t('nav.login')}
        </button>
      </footer>
    </div>
  );
};

export default Home;
