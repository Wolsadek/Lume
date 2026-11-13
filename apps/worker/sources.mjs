export const DEMO_ITEMS = [
 { id:'demo-1', title:'Hackathon Horizonte Aberto — exemplo fictício', organizer:'Comunidade fictícia', url:null, format:'Online', location:'Online', eventStart:'2027-04-10', status:'simulado' },
 { id:'demo-2', title:'Encontro de Tecnologia Aberta — exemplo fictício', organizer:'Instituição fictícia', url:null, format:'Híbrido', location:'Brasil', eventStart:'2027-05-15', status:'simulado' }
];
export function mapHackHQ(rows) {
 if (!Array.isArray(rows)) throw new Error('Formato inesperado da fonte');
 return rows.filter(x => x && x.active === true && x.is_visible !== false && typeof x.id === 'string' && typeof x.title === 'string' && x.id && x.title).map(x => ({ id:x.id, title:x.title, organizer:typeof x.company_name === 'string' ? x.company_name : null, url:safeUrl(x.url), format:typeof x.format === 'string' ? x.format : null, location:Array.isArray(x.locations) ? x.locations.filter(v => typeof v === 'string').join(', ') : null, eventStart:typeof x.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.startDate) ? x.startDate : null, status:typeof x.state === 'string' ? x.state : null }));
}
function safeUrl(value) { try { const u = new URL(value); return ['https:','http:'].includes(u.protocol) ? u.href : null; } catch { return null; } }
export async function collect(source) {
 if (source === 'demo') return DEMO_ITEMS;
 if (source !== 'hackhq') throw new Error('Fonte desconhecida');
 const response = await fetch('https://raw.githubusercontent.com/Hack-HQ/hackhq/main/.github/scripts/listings.json', { signal: AbortSignal.timeout(15000), headers: {'User-Agent':'Lume-academic-prototype'} });
 if (!response.ok) throw new Error(`Fonte retornou HTTP ${response.status}`);
 const body = await response.text();
 if (body.length > 5_000_000) throw new Error('Fonte excedeu limite');
 return mapHackHQ(JSON.parse(body)).slice(0, 2000);
}
