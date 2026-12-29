import { WeddingCountdown } from './components/wedding-countdown';
import { preload } from 'react-dom';
import { Photo, photoSources } from './components/photo';
import { WeddingExperience } from './components/wedding-experience';
import { formattedDate, isoDate, photos, wedding, weddingDate } from './wedding';

export default function Page() {
  // Announced in <head> so the browser fetches what is on screen first (doors, seal, cover photo)
  // before it has parsed the rest of the page.
  for (const door of ['curtain-door-left.webp', 'curtain-door.webp', 'opening-seal.webp']) {
    preload(`/assets/${door}`, { as: 'image', type: 'image/webp', fetchPriority: 'high' });
  }
  const cover = photoSources(photos.cover);
  // Normal priority: the cover sits behind the closed doors, so the doors and seal download first.
  preload(cover.src, { as: 'image', type: 'image/webp', imageSrcSet: cover.srcSet, imageSizes: cover.sizes });

  return (
    <WeddingExperience>
      <section className="wedding-cover" aria-labelledby="couple-title">
        <Photo file={photos.cover} alt="Cô dâu và chú rể trong trang phục cưới" className="cover-photo absolute inset-0" priority />
        <div className="cover-sparkles" aria-hidden="true"><span>✦</span><span>✦</span><span>✦</span></div>
        <div className="cover-details">
          <p className="eyebrow">Save the date</p>
          <h1 id="couple-title" aria-label={`${wedding.groom} và ${wedding.bride}`} tabIndex={-1} className="cover-names script">
            <span className="cover-groom">{wedding.groom}</span>
            <span className="cover-heart" aria-hidden="true">&amp;</span>
            <span className="cover-bride">{wedding.bride}</span>
          </h1>
          <time dateTime={isoDate} aria-label={formattedDate} className="cover-date">
            {String(wedding.date.day).padStart(2, '0')}<span className="cover-date-dot" aria-hidden="true">·</span>{String(wedding.date.month).padStart(2, '0')}<span className="cover-date-dot" aria-hidden="true">·</span>{wedding.date.year}
          </time>
          <a href="#gia-dinh" className="cover-link">Xem thiệp <span aria-hidden="true">↓</span></a>
        </div>
      </section>

      <WeddingCountdown />
      <WeddingCalendar />

      <section className="section-pad couple-portraits" aria-label="Cô dâu và chú rể">
        {[
          { photo: photos.portraits[2], name: wedding.groom, role: 'Chú rể', direction: 'left' },
          { photo: photos.portraits[0], name: wedding.bride, role: 'Cô dâu', direction: 'right' },
        ].map(({ photo, name, role, direction }) => (
          <figure key={role} data-reveal={direction} className="couple-portrait">
            <Photo {...photo} className="absolute inset-0" />
            <figcaption>
              <span data-reveal="up" data-reveal-step="1" className="script">{role}</span>
              <strong data-reveal="up" data-reveal-step="2">{name}</strong>
            </figcaption>
          </figure>
        ))}
      </section>

      <div className="invitation-paper">
        <section id="gia-dinh" className="section-pad invitation-families scroll-mt-4 text-center">
          <div className="invitation-family-grid">
            {wedding.families.map((family, index) => (
              <div key={family.title} className="invitation-family-column">
                <h2 data-reveal={index === 0 ? 'left' : 'right'}>{family.title}</h2>
                {family.parents.map((parent, row) => (
                  <p key={parent} data-reveal={index === 0 ? 'left' : 'right'} data-reveal-step={row + 1}>{parent}</p>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section className="section-pad ceremony-section text-center" aria-labelledby="invitation-title">
          <h2 data-reveal="down" id="invitation-title" className="font-serif text-xl uppercase tracking-wide text-[#3d5735] sm:text-2xl">Trân trọng kính mời</h2>
          <p data-reveal="up" data-reveal-step="1" className="script mt-3 text-5xl text-[#3d5735]">Quý khách</p>
          <p data-reveal="up" data-reveal-step="2" className="mt-2 font-serif text-lg text-[#3d5735]">Đến tham dự và chung vui cùng hai gia đình.</p>
          <div className="mt-6 grid grid-cols-3 gap-2">
            {photos.portraits.map((photo, index) => (
              <div key={photo.file} data-reveal={['left', 'up', 'right'][index]} data-reveal-step={index}>
                <Photo {...photo} className="aspect-[2/3] border-[3px] border-[#c2cdb8]" />
              </div>
            ))}
          </div>
        </section>

        <section className="wedding-schedule section-pad text-center" aria-labelledby="schedule-title">
          <h3 data-reveal="down" id="schedule-title" className="font-serif text-4xl text-[#3d5735]">Lịch cưới</h3>
          <ol className="wedding-timeline mt-6">
            {wedding.events.map(event => (
              <li key={event.title} data-reveal="right" className="event-card">
                <header className="event-heading">
                  <h4 className="event-title">{event.title}</h4>
                  <time dateTime={`${weddingDate(event.day)}T${event.time}:00+07:00`} className="event-time">
                    <span data-reveal="up" data-reveal-step="1">{event.time} · {event.weekday}</span>
                    <strong data-reveal="up" data-reveal-step="2">{weddingDate(event.day).split('-').reverse().join('/')}</strong>
                  </time>
                </header>
                <div className="event-venues">
                  {event.venues.map(side => {
                    const venue = wedding.venues[side];
                    return (
                      <div key={side} className="event-venue" data-reveal={side === 'groom' ? 'left' : 'right'}>
                        <p className="font-semibold">{venue.title}</p>
                        <p className="mt-1">{venue.address}</p>
                        <a href={venue.mapUrl} target="_blank" rel="noreferrer" className="button-secondary event-map">
                          Xem bản đồ <span className="ml-1" aria-hidden="true">↗︎</span>
                          <span className="sr-only"> {venue.title.toLowerCase()}</span>
                        </a>
                      </div>
                    );
                  })}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="section-pad text-center">
          <p data-reveal="down" className="eyebrow">Trân trọng báo tin lễ thành hôn</p>
          <p data-reveal="up" className="script mt-2 text-[clamp(2.25rem,10vw,3.7rem)] text-[#3d5735]">{wedding.groom} &amp; {wedding.bride}</p>
          <div data-reveal="up" className="photo-frame mt-6">
            <Photo file={photos.families} alt="Cô dâu và chú rể giữa hoa cưới trắng" className="aspect-[2/3]" />
          </div>
        </div>
      </div>

    </WeddingExperience>
  );
}

function WeddingCalendar() {
  const { year, month, day } = wedding.date;
  const offset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const dayCount = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells = Array.from({ length: Math.ceil((offset + dayCount) / 7) * 7 }, (_, index) => {
    const date = index - offset + 1;
    return date >= 1 && date <= dayCount ? date : null;
  });

  return (
    <section className="section-pad wedding-calendar" aria-labelledby="calendar-title">
      <p data-reveal="down" className="calendar-eyebrow text-center uppercase">Save the date</p>
      <h2 data-reveal="up" id="calendar-title" className="script mt-3 text-center text-4xl">Tháng {month} · {year}</h2>
      <table data-reveal="up" className="mt-5 w-full table-fixed border-separate border-spacing-y-1 text-center text-base sm:text-lg" aria-labelledby="calendar-title">
        <thead>
          <tr>{['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(label => <th scope="col" key={label} className="py-2">{label}</th>)}</tr>
        </thead>
        <tbody>
          {Array.from({ length: cells.length / 7 }, (_, week) => (
            <tr key={week}>{cells.slice(week * 7, week * 7 + 7).map((date, column) => (
              <td key={column} className="h-10">
                {date === day
                  ? <time data-reveal="up" dateTime={isoDate} aria-label={`Ngày cưới ${formattedDate}`} className="calendar-wedding-day"><span aria-hidden="true">♥︎</span>{date}</time>
                  : date}
              </td>
            ))}</tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
