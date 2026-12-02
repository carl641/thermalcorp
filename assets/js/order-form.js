(function(){
"use strict";
const root=document.getElementById("tco-order"); if(!root) return;

// ===== Configuration =====
// Submissions post into the Jotform "Thermal Corporation – Order Intake" form. Field names below are the
// ones Jotform assigned (q<id>_<name>); if you rebuild the Jotform, update them here.
const JOTFORM = {
  formId: "262847783568073",
  fields: {
    ref:"q2_textbox0", company:"q3_textbox1", contact:"q4_textbox2", email:"q5_email3", phone:"q6_textbox4",
    product:"q7_textbox5", specLine:"q8_textbox6", qty:"q9_textbox7", po:"q10_textbox8", needBy:"q11_textbox9",
    shipMethod:"q12_textbox10", carrierAcct:"q13_textbox11", payment:"q14_textbox12", annual:"q15_textbox13",
    shipTo:"q16_textarea14", billTo:"q17_textarea15", attachments:"q18_textbox16", comments:"q19_textarea17",
    orderText:"q20_textarea18", oldPart:"q21_textbox19", specJson:"q22_textarea20"
  }
};
// Optional alternative: a JSON webhook (WordPress REST route, Zapier, etc.). Used instead of Jotform when set.
const ORDER_ENDPOINT = "";
const SALES_EMAIL = "sales@thermalcorp.com";
const DRAFT_KEY = "tc-order-draft-v1";

// ===== Product catalog (from thermalcorporation.com product pages and the quote request forms) =====
const VOLTS = ["120","208","220","230","240","277","380","415","480","Other"];
const voltField = (extra={}) => Object.assign({id:"volts",type:"select",label:"Voltage",req:true,c:4,opts:VOLTS,help:"Nameplate or supply voltage."},extra);

const MICA_CONFIGS = [
  ["One-piece, leads", [["500","500 · Leads w/ overbraid · strap · 1–14\" ID · 1–10\" W"],["514","514 · Leads in stainless hose · strap · 1½–15\" ID · 1–5\" W"],["516","516 · Leads w/ overbraid · strap · 1½–15\" ID · 1–5\" W"],["518","518 · Leads w/ overbraid · flange · 2–14\" ID"],["520","520 · Leads in stainless hose · flange · 2–14\" ID"],["544","544 · Leads in stainless hose, folded ends · 3–14\" ID"],["546","546 · Leads w/ overbraid, folded ends · 3–14\" ID"],["550","550 · Plain leads, no overbraid · strap · 1–14\" ID · ⅝–10\" W"]]],
  ["One-piece, post terminals", [["502","502 · Posts each end · strap · 1½–15\" ID · 1–5\" W"],["506","506 · Posts side by side · strap · 3–14\" ID · 2½–10\" W"],["510","510 · Posts each end · flange · 2–14\" ID"],["512","512 · Posts side by side · flange · 2½–14\" ID"],["528","528 · Posts two-in-line, one end · strap · 3–15\" ID"],["532","532 · Posts each end, folded ends · strap · 3–14\" ID · 1–10\" W"]]],
  ["Two-piece (give watts & volts per half)", [["501","501 · Leads w/ overbraid · strap · 2–28\" ID"],["503","503 · Posts each end of each half · strap · 3–30\" ID"],["507","507 · Posts side by side · strap · 4–28\" ID"],["511","511 · Posts each end of each half · flange · 3–28\" ID"],["513","513 · Posts side by side · flange · 3–28\" ID"],["515","515 · Leads in stainless hose · strap · 3–30\" ID"],["517","517 · Leads w/ overbraid, one end of each half · strap · 3–30\" ID"],["519","519 · Leads w/ overbraid · flange · 3–28\" ID"],["521","521 · Leads in stainless hose · flange · 3–28\" ID"],["529","529 · Posts two-in-line each half · strap · 3–30\" ID"],["533","533 · Posts each end, folded ends · strap · 5–28\" ID"],["545","545 · Leads in stainless hose, folded ends · 4–28\" ID"],["547","547 · Leads w/ overbraid, folded ends · 4–28\" ID"],["551","551 · Plain leads, no overbraid · strap · 2–28\" ID"]]],
  ["Expandable (one piece, bent open to install)", [["534","534 · Posts each end · 3–15\" ID · 1–5\" W"],["536","536 · Leads w/ overbraid, one end · 2½–15\" ID"],["538","538 · Leads in stainless hose, one end · 2½–15\" ID"]]],
  ["Thin (¾–1\" wide)", [["540","540 · Leads in stainless hose, one end · 2–10\" ID"],["542","542 · Leads w/ overbraid, one end · 2–10\" ID"]]],
  ["Other", [["other","Not sure / describe in comments"]]]
];
const MICA_TWO_PIECE = new Set(["501","503","507","511","513","515","517","519","521","529","533","545","547","551"]);
const MICA_LEADS = new Set(["500","501","514","515","516","517","518","519","520","521","536","538","540","542","544","545","546","547","550","551"]);

const CERAMIC_CONFIGS = [
  ["Post terminals", [["602","602 · One-piece · posts · barrel nuts"],["603","603 · Two-piece · posts · barrel nuts"],["604","604 · One-piece · posts · latch & trunnion"],["605","605 · Two-piece · posts · latch & trunnion"],["606","606 · One-piece · posts · clamping tabs"],["607","607 · Two-piece · posts · clamping tabs"]]],
  ["Leads in stainless hose", [["614","614 · One-piece · hose · latch & trunnion"],["615","615 · Two-piece · hose · latch & trunnion"],["620","620 · One-piece · hose · clamping tabs"],["621","621 · Two-piece · hose · clamping tabs"],["624","624 · One-piece · hose · barrel nuts"],["625","625 · Two-piece · hose · barrel nuts"]]],
  ["Leads in stainless braid", [["616","616 · One-piece · braid · latch & trunnion"],["617","617 · Two-piece · braid · latch & trunnion"],["618","618 · One-piece · braid · clamping tabs"],["619","619 · Two-piece · braid · clamping tabs"],["622","622 · One-piece · braid · barrel nuts"],["623","623 · Two-piece · braid · barrel nuts"]]],
  ["Other", [["other","Not sure / describe in comments"]]]
];
const CERAMIC_LEADS = new Set(["614","615","616","617","618","619","620","621","622","623","624","625"]);
const CERAMIC_TWO = /^6(03|05|07|15|17|19|21|23|25)$/;

const STRIP_CONFIGS = [
  ["Post terminals", [["000","000 · Posts on each end · 2½×1 to 47×6\""],["001","001 · Posts each end + mounting slots · 4×1 to 47×6\""],["002","002 · In-line posts, same end · 3×1 to 47×6\""],["003","003 · In-line posts + mounting slots · 4×1 to 47×6\""],["004","004 · Side-by-side posts, same end · 2×2 to 47×6\""],["005","005 · Side-by-side posts + mounting slots · 3½×2 to 47×6\""],["006","006 · Side-by-side posts, folded ends · 2½×3 to 47×10\""]]],
  ["Lead wires", [["013","013 · SS overbraid leads, each end · 2×1 to 47×6\""],["014","014 · Fiberglass leads in SS hose, one end · 3×1½ to 47×6\""],["016","016 · Fiberglass leads in SS braid, one end · 3×1½ to 47×6\""],["018","018 · Fiberglass leads, one end · 3×1½ to 47×6\""],["020","020 · SS overbraid leads, one end · 3×1 to 47×6\""],["022","022 · Fiberglass leads, one end · 3×1 to 47×6\""]]],
  ["Other", [["other","Not sure / describe in comments"]]]
];
const STRIP_LEADS = new Set(["013","014","016","018","020","022"]);

const CART_OD = [
  ["Inch", [["0.25","1/4\" (max 36\" long, 240 V max)"],["0.375","3/8\" (max 60\" long, 240 V max)"],["0.487","0.487\" (240 V max)"],["0.5","1/2\""],["0.625","5/8\""],["0.6875","11/16\""],["0.724","0.724\""],["0.75","3/4\""],["0.875","7/8\""],["1","1\""],["0.994","0.994\" (± .002\")"]]],
  ["Metric", [["mm6.5","6.5 mm"],["mm10","10 mm"],["mm12","12 mm"],["mm12.5","12.5 mm"],["mm14.7","14.7 mm"],["mm15","15 mm"],["mm16","16 mm"],["mm16.5","16.5 mm"],["mm18","18 mm"],["mm18.5","18.5 mm"],["mm20","20 mm"],["mm25","25 mm"]]],
  ["Other", [["other","Other (describe in comments)"]]]
];
const CART_STYLES = [
  ["Straight leads", [["CL","CL · Crimped leads"],["CB","CB · Ceramic bead leads (above 500°F)"],["SL","SL · Swaged leads, internally connected"],["SB","SB · Swaged leads in stainless braid"],["SH","SH · Swaged leads in stainless hose"],["PT","PT · Post terminals (⅝\" and larger, 10-24 studs)"]]],
  ["Mica disc", [["MD","MD · Mica disc, no cover"],["MDB","MDB · Mica disc, stainless braid"],["MDH","MDH · Mica disc, stainless hose"]]],
  ["Teflon leads (480°F max)", [["ST","ST · Teflon leads, no cover"],["STB","STB · Teflon leads, stainless braid"],["STH","STH · Teflon leads, stainless hose"]]],
  ["Right-angle leads", [["NRL","NRL · Right-angle leads, no cover"],["NRB","NRB · Right-angle leads, stainless braid"],["NRH","NRH · Right-angle leads, stainless hose"]]],
  ["Copper elbow", [["CE","CE · Copper elbow, leads"],["CS","CS · Copper elbow, stainless braid"],["CH","CH · Copper elbow, stainless hose"]]]
];

const PRODUCTS = {
  mica:{name:"Mica Band Heater",code:"500 series",meta:"To 900°F · Built to your heater inside diameter · Call for pricing",
    fields:[
      {sub:"Size & configuration"},
      {id:"qty",type:"number",label:"Quantity",req:true,c:3,min:1,step:1,unit:"pcs"},
      {id:"config",type:"select",label:"Configuration",req:true,c:9,groups:MICA_CONFIGS,help:"Number from the catalog or the band heater page. Pick the closest if unsure; we'll confirm."},
      {id:"id",type:"number",label:"Heater inside diameter",req:true,c:4,step:"0.001",min:1,unit:"in",help:"Measure the barrel or nozzle outside diameter. One-piece: 1–15 in; two-piece: 2–30 in; over 30 in: three or more sections. Tolerance ±1/32\"."},
      {id:"width",type:"number",label:"Width",req:true,c:4,step:"0.0625",min:0.625,max:14.5,unit:"in",help:"Tolerance ±1/16\". Over 3\" wide gets more than one strap."},
      {id:"gap",type:"number",label:"Gap",c:4,step:"0.0625",min:0,unit:"in",help:"Standard 5/16\" one-piece, 3/16\" two-piece. Specify only if different."},
      {sub:"Electrical"},
      {id:"watts",type:"number",label:"Wattage",req:true,c:4,min:1,step:1,unit:"W",helpFn:v=>MICA_TWO_PIECE.has(v.config)?"Two-piece: enter watts PER HALF.":"Total watts at design voltage (+5% / −10%)."},
      voltField({helpFn:v=>MICA_TWO_PIECE.has(v.config)?"Two-piece: volts PER HALF.":"Nameplate or supply voltage."}),
      {id:"phase",type:"seg",label:"Power",c:4,opts:[["Single phase","Single phase",true],["3 phase","3 phase"],["Dual voltage","Dual voltage"]]},
      {id:"dualSpec",type:"text",label:"Dual voltage spec",c:12,showIf:v=>v.phase==="Dual voltage",placeholder:"e.g. 240 V series / 120 V parallel",req:true},
      {id:"connection",type:"seg",label:"Electrical connection",req:true,c:12,opts:[["Post terminals","Post terminals"],["Terminal box","Terminal box"],["Ceramic terminal covers","Ceramic terminal covers"],["Leads","Leads"],["European connector","European connector"]]},
      {id:"leadType",type:"select",label:"Lead type",c:4,showIf:v=>v.connection==="Leads"||MICA_LEADS.has(v.config),opts:["Fiberglass (standard)","High-temperature fiberglass","Teflon","Other (comments)"]},
      {id:"leadLen",type:"number",label:"Plain lead length",c:4,showIf:v=>v.connection==="Leads"||MICA_LEADS.has(v.config),min:1,step:1,unit:"in",placeholder:"12",help:"Standard 12\"."},
      {id:"sleeveType",type:"select",label:"Lead protection",c:4,showIf:v=>v.connection==="Leads"||MICA_LEADS.has(v.config),opts:["None","Stainless braid sleeving","Stainless armor / hose","Strain relief spring"]},
      {id:"sleeveLen",type:"number",label:"Sleeving length",c:4,showIf:v=>(v.connection==="Leads"||MICA_LEADS.has(v.config))&&v.sleeveType&&v.sleeveType!=="None",min:1,step:1,unit:"in"},
      {id:"plug",type:"text",label:"Plug type",c:8,showIf:v=>v.connection==="Leads"||MICA_LEADS.has(v.config),placeholder:"Optional: specify plug"},
      {id:"ground",type:"check",label:"Grounding provision (ground terminal or ground wire)",c:12},
      {sub:"Construction & lockup"},
      {id:"holes",type:"check",label:"Thermocouple or clearance holes",c:12},
      {id:"holeDia",type:"number",label:"Hole diameter",c:4,showIf:v=>v.holes,step:"0.0625",min:0.0625,unit:"in",req:true,help:"On the width centerline, max hole = width − ¾\"."},
      {id:"holeQty",type:"number",label:"Number of holes",c:4,showIf:v=>v.holes,min:1,step:1,req:true},
      {id:"holeLoc",type:"text",label:"Hole location(s)",c:4,showIf:v=>v.holes,req:true,placeholder:"e.g. 3:00, 180°",helpFn:v=>clockHelp(v.holeLoc)},
      {id:"lockup",type:"seg",label:"Lockup",req:true,c:12,opts:[["Straps","Straps",true],["Flanges","Flanges"],["Incorporated straps","Incorporated straps (ID ≥ 3\")"],["Latch & trunnion","Latch & trunnion"],["Spring clamps","Spring clamps (10\"+ ID)"]]},
      {id:"sheath",type:"seg",label:"Sheath",req:true,c:12,opts:[["Standard","Standard",true],["Stainless steel","Stainless steel (food processing)"],["Monel","Monel (caustic atmospheres)"]]},
      {id:"extras",type:"checks",label:"Other options",c:12,opts:["Low-profile terminals","Monel strap","Extra-wide gap (give G dimension)","Non-standard lead / terminal location","Copper elbow with hose or braid (give orientation)","Bayonet adapter (give length)","Clamping strap with pads (partial band)"]},
      {note:"wd"}
    ],
    line:v=>[v.config&&v.config!=="other"?"Config "+v.config:null,dim(v.id,"ID"),dim(v.width,"W"),ew(v),v.connection,v.lockup!=="Straps"?v.lockup:null,v.sheath!=="Standard"?v.sheath+" sheath":null,v.holes?`${v.holeQty||"?"}× ${v.holeDia||"?"}" holes @ ${v.holeLoc||"?"}`:null],
    wd:v=>wattDensity(v.watts*(MICA_TWO_PIECE.has(v.config)?2:1),Math.PI*num(v.id)*num(v.width),micaLimit(num(v.id)),"mica")
  },
  ceramic:{name:"Ceramic Band Heater",code:"600 series",meta:"To 1400°F · Minimum heater inside diameter 2¼ in · Call for pricing",
    fields:[
      {sub:"Size & configuration"},
      {id:"qty",type:"number",label:"Quantity",req:true,c:3,min:1,step:1,unit:"pcs"},
      {id:"config",type:"select",label:"Configuration",req:true,c:9,groups:CERAMIC_CONFIGS,help:"Leads normally exit 180° from the gap."},
      {id:"id",type:"number",label:"Heater inside diameter",req:true,c:4,step:"0.001",min:2.25,unit:"in",help:"Minimum 2¼\"."},
      {id:"width",type:"number",label:"Width",req:true,c:4,step:"0.5",min:1,max:15,unit:"in",help:"1\" to 15\" in ½\" increments."},
      {id:"insul",type:"seg",label:"Insulation",req:true,c:12,opts:[["Standard","Standard ceramic paper",true],["Heat Saver","Heat Saver (thicker insulation + SS sheath)"],["Vented","Vented (airflow holes, no paper)"]]},
      {sub:"Electrical"},
      {id:"watts",type:"number",label:"Wattage",req:true,c:4,min:1,step:1,unit:"W",helpFn:v=>CERAMIC_TWO.test(v.config||"")?"Two-piece: enter watts PER HALF.":"Total watts."},
      voltField(),
      {id:"phase",type:"seg",label:"Power",c:4,opts:[["Single phase","Single phase",true],["3 phase","3 phase"],["Dual voltage","Dual voltage"]]},
      {id:"leadLen",type:"number",label:"Lead length",c:4,showIf:v=>CERAMIC_LEADS.has(v.config),req:true,min:1,step:1,unit:"in",help:"Tolerance ±1\" to 72\"."},
      {id:"leadExit",type:"text",label:"Lead exit location",c:8,showIf:v=>CERAMIC_LEADS.has(v.config),placeholder:"Standard: 180° from gap",helpFn:v=>clockHelp(v.leadExit)},
      {id:"holes",type:"check",label:"Thermocouple holes or notches",c:12},
      {id:"holeDia",type:"number",label:"Hole diameter",c:4,showIf:v=>v.holes,step:"0.0625",unit:"in",req:true},
      {id:"holeQty",type:"number",label:"Number of holes",c:4,showIf:v=>v.holes,min:1,step:1,req:true},
      {id:"holeLoc",type:"text",label:"Hole location(s)",c:4,showIf:v=>v.holes,req:true,placeholder:"e.g. 9:00",helpFn:v=>clockHelp(v.holeLoc)},
      {id:"extras",type:"checks",label:"Options",c:12,opts:["Ground wire / ground terminal / ground post","Thermocouple adapter","Spring clamps & screws (10\"+ ID)","Strain relief spring","Copper elbow with hose or braid","Terminal box","European connector","Non-standard lead location"]},
      {note:"wd"}
    ],
    line:v=>[v.config&&v.config!=="other"?"Config "+v.config:null,dim(v.id,"ID"),dim(v.width,"W"),ew(v),v.insul!=="Standard"?v.insul:null,v.leadLen?v.leadLen+'" leads':null,v.holes?`${v.holeQty||"?"}× ${v.holeDia||"?"}" holes @ ${v.holeLoc||"?"}`:null],
    wd:v=>wattDensity(v.watts*(CERAMIC_TWO.test(v.config||"")?2:1),Math.PI*num(v.id)*num(v.width),null,"ceramic")
  },
  rect:{name:"Rectangular Band Heater",code:"Custom",meta:"Square & rectangular barrels, manifolds",
    fields:[
      {sub:"Size"},
      {id:"qty",type:"number",label:"Quantity",req:true,c:3,min:1,step:1,unit:"pcs"},
      {id:"insLen",type:"number",label:"Inside length (A)",req:true,c:3,step:"0.0625",min:1,unit:"in"},
      {id:"insWid",type:"number",label:"Inside width (B)",req:true,c:3,step:"0.0625",min:1,unit:"in"},
      {id:"height",type:"number",label:"Band height",req:true,c:3,step:"0.0625",min:0.625,unit:"in",help:"Along the barrel axis."},
      {id:"corner",type:"number",label:"Corner radius",c:4,step:"0.0625",min:0,unit:"in",help:"Leave blank for sharp corners."},
      {id:"pieces",type:"seg",label:"Construction",req:true,c:8,opts:[["One-piece","One-piece",true],["Two-piece","Two-piece (watts/volts per half)"]]},
      {sub:"Electrical"},
      {id:"watts",type:"number",label:"Wattage",req:true,c:4,min:1,step:1,unit:"W",helpFn:v=>v.pieces==="Two-piece"?"Enter watts PER HALF.":"Total watts."},
      voltField(),
      {id:"phase",type:"seg",label:"Power",c:4,opts:[["Single phase","Single phase",true],["3 phase","3 phase"],["Dual voltage","Dual voltage"]]},
      {id:"connection",type:"seg",label:"Electrical connection",req:true,c:12,opts:[["Post terminals","Post terminals"],["Terminal box","Terminal box"],["Leads with overbraid","Leads with overbraid"],["Leads in stainless hose","Leads in stainless hose"],["Plain leads","Plain leads"]]},
      {id:"leadLen",type:"number",label:"Lead length",c:4,showIf:v=>/Leads/.test(v.connection||""),req:true,min:1,step:1,unit:"in"},
      {id:"leadExit",type:"text",label:"Lead / terminal location",c:8,placeholder:"Which face, which end; or attach a sketch"},
      {id:"lockup",type:"seg",label:"Lockup",req:true,c:12,opts:[["Straps","Straps",true],["Flanges","Flanges"],["Latch & trunnion","Latch & trunnion"]]},
      {id:"sheath",type:"seg",label:"Sheath",req:true,c:12,opts:[["Standard","Standard",true],["Stainless steel","Stainless steel"],["Monel","Monel"]]},
      {id:"holes",type:"check",label:"Thermocouple or clearance holes (describe location in comments or sketch)",c:12},
      {note:"A dimensioned sketch of the part is the surest way to get a rectangular band right. Email one to sales with your order reference."}
    ],
    line:v=>[v.insLen&&v.insWid?`${v.insLen}" × ${v.insWid}" inside`:null,dim(v.height,"H"),v.corner?`R${v.corner}"`:null,v.pieces,ew(v),v.connection,v.lockup!=="Straps"?v.lockup:null,v.sheath!=="Standard"?v.sheath+" sheath":null],
    wd:v=>wattDensity(v.watts*(v.pieces==="Two-piece"?2:1),2*(num(v.insLen)+num(v.insWid))*num(v.height),40,"rect")
  },
  strip:{name:"Strip Heater",code:"000 series",meta:"Dies, platens, hoppers · to 47\" long",
    fields:[
      {sub:"Size & configuration"},
      {id:"qty",type:"number",label:"Quantity",req:true,c:3,min:1,step:1,unit:"pcs"},
      {id:"config",type:"select",label:"Configuration",req:true,c:9,groups:STRIP_CONFIGS},
      {id:"len",type:"number",label:"Length",req:true,c:4,step:"0.0625",min:2,max:47,unit:"in"},
      {id:"width",type:"number",label:"Width",req:true,c:4,step:"0.0625",min:1,max:10,unit:"in"},
      {id:"mount",type:"seg",label:"Mounting",c:4,opts:[["Clamped / no slots","Clamped (no slots)",true],["Mounting slots","Mounting slots each end"]]},
      {sub:"Electrical"},
      {id:"watts",type:"number",label:"Wattage",req:true,c:4,min:1,step:1,unit:"W"},
      voltField(),
      {id:"phase",type:"seg",label:"Power",c:4,opts:[["Single phase","Single phase",true],["3 phase","3 phase"],["Dual voltage","Dual voltage"]]},
      {id:"leadLen",type:"number",label:"Lead length",c:4,showIf:v=>STRIP_LEADS.has(v.config),req:true,min:1,step:1,unit:"in"},
      {id:"sheath",type:"seg",label:"Sheath",req:true,c:8,opts:[["Standard coated steel","Standard coated steel",true],["Stainless steel","Stainless steel (food processing)"]]},
      {id:"extras",type:"checks",label:"Options",c:12,opts:["Terminal box","Low-profile terminals","European cup-style connector","Holes or notches (describe in comments)","90° bend","Copper elbow with hose or braid (give orientation)","Ground terminal or ground wire","Non-standard lead / terminal location"]},
      {note:"wd"}
    ],
    line:v=>[v.config&&v.config!=="other"?"Config "+v.config:null,v.len&&v.width?`${v.len}" × ${v.width}"`:null,ew(v),v.mount==="Mounting slots"?"slots":null,v.leadLen?v.leadLen+'" leads':null,v.sheath&&!/Standard/.test(v.sheath)?v.sheath:null],
    wd:v=>wattDensity(num(v.watts),num(v.len)*num(v.width),40,"strip")
  },
  cartridge:{name:"Cartridge Heater",code:"Swaged, Incoloy",meta:"To 1700°F internal · 23 standard heater outside diameters · Call for pricing",
    fields:[
      {sub:"Size"},
      {id:"qty",type:"number",label:"Quantity",req:true,c:3,min:1,step:1,unit:"pcs"},
      {id:"od",type:"select",label:"Heater outside diameter",req:true,c:5,groups:CART_OD,help:"Standard heater outside diameters are available for fast shipment."},
      {id:"len",type:"number",label:"Overall length",req:true,c:4,step:"0.0625",min:0.5,max:72,unit:"in",help:"Sheath only, not leads. ±2% tolerance."},
      {id:"exit",type:"seg",label:"Leads exit",req:true,c:12,opts:[["Straight out of the end","Straight out of the end",true],["Right angle","Right angle"]]},
      {id:"insertion",type:"number",label:"Insertion length",c:4,showIf:v=>v.exit==="Right angle",req:true,step:"0.0625",min:0.5,unit:"in",help:"How far the heater goes into the hole before the lead bend."},
      {id:"unheated",type:"number",label:"Unheated length",c:4,step:"0.0625",min:0,unit:"in",help:"Cold section at the lead end, if required."},
      {sub:"Electrical"},
      {id:"watts",type:"number",label:"Wattage",req:true,c:4,min:1,step:1,unit:"W"},
      voltField({helpFn:v=>cartVoltHelp(v)}),
      {id:"phase",type:"seg",label:"Power",c:4,opts:[["Single phase","Single phase",true],["3 phase (3PH)","3 phase (3PH)"]]},
      {sub:"Leads & options"},
      {id:"style",type:"select",label:"Design / lead style",req:true,c:6,groups:CART_STYLES,help:"Style code from the cartridge heater page or catalog."},
      {id:"leadLen",type:"number",label:"Lead length",req:true,c:3,min:1,step:1,unit:"in",placeholder:"12"},
      {id:"leadCover",type:"select",label:"Lead cover",c:3,opts:["None","Silicone boot (392°F max)","Ex Flex (464°F max)","Silicone boot + Ex Flex"]},
      {id:"fitting",type:"seg",label:"Fitting",c:12,opts:[["None","None",true],["Mounting flange (MF)","Mounting flange (MF)"],["Threaded fitting, brass (TFB)","Threaded fitting, brass (TFB)"],["Threaded fitting, stainless (TFS)","Threaded fitting, stainless (TFS)"]]},
      {id:"fittingSpec",type:"text",label:"Fitting detail",c:12,showIf:v=>v.fitting&&v.fitting!=="None",req:true,placeholder:"Thread size, or flange location from the lead end"},
      {id:"tc",type:"seg",label:"Internal thermocouple",c:12,opts:[["None","None",true],["Type J, end (JC)","Type J, end (JC)"],["Type K, end (KC)","Type K, end (KC)"],["Type J, sheath (JB)","Type J, sheath (JB)"],["Type K, sheath (KB)","Type K, sheath (KB)"]]},
      {id:"extras",type:"checks",label:"Other options",c:12,opts:["Distributed wattage (DW) – describe zones in comments","Multi-zone (MZ) – up to 3 zones, give lengths & watts","Strain relief spring","Ground wire","Plug (specify in comments)","Threaded knockout","Double fitting"]},
      {sub:"Sizing help (optional)"},
      {id:"holeDia",type:"number",label:"Hole diameter in part",c:4,step:"0.0005",unit:"in",help:"Tell us the fit and we'll check the hole inside diameter."},
      {id:"partTemp",type:"number",label:"Part operating temp",c:4,step:"1",unit:"°F"},
      {note:"wd"}
    ],
    line:v=>[odLabel(v.od),v.len?v.len+'" OAL':null,ew(v),v.style,v.exit==="Right angle"?`RA leads, ${v.insertion||"?"}" insertion`:null,v.leadLen?v.leadLen+'" leads':null,v.fitting&&v.fitting!=="None"?(v.fitting.match(/\((\w+)\)/)||[])[1]:null,v.tc&&v.tc!=="None"?(v.tc.match(/\((\w+)\)/)||[])[1]:null,v.unheated?v.unheated+'" unheated':null],
    wd:v=>wattDensity(num(v.watts),Math.PI*odInches(v.od)*(num(v.len)-num(v.unheated||0)),null,"cartridge")
  },
  sensor:{name:"Thermocouple / RTD",code:"200 / 800 series",meta:"J, K & T, Pt100 · plastics, ovens, furnaces · Call for pricing",
    fields:[
      {note:"Only questions 1 through 5 are needed for a price; everything else has a standard choice. Not sure? It's almost always Type J."},
      {id:"qty",type:"number",label:"Quantity",req:true,c:3,min:1,step:1,unit:"pcs"},
      {id:"sensorType",type:"seg",label:"1. Thermocouple or RTD",req:true,c:9,opts:[["Thermocouple Type J","Type J thermocouple",true],["Thermocouple Type K","Type K thermocouple"],["Thermocouple Type T","Type T thermocouple"],["RTD Pt100 2-wire","RTD Pt100, 2-wire"],["RTD Pt100 3-wire","RTD Pt100, 3-wire"],["RTD Pt100 4-wire","RTD Pt100, 4-wire"]],help:"Thermocouple: 2 wires, black plug = J, yellow plug = K. RTD: 3 wires (usually red/white) and the controller says RTD or Pt100."},
      {id:"mount",type:"seg",label:"2. How it mounts",req:true,c:12,opts:[["Slides into a hole, nothing holds it","Slides into a hole, nothing holds it"],["Twist-lock bayonet cap with spring","Twist-lock bayonet cap with spring"],["Hex bolt screws it in (nozzle)","Hex bolt screws it in (nozzle)"],["Washer under a bolt head","Washer under a bolt head"],["Band clamp around a pipe / barrel","Band clamp around a pipe / barrel"],["Metal head on top (furnace / oven)","Metal head on top (furnace / oven)"]],help:"Bayonet is the common one on injection molding barrels."},
      {id:"bayonetStyle",type:"seg",label:"Bayonet style",c:6,showIf:v=>/bayonet/i.test(v.mount||""),opts:[["Universal (adjustable lock-nut)","Universal (adjustable)",true],["Fixed (spring-loaded lock-nut)","Fixed (min. probe 1¾\")"]]},
      {id:"bolt",type:"select",label:"Nozzle bolt",c:6,showIf:v=>/nozzle/i.test(v.mount||""),opts:["1/4-28 × 3/8\"","1/4-28 × 1/2\"","M6 × 10","M6 × 15","M8 × 10","Not sure"]},
      {id:"clampDia",type:"number",label:"Pipe / barrel OD for clamp",c:6,showIf:v=>/clamp/i.test(v.mount||""),req:true,step:"0.0625",min:0.6875,max:8.5,unit:"in",help:"Hose clamps fit 11/16\" to 8½\". Exact pipe or barrel outside diameter required."},
      {id:"probeDia",type:"seg",label:"3. Probe outside diameter",req:true,c:12,opts:[["1/8\"","1/8\""],["3/16\"","3/16\"",true],["1/4\"","1/4\""],["3/8\"","3/8\""],["Other","Other"]],help:"Measure the metal probe with calipers or match it to a drill bit. 3/16\" is the usual size."},
      {id:"probeDiaOther",type:"text",label:"Probe outside diameter (other)",c:4,showIf:v=>v.probeDia==="Other",req:true,placeholder:"Metric is fine"},
      {id:"probeLen",type:"number",label:"4. Probe length",req:true,c:4,step:"0.125",min:0.25,unit:"in",help:"Metal part only, tip to the cap / nut / bolt. No old one? Measure the hole depth."},
      {id:"bend",type:"seg",label:"Probe shape",req:true,c:8,opts:[["Straight","Straight",true],["Bent 90°","Bent 90°"],["Bent 45°","Bent 45°"]]},
      {id:"leadLen",type:"seg",label:"5. Lead length",req:true,c:12,opts:[["36\"","36\""],["48\"","48\""],["72\"","72\""],["96\"","96\""],["120\"","120\""],["144\"","144\""],["Other","Other"]],help:"Probe to the connector. Quick ship is available on select adjustable thermocouples; call for availability."},
      {id:"leadLenOther",type:"number",label:"Lead length (other)",c:4,showIf:v=>v.leadLen==="Other",req:true,min:1,step:1,unit:"in"},
      {id:"term",type:"seg",label:"6. End of the leads",c:12,opts:[["Fork lugs under screws","Fork lugs under screws",true],["Two-prong standard plug","Two-prong standard plug"],["Mini plug","Mini plug"],["Bare wire ends","Bare wire ends"],["Other","Other"]],help:"Just look at the connector on the old one."},
      {id:"termOther",type:"text",label:"Termination (other)",c:6,showIf:v=>v.term==="Other",req:true},
      {id:"cover",type:"seg",label:"7. Lead covering",c:12,opts:[["Cloth (fiberglass)","Cloth",true],["Slick plastic","Slick plastic"],["Metal braid","Metal braid"]],help:"Metal braid if the leads get stepped on."},
      {id:"ungrounded",type:"check",label:"Sensing tip insulated from the sheath (ungrounded) — only if your controller manual asks for it",c:12}
    ],
    line:v=>{ const ll=v.leadLen==="Other"?(v.leadLenOther?v.leadLenOther+'"':null):v.leadLen; return [v.sensorType,v.mount?shortMount(v.mount):null,v.bayonetStyle?v.bayonetStyle.split(" ")[0]+" bayonet":null,v.probeDia==="Other"?v.probeDiaOther:v.probeDia?v.probeDia+" dia":null,v.probeLen?v.probeLen+'" probe':null,v.bend!=="Straight"?v.bend:null,ll?ll+" leads":null,v.term&&v.term!=="Fork lugs under screws"?(v.term==="Other"?v.termOther:v.term):null,v.cover&&v.cover!=="Cloth (fiberglass)"?v.cover:null,v.ungrounded?"ungrounded":null]; }
  },
  controller:{name:"Temperature Controller",code:"Fuji PX series",meta:"PID, panel mount, J/K/RTD input",
    fields:[
      {id:"qty",type:"number",label:"Quantity",req:true,c:3,min:1,step:1,unit:"pcs"},
      {id:"model",type:"text",label:"Model number",c:9,placeholder:"e.g. PXF4, PXF9 — leave blank and we'll recommend"},
      {id:"din",type:"seg",label:"Panel size",req:true,c:12,opts:[["1/32 DIN (48×24)","1/32 DIN · 48×24 mm"],["1/16 DIN (48×48)","1/16 DIN · 48×48 mm",true],["1/8 DIN (48×96)","1/8 DIN · 48×96 mm"],["1/4 DIN (96×96)","1/4 DIN · 96×96 mm"]]},
      {id:"input",type:"seg",label:"Sensor input",req:true,c:12,opts:[["Type J thermocouple","Type J thermocouple",true],["Type K thermocouple","Type K thermocouple"],["RTD Pt100","RTD Pt100"],["Universal","Universal / not sure"]]},
      {id:"output",type:"seg",label:"Control output",req:true,c:12,opts:[["Relay","Relay",true],["SSR drive (pulse DC)","SSR drive"],["4–20 mA","4–20 mA"],["0–10 V","0–10 V"]]},
      {id:"alarms",type:"seg",label:"Alarm outputs",c:6,opts:[["None","None"],["1","1",true],["2","2"],["3","3"]]},
      {id:"supply",type:"seg",label:"Supply voltage",req:true,c:6,opts:[["100–240 VAC","100–240 VAC",true],["24 VDC/VAC","24 VDC/VAC"]]},
      {id:"extras",type:"checks",label:"Options",c:12,opts:["RS-485 / Modbus communication","Heater break alarm (CT input)","Remote setpoint","Retransmission output","Ramp / soak program"]},
      {id:"heaterWatts",type:"text",label:"Load being controlled",c:12,placeholder:"e.g. 2 × 500 W mica bands at 240 V — helps us size the output"}
    ],
    line:v=>[v.model||null,v.din?v.din.split(" ")[0]+" DIN":null,v.input,v.output?v.output+" out":null,v.alarms&&v.alarms!=="None"?v.alarms+" alarm":null,v.supply]
  },
  accessory:{name:"Accessories & Other",code:"Catalog items",meta:"Connectors, adapters, hoses, wire, terminals",
    fields:[
      {id:"qty",type:"number",label:"Quantity",req:true,c:3,min:1,step:1},
      {id:"catNo",type:"text",label:"Catalog number",c:4,placeholder:"e.g. 3002-04",help:"Connectors 3002-xx, panel jacks 5007-07, bayonet adapters 2015-10 to -15, compression fittings 3004-0x, T/C wire 3006-xx / 3009-xx."},
      {id:"desc",type:"text",label:"Description",req:true,c:5,placeholder:"e.g. Type J male standard connector"},
      {id:"category",type:"seg",label:"Category",c:12,opts:[["Thermocouple connector","T/C connector"],["Panel jack","Panel jack"],["Bayonet adapter","Bayonet adapter"],["Compression fitting","Compression fitting"],["Thermocouple wire","T/C wire"],["Terminals / lugs","Terminals / lugs"],["Hose / braid / sleeving","Hose / braid"],["Replacement wires","Replacement wires"],["Other","Other"]]},
      {id:"spec",type:"text",label:"Specifics",c:12,placeholder:"Type J or K · male/female · length · thread · gauge"},
      {note:"Ordering something we don't list? Describe it here. Custom products are quoted through customer service."}
    ],
    line:v=>[v.catNo||null,v.desc||null,v.category&&v.category!=="Other"?v.category:null,v.spec||null]
  }
};

// ===== Helpers (all lookups scoped to the wrapper) =====
const $=s=>root.querySelector(s), $$=s=>Array.from(root.querySelectorAll(s));
const byId=id=>root.querySelector("#tco-"+id);
const num=x=>{const n=parseFloat(x);return isFinite(n)?n:0};
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dim=(v,l)=>v?`${v}" ${l}`:null;
const ew=v=>{const w=v.watts, vo=v.volts; if(!w&&!vo) return null; let s=(w?w+" W":"? W")+" / "+(vo?vo+(vo==="Other"?"":" V"):"? V"); if(v.phase&&!/Single/.test(v.phase)) s+=" "+v.phase.replace(/ \(.*\)/,""); return s};
const shortMount=m=>({"Slides into a hole, nothing holds it":"loose probe","Twist-lock bayonet cap with spring":"bayonet","Hex bolt screws it in (nozzle)":"nozzle bolt","Washer under a bolt head":"underbolt","Band clamp around a pipe / barrel":"clamp","Metal head on top (furnace / oven)":"metal head"}[m]||m);
function odInches(od){if(!od||od==="other")return 0; if(od.startsWith("mm"))return num(od.slice(2))/25.4; return num(od)}
function odLabel(od){if(!od)return null; if(od==="other")return "OD: other"; if(od.startsWith("mm"))return od.slice(2)+" mm OD"; const m={"0.25":"1/4\"","0.375":"3/8\"","0.5":"1/2\"","0.625":"5/8\"","0.6875":"11/16\"","0.75":"3/4\"","0.875":"7/8\"","1":"1\""}[od]; return (m||od+'"')+" OD"}
function micaLimit(id){if(!id)return null; if(id<3)return 50; if(id<=6)return 40; return 35}
function cartVoltHelp(v){const d=odInches(v.od); if(!d) return "Max 240 V under ½\" OD; 480 V at ½\" and larger."; const max=d<0.5?240:480; const vv=num(v.volts); return vv>max?`${v.volts} V exceeds the ${max} V maximum for this heater outside diameter.`:`Maximum ${max} V for this heater outside diameter.`}
function clockHelp(s){ if(!s) return "Degrees or clock time, measured from the gap. Every minute on the clock is 6°."; const parts=String(s).split(/[,;]+/).map(p=>p.trim()).filter(Boolean); const out=parts.map(p=>{const m=p.match(/^(\d{1,2}):(\d{2})$/); if(m){const h=num(m[1])%12,mi=num(m[2]); return `${p} = ${Math.round((h*60+mi)*0.5)}°`} return null}).filter(Boolean); return out.length?out.join(" · ")+" (from the gap)":"Degrees or clock time from the gap. Every minute on the clock is 6°."}
function wattDensity(watts,area,limit,kind){
  if(!watts||!area||area<=0) return null;
  const wd=watts/area; let cls="ok", msg=`${wd.toFixed(1)} W/in²`;
  if(kind==="cartridge"){ if(wd>300){cls="warn";msg+=" · high for most metal parts; needs a tight fit"} else if(wd>150){cls="warn";msg+=" · moderate; check fit and part temp"} else msg+=" · conservative"; }
  else if(limit){ if(wd>limit){cls="bad";msg+=` · over the ${limit} W/in² limit for this size`} else if(wd>limit*0.85){cls="warn";msg+=` · near the ${limit} W/in² limit`} else msg+=` · under the ${limit} W/in² limit`; }
  else if(kind==="ceramic"){ msg+=" · we'll confirm against ceramic limits"; }
  return {wd,cls,msg};
}

// ===== State =====
let product=null; let spec={}; let files=[];
const form=byId("form");

// ===== Render product cards =====
(function renderProducts(){
  const wrap=byId("products");
  wrap.innerHTML=Object.entries(PRODUCTS).map(([k,p])=>`<div class="tco-pcard"><input type="radio" name="product" id="tco-p_${k}" value="${k}"><label for="tco-p_${k}"><span class="tco-code">${esc(p.code)}</span><span class="tco-name">${esc(p.name)}</span><span class="tco-meta">${esc(p.meta)}</span></label></div>`).join("");
  wrap.addEventListener("change",e=>{ if(e.target.name==="product"){ selectProduct(e.target.value) } });
})();

function selectProduct(k,keep){
  product=k; if(!keep) spec={};
  const p=PRODUCTS[k];
  p.fields.forEach(f=>{ if(f.type==="seg"&&spec[f.id]===undefined){ const d=f.opts.find(o=>o[2]); if(d) spec[f.id]=d[0]; } });
  renderSpecFields(); updateSummary(); saveDraft();
}

function renderSpecFields(){
  const p=PRODUCTS[product]; const host=byId("specFields");
  host.innerHTML=p.fields.map(f=>{
    if(f.sub) return `<div class="tco-subhead">${esc(f.sub)}</div>`;
    if(f.note) return f.note==="wd"?`<div class="tco-note" id="tco-wdNote" hidden></div>`:`<div class="tco-note">${esc(f.note)}</div>`;
    const c=f.c?` tco-c${f.c}`:""; const req=f.req?'<span class="tco-req">*</span>':""; const help=f.help||(f.helpFn?f.helpFn(spec):"");
    let ctl=""; const v=spec[f.id]; const sid="tco-s_"+f.id;
    if(f.type==="number"||f.type==="text"){
      const unit=f.unit?`<span class="tco-unit">${esc(f.unit)}</span>`:"";
      ctl=`<div class="tco-ctl${f.unit?" tco-has-unit":""}"><input id="${sid}" data-id="${f.id}" type="${f.type}" ${f.min!=null?`min="${f.min}"`:""} ${f.max!=null?`max="${f.max}"`:""} ${f.step!=null?`step="${f.step}"`:""} placeholder="${esc(f.placeholder||"")}" value="${esc(v==null?"":v)}">${unit}</div>`;
    } else if(f.type==="select"){
      let o=`<option value="">Select…</option>`;
      if(f.groups){ o+=f.groups.map(([g,items])=>`<optgroup label="${esc(g)}">${items.map(([val,lab])=>`<option value="${esc(val)}" ${v===val?"selected":""}>${esc(lab)}</option>`).join("")}</optgroup>`).join(""); }
      else { o+=f.opts.map(x=>`<option value="${esc(x)}" ${v===x?"selected":""}>${esc(x)}</option>`).join(""); }
      ctl=`<div class="tco-ctl"><select id="${sid}" data-id="${f.id}">${o}</select></div>`;
    } else if(f.type==="seg"){
      ctl=`<div class="tco-seg" id="${sid}">${f.opts.map(([val,lab,std],i)=>`<label><input type="radio" name="tco_s_${f.id}" data-id="${f.id}" value="${esc(val)}" ${v===val?"checked":""} id="${sid}_${i}"><span>${esc(lab)}${std?' <em class="tco-std">std</em>':""}</span></label>`).join("")}</div>`;
    } else if(f.type==="check"){
      return `<div class="tco-f${c}" data-field="${f.id}"><label class="tco-row-check"><input type="checkbox" id="${sid}" data-id="${f.id}" ${v?"checked":""}> <span>${esc(f.label)}</span></label></div>`;
    } else if(f.type==="checks"){
      const sel=new Set(v||[]);
      ctl=`<div class="tco-checks" id="${sid}">${f.opts.map((o,i)=>`<label><input type="checkbox" data-id="${f.id}" data-multi value="${esc(o)}" ${sel.has(o)?"checked":""} id="${sid}_${i}"> <span>${esc(o)}</span></label>`).join("")}</div>`;
    }
    const isCtl=(f.type==="number"||f.type==="text"||f.type==="select");
    const lab=isCtl?`<label class="tco-l" for="${sid}">${esc(f.label)}${req}</label>`:`<span class="tco-l">${esc(f.label)}${req}</span>`;
    return `<div class="tco-f${c}" data-field="${f.id}">${lab}${ctl}<div class="tco-help" id="tco-h_${f.id}">${esc(help)}</div></div>`;
  }).join("");
  applyVisibility();
}

function applyVisibility(){
  const p=PRODUCTS[product]; if(!p) return;
  p.fields.forEach(f=>{
    if(!f.id) return;
    const el=$(`#tco-specFields [data-field="${f.id}"]`); if(!el) return;
    const show=f.showIf?!!f.showIf(spec):true; el.hidden=!show;
    if(f.helpFn){ const h=byId("h_"+f.id); if(h){ const t=f.helpFn(spec); h.textContent=t; h.classList.toggle("tco-err",/exceeds/.test(t)); } }
  });
  const wn=byId("wdNote"); if(wn&&p.wd){ const r=p.wd(spec); if(r){ wn.hidden=false; wn.className="tco-note tco-"+r.cls; wn.innerHTML=`<b>Watt density:</b> ${esc(r.msg)}. ${r.cls==="bad"?"Reduce wattage, increase size, or ask us about a two-piece or higher-temperature design.":r.cls==="warn"?"Workable; higher operating temperatures may call for a lower density.":"Lower density means longer heater life."}`; } else wn.hidden=true; }
}

byId("specFields").addEventListener("input",onSpecChange);
byId("specFields").addEventListener("change",onSpecChange);
function onSpecChange(e){
  const t=e.target; const id=t.dataset.id; if(!id) return;
  if(t.type==="checkbox"&&t.dataset.multi!==undefined){ spec[id]=$$(`#tco-s_${id} input:checked`).map(i=>i.value); }
  else if(t.type==="checkbox"){ spec[id]=t.checked; }
  else spec[id]=t.value;
  const f=t.closest(".tco-f"); if(f) f.classList.remove("tco-invalid");
  applyVisibility(); updateSummary(); saveDraft();
}

// ===== Other form wiring =====
byId("isReorder").addEventListener("change",e=>{ byId("reorderRow").hidden=!e.target.checked; byId("specHint").textContent=e.target.checked?"Reordering by part number: specs are optional, but quantity still helps.":"Fields marked * are needed to build and price."; updateSummary(); saveDraft(); });
form.addEventListener("change",e=>{ if(e.target.name==="shipMethod"){ byId("carrierWrap").hidden=e.target.value!=="My carrier account"; } if(e.target.id==="tco-billSame"){ $$("[data-bill]").forEach(el=>el.hidden=e.target.checked); } updateSummary(); saveDraft(); });
form.addEventListener("input",e=>{ if(!e.target.closest("#tco-specFields")){ const f=e.target.closest(".tco-f"); if(f) f.classList.remove("tco-invalid"); updateSummary(); saveDraft(); } });
byId("files").addEventListener("change",e=>{ files=Array.from(e.target.files).map(f=>f.name); byId("fileList").textContent=files.length?files.join(" · "):""; updateSummary(); });
byId("clearBtn").addEventListener("click",()=>{ form.reset(); product=null; spec={}; files=[]; byId("fileList").textContent=""; byId("specFields").innerHTML='<div class="tco-empty">Select a product above to load its specification fields.</div>'; byId("reorderRow").hidden=true; byId("carrierWrap").hidden=true; $$("[data-bill]").forEach(el=>el.hidden=true); try{localStorage.removeItem(DRAFT_KEY)}catch(_){} updateSummary(); toast("Form cleared"); });

// ===== Summary =====
const CONTACT_REQ=["company","contact","email","phone","shipAddr","shipCity","shipState","shipZip"];
const BILL_REQ=["billAddr","billCity","billState","billZip"];
const labelFor=k=>{ const l=$(`label[for="tco-${k}"]`); return l?l.textContent.replace("*","").trim():k; };
function requiredMissing(){
  const miss=[]; const fd=new FormData(form);
  const reorder=byId("isReorder").checked;
  if(!product) miss.push("Product line");
  if(reorder&&!fd.get("oldPart")) miss.push("Old part number");
  if(product&&!reorder){ PRODUCTS[product].fields.forEach(f=>{ if(!f.id||!f.req) return; if(f.showIf&&!f.showIf(spec)) return; const v=spec[f.id]; if(v===undefined||v===""||v===null||(Array.isArray(v)&&!v.length)) miss.push(f.label.replace(/^\d\.\s*/,"")); }); }
  if(product&&reorder&&!spec.qty) miss.push("Quantity");
  if(fd.get("shipMethod")==="My carrier account"&&!fd.get("carrierAcct")) miss.push("Carrier account");
  CONTACT_REQ.forEach(k=>{ if(!fd.get(k)) miss.push(labelFor(k)); });
  if(!byId("billSame").checked) BILL_REQ.forEach(k=>{ if(!fd.get(k)) miss.push("Billing "+labelFor(k).toLowerCase()); });
  if(!byId("agree").checked) miss.push("Agree to terms");
  return miss;
}
function specLine(){ if(!product) return "—"; const p=PRODUCTS[product]; const parts=(p.line(spec)||[]).filter(Boolean); const re=byId("isReorder").checked?byId("oldPart").value:""; let s=parts.join(" · "); if(re) s=`Reorder P/N ${re}`+(s?" · "+s:""); return s||"Fill in the specifications to build the spec line."; }
function updateSummary(){
  const fd=new FormData(form);
  const p=product?PRODUCTS[product]:null;
  byId("sumProduct").innerHTML=p?`${esc(p.name)}<small>${esc(p.code)} · Made in Madison, Alabama</small>`:`No product selected<small>Pick a product line in step 1.</small>`;
  byId("sumLine").textContent=specLine();
  const kv=[]; if(spec.qty) kv.push(["Quantity",spec.qty+" pcs"]); if(fd.get("annual")) kv.push(["Annual usage",fd.get("annual")+" / yr"]); if(fd.get("po")) kv.push(["PO",fd.get("po")]); if(fd.get("needBy")) kv.push(["Need by",fd.get("needBy")]); kv.push(["Ship",fd.get("shipMethod")||"—"]); kv.push(["Terms",(fd.get("payment")||"").split(" (")[0]]); if(fd.get("company")) kv.push(["Customer",fd.get("company")]);
  byId("sumKv").innerHTML=kv.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");
  const chips=[]; if(p&&p.wd){ const r=p.wd(spec); if(r) chips.push(`<span class="tco-chip tco-${r.cls}"><i></i>${r.wd.toFixed(1)} W/in²</span>`); }
  if(product==="cartridge"&&spec.volts&&odInches(spec.od)){ const max=odInches(spec.od)<0.5?240:480; if(num(spec.volts)>max) chips.push(`<span class="tco-chip tco-bad"><i></i>${esc(spec.volts)} V over ${max} V max</span>`); }
  if(product==="mica"&&spec.config!=="other"&&MICA_TWO_PIECE.has(spec.config)) chips.push(`<span class="tco-chip"><i></i>Two-piece · ratings per half</span>`);
  if(files.length) chips.push(`<span class="tco-chip"><i></i>${files.length} attachment${files.length>1?"s":""} to email</span>`);
  byId("sumChips").innerHTML=chips.join("");
  const miss=requiredMissing();
  byId("sumMissing").innerHTML=miss.length?`Still needed (${miss.length}):<ul>${miss.slice(0,8).map(m=>`<li>${esc(m)}</li>`).join("")}${miss.length>8?`<li>…and ${miss.length-8} more</li>`:""}</ul>`:`<span class="tco-chip tco-ok"><i></i>Ready to place</span>`;
}

// ===== Submit =====
form.addEventListener("submit",async e=>{
  e.preventDefault();
  const miss=requiredMissing();
  $$(".tco-f.tco-invalid").forEach(el=>el.classList.remove("tco-invalid"));
  if(miss.length){
    if(product){ PRODUCTS[product].fields.forEach(f=>{ if(f.id&&f.req&&!(f.showIf&&!f.showIf(spec))){ const v=spec[f.id]; if(v===undefined||v===""||(Array.isArray(v)&&!v.length)){ const el=$(`#tco-specFields [data-field="${f.id}"]`); if(el) el.classList.add("tco-invalid"); } } }); }
    const want=CONTACT_REQ.slice(); if(byId("isReorder").checked) want.push("oldPart"); if(!byId("carrierWrap").hidden) want.push("carrierAcct"); if(!byId("billSame").checked) want.push(...BILL_REQ);
    want.forEach(k=>{ const el=byId(k); if(el&&!el.value){ const f=el.closest(".tco-f"); if(f) f.classList.add("tco-invalid"); } });
    const first=$(".tco-f.tco-invalid")||byId("products"); first.scrollIntoView({behavior:"smooth",block:"center"}); toast(`${miss.length} item${miss.length>1?"s":""} still needed — see the spec sheet`); return;
  }
  const ref=makeRef(); byId("refNo").textContent=ref; const text=buildOrderText(ref);
  const btn=byId("submitBtn"); btn.disabled=true; btn.textContent="Sending…";
  let sent=false;
  if(ORDER_ENDPOINT){ try{ const r=await fetch(ORDER_ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ref,product,spec,form:Object.fromEntries(new FormData(form)),files,text})}); sent=r.ok; }catch(_){ sent=false; } }
  else if(JOTFORM.formId){ sent=await postToJotform(ref,text); }
  btn.disabled=false; btn.textContent="Place order";
  byId("doneTitle").textContent=sent?`Order ${ref} received`:`Order ${ref} ready to send`;
  byId("doneLead").textContent=sent?(files.length?"Thanks. Customer service will acknowledge with pricing and a ship date. Please email the photos or drawings you listed to sales@thermalcorp.com with the order reference in the subject line; a copy of the order is below for your records.":"Thanks. Customer service will acknowledge with pricing and a ship date. A copy of the order is below for your records."):"We couldn't reach the order system from this page. Copy the order below and email it to sales, or use the email button. Attach any photos or drawings you listed. Customer service will acknowledge with pricing and a ship date.";
  byId("doneText").textContent=text;
  const subj=encodeURIComponent(`Order ${ref} · ${PRODUCTS[product].name} · ${byId("company").value}`);
  byId("mailLink").href=`mailto:${SALES_EMAIL}?subject=${subj}&body=${encodeURIComponent(text)}`;
  form.hidden=true; byId("done").hidden=false; root.scrollIntoView({behavior:"smooth",block:"start"});
  try{localStorage.removeItem(DRAFT_KEY)}catch(_){}
});
byId("editBtn").addEventListener("click",()=>{ byId("done").hidden=true; form.hidden=false; byId("refNo").textContent="DRAFT"; });
byId("copyBtn").addEventListener("click",async()=>{ const pre=byId("doneText"); const t=pre.textContent; try{ await navigator.clipboard.writeText(t); toast("Order text copied"); }catch(_){ const r=document.createRange(); r.selectNodeContents(pre); const s=window.getSelection(); s.removeAllRanges(); s.addRange(r); toast("Text selected — press Ctrl/Cmd+C"); } });

async function postToJotform(ref,text){
  const fd=new FormData(form); const g=k=>fd.get(k)||""; const F=JOTFORM.fields; const p=PRODUCTS[product];
  const body=new FormData();
  body.append("formID",JOTFORM.formId); body.append("simple_spc",`${JOTFORM.formId}-${JOTFORM.formId}`); body.append("website",""); // "website" is Jotform's honeypot; must stay empty
  const put=(k,v)=>{ if(F[k]&&v!==undefined&&v!==null) body.append(F[k],String(v)); };
  put("ref",ref); put("company",g("company")); put("contact",g("contact")); put("email",g("email")); put("phone",g("phone"));
  put("product",p.name+" ("+p.code+")"); put("specLine",specLine()); put("qty",spec.qty||""); put("po",g("po")); put("needBy",g("needBy"));
  put("shipMethod",g("shipMethod")); put("carrierAcct",g("carrierAcct")); put("payment",g("payment")); put("annual",g("annual"));
  put("shipTo",[g("shipAddr"),g("shipAttn")?"Attn: "+g("shipAttn"):"",`${g("shipCity")}, ${g("shipState")} ${g("shipZip")}`].filter(Boolean).join("\n"));
  put("billTo",byId("billSame").checked?"Same as ship-to":[g("billAddr"),`${g("billCity")}, ${g("billState")} ${g("billZip")}`,g("apEmail")?"A/P: "+g("apEmail"):""].filter(Boolean).join("\n"));
  put("attachments",files.join("; ")); put("comments",g("comments")); put("orderText",text); put("oldPart",byId("isReorder").checked?g("oldPart"):"");
  put("specJson",JSON.stringify({product,spec}));
  try{
    // Jotform's submit endpoint doesn't send CORS headers, so the response is opaque: a resolved fetch means the request reached Jotform.
    await fetch(`https://submit.jotform.com/submit/${JOTFORM.formId}`,{method:"POST",mode:"no-cors",body,credentials:"omit"});
    return true;
  }catch(_){ return false; }
}
function makeRef(){ const d=new Date(); const p=n=>String(n).padStart(2,"0"); return `TC-${d.getFullYear().toString().slice(2)}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`; }
function buildOrderText(ref){
  const fd=new FormData(form); const g=k=>fd.get(k)||""; const p=PRODUCTS[product];
  const L=[]; const line=(k,v)=>{ if(v!==undefined&&v!==null&&v!==""&&!(Array.isArray(v)&&!v.length)) L.push(`${k.padEnd(26)} ${Array.isArray(v)?v.join("; "):v}`); };
  L.push("THERMAL CORPORATION — PURCHASE ORDER"); L.push(`Reference: ${ref}    Date: ${new Date().toLocaleDateString("en-US")}`); L.push("");
  L.push("PRODUCT"); line("Line",p.name+" ("+p.code+")"); line("Spec line",specLine()); line("Quantity",spec.qty?spec.qty+" pcs":"");
  if(byId("isReorder").checked){ line("Reorder part number",g("oldPart")); line("Original maker",g("oldMaker")); }
  L.push(""); L.push("SPECIFICATIONS");
  p.fields.forEach(f=>{ if(!f.id||f.id==="qty") return; if(f.showIf&&!f.showIf(spec)) return; let v=spec[f.id]; if(v===undefined||v===""||v===false) return; if(v===true) v="Yes"; if(f.id==="od") v=odLabel(v); if(f.unit&&typeof v!=="object") v=v+" "+f.unit; line(f.label.replace(/^\d\.\s*/,""),v); });
  if(p.wd){ const r=p.wd(spec); if(r) line("Watt density",r.wd.toFixed(1)+" W/in²"); }
  L.push(""); L.push("ORDER"); line("PO number",g("po")); line("Need-by date",g("needBy")); line("Annual usage",g("annual")?g("annual")+" pcs/yr":""); line("Ship via",g("shipMethod")); line("Carrier account",g("carrierAcct")); line("Payment",g("payment")); line("Attachments",files.length?files.join("; ")+" (sent by email)":"");
  L.push(""); L.push("CUSTOMER"); line("Company",g("company")); line("Contact",g("contact")); line("Email",g("email")); line("Phone",g("phone"));
  L.push(""); L.push("SHIP TO"); line("Address",g("shipAddr")); line("Attention",g("shipAttn")); line("City / State / ZIP",`${g("shipCity")}, ${g("shipState")} ${g("shipZip")}`);
  L.push(""); L.push("BILL TO"); if(byId("billSame").checked) line("Address","Same as ship-to"); else { line("Address",g("billAddr")); line("City / State / ZIP",`${g("billCity")}, ${g("billState")} ${g("billZip")}`); line("A/P email",g("apEmail")); }
  if(g("comments")){ L.push(""); L.push("COMMENTS"); L.push(g("comments")); }
  L.push(""); L.push("Customer agrees to Thermal Corporation Terms & Conditions of Sale (F.O.B. shipping point; prices exclude tax; engineering charge may apply to first order of a new design; cancellations/returns require written approval).");
  return L.join("\n");
}

// ===== Draft persistence (per-browser convenience) =====
let saveT; function saveDraft(){ clearTimeout(saveT); saveT=setTimeout(()=>{ try{ const fd=new FormData(form); const f={}; for(const [k,v] of fd.entries()){ if(k==="files"||k==="product") continue; if(typeof v==="string") f[k]=v; } f.isReorder=byId("isReorder").checked; f.billSame=byId("billSame").checked; f.agree=byId("agree").checked; localStorage.setItem(DRAFT_KEY,JSON.stringify({product,spec,form:f})); }catch(_){} },250); }
(function restore(){
  let d=null; try{ d=JSON.parse(localStorage.getItem(DRAFT_KEY)||"null"); }catch(_){ d=null; }
  if(d&&d.form){ Object.entries(d.form).forEach(([k,v])=>{ const els=$$(`#tco-form [name="${k}"]`); if(!els.length) return; const el=els[0]; if(el.type==="checkbox") el.checked=!!v; else if(el.type==="radio"){ const r=els.find(x=>x.value===String(v)); if(r) r.checked=true; } else el.value=v; }); byId("reorderRow").hidden=!byId("isReorder").checked; const sm=form.elements["shipMethod"]; byId("carrierWrap").hidden=!(sm&&sm.value==="My carrier account"); $$("[data-bill]").forEach(el=>el.hidden=byId("billSame").checked); }
  if(d&&d.product&&PRODUCTS[d.product]){ spec=d.spec||{}; const r=byId("p_"+d.product); if(r) r.checked=true; selectProduct(d.product,true); }
  else { const r=byId("p_mica"); r.checked=true; spec={config:"502",id:"3.5",width:"2",watts:"600",volts:"240",qty:"4",connection:"Post terminals"}; selectProduct("mica",true); }
  updateSummary();
})();

function toast(msg){ const t=byId("toast"); t.textContent=msg; t.classList.add("tco-show"); clearTimeout(t._t); t._t=setTimeout(()=>t.classList.remove("tco-show"),2200); }
})();
