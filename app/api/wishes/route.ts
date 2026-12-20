import { weddingDatabase } from '../../lib/mongodb';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type WishDocument = { name: string; message: string };

function getWishes() {
  return weddingDatabase().collection<WishDocument>('wishes');
}

export async function GET(request: Request) {
  try {
    const showAll = new URL(request.url).searchParams.get('all') === '1';
    const documents = await getWishes().find({}).sort({ _id: -1 }).limit(showAll ? 500 : 20).toArray();
    const wishes = documents.map(({ _id, name, message }) => ({ id: _id.toHexString(), name, message }));
    return Response.json(wishes, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Unable to load wedding wishes', error instanceof Error ? error.name : 'Unknown error');
    return Response.json({ error: 'Chưa tải được lời chúc. Bạn thử lại sau nhé.' }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.split(';')[0].trim().match(/^application\/json$/i)) {
    return Response.json({ error: 'Dữ liệu lời chúc chưa đúng định dạng.' }, { status: 415 });
  }

  let payload: unknown;
  const reader = request.body?.getReader();
  try {
    const decoder = new TextDecoder();
    let text = '';
    let bytes = 0;
    while (reader) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > 4096) {
        await reader.cancel();
        return Response.json({ error: 'Lời chúc quá dài.' }, { status: 413 });
      }
      text += decoder.decode(chunk.value, { stream: true });
    }
    payload = JSON.parse(text + decoder.decode());
  } catch {
    return Response.json({ error: 'Dữ liệu lời chúc chưa đúng định dạng.' }, { status: 400 });
  } finally {
    reader?.releaseLock();
  }

  if (!payload || typeof payload !== 'object' || !('name' in payload) || !('message' in payload)
    || typeof payload.name !== 'string' || typeof payload.message !== 'string') {
    return Response.json({ error: 'Bạn vui lòng nhập tên và lời chúc.' }, { status: 400 });
  }

  const name = payload.name.trim();
  const message = payload.message.trim();
  if (!name || !message || name.length > 60 || message.length > 250) {
    return Response.json({ error: 'Tên tối đa 60 ký tự và lời chúc tối đa 250 ký tự.' }, { status: 400 });
  }

  try {
    const result = await getWishes().insertOne({ name, message });
    return Response.json({ id: result.insertedId.toHexString(), name, message }, { status: 201 });
  } catch (error) {
    console.error('Unable to save wedding wish', error instanceof Error ? error.name : 'Unknown error');
    return Response.json({ error: 'Chưa gửi được lời chúc. Bạn thử lại sau nhé.' }, { status: 503 });
  }
}
