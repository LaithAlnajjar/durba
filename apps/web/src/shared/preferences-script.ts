import { preferenceDefaults, preferenceOptions } from './preference-options';
import { SIGNED_IN_COOKIE } from './visitor';

/** Runs inline in <head>, before anything is drawn. Unknown stored values are ignored. */
export const preferencesScript = `(()=>{const d=document.documentElement.dataset,s=${JSON.stringify(preferenceDefaults)},o=${JSON.stringify(preferenceOptions)};for(const k in o){d[k]=s[k];try{const v=localStorage.getItem('lt:'+k);if(o[k].includes(v))d[k]=v}catch{}}if(!document.cookie.includes('${SIGNED_IN_COOKIE}='))d.visitor=''})()`;
