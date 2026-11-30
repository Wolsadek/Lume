import SiteHeader from '../../components/site-header';
import PrivateGuard from '../../components/private-guard';
import ResumeAnalyzer from '../../components/resume-analyzer';

export default function ResumePage(){return <><SiteHeader/><PrivateGuard><main className="private-page wrap"><a className="back-link" href="/area">← Minha área</a><p className="eyebrow">SEU PRÓXIMO PASSO <span>✳</span></p><h1>Um novo olhar para seu currículo.</h1><p className="private-lead">Receba sugestões sobre clareza, estrutura e como apresentar suas experiências.</p><section className="private-card"><ResumeAnalyzer/></section></main></PrivateGuard></>}
