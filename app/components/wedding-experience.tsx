'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import Image from 'next/image';
import Lightbox from 'yet-another-react-lightbox';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import 'yet-another-react-lightbox/styles.css';
import { formattedDate, giftAccounts, isoDate, photos, wedding, weddingCeremonyTime } from '../wedding';
import { FallingPetals, PetalBurst } from './falling-petals';
import { Photo, photoSources, warmPhotosAfterLoad, WebpImage, webpFallback } from './photo';

type Wish = { id: string; name: string; message: string };
type Response = { id?: string; name: string; relation: string; attendance: 'yes' | 'no'; guests: number };
type Panel = 'gift' | 'wishes' | 'all-wishes' | 'wish-thanks' | 'guests';

const albumSlides = photos.gallery.map((file, index) => ({
  src: photoSources(file).src,
  alt: `Ảnh cưới ${index + 1}`,
}));
const legacyAlbumSlides = albumSlides.map(slide => ({ ...slide, src: webpFallback(slide.src) }));

const keys = { responses: 'wedding-responses' } as const;
const field = 'mt-1 min-h-12 w-full rounded-xl border border-[#c9d1bf] bg-[#fcfdf9] px-3 py-2 text-base text-[#293324]';

function readList<T>(key: string): T[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function formText(form: FormData, name: string) {
  return String(form.get(name) ?? '').trim();
}

// Opens the doors without React: runs straight from the HTML on old iPhones (iOS 12 on an iPhone 6 can't run
// this site's JavaScript) and when a guest taps before React has loaded on a slow network. Plain ES5 on purpose.
// Once React is running it sets __weddingHydrated and takes over; a tap it missed is picked up via
// __weddingOpenRequested.
const OPEN_DOORS_FALLBACK = `(function () {
  var stage = document.querySelector('.opening-stage');
  var content = document.querySelector('[data-invitation-open]');
  if (!stage || !content) return;
  function open() {
    if (window.__weddingHydrated || stage.getAttribute('data-opened') === 'true') return;
    window.__weddingOpenRequested = true;
    stage.setAttribute('data-opened', 'true');
    content.setAttribute('data-invitation-open', 'true');
    content.removeAttribute('inert');
  }
  stage.querySelector('.opening-button').addEventListener('click', open);
  setTimeout(open, 6000);
})();`;

declare global {
  interface Window { __weddingHydrated?: boolean; __weddingOpenRequested?: boolean }
}

export function WeddingExperience({ children }: { children: ReactNode }) {
  const [albumIndex, setAlbumIndex] = useState<number | null>(null);
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [musicStatus, setMusicStatus] = useState('');
  const [panel, setPanel] = useState<Panel>('gift');
  const [giftSide, setGiftSide] = useState(0);
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [allWishes, setAllWishes] = useState<Wish[]>([]);
  const [loadingAllWishes, setLoadingAllWishes] = useState(false);
  const [showWishTicker, setShowWishTicker] = useState(true);
  const [latestSentId, setLatestSentId] = useState<string>();
  const [sendingWish, setSendingWish] = useState(false);
  const [responses, setResponses] = useState<Response[]>([]);
  const [panelStatus, setPanelStatus] = useState('');
  const content = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);

  useEffect(() => {
    window.__weddingHydrated = true;
    if (window.__weddingOpenRequested) setOpened(true);
  }, []);

  useEffect(() => {
    if (opened) {
      document.getElementById('couple-title')?.focus({ preventScroll: true });
      return;
    }

    const autoOpen = window.setTimeout(() => setOpened(true), 5000);
    return () => window.clearTimeout(autoOpen);
  }, [opened]);

  useEffect(warmPhotosAfterLoad, []);

  // <dialog> is missing before iOS 15.4 and Firefox 98.
  useEffect(() => {
    const element = dialog.current;
    if (!element || typeof element.showModal === 'function') return;
    import('dialog-polyfill').then(({ default: polyfill }) => polyfill.registerDialog(element)).catch(() => {});
  }, []);

  // Once the doors have opened, glide down the invitation on its own; any touch, wheel or key hands control back.
  useEffect(() => {
    if (!opened || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

    const PIXELS_PER_SECOND = 42;
    const START_DELAY_MS = 3200; // doors + cover text animations finish first
    let frame = 0;
    let position = 0;
    let last = 0;

    const step = (now: number) => {
      if (last) {
        position += (now - last) / 1000 * PIXELS_PER_SECOND;
        // Older browsers only take coordinates; they also have no smooth scrolling to bypass.
        if ('scrollBehavior' in document.documentElement.style) window.scrollTo({ top: position, behavior: 'instant' });
        else window.scrollTo(0, position);
      }
      last = now;
      const bottom = document.documentElement.scrollHeight - window.innerHeight;
      if (position < bottom) frame = window.requestAnimationFrame(step);
    };

    const start = window.setTimeout(() => {
      position = window.scrollY;
      frame = window.requestAnimationFrame(step);
    }, START_DELAY_MS);

    const stopEvents = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
    const stop = () => {
      window.clearTimeout(start);
      window.cancelAnimationFrame(frame);
      stopEvents.forEach(type => window.removeEventListener(type, stop));
    };
    stopEvents.forEach(type => window.addEventListener(type, stop, { passive: true }));
    return stop;
  }, [opened]);

  useEffect(() => {
    const invitation = content.current;
    if (!opened || !invitation || !('IntersectionObserver' in window)
      || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

    const revealItems = invitation.querySelectorAll('[data-reveal]');

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.replace('section-awaiting-reveal', 'section-revealed');
        observer.unobserve(entry.target);
      }
    }, { threshold: .06, rootMargin: '0px 0px -36px 0px' });

    revealItems.forEach(item => {
      if (item.getBoundingClientRect().bottom <= 0) return;
      item.classList.add('section-awaiting-reveal');
    });

    const frame = window.requestAnimationFrame(() => {
      revealItems.forEach(item => {
        if (item.classList.contains('section-awaiting-reveal')) observer.observe(item);
      });
    });

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      revealItems.forEach(item => item.classList.remove('section-awaiting-reveal', 'section-revealed'));
    };
  }, [opened]);

  useEffect(() => {
    if (!opened) return;
    let active = true;
    const controller = new AbortController();

    async function refreshWishes() {
      try {
        const response = await fetch('/api/wishes', { cache: 'no-store', signal: controller.signal });
        if (!response.ok) return;
        const latest: Wish[] = await response.json();
        if (active) {
          setWishes(current => {
            const combined = new Map([...current, ...latest].map(wish => [wish.id, wish]));
            return [...combined.values()].sort((a, b) => b.id.localeCompare(a.id)).slice(0, 20);
          });
        }
      } catch {
        // The next refresh can recover from a temporary network failure.
      }
    }

    void refreshWishes();
    const timer = window.setInterval(refreshWishes, 15000);
    return () => {
      active = false;
      controller.abort();
      window.clearInterval(timer);
    };
  }, [opened]);

  async function playMusic() {
    try {
      await audio.current?.play();
      setMusicStatus('');
    } catch {
      setMusicStatus('Nhạc chưa phát được. Bạn có thể thử lại bằng nút Nhạc.');
    }
  }

  async function openAllWishes() {
    setPanelStatus('');
    setPanel('all-wishes');
    setLoadingAllWishes(true);
    try {
      const response = await fetch('/api/wishes?all=1', { cache: 'no-store' });
      if (!response.ok) throw new Error();
      const loaded: Wish[] = await response.json();
      setAllWishes(loaded);
    } catch {
      setAllWishes(wishes);
      setPanelStatus('Chưa tải được đầy đủ lời chúc, đang hiển thị các lời chúc gần đây.');
    } finally {
      setLoadingAllWishes(false);
    }
  }

  function showPanel(next: Panel) {
    trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setPanelStatus('');
    if (next === 'guests') {
      const stored = readList<Response>(keys.responses);
      if (!stored.length) {
        try {
          const previous = JSON.parse(localStorage.getItem('wedding-v1-response') ?? 'null');
          if (typeof previous?.name === 'string' && ['yes', 'no'].includes(previous.attendance)) {
            stored.push({ name: previous.name, relation: '', attendance: previous.attendance, guests: previous.attendance === 'yes' ? 1 : 0 });
          }
        } catch {
          // An invalid response from an older version cannot be displayed.
        }
      }
      setResponses(stored);
    }
    setPanel(next);
    dialog.current?.showModal?.();
  }

  async function saveWish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendingWish) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = formText(data, 'name');
    const message = formText(data, 'wish');
    if (!name || !message) {
      setPanelStatus('Bạn vui lòng nhập tên và lời chúc.');
      return;
    }

    setSendingWish(true);
    setPanelStatus('');
    try {
      const response = await fetch('/api/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, message }),
      });
      if (!response.ok) {
        const failure: { error?: string } = await response.json();
        throw new Error(failure.error || 'Chưa gửi được lời chúc.');
      }
      const wish: Wish = await response.json();
      setWishes(current => [wish, ...current.filter(item => item.id !== wish.id)].slice(0, 20));
      setLatestSentId(wish.id);
      form.reset();
      if (dialog.current?.open && dialog.current.dataset.panel === 'wishes') setPanel('wish-thanks');
    } catch (error) {
      if (dialog.current?.open && dialog.current.dataset.panel === 'wishes') {
        setPanelStatus(error instanceof Error && error.message.startsWith('Chưa gửi')
          ? error.message : 'Chưa gửi được lời chúc. Bạn thử lại nhé.');
      }
    } finally {
      setSendingWish(false);
    }
  }

  const account = giftAccounts[giftSide].account;
  const title = {
    gift: 'Hộp mừng cưới',
    wishes: 'Sổ lời chúc',
    'all-wishes': 'Tất cả lời chúc',
    'wish-thanks': 'Cảm ơn bạn!',
    guests: 'Xác nhận của bạn',
  }[panel];

  return (
    <main className="invitation mx-auto max-w-[540px] overflow-x-clip bg-[#fafaf4]">
      {opened && <>
        <FallingPetals />
        <PetalBurst />
      </>}
      <div className="opening-stage" data-opened={opened}>
        <div className="opening-light" aria-hidden="true" />
        <div className="opening-curtains" aria-hidden="true">
          <div className="curtain curtain-left">
            <WebpImage className="curtain-art" src="/assets/curtain-door-left.webp" decoding="async" fetchPriority="high" alt="" />
          </div>
          <div className="curtain curtain-right">
            <WebpImage className="curtain-art" src="/assets/curtain-door.webp" decoding="async" fetchPriority="high" alt="" />
          </div>
        </div>
        <button
          type="button"
          className="opening-button"
          disabled={opened}
          onClick={() => {
            setOpened(true);
            void playMusic();
          }}
        >
          <WebpImage className="opening-seal" src="/assets/opening-seal.webp" decoding="async" alt="" />
          <span className="opening-label">Mở thiệp <span aria-hidden="true">›</span></span>
        </button>
      </div>
      <div ref={content} data-invitation-open={opened} inert={!opened}>
        <script dangerouslySetInnerHTML={{ __html: OPEN_DOORS_FALLBACK }} />
        {children}

        <Attendance onView={() => showPanel('guests')} />

        <section className="section-pad wedding-gift-invitation" aria-label="Gửi mừng cưới">
          <div className="wedding-gift-portrait" data-reveal="up">
            <Photo file={photos.cover} alt={`${wedding.groom} và ${wedding.bride} trong ảnh cưới`} className="aspect-square rounded-full" />
          </div>
          <button type="button" className="button-primary wedding-gift-cta" data-reveal="up" onClick={() => showPanel('gift')}>
            <span aria-hidden="true">🎁</span> Gửi mừng cưới
          </button>
        </section>

        <section className="section-pad album-section" aria-labelledby="album-title">
          <h2 data-reveal="down" id="album-title" className="script text-center text-5xl text-[#3d5735]">Album cưới</h2>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {photos.gallery.map((file, index) => (
              <button
                key={file}
                type="button"
                className="album-preview"
                data-reveal={index % 2 === 0 ? 'left' : 'right'}
                aria-label={`Xem ảnh cưới ${index + 1}`}
                aria-haspopup="dialog"
                onClick={() => setAlbumIndex(index)}
              >
                <Photo file={file} alt="" className="aspect-[3/4] rounded-[inherit]" />
              </button>
            ))}
          </div>
        </section>

        <footer className="wedding-footer">
          <div data-reveal="up" className="wedding-thanks">
            <h2 className="script wedding-thanks-title">Lời cảm ơn</h2>
            <p>Kính gửi ông bà, các bác, cô dì, chú cậu, anh chị em họ hàng cùng bạn bè gần xa,</p>
            <p>Việt Anh và Thu Hiền cùng hai gia đình xin chân thành cảm ơn mọi người đã dành thời gian đến chung vui trong ngày cưới của chúng con. Được gặp gỡ, đón tiếp và nhận những lời chúc phúc từ những người thân yêu là niềm vui lớn của hai gia đình.</p>
            <p>Chúng con cũng xin gửi lời cảm ơn đến những người ở xa hoặc vì bận việc mà chưa thể tới dự. Từng lời hỏi thăm, tin nhắn và lời chúc gửi về đều là tình cảm mà chúng con trân quý.</p>
            <p>Kính chúc ông bà, cô dì chú bác, anh chị em và bạn bè luôn mạnh khỏe, bình an và nhiều niềm vui.</p>
            <p className="wedding-thanks-signature">Thương mến,<br /><strong>{wedding.groom} &amp; {wedding.bride}</strong></p>
          </div>
        </footer>

        <audio ref={audio} src="/assets/nhac-cuoi.mp3" preload="none" loop onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
        {opened && (
          <div className="wedding-controls">
            {showWishTicker && wishes.length > 0 && <WishTicker key={latestSentId} wishes={wishes} />}
            <nav aria-label="Tiện ích thiệp cưới" className="quick-actions">
              <div className="quick-wish-actions">
                <button type="button" className="quick-wish-toggle" aria-label="Hiển thị lời chúc đang chạy" aria-pressed={showWishTicker}
                  title={showWishTicker ? 'Ẩn lời chúc đang chạy' : 'Hiện lời chúc đang chạy'}
                  onClick={() => setShowWishTicker(visible => !visible)}>
                  <span className="quick-message-icon" aria-hidden="true" />
                </button>
                <button type="button" className="quick-action-label" onClick={() => showPanel('wishes')}>
                  <span aria-hidden="true">✎</span> Gửi lời chúc…
                </button>
              </div>
              <div className="quick-side-actions">
                <button type="button" className="quick-gift" aria-label="Mừng cưới" onClick={() => showPanel('gift')}>
                  <span className="quick-present-icon" aria-hidden="true" />
                </button>
                <button type="button" className="music-button" aria-label={playing ? 'Tắt nhạc' : 'Bật nhạc'} aria-pressed={playing}
                  onClick={() => playing ? audio.current?.pause() : void playMusic()}>
                  <span className="music-record" aria-hidden="true" />
                  <Photo file={playing ? 'music.svg' : 'mute.svg'} alt="" className="music-record-icon size-4 !bg-transparent" />
                </button>
              </div>
            </nav>
          </div>
        )}
        <p className="sr-only" role="status">{musicStatus}</p>
      </div>

      <Lightbox
        open={albumIndex !== null}
        index={albumIndex ?? 0}
        close={() => setAlbumIndex(null)}
        slides={albumIndex !== null && document.documentElement.classList.contains('no-webp') ? legacyAlbumSlides : albumSlides}
        plugins={[Zoom]}
        labels={{ Close: 'Đóng ảnh', Previous: 'Ảnh trước', Next: 'Ảnh tiếp theo', 'Zoom in': 'Phóng to', 'Zoom out': 'Thu nhỏ' }}
        controller={{ aria: true, closeOnBackdropClick: true }}
      />

      <dialog ref={dialog} aria-labelledby="panel-title" onClose={() => trigger.current?.focus()} className="wedding-dialog" data-panel={panel}>
        <header className="wedding-dialog-header">
          <span className="wedding-dialog-seal" aria-hidden="true">囍</span>
          <h2 id="panel-title" className="font-serif text-2xl sm:text-3xl">{title}</h2>
          {panel === 'gift' && (
            <>
              <div className="gift-divider" aria-hidden="true"><span /></div>
              <p className="gift-thanks">Cảm ơn bạn đã gửi lời chúc phúc</p>
              <div className="gift-switch" data-side={giftSide} role="group" aria-label="Chọn nhà trai hoặc nhà gái">
                {giftAccounts.map((gift, index) => (
                  <button type="button" key={gift.label} aria-pressed={index === giftSide}
                    onClick={() => { setGiftSide(index); setPanelStatus(''); }}>{gift.label}</button>
                ))}
              </div>
            </>
          )}
          <form method="dialog" className="wedding-dialog-close">
            <button type="submit" aria-label="Đóng hộp thoại"><span aria-hidden="true" /></button>
          </form>
        </header>
        <div className="wedding-dialog-body">
          {panel === 'gift' && (
            <>
              {account ? (
                <div key={giftSide} className="gift-details space-y-3 text-center">
                  <div className="gift-qr-frame">
                    <div className="gift-qr-crop">
                      <Image
                        src={account.qr}
                        alt={`Mã QR mừng cưới ${giftAccounts[giftSide].label}`}
                        width={account.image.width}
                        height={account.image.height}
                        unoptimized
                        style={{
                          width: `${100 * account.image.width / account.crop.size}%`,
                          left: `${-100 * account.crop.left / account.crop.size}%`,
                          top: `${-100 * account.crop.top / account.crop.size}%`,
                        }}
                      />
                    </div>
                  </div>
                  <p className="gift-bank">{account.bank}</p>
                  <p className="break-words text-3xl font-semibold tracking-wide tabular-nums">{account.number}</p>
                  <p className="font-serif text-xl text-[#32492b]">{account.holder}</p>
                  <div className="gift-actions">
                    <a className="button-secondary" href={account.qr} download>Lưu ảnh QR</a>
                    <button type="button" className="button-primary" onClick={async () => {
                      try { await navigator.clipboard.writeText(account.number); setPanelStatus('Đã sao chép số tài khoản.'); }
                      catch { setPanelStatus('Không thể sao chép tự động. Bạn có thể chọn số tài khoản ở trên.'); }
                    }}>Sao chép STK</button>
                  </div>
                  <p className="gift-help">Mở ứng dụng ngân hàng để quét mã. Nếu đang xem trên điện thoại, hãy lưu ảnh QR rồi chọn ảnh trong ứng dụng.</p>
                </div>
              ) : <p className="gift-empty text-[#4c5944]">Thông tin mừng cưới {giftAccounts[giftSide].label.toLowerCase()} chưa được cập nhật.</p>}
            </>
          )}
          {panel === 'wishes' && (
            <>
              <form onSubmit={saveWish} className="grid gap-3">
                <label>Tên của bạn<input className={field} name="name" required maxLength={60} autoComplete="name" /></label>
                <label>Lời chúc<textarea className={field} name="wish" required maxLength={250} rows={3} /></label>
                <button type="submit" className="button-primary disabled:opacity-60" disabled={sendingWish}>
                  {sendingWish ? 'Đang gửi…' : 'Gửi lời chúc'}
                </button>
              </form>
              <p className="mt-3 text-sm text-[#4c5944]">Tên và lời chúc sẽ hiển thị trên thiệp.</p>
              <button type="button" className="button-secondary mt-3 w-full" onClick={() => void openAllWishes()}>
                Xem tất cả lời chúc{wishes.length > 0 ? ` (${wishes.length})` : ''}
              </button>
            </>
          )}
          {panel === 'all-wishes' && (
            <div className="space-y-3">
              {loadingAllWishes ? (
                <p className="py-6 text-center text-sm text-[#4c5944]">Đang tải lời chúc…</p>
              ) : allWishes.length > 0 ? (
                <ul className="max-h-[52svh] space-y-2.5 overflow-y-auto pr-1">
                  {allWishes.map(wish => (
                    <li key={wish.id} className="break-words rounded-xl border border-[#d6dfd0] bg-[#f4f7f0] p-3.5">
                      <strong className="block text-[#32492b]">{wish.name}</strong>
                      <p className="mt-1 text-sm leading-relaxed text-[#293324]">{wish.message}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-4 text-center text-sm text-[#4c5944]">Chưa có lời chúc nào. Hãy là người đầu tiên gửi lời chúc nhé!</p>
              )}
              <button type="button" className="button-secondary w-full" onClick={() => { setPanelStatus(''); setPanel('wishes'); }}>
                ← Quay lại gửi lời chúc
              </button>
            </div>
          )}
          {panel === 'wish-thanks' && (
            <div className="wish-thanks">
              <p role="status">Cảm ơn bạn đã gửi lời chúc đến {wedding.groom} và {wedding.bride}. Chúng mình rất mong được gặp bạn trong ngày vui!</p>
              <div className="wish-thanks-reminder">
                <p className="font-semibold">Nhớ đến đúng hẹn nha!</p>
                <time dateTime={`${isoDate}T${weddingCeremonyTime}:00+07:00`}>
                  Lễ thành hôn · {weddingCeremonyTime}, {formattedDate}
                </time>
              </div>
              <form method="dialog">
                <button type="submit" className="button-primary px-6" autoFocus>Tiếp tục xem thiệp</button>
              </form>
            </div>
          )}
          {panel === 'guests' && (responses.length
            ? <ul className="space-y-2">{responses.map(response => (
              <li key={response.name} className="break-words rounded-xl bg-[#e8eee1] p-3"><strong>{response.name}</strong>
                <p>{response.attendance === 'yes' ? `Tham dự · ${response.guests} người` : 'Không tham dự'}</p>
              </li>
            ))}</ul>
            : <p>Chưa có phản hồi được lưu trên thiết bị này.</p>)}
          <p role="status" className="mt-2 text-sm text-[#3d5735]">{panelStatus}</p>
        </div>
      </dialog>
    </main>
  );
}

function WishTicker({ wishes }: { wishes: Wish[] }) {
  const [offset, setOffset] = useState(0);
  const visibleCount = Math.min(wishes.length, 3);
  const messages = Array.from({ length: visibleCount + 1 }, (_, slot) => (
    wishes[(visibleCount - 1 - slot - offset % wishes.length + 2 * wishes.length) % wishes.length]
  ));

  return (
    <div className="wish-ticker" data-count={visibleCount} role="region" aria-label="Lời chúc gần đây" aria-live="off">
      <div className="wish-ticker-track" onAnimationIteration={() => setOffset(current => (current + 1) % wishes.length)}>
        {messages.map((wish, slot) => (
          <div key={slot} className="wish-ticker-message" aria-hidden={slot === visibleCount}>
            <strong>{wish.name}</strong>
            <p>{wish.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Attendance({ onView }: { onView: () => void }) {
  const [attendance, setAttendance] = useState<Response['attendance']>();
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);
  const submissionIds = useRef(new Map<string, string>());

  async function saveResponse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const data = new FormData(event.currentTarget);
    const name = formText(data, 'name');
    if (!name || !attendance) {
      setStatus('Bạn vui lòng nhập tên và chọn câu trả lời.');
      return;
    }
    const guests = attendance === 'yes' ? Number(data.get('guests')) : 0;
    if (attendance === 'yes' && (!Number.isInteger(guests) || guests < 1 || guests > 20)) {
      setStatus('Vui lòng nhập số người tham dự từ 1 đến 20.');
      return;
    }
    const previous = readList<Response>(keys.responses);
    const guestKey = name.toLowerCase();
    setSending(true);
    setStatus('');
    try {
      const savedId = previous.find(response => response.name.toLowerCase() === guestKey)?.id;
      const id = savedId ?? submissionIds.current.get(guestKey)
        ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
      submissionIds.current.set(guestKey, id);
      const response = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, name, relation: formText(data, 'relation'), attendance, guests }),
      });
      if (!response.ok) {
        const failure: { error?: string } = await response.json();
        setStatus(failure.error ?? 'Chưa gửi được xác nhận. Bạn thử lại nhé.');
        return;
      }
      const saved: Response = await response.json();
      try {
        const recent = readList<Response>(keys.responses).filter(item => item.name.toLowerCase() !== guestKey);
        localStorage.setItem(keys.responses, JSON.stringify([...recent, saved]));
      } catch {
        // The server has saved the response even when browser storage is unavailable.
      }
      setStatus('Đã gửi xác nhận tham dự. Cảm ơn bạn!');
    } catch {
      setStatus('Chưa gửi được xác nhận. Bạn thử lại nhé.');
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="section-pad rsvp-section" id="xac-nhan" aria-labelledby="rsvp-title">
      <h2 data-reveal="down" id="rsvp-title" className="script rsvp-title">Xác nhận tham dự</h2>
      <p className="rsvp-intro">Hãy xác nhận để chúng mình chuẩn bị đón tiếp bạn chu đáo.</p>
      <form data-reveal="up" onSubmit={saveResponse} className="rsvp-form">
        <label>Tên của bạn<input className={field} name="name" required maxLength={60} autoComplete="name" /></label>
        <label>Bạn là gì của cô dâu, chú rể?<input className={field} name="relation" maxLength={60} /></label>
        <fieldset className="rsvp-choices">
          <legend>Bạn sẽ tham dự chứ?</legend>
          <label><input type="radio" name="attendance" value="yes" required onChange={() => setAttendance('yes')} /> Có, tôi sẽ tham dự</label>
          <label><input type="radio" name="attendance" value="no" required onChange={() => setAttendance('no')} /> Rất tiếc, tôi không thể tham dự</label>
        </fieldset>
        {attendance === 'yes' && <label>Số lượng người tham dự<input className={field} type="number" name="guests" min={1} max={20} defaultValue={1} required inputMode="numeric" /></label>}
        <button type="submit" className="button-primary rsvp-submit disabled:opacity-60" disabled={sending}>{sending ? 'Đang gửi…' : 'Gửi xác nhận'}</button>
        <p className="text-center text-sm text-[#4c5944]" role="status">{status}</p>
      </form>
      <div className="mt-4 flex justify-center">
        <button type="button" className="button-secondary" onClick={onView}>Xem xác nhận đã lưu</button>
      </div>
    </section>
  );
}
