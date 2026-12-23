const k=require('katex');const fs=require('fs');
const M={'\\entonces':'\\Longrightarrow','\\sii':'\\Longleftrightarrow','\\y':'\\wedge','\\ou':'\\vee','\\no':'\\neg','\\grado':'^{\\circ}','\\seg':'\\overline{#1}','\\recta':'\\overleftrightarrow{#1}','\\rayo':'\\overrightarrow{#1}','\\ang':'\\angle ','\\tri':'\\triangle ','\\med':'m','\\paralelo':'\\parallel','\\semejante':'\\sim','\\area':'\\mathcal{A}','\\norma':'\\left\\|#1\\right\\|','\\abs':'\\left|#1\\right|','\\vv':'\\vec{#1}','\\VV':'\\overrightarrow{#1}','\\cero':'\\vec{0}','\\N':'\\mathbb{N}','\\Z':'\\mathbb{Z}','\\Q':'\\mathbb{Q}','\\R':'\\mathbb{R}','\\sen':'\\operatorname{sen}'};
const L=JSON.parse(fs.readFileSync(process.argv[2]));const o={};
for(const t of L){o[t]=k.renderToString(t,{macros:{...M},throwOnError:true,strict:false})}
fs.writeFileSync(process.argv[3],JSON.stringify(o));
