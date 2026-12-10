/** Runs inline in <head>. Unknown stored values are ignored. */
export const preferencesScript = `(()=>{const d=document.documentElement.dataset,r=(k,o)=>{try{const v=localStorage.getItem('lt:'+k);return o.includes(v)?v:o[0]}catch{return o[0]}};d.theme=r('theme',['dark','light']);d.code=r('code',['python','typescript','both','java']);d.list=r('list',['neetcode150','neetcode250','blind75'])})()`;
