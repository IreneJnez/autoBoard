import { NextRequest, NextResponse } from 'next/server';

function stripJSONP(txt: string) {
  const t = txt.trim();
  const i = Math.min(...[t.indexOf('{'), t.indexOf('[')].filter(n => n >= 0));
  const j = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']'));
  return i >= 0 && j >= 0 ? t.slice(i, j + 1) : t;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const cmd = searchParams.get('cmd'); // models | trims
  const year = searchParams.get('year') ?? '';
  const make = searchParams.get('make') ?? '';
  const model = searchParams.get('model') ?? '';

  const upstream = new URL('https://www.carqueryapi.com/api/0.3/');
  if (cmd === 'models') {
    upstream.searchParams.set('cmd', 'getModels');
    if (year) upstream.searchParams.set('year', year);
    if (make) upstream.searchParams.set('make', make);
  } else if (cmd === 'trims') {
    upstream.searchParams.set('cmd', 'getTrims');
    if (year) upstream.searchParams.set('year', year);
    if (make) upstream.searchParams.set('make', make);
    if (model) upstream.searchParams.set('model', model);
  } else {
    return NextResponse.json({ error: 'bad cmd' }, { status: 400 });
  }

  const res = await fetch(upstream.toString(), { cache: 'no-store' });
  const text = await res.text();
  const json = JSON.parse(stripJSONP(text));

  if (cmd === 'models') {
    const list = (json.Models || []).map((m: any) => ({ model_name: m.model_name }));
    return NextResponse.json(list);
  }
  if (cmd === 'trims') {
    // normaliza info útil
    const list = (json.Trims || []).map((t: any) => ({
      year: t.model_year,
      body: t.model_body,
      doors: t.model_doors,
      seats: t.model_seats,
      fuel: t.model_engine_fuel,
      engine: t.model_engine_type || t.model_engine_cc,
      power_hp: t.model_engine_power_hp,
      transmission: t.model_transmission_type,
      drive: t.model_drive
    }));
    return NextResponse.json(list);
  }

  return NextResponse.json({ error: 'unsupported' }, { status: 400 });
}
