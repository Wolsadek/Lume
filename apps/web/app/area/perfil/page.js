'use client';

import { useRouter } from 'next/navigation';
import SiteHeader from '../../components/site-header';
import PrivateGuard from '../../components/private-guard';
import ProfileForm from '../../components/profile-form';

export default function ProfilePage(){const router=useRouter();return <><SiteHeader/><PrivateGuard><main className="private-page wrap"><a className="back-link" href="/area">← Minha área</a><p className="eyebrow">UM POUQUINHO SOBRE VOCÊ <span>✳</span></p><h1>O que você quer descobrir?</h1><p className="private-lead">Escolha o que faz sentido agora. Você pode mudar depois.</p><ProfileForm onSaved={()=>router.push('/area')}/></main></PrivateGuard></>}
