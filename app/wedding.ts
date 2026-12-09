export const weddingCeremonyTime = '13:00';

export const wedding = {
  groom: 'Việt Anh',
  bride: 'Thu Hiền',
  date: { year: 2027, month: 1, day: 17 },
  venues: {
    groom: {
      title: 'Tư gia nhà trai',
      address: 'Số nhà 15, thôn Thái Hoà, xã Hoà Xá, thành phố Hà Nội',
      mapUrl: 'https://maps.app.goo.gl/qvDMmnzeXG3KXFiF8',
    },
    bride: {
      title: 'Tư gia nhà gái',
      address: 'Số nhà 10 ngõ 3, xóm Chùa, thôn Phí Trạch, xã Vân Đình, thành phố Hà Nội',
      mapUrl: 'https://maps.app.goo.gl/tdETEvwtu5UhVCax8',
    },
  },
  families: [
    { title: 'Nhà trai', parents: ['Ông Nghiêm Xuân Hạnh', 'Bà Nguyễn Thị Quyên'] },
    { title: 'Nhà gái', parents: ['Ông Lê Văn Cương', 'Bà Nguyễn Thị Hợi'] },
  ],
  events: [
    { title: 'Lễ ăn hỏi', time: '07:30', day: 16, weekday: 'Thứ Bảy', venues: ['groom', 'bride'] },
    { title: 'Lễ vu quy', time: '09:00', day: 17, weekday: 'Chủ nhật', venues: ['groom', 'bride'] },
    { title: 'Lễ thành hôn', time: weddingCeremonyTime, day: 17, weekday: 'Chủ nhật', venues: ['groom', 'bride'] },
  ],
} as const;

export function weddingDate(day: number) {
  const { year, month } = wedding.date;
  return [year, month, day].map(part => String(part).padStart(2, '0')).join('-');
}

export const isoDate = weddingDate(wedding.date.day);
export const formattedDate = `${wedding.date.day} tháng ${wedding.date.month} năm ${wedding.date.year}`;

export const photos = {
  cover: '1-4-20261104125657-lvvmi.jpg',
  families: '1-1-20261104125657-bpbhw.jpg',
  portraits: [
    { file: '1-6-20261104125657-xn68j.jpg', alt: 'Cô dâu cầm hoa cưới' },
    { file: '1-3-20261104125657-0sifl.jpg', alt: 'Cô dâu và chú rể chụp ảnh cưới' },
    { file: '1-5-20261104125657-eep7l.jpg', alt: 'Chú rể trong bộ vest trắng' },
  ],
  gallery: [
    '1-9-20261104125657-0wzyd.jpg',
    '1-7-20261104125657-dtyr_.jpg',
    '1-2-20261104125657-aivsi.jpg',
    '1-10-20261104125657-wigs0.jpg',
    '1-1-20261104122640-kppnt.jpg',
    '1-16-20261104122644-d6lnp.jpg',
  ],
} as const;

export type GiftAccount = {
  bank: string;
  holder: string;
  number: string;
  qr: `/bank/${string}`;
  image: { width: number; height: number };
  crop: { left: number; top: number; size: number };
};
export const giftAccounts: { label: string; account?: GiftAccount }[] = [
  {
    label: 'Nhà trai',
    account: {
      bank: 'VBSP · PGD Ứng Hòa',
      holder: 'NGHIEM VIET ANH',
      number: '0011345218',
      qr: '/bank/09a946eb-a6ba-45e3-bfcb-d86e49a298db.jpeg',
      image: { width: 1290, height: 1596 },
      crop: { left: 272, top: 661, size: 750 },
    },
  },
  {
    label: 'Nhà gái',
    account: {
      bank: 'VPBank',
      holder: 'LE THI THU HIEN',
      number: '302467102',
      qr: '/bank/924d3854-723a-48a7-ab99-d3a0b683ca94.jpeg',
      image: { width: 1038, height: 2049 },
      crop: { left: 305, top: 631, size: 430 },
    },
  },
];
