'use client';

import SiteHeader from '../../components/site-header';
import PrivateGuard from '../../components/private-guard';
import Tracking from '../../tracking';

export default function TrackingPage(){return <><SiteHeader/><PrivateGuard><main className="private-page tracking-page"><div className="wrap"><a className="back-link" href="/area">← Minha área</a></div><Tracking user={{id:true}}/></main></PrivateGuard></>}
