import {assets} from '../assets/trust/editor-data.mjs';
import {renderBadge,rasterSize} from './trust-asset-model.mjs';
const translations = {
 'pt-BR': ['Cartões de crédito aceitos','Cartões de débito aceitos','Carteiras digitais aceitas','Transferência bancária aceita','Pagamentos instantâneos','Pagamento seguro','Conexão criptografada','Autenticação em dois fatores','Política de privacidade','Política de segurança','Informações de conformidade','Declaração de acessibilidade','Política de reembolso','Garantia de reembolso','Reembolso em 30 dias','Garantia de satisfação','Devoluções fáceis','Cancele a qualquer momento','Teste gratuito','Frete grátis','Entrega rastreada','Atendimento ao cliente','Atendimento 24 horas','Informações sobre garantia'],
 es: ['Se aceptan tarjetas de crédito','Se aceptan tarjetas de débito','Se aceptan billeteras digitales','Se acepta transferencia bancaria','Pagos instantáneos','Pago seguro','Conexión cifrada','Autenticación de dos factores','Política de privacidad','Política de seguridad','Información de cumplimiento','Declaración de accesibilidad','Política de reembolso','Garantía de devolución','Reembolso en 30 días','Garantía de satisfacción','Devoluciones fáciles','Cancela en cualquier momento','Prueba gratuita','Envío gratis','Entrega con seguimiento','Atención al cliente','Atención 24/7','Información de garantía'],
 fr: ['Cartes de crédit acceptées','Cartes de débit acceptées','Portefeuilles numériques acceptés','Virement bancaire accepté','Paiements instantanés','Paiement sécurisé','Connexion chiffrée','Authentification à deux facteurs','Politique de confidentialité','Politique de sécurité','Informations de conformité','Déclaration d’accessibilité','Politique de remboursement','Garantie de remboursement','Remboursement sous 30 jours','Garantie de satisfaction','Retours faciles','Annulez à tout moment','Essai gratuit','Livraison gratuite','Livraison suivie','Service client','Assistance 24 h/24','Informations de garantie'],
 de: ['Kreditkarten akzeptiert','Debitkarten akzeptiert','Digitale Geldbörsen akzeptiert','Banküberweisung akzeptiert','Sofortzahlungen','Sicherer Checkout','Verschlüsselte Verbindung','Zwei-Faktor-Authentifizierung','Datenschutzerklärung','Sicherheitsrichtlinie','Compliance-Informationen','Erklärung zur Barrierefreiheit','Erstattungsrichtlinie','Geld-zurück-Garantie','30 Tage Rückerstattung','Zufriedenheitsgarantie','Einfache Rückgabe','Jederzeit kündbar','Kostenlose Testphase','Kostenloser Versand','Sendungsverfolgung','Kundendienst','Rund-um-die-Uhr-Support','Garantieinformationen']
};
const originalIds=["credit-card", "debit-card", "digital-wallet", "bank-transfer", "instant-payment", "secure-checkout", "encrypted-connection", "two-factor", "privacy-policy", "security-policy", "compliance-information", "accessibility-statement", "refund-policy", "money-back", "30-day-refund", "satisfaction", "easy-returns", "cancel-anytime", "free-trial", "free-shipping", "tracked-delivery", "customer-support", "24-hour-support", "warranty"];
const extraTranslations={
  "pt-BR": {
    "verified-purchase": "Compra verificada",
    "seller-verification": "Verificação de vendedores",
    "buyer-protection": "Proteção ao comprador",
    "customer-reviews": "Avaliações de clientes",
    "api-available": "API disponível",
    "sso-available": "SSO disponível",
    "data-export": "Exportação de dados",
    "webhooks-available": "Webhooks disponíveis",
    "dpa-available": "DPA disponível",
    "subprocessor-list": "Lista de subprocessadores",
    "data-deletion": "Exclusão de dados",
    "security-documentation": "Documentação de segurança"
  },
  "es": {
    "verified-purchase": "Compra verificada",
    "seller-verification": "Verificación de vendedores",
    "buyer-protection": "Protección al comprador",
    "customer-reviews": "Reseñas de clientes",
    "api-available": "API disponible",
    "sso-available": "SSO disponible",
    "data-export": "Exportación de datos",
    "webhooks-available": "Webhooks disponibles",
    "dpa-available": "DPA disponible",
    "subprocessor-list": "Lista de subencargados",
    "data-deletion": "Eliminación de datos",
    "security-documentation": "Documentación de seguridad"
  },
  "fr": {
    "verified-purchase": "Achat vérifié",
    "seller-verification": "Vérification des vendeurs",
    "buyer-protection": "Protection des acheteurs",
    "customer-reviews": "Avis clients",
    "api-available": "API disponible",
    "sso-available": "SSO disponible",
    "data-export": "Exportation des données",
    "webhooks-available": "Webhooks disponibles",
    "dpa-available": "DPA disponible",
    "subprocessor-list": "Liste des sous-traitants",
    "data-deletion": "Suppression des données",
    "security-documentation": "Documentation de sécurité"
  },
  "de": {
    "verified-purchase": "Verifizierter Kauf",
    "seller-verification": "Verkäuferprüfung",
    "buyer-protection": "Käuferschutz",
    "customer-reviews": "Kundenbewertungen",
    "api-available": "API verfügbar",
    "sso-available": "SSO verfügbar",
    "data-export": "Datenexport",
    "webhooks-available": "Webhooks verfügbar",
    "dpa-available": "AVV verfügbar",
    "subprocessor-list": "Unterauftragsverarbeiter",
    "data-deletion": "Datenlöschung",
    "security-documentation": "Sicherheitsdokumentation"
  }
};
const index=new Map(assets.map((a,i)=>[a.id,i]));
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const titles={en:['Payment and service information','Shop with confidence','Payment and service details'], 'pt-BR':['Informações de pagamento e serviço','Compre com confiança','Detalhes de pagamento e serviço'],es:['Información de pago y servicio','Compra con confianza','Detalles de pago y servicio'],fr:['Informations de paiement et de service','Achetez en confiance','Détails de paiement et de service'],de:['Zahlungs- und Serviceinformationen','Sicher einkaufen','Zahlungs- und Servicedetails']};
export const presets=Object.freeze({
 checkout:['credit-card','secure-checkout','refund-policy'],
 pricing:['free-trial','cancel-anytime','customer-support'],
 footer:['privacy-policy','customer-support','warranty']
});
export function localizedLabel(id,locale='en'){
 const i=index.get(id);
 if(i===undefined||!Object.hasOwn(titles,locale)) throw Error('Unsupported template or language');
 if(locale==='en')return assets[i].label;
 const label=extraTranslations[locale][id]??translations[locale][originalIds.indexOf(id)];
 if(typeof label!=='string')throw Error('Missing localized label');
 return label;
}
function validate(s) {
 if(!s||typeof s!=='object'||Object.keys(s).sort().join(',')!=='ids,layout,locale,shape,theme'||!Array.isArray(s.ids)||!s.ids.length||s.ids.length>assets.length||new Set(s.ids).size!==s.ids.length||s.ids.some(id=>!index.has(id))||!Object.hasOwn(titles,s.locale)||!['light','dark','mono'].includes(s.theme)||!['bar','circle','shield','ribbon'].includes(s.shape)||!Object.hasOwn(presets,s.layout)) throw Error('Invalid collection');
 return {ids:[...s.ids],locale:s.locale,theme:s.theme,shape:s.shape,layout:s.layout};
}
export const serializeCollection=s=>JSON.stringify(validate(s),null,2)+'\n';
export function parseCollection(raw){if(typeof raw!=='string'||raw.length>8192)throw Error('Invalid collection size');return validate(JSON.parse(raw));}
function badge(s,id){return renderBadge({id,label:localizedLabel(id,s.locale),shape:s.shape,theme:s.theme});}
export function renderSprite(selection){
 const s=validate(selection);
 const symbols=s.ids.map(id=>{
  const svg=badge(s,id), body=svg.slice(svg.indexOf('>')+1,svg.lastIndexOf('</svg>'));
  return '<symbol id="syn-trust-'+id+'" viewBox="0 0 '+(s.shape==='bar'?'264 48':'200 200')+'">'+body+'</symbol>';
 });
 return '<svg xmlns="http://www.w3.org/2000/svg">'+symbols.join('')+'</svg>';
}
export function renderSection(selection){
 const s=validate(selection), [w,h]=s.shape==='bar'?[264,48]:[200,200];
 const title=titles[s.locale][['checkout','pricing','footer'].indexOf(s.layout)];
 const palette=s.theme==='dark'?'background:#0f172a;color:#f8fafc':'background:#fff;color:#111827';
 const style=s.layout==='pricing'?'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:12px':'display:flex;flex-wrap:wrap;align-items:center;gap:12px';
 return '<section lang="'+s.locale+'" aria-label="'+esc(title)+'" style="padding:16px;'+palette+'"><h2 style="font:600 1.125rem system-ui,sans-serif">'+esc(title)+'</h2><div style="'+style+'">'+s.ids.map(id=>'<img src="assets/'+id+'.svg" alt="'+esc(localizedLabel(id,s.locale))+'" width="'+w+'" height="'+h+'" style="max-width:100%;height:auto">').join('')+'</div></section>';
}
export function collectionEntries(selection){
 const s=validate(selection);
 return [...s.ids.map(id=>({name:'assets/'+id+'.svg',content:badge(s,id)})),
 {name:'sprite.svg',content:renderSprite(s)},
 {name:'index.html',content:'<!doctype html><html lang="'+s.locale+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Syntyr trust section</title></head><body>'+renderSection(s)+'</body></html>'},
 {name:'collection.json',content:serializeCollection(s)},
 {name:'README.txt',content:'Original Syntyr MIT templates. Not independent attestations. Confirm all claims and policy conditions before use. Translations are label presets, not legal advice.\n'+s.ids.map(id=>localizedLabel(id,s.locale)+': '+assets[index.get(id)].condition).join('\n')}];
}

export function renderReactCollection(selection,{typescript=false}={}){
 const s=validate(selection),[width,height]=s.shape==='bar'?[264,48]:[200,200];
 const title=titles[s.locale][['checkout','pricing','footer'].indexOf(s.layout)];
 const sectionStyle={padding:16,background:s.theme==='dark'?'#0f172a':'#fff',color:s.theme==='dark'?'#f8fafc':'#111827'};
 const layoutStyle=s.layout==='pricing'?{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,180px),1fr))',gap:12}:{display:'flex',flexWrap:'wrap',alignItems:'center',gap:12};
 const expr=v=>'{'+JSON.stringify(v)+'}';
 const rows=s.ids.map(id=>'      <img src='+expr('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(badge(s,id)))+' alt='+expr(localizedLabel(id,s.locale))+' width={'+width+'} height={'+height+'} style='+expr({maxWidth:'100%',height:'auto'})+' />');
 return [
  '// Original Syntyr trust templates; verify each claim before use.',
  '// Self-contained SVG data URLs require a compatible img-src CSP.',
  ...s.ids.map(id=>'// '+id+': '+assets[index.get(id)].condition),
  'import * as React from "react";',
  'export default function TrustCollection({ className }'+(typescript?': { className?: string }':'')+' = {}) {',
  '  return (',
  '    <section lang='+expr(s.locale)+' aria-label='+expr(title)+' className={className} style='+expr(sectionStyle)+'>',
  '      <h2>'+expr(title)+'</h2>',
  '      <div style='+expr(layoutStyle)+'>',
  ...rows,
  '      </div>',
  '    </section>',
  '  );',
  '}',''
 ].join('\n');
}
export async function rasterCollectionEntries(selection,format,scale,convert){
 const s=validate(selection);
 if(!['png','webp'].includes(format)||typeof convert!=='function')throw Error('Unsupported raster export');
 const [w,h]=rasterSize(...(s.shape==='bar'?[264,48]:[200,200]),scale);
 const entries=[];
 let total=0;
 for(const id of s.ids){
  const bytes=await convert(badge(s,id),format,w,h);
  const valid=bytes instanceof Uint8Array&&(format==='png'?
    [137,80,78,71,13,10,26,10].every((b,i)=>bytes[i]===b):
    bytes.length>=12&&String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP');
  if(!valid)throw Error('Raster encoder returned an unexpected format');
  total+=bytes.byteLength;
  if(total>15*1024*1024)throw Error('Raster collection exceeds size limit; use a smaller scale or selection');
  entries.push({name:'assets/'+id+'.'+format,content:bytes});
 }
 const meta=collectionEntries(s).filter(e=>['collection.json','README.txt'].includes(e.name));
 return [...entries,...meta];
}
