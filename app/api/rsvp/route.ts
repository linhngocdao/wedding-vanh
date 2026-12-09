import { weddingDatabase } from '../../lib/mongodb';

export const runtime = 'nodejs';

type Attendance = 'yes' | 'no';
type RSVPDocument = {
  _id: string;
  name: string;
  relation: string;
  attendance: Attendance;
  guests: number;
  updatedAt: Date;
};

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.split(';')[0].trim().match(/^application\/json$/i)) {
    return Response.json({ error: 'Dữ liệu xác nhận chưa đúng định dạng.' }, { status: 415 });
  }

  let value: unknown;
  try {
    value = await request.json();
  } catch {
    return Response.json({ error: 'Dữ liệu xác nhận chưa đúng định dạng.' }, { status: 400 });
  }
  if (!value || typeof value !== 'object'
    || !('id' in value) || typeof value.id !== 'string' || !/^[\da-f]{32}$/i.test(value.id)
    || !('name' in value) || typeof value.name !== 'string'
    || !('relation' in value) || typeof value.relation !== 'string'
    || !('attendance' in value) || (value.attendance !== 'yes' && value.attendance !== 'no')
    || !('guests' in value) || typeof value.guests !== 'number') {
    return Response.json({ error: 'Bạn vui lòng nhập đầy đủ thông tin xác nhận.' }, { status: 400 });
  }

  const id = value.id;
  const name = value.name.trim();
  const relation = value.relation.trim();
  const attendance: Attendance = value.attendance;
  const guests = attendance === 'yes' ? value.guests : 0;
  if (!name || name.length > 60 || relation.length > 60 || !Number.isInteger(guests)
    || (attendance === 'yes' && (guests < 1 || guests > 20))) {
    return Response.json({ error: 'Bạn vui lòng kiểm tra tên và số lượng người tham dự.' }, { status: 400 });
  }

  try {
    const response = { name, relation, attendance, guests };
    await weddingDatabase().collection<RSVPDocument>('rsvps').updateOne(
      { _id: id },
      { $set: { ...response, updatedAt: new Date() } },
      { upsert: true },
    );
    return Response.json({ id, ...response });
  } catch (error) {
    console.error('Unable to save wedding RSVP', error instanceof Error ? error.name : 'Unknown error');
    return Response.json({ error: 'Chưa gửi được xác nhận. Bạn thử lại sau nhé.' }, { status: 503 });
  }
}
