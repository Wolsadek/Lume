import { pool } from '../../../lib/server';
import { sessionUser } from '../../../lib/auth';

export const dynamic = 'force-dynamic';

const haystack = job => `${job.title || ''} ${job.company || ''} ${job.location || ''}`.toLowerCase();
export async function GET(request) {
  try {
    const user = await sessionUser(request);
    if (!user) return Response.json({error:'Entre na sua conta.'}, {status:401});
    const [profileResult, jobsResult, feedbackResult] = await Promise.all([
      pool.query('SELECT preferences FROM user_profiles WHERE user_id=$1',[user.id]),
      pool.query('SELECT * FROM jobs WHERE closed_at IS NULL ORDER BY posted_at DESC NULLS LAST, last_checked_at DESC LIMIT 200'),
      pool.query('SELECT j.title,j.company,f.sentiment FROM job_feedback f JOIN jobs j ON j.id=f.job_id WHERE f.user_id=$1',[user.id])
    ]);
    const profile = profileResult.rows[0]?.preferences || {};
    const targets = Array.isArray(profile.targets) ? profile.targets : [];
    const modes = Array.isArray(profile.jobModes) ? profile.jobModes : [];
    const seniorities = Array.isArray(profile.seniorities) ? profile.seniorities : [];
    const likedCompanies = new Set(feedbackResult.rows.filter(f => f.sentiment === 'liked' && f.company).map(f => f.company.toLowerCase()));
    const disliked = feedbackResult.rows.filter(f => f.sentiment === 'disliked').map(f => `${f.title || ''} ${f.company || ''}`.toLowerCase());
    const recommendations = jobsResult.rows.map(job => {
      let score = 0; const reasons = [];
      const text = haystack(job);
      const matches = targets.filter(target => text.includes(target));
      if (matches.length) { score += Math.min(matches.length, 2) * 5; reasons.push(`combina com: ${matches.join(', ')}`); }
      if (modes.includes(job.work_mode)) { score += 2; reasons.push(`modalidade ${job.work_mode === 'remote' ? 'remota' : job.work_mode === 'hybrid' ? 'híbrida' : 'presencial'}`); }
      if (seniorities.includes(job.seniority)) { score += 2; reasons.push(`nível ${job.seniority === 'intern' ? 'estágio' : 'júnior'}`); }
      if (job.company && likedCompanies.has(job.company.toLowerCase())) { score += 1; reasons.push('empresa parecida com uma que você curtiu'); }
      if (disliked.some(value => value && text.includes(value))) score -= 4;
      return {...job,score,reasons};
    }).filter(job => job.score > 0).sort((a,b) => b.score - a.score || String(b.posted_at || '').localeCompare(String(a.posted_at || ''))).slice(0,12);
    return Response.json({recommendations, configured:Boolean(targets.length || modes.length || seniorities.length)}, {headers:{'Cache-Control':'no-store'}});
  } catch (e) { console.error('recommendations', e.message); return Response.json({error:'Recomendações indisponíveis.'},{status:503}); }
}
