import { useEffect, useMemo, useState } from 'react';
import styles from './Calendar.module.css';
import type { TFunction } from '../../i18n/translations';
import { listAppointments } from '../../api/apiEvents';

type CalendarProps = {
  t: TFunction;
};

type Appointment = {
  id: number;
  start_time: string;
  end_time: string;
  client_first_name: string;
  client_last_name: string;
  appointment_type_display?: string;
  status_display?: string;
  salon_name?: string;
};

const toDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatMonthLabel = (date: Date) =>
  date.toLocaleString(undefined, { month: 'long', year: 'numeric' });

const formatTimeLabel = (value: string) =>
  new Date(value).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

const Calendar = ({ t }: CalendarProps) => {
  const [monthDate, setMonthDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadAppointments = async () => {
      const startDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
      const endDate = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);

      setLoading(true);
      setError(null);
      try {
        const data = (await listAppointments({
          start_date: toDateKey(startDate),
          end_date: toDateKey(endDate),
        })) as Appointment[];
        setAppointments(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : t('agenda.calendar.error'));
      } finally {
        setLoading(false);
      }
    };

    loadAppointments();
  }, [monthDate, t]);

  useEffect(() => {
    const startOfMonth = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
    const endOfMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);
    if (selectedDate < startOfMonth || selectedDate > endOfMonth) {
      setSelectedDate(startOfMonth);
    }
  }, [monthDate, selectedDate]);

  const appointmentsByDay = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    appointments.forEach((appointment) => {
      const dateKey = toDateKey(new Date(appointment.start_time));
      const entry = map.get(dateKey);
      if (entry) {
        entry.push(appointment);
      } else {
        map.set(dateKey, [appointment]);
      }
    });

    map.forEach((list) =>
      list.sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime()),
    );

    return map;
  }, [appointments]);

  const selectedKey = toDateKey(selectedDate);
  const selectedAppointments = appointmentsByDay.get(selectedKey) ?? [];

  const firstWeekdayIndex = (() => {
    const weekday = monthDate.getDay();
    return (weekday + 6) % 7;
  })();

  const daysInMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();

  const handlePreviousMonth = () => {
    setMonthDate((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setMonthDate((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1));
  };

  return (
    <section className={styles.card}>
      <header className={styles.header}>
        <div>
          <h2>{t('agenda.calendar.title')}</h2>
          <p>{t('agenda.calendar.subtitle')}</p>
        </div>
        <div className={styles.monthControls}>
          <button type="button" aria-label={t('agenda.calendar.prev')} onClick={handlePreviousMonth}>
            <i className="bi bi-chevron-left" aria-hidden="true" />
          </button>
          <span>{formatMonthLabel(monthDate)}</span>
          <button type="button" aria-label={t('agenda.calendar.next')} onClick={handleNextMonth}>
            <i className="bi bi-chevron-right" aria-hidden="true" />
          </button>
        </div>
      </header>
      <div className={styles.calendarGrid}>
        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, index) => (
          <span key={`${day}-${index}`} className={styles.dayLabel}>
            {day}
          </span>
        ))}
        {Array.from({ length: firstWeekdayIndex }).map((_, index) => (
          <span key={`blank-${index}`} className={styles.dayPlaceholder} aria-hidden="true" />
        ))}
        {Array.from({ length: daysInMonth }, (_, index) => index + 1).map((day) => {
          const date = new Date(monthDate.getFullYear(), monthDate.getMonth(), day);
          const dayKey = toDateKey(date);
          const isSelected = dayKey === selectedKey;
          const hasAppointments = appointmentsByDay.has(dayKey);
          const dayClassName = [
            isSelected ? styles.activeDay : styles.day,
            hasAppointments ? styles.dayWithAppointments : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <button
              key={dayKey}
              type="button"
              className={dayClassName}
              onClick={() => setSelectedDate(date)}
              aria-pressed={isSelected}
            >
              {day}
            </button>
          );
        })}
      </div>
      <div className={styles.agendaList}>
        {loading ? (
          <div className={styles.emptyState}>{t('agenda.calendar.loading')}</div>
        ) : error ? (
          <div className={styles.errorState}>{error}</div>
        ) : selectedAppointments.length === 0 ? (
          <div className={styles.emptyState}>{t('agenda.calendar.empty')}</div>
        ) : (
          selectedAppointments.map((appointment) => (
            <article key={appointment.id}>
              <span>{formatTimeLabel(appointment.start_time)}</span>
              <div className={styles.agendaMeta}>
                <div className={styles.agendaTitle}>
                  {appointment.client_first_name} {appointment.client_last_name}
                </div>
                <p className={styles.agendaSub}>
                  {appointment.appointment_type_display ?? appointment.status_display ?? t('agenda.calendar.item1')}
                </p>
                {appointment.salon_name && <p className={styles.agendaSub}>{appointment.salon_name}</p>}
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
};

export default Calendar;
