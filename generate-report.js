/**
 * Generate Email Report
 * Builds a branded HTML email report summarizing partner health status.
 */

var d=$input.first().json,s=d.summary,P=d.partners,T=d.triage;
var ts=new Date(d.run_timestamp).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit'});
var K=Math.round(s.estimated_weekly_revenue_at_risk_usd/1e3);

/* ── AppsFlyer brand tokens ── */
var AF_VIOLET='#220D4E';
var AF_VIOLET2='#2D1463';
var AF_TEAL='#00C2FF';
var AF_TEAL2='#00A8E0';
var AF_GREEN='#00C48C';
var AF_YELLOW='#FFB800';
var AF_RED='#FF4D4D';
var AF_GRAY='#F5F7FA';
var AF_BORDER='#E8EDF5';
var AF_TEXT='#1A1F36';
var AF_MUTED='#8492A6';

function scoreColor(v){return v>=85?AF_GREEN:v>=70?AF_YELLOW:AF_RED}
function scoreBg(v){return v>=85?'#E8FDF5':v>=70?'#FFF8E6':'#FFF0F0'}
function statusBadge(v){
  if(v==='GREEN')return '<span style="display:inline-block;padding:2px 9px;border-radius:20px;font-size:10px;font-weight:700;letter-spacing:.04em;background:#E8FDF5;color:#00C48C;border:1px solid #B3F0DC;">HEALTHY</span>';
  if(v==='YELLOW')return '<span style="display:inline-block;padding:2px 9px;border-radius:20px;font-size:10px;font-weight:700;letter-spacing:.04em;background:#FFF8E6;color:#FFB800;border:1px solid #FFE08A;">DEGRADING</span>';
  return '<span style="display:inline-block;padding:2px 9px;border-radius:20px;font-size:10px;font-weight:700;letter-spacing:.04em;background:#FFF0F0;color:#FF4D4D;border:1px solid #FFB3B3;">CRITICAL</span>';
}
function trendHtml(t){
  if(t.indexOf('improv')>-1) return '<span style="color:'+AF_GREEN+';font-size:11px;font-weight:600;">&#x2B06; Improving</span>';
  if(t.indexOf('critic')>-1) return '<span style="color:'+AF_RED+';font-size:11px;font-weight:600;">&#x2B07;&#x2B07; Critical</span>';
  if(t.indexOf('rapid')>-1) return '<span style="color:'+AF_RED+';font-size:11px;font-weight:600;">&#x2B07; Rapid drop</span>';
  if(t.indexOf('slow')>-1) return '<span style="color:'+AF_YELLOW+';font-size:11px;font-weight:600;">&#x2198; Slowly down</span>';
  if(t.indexOf('steady')>-1) return '<span style="color:'+AF_YELLOW+';font-size:11px;font-weight:600;">&#x2198; Steady drop</span>';
  return '<span style="color:'+AF_MUTED+';font-size:11px;">&#x2192; Stable</span>';
}
function sevColor(v){return v==='CRITICAL'?AF_RED:v==='HIGH'?'#FF7A00':AF_YELLOW}
function sevBg(v){return v==='CRITICAL'?'#FFF0F0':v==='HIGH'?'#FFF4EC':'#FFF8E6'}
function tierDot(t){return t===1?'<span style="background:'+AF_TEAL+';color:#fff;font-size:9px;font-weight:900;padding:1px 5px;border-radius:4px;margin-right:4px;">T1</span>':t===2?'<span style="background:#7C5CBF;color:#fff;font-size:9px;font-weight:900;padding:1px 5px;border-radius:4px;margin-right:4px;">T2</span>':'<span style="background:'+AF_MUTED+';color:#fff;font-size:9px;font-weight:900;padding:1px 5px;border-radius:4px;margin-right:4px;">T3</span>';}

/* ── Score spark bar ── */
function scoreBar(v){
  var c=scoreColor(v);
  return '<table cellpadding="0" cellspacing="0" style="display:inline-table;vertical-align:middle;"><tr>'+
    '<td><div style="width:52px;height:5px;background:'+AF_BORDER+';border-radius:3px;overflow:hidden;">'+
    '<div style="width:'+Math.min(100,v)+'%;height:100%;background:'+c+';border-radius:3px;"></div></div></td>'+
    '<td style="padding-left:6px;font-size:12px;font-weight:800;color:'+c+';">'+v+'</td></tr></table>';
}

/* ── Mini metric pill ── */
function metric(label,val,unit){
  return '<td style="text-align:center;padding:0 8px;border-right:1px solid '+AF_BORDER+';">'+
    '<div style="font-size:10px;color:'+AF_MUTED+';margin-bottom:2px;white-space:nowrap;">'+label+'</div>'+
    '<div style="font-size:12px;font-weight:700;color:'+AF_TEXT+';">'+val+(unit?'<span style="font-size:9px;color:'+AF_MUTED+';">'+unit+'</span>':'')+'</div></td>';
}

/* ── Partner rows ── */
var pR='';
for(var i=0;i<P.length;i++){
  var p=P[i];
  var cw=p.current_week||{};
  var dr=cw.postback_delivery_rate?Math.round(cw.postback_delivery_rate*100)+'%':'—';
  var fr=cw.fraud_rate?Math.round(cw.fraud_rate*100)+'%':'—';
  var lat=cw.avg_latency_ms?cw.avg_latency_ms+'ms':'—';
  var rowBg=i%2===0?'#fff':AF_GRAY;
  pR+='<tr style="background:'+rowBg+';border-bottom:1px solid '+AF_BORDER+';">'+
    '<td style="padding:10px 14px;vertical-align:middle;">'+
      tierDot(p.tier)+
      '<span style="font-size:12px;font-weight:700;color:'+AF_TEXT+';">'+p.partner_name+'</span><br/>'+
      '<span style="font-size:10px;color:'+AF_MUTED+';">'+p.partner_type+'</span>'+
    '</td>'+
    '<td style="padding:10px 10px;vertical-align:middle;text-align:center;">'+scoreBar(p.score)+'</td>'+
    '<td style="padding:10px 10px;vertical-align:middle;text-align:center;">'+statusBadge(p.status)+'</td>'+
    '<td style="padding:10px 10px;vertical-align:middle;">'+trendHtml(p.trend)+'</td>'+
    '<td style="padding:10px 10px;vertical-align:middle;text-align:center;font-size:11px;font-weight:600;color:'+AF_TEXT+';">'+dr+'</td>'+
    '<td style="padding:10px 10px;vertical-align:middle;text-align:center;font-size:11px;font-weight:600;color:'+(fr!=='—'&&parseInt(fr)>8?AF_RED:AF_TEXT)+';">'+fr+'</td>'+
    '<td style="padding:10px 14px;vertical-align:middle;text-align:center;font-size:11px;font-weight:600;color:'+(lat!=='—'&&parseInt(lat)>500?AF_RED:AF_TEXT)+';">'+lat+'</td>'+
    '</tr>';
}

/* ── Triage cards ── */
var tR='';
for(var j=0;j<T.length;j++){
  var ti=T[j];
  var sc=sevColor(ti.severity);
  var sb=sevBg(ti.severity);
  var steps='';
  if(Array.isArray(ti.next_steps)){
    for(var k=0;k<Math.min(ti.next_steps.length,4);k++){
      steps+='<tr><td style="padding:2px 0 2px 0;vertical-align:top;width:14px;">'+
        '<span style="display:inline-block;width:5px;height:5px;border-radius:50%;background:'+sc+';margin-top:4px;"></span></td>'+
        '<td style="padding:2px 0 2px 6px;font-size:10px;color:#4A5568;line-height:1.4;">'+ti.next_steps[k]+'</td></tr>';
    }
  }
  tR+='<tr><td style="padding:0 0 10px 0;">'+
    '<div style="background:#fff;border-radius:6px;border:1px solid '+AF_BORDER+';overflow:hidden;">'+
    /* priority stripe */
    '<div style="background:'+sc+';height:3px;"></div>'+
    '<div style="padding:12px 16px;">'+
    /* header row */
    '<table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:8px;"><tr>'+
    '<td>'+
      '<span style="background:'+AF_VIOLET+';color:'+AF_TEAL+';font-size:9px;font-weight:900;padding:2px 7px;border-radius:3px;margin-right:6px;letter-spacing:.04em;">P'+ti.priority+'</span>'+
      '<span style="background:'+sb+';color:'+sc+';font-size:9px;font-weight:800;padding:2px 7px;border-radius:3px;border:1px solid '+sc+'44;margin-right:8px;letter-spacing:.04em;">'+ti.severity+'</span>'+
      '<span style="font-size:13px;font-weight:800;color:'+AF_TEXT+';">'+ti.affected_partner+'</span>'+
    '</td>'+
    '<td align="right"><span style="font-size:10px;color:'+AF_MUTED+';background:'+AF_GRAY+';padding:2px 7px;border-radius:3px;">'+ti.affected_platform+'</span></td>'+
    '</tr></table>'+
    /* symptom / cause / impact */
    '<table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:8px;"><tr>'+
    '<td width="33%" style="vertical-align:top;padding-right:8px;">'+
      '<div style="font-size:9px;font-weight:700;color:'+AF_MUTED+';text-transform:uppercase;letter-spacing:.06em;margin-bottom:3px;">Symptom</div>'+
      '<div style="font-size:10px;color:#4A5568;line-height:1.4;">'+ti.main_symptom+'</div>'+
    '</td>'+
    '<td width="33%" style="vertical-align:top;padding-right:8px;border-left:1px solid '+AF_BORDER+';padding-left:8px;">'+
      '<div style="font-size:9px;font-weight:700;color:'+AF_MUTED+';text-transform:uppercase;letter-spacing:.06em;margin-bottom:3px;">Root Cause</div>'+
      '<div style="font-size:10px;color:#4A5568;line-height:1.4;">'+ti.likely_root_cause.substring(0,120)+(ti.likely_root_cause.length>120?'…':'')+'</div>'+
    '</td>'+
    '<td width="34%" style="vertical-align:top;border-left:1px solid '+AF_BORDER+';padding-left:8px;">'+
      '<div style="font-size:9px;font-weight:700;color:'+AF_MUTED+';text-transform:uppercase;letter-spacing:.06em;margin-bottom:3px;">Business Impact</div>'+
      '<div style="font-size:10px;color:#4A5568;line-height:1.4;">'+ti.business_impact.substring(0,100)+(ti.business_impact.length>100?'…':'')+'</div>'+
    '</td>'+
    '</tr></table>'+
    /* next steps */
    '<div style="background:'+AF_GRAY+';border-radius:4px;padding:8px 10px;">'+
    '<div style="font-size:9px;font-weight:700;color:'+AF_MUTED+';text-transform:uppercase;letter-spacing:.06em;margin-bottom:5px;">Next Steps</div>'+
    '<table cellpadding="0" cellspacing="0" width="100%">'+steps+'</table></div>'+
    /* owner */
    '<div style="margin-top:8px;font-size:10px;color:'+AF_MUTED+';">&#128100; <b>Owner:</b> '+ti.recommended_owner+'</div>'+
    '</div></div></td></tr>';
}

/* ── KPI card helper ── */
function kpiCard(value,label,color,borderColor){
  return '<td style="width:20%;padding:0 6px 0 0;vertical-align:top;">'+
    '<div style="background:#fff;border-radius:6px;border:1px solid '+AF_BORDER+';border-top:3px solid '+borderColor+';padding:14px 12px;text-align:center;">'+
    '<div style="font-size:30px;font-weight:900;color:'+color+';line-height:1;">'+value+'</div>'+
    '<div style="font-size:9px;color:'+AF_MUTED+';text-transform:uppercase;letter-spacing:.08em;margin-top:5px;">'+label+'</div>'+
    '</div></td>';
}

/* ── Score history mini-bar for top partners ── */
function histBar(history){
  if(!history||!history.length)return '';
  var out='<table cellpadding="0" cellspacing="0"><tr>';
  for(var x=0;x<history.length;x++){
    var h=history[x];
    var c=scoreColor(h);
    out+='<td style="padding:0 1px;vertical-align:bottom;">'+
      '<div style="width:4px;height:'+(h/2)+'px;max-height:50px;background:'+c+';border-radius:1px 1px 0 0;opacity:.7;"></div>'+
      '</td>';
  }
  return out+'</tr></table>';
}

/* ══════════════════════════════════════════════
   FULL EMAIL
═══════════════════════════════════════════════ */
var html='<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width"/></head>'+
'<body style="margin:0;padding:0;background:'+AF_GRAY+';font-family:\'Helvetica Neue\',Arial,sans-serif;-webkit-font-smoothing:antialiased;">'+
'<div style="max-width:720px;margin:0 auto;padding:20px 12px;">'+

/* ── HEADER ── */
'<div style="background:linear-gradient(135deg,'+AF_VIOLET+' 0%,'+AF_VIOLET2+' 50%,#1A3A6E 100%);border-radius:8px 8px 0 0;padding:0;">'+
  /* top bar */
  '<div style="padding:14px 22px 0 22px;">'+
  '<table width="100%" cellpadding="0" cellspacing="0"><tr>'+
  '<td>'+
    '<span style="font-size:20px;font-weight:900;letter-spacing:-.02em;">'+
      '<span style="color:'+AF_GREEN+';">Apps</span><span style="color:'+AF_TEAL+';">Flyer</span>'+
    '</span>'+
    '<span style="color:rgba(255,255,255,.3);margin:0 8px;">|</span>'+
    '<span style="color:rgba(255,255,255,.85);font-size:13px;font-weight:600;">Product Partnerships</span>'+
  '</td>'+
  '<td align="right">'+
    '<span style="background:rgba(0,194,255,.15);border:1px solid rgba(0,194,255,.3);color:'+AF_TEAL+';font-size:9px;font-weight:700;padding:3px 10px;border-radius:20px;letter-spacing:.04em;">AUTOMATED REPORT</span>'+
  '</td>'+
  '</tr></table></div>'+
  /* title band */
  '<div style="padding:16px 22px 20px 22px;">'+
  '<h1 style="margin:0;font-size:22px;font-weight:900;color:#fff;letter-spacing:-.03em;">Partner Signal Quality Cockpit</h1>'+
  '<p style="margin:5px 0 0;font-size:11px;color:rgba(255,255,255,.5);">&#128337; Generated '+ts+' &nbsp;&#183;&nbsp; &#129302; Powered by Groq llama-3.3-70b</p>'+
  '</div>'+
  /* teal accent stripe */
  '<div style="height:3px;background:linear-gradient(90deg,'+AF_TEAL+','+AF_GREEN+',transparent);"></div>'+
'</div>'+

/* ── KPI ROW ── */
'<div style="background:'+AF_GRAY+';padding:14px 0;">'+
'<table width="100%" cellpadding="0" cellspacing="0"><tr>'+
kpiCard(s.total_partners,'Partners Monitored',AF_VIOLET,AF_TEAL)+
kpiCard(s.healthy,'&#9679; Healthy',AF_GREEN,AF_GREEN)+
kpiCard(s.degrading,'&#9650; Degrading',AF_YELLOW,AF_YELLOW)+
kpiCard(s.critical,'&#9650; Critical',AF_RED,AF_RED)+
'<td style="width:20%;padding:0;vertical-align:top;">'+
  '<div style="background:'+AF_VIOLET+';border-radius:6px;padding:14px 12px;text-align:center;">'+
  '<div style="font-size:22px;font-weight:900;color:'+AF_TEAL+';line-height:1;">$'+K+'K</div>'+
  '<div style="font-size:9px;color:rgba(255,255,255,.5);text-transform:uppercase;letter-spacing:.08em;margin-top:5px;">Revenue at Risk/wk</div>'+
  '</div></td>'+
'</tr></table></div>'+

/* ── PARTNER HEALTH TABLE ── */
'<div style="background:#fff;border-radius:6px;border:1px solid '+AF_BORDER+';overflow:hidden;margin-bottom:16px;">'+
/* section header */
'<div style="background:'+AF_VIOLET+';padding:10px 16px;">'+
  '<table width="100%" cellpadding="0" cellspacing="0"><tr>'+
  '<td><span style="font-size:12px;font-weight:800;color:#fff;letter-spacing:.02em;">&#128202; Portfolio Health Overview</span></td>'+
  '<td align="right"><span style="font-size:10px;color:rgba(255,255,255,.5);">'+P.length+' partners &nbsp;&#183;&nbsp; week of '+ts+'</span></td>'+
  '</tr></table>'+
'</div>'+
/* table header */
'<table width="100%" cellpadding="0" cellspacing="0">'+
'<tr style="background:'+AF_GRAY+';border-bottom:2px solid '+AF_BORDER+';">'+
  '<th style="padding:8px 14px;text-align:left;font-size:9px;color:'+AF_MUTED+';text-transform:uppercase;font-weight:700;letter-spacing:.06em;width:24%;">Partner</th>'+
  '<th style="padding:8px 10px;text-align:center;font-size:9px;color:'+AF_MUTED+';text-transform:uppercase;font-weight:700;letter-spacing:.06em;width:14%;">Score</th>'+
  '<th style="padding:8px 10px;text-align:center;font-size:9px;color:'+AF_MUTED+';text-transform:uppercase;font-weight:700;letter-spacing:.06em;width:13%;">Status</th>'+
  '<th style="padding:8px 10px;text-align:left;font-size:9px;color:'+AF_MUTED+';text-transform:uppercase;font-weight:700;letter-spacing:.06em;width:14%;">Trend</th>'+
  '<th style="padding:8px 10px;text-align:center;font-size:9px;color:'+AF_MUTED+';text-transform:uppercase;font-weight:700;letter-spacing:.06em;width:11%;">Delivery</th>'+
  '<th style="padding:8px 10px;text-align:center;font-size:9px;color:'+AF_MUTED+';text-transform:uppercase;font-weight:700;letter-spacing:.06em;width:11%;">Fraud</th>'+
  '<th style="padding:8px 14px;text-align:center;font-size:9px;color:'+AF_MUTED+';text-transform:uppercase;font-weight:700;letter-spacing:.06em;width:13%;">Latency</th>'+
'</tr>'+
pR+
'</table></div>'+

/* ── AI TRIAGE QUEUE ── */
'<div style="margin-bottom:16px;">'+
'<div style="background:'+AF_VIOLET+';border-radius:6px 6px 0 0;padding:10px 16px;">'+
  '<table width="100%" cellpadding="0" cellspacing="0"><tr>'+
  '<td><span style="font-size:12px;font-weight:800;color:#fff;letter-spacing:.02em;">&#128680; AI Triage Queue</span></td>'+
  '<td align="right"><span style="background:rgba(0,194,255,.2);color:'+AF_TEAL+';font-size:9px;font-weight:700;padding:2px 8px;border-radius:10px;border:1px solid rgba(0,194,255,.3);">'+T.length+' issues flagged</span></td>'+
  '</tr></table>'+
'</div>'+
'<div style="background:'+AF_GRAY+';padding:10px;border:1px solid '+AF_BORDER+';border-top:none;border-radius:0 0 6px 6px;">'+
'<table width="100%" cellpadding="0" cellspacing="0">'+tR+'</table>'+
'</div></div>'+

/* ── FOOTER ── */
'<div style="background:'+AF_VIOLET+';border-radius:0 0 8px 8px;padding:14px 22px;text-align:center;">'+
'<p style="margin:0;font-size:11px;">'+
  '<span style="color:'+AF_GREEN+';font-weight:900;">Apps</span><span style="color:'+AF_TEAL+';font-weight:900;">Flyer</span>'+
  '<span style="color:rgba(255,255,255,.4);margin:0 6px;">|</span>'+
  '<span style="color:rgba(255,255,255,.6);">Product Partnerships</span>'+
  '<span style="color:rgba(255,255,255,.3);margin:0 6px;">&#183;</span>'+
  '<span style="color:rgba(255,255,255,.6);">Partner Signal Quality Cockpit</span>'+
'</p>'+
'<p style="margin:6px 0 0;font-size:9px;color:rgba(255,255,255,.3);">'+
  'Avg portfolio score: <b style="color:rgba(255,255,255,.6);">'+s.avg_score+'/100</b>'+
  ' &nbsp;&#183;&nbsp; '+s.partners_flagged+' partners flagged'+
  ' &nbsp;&#183;&nbsp; '+ts+
'</p>'+
'</div>'+

'</div></body></html>';

var subj='[AppsFlyer] Partner Signal Report — '+s.critical+' Critical, '+s.degrading+' Degrading · '+ts;
return [{json:{emailHtml:html,emailSubject:subj}}];
