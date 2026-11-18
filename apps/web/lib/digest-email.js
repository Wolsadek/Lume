import nodemailer from 'nodemailer';

const escape = value => String(value || '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export const mailConfigured = () => Boolean(process.env.SMTP_URL && process.env.SMTP_FROM);
export function digestMessage({email,payload}) {
  const jobs = Array.isArray(payload?.jobs) ? payload.jobs : [];
  const list = jobs.map(job => `<li><a href="${escape(job.url)}">${escape(job.title)}</a>${job.company ? ` · ${escape(job.company)}` : ''}</li>`).join('');
  return {from:process.env.SMTP_FROM,to:email,subject:'Lume · vagas para conferir esta semana',text:jobs.map(job => `${job.title}${job.company ? ` · ${job.company}` : ''}\n${job.url || ''}`).join('\n\n') || 'Nenhuma vaga nova combinou com as preferências nesta semana.',html:`<main><h1>Lume</h1><p>Estas vagas foram selecionadas pelos critérios que você configurou. Confirme disponibilidade e elegibilidade no anúncio.</p>${list ? `<ul>${list}</ul>` : '<p>Nenhuma vaga nova combinou com suas preferências nesta semana.</p>'}</main>`};
}
export async function sendDigest(input) {
  if (!mailConfigured()) return {skipped:true};
  const transporter = nodemailer.createTransport(process.env.SMTP_URL);
  const result = await transporter.sendMail(digestMessage(input));
  return {messageId:result.messageId};
}
