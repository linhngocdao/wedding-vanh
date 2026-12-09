'use client';

import { useEffect, useState } from 'react';
import { isoDate, weddingCeremonyTime } from '../wedding';

const ceremony = Date.parse(`${isoDate}T${weddingCeremonyTime}:00+07:00`);

export function WeddingCountdown() {
  const [seconds, setSeconds] = useState<number>();

  useEffect(() => {
    function update() {
      const remaining = Math.max(0, Math.ceil((ceremony - Date.now()) / 1000));
      setSeconds(remaining);
      if (remaining === 0) window.clearInterval(timer);
    }

    const timer = window.setInterval(update, 1000);
    update();
    return () => window.clearInterval(timer);
  }, []);

  const remaining = seconds ?? 0;
  const parts = [
    { label: 'Ngày', value: Math.floor(remaining / 86400) },
    { label: 'Giờ', value: Math.floor(remaining / 3600) % 24 },
    { label: 'Phút', value: Math.floor(remaining / 60) % 60 },
    { label: 'Giây', value: remaining % 60 },
  ];

  return (
    <section className="countdown-section section-pad" aria-labelledby="countdown-title">
      <div className="countdown" data-reveal="up">
        <h2 id="countdown-title" className="script countdown-title">
          {seconds === 0 ? 'Đã đến giờ thành hôn' : 'Đếm ngược ngày cưới'}
        </h2>
        <p className="countdown-ceremony">
          Lễ thành hôn · <time dateTime={`${isoDate}T${weddingCeremonyTime}:00+07:00`}>{weddingCeremonyTime}, {isoDate.split('-').reverse().join('/')}</time>
        </p>
        <dl className="countdown-grid">
          {parts.map(part => (
            <div key={part.label}>
              <dt>{part.label}</dt>
            <dd><span key={seconds === undefined ? 'pending' : part.value}>{seconds === undefined ? '–' : String(part.value).padStart(2, '0')}</span></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
