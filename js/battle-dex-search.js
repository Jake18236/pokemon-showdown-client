"use strict";function _inheritsLoose(t,o){t.prototype=Object.create(o.prototype),t.prototype.constructor=t,_setPrototypeOf(t,o);}function _setPrototypeOf(t,e){return _setPrototypeOf=Object.setPrototypeOf?Object.setPrototypeOf.bind():function(t,e){return t.__proto__=e,t;},_setPrototypeOf(t,e);}function _callSpread(a,e,l){return a.apply(e,l);}/**
 * Search
 *
 * Code for searching for dex information, used by the Dex and
 * Teambuilder.
 *
 * Dependencies: battledata, search-index
 * Optional dependencies: pokedex, moves, items, abilities
 *
 * @author Guangcong Luo <guangcongluo@gmail.com>
 * @license MIT
 */


























var MOVE_PROPERTY_FILTERS={
multihit:{name:"Multihit",aliases:["multi hit","multi-hit"]},
technician:{name:"Technician",aliases:["tech"]},
"new":{name:"New",aliases:[]},
sf:{name:"Sheer Force",aliases:[]},
slicing:{name:"Slicing",aliases:["slice"],flag:'slicing'},
recoil:{name:"Recoil",aliases:[]},
stab:{name:"STAB",aliases:[]},
contact:{name:"Contact",aliases:[],flag:'contact'},
punch:{name:"Punch",aliases:["punching"],flag:'punch'},
recovery:{name:"Recovery",aliases:["heal","healing"],flag:'heal'},
crit:{name:"Crit",aliases:["critical"]},
dance:{name:"Dance",aliases:["dancing"],flag:'dance'},
priority:{name:"Priority",aliases:["prio"]},
sound:{name:"Sound",aliases:[],flag:'sound'},
phaze:{name:"Phaze",aliases:["phazing"]},
boostsstats:{name:"Boosts Stats",aliases:[]},
lowersstats:{name:"Lowers Stats",aliases:[]},
lowerstargetstats:{name:"Lowers Target Stats",aliases:[]},
bullet:{name:"Bullet",aliases:[],flag:'bullet'},
pulse:{name:"Pulse",aliases:[],flag:'pulse'},
powder:{name:"Powder",aliases:[],flag:'powder'},
bite:{name:"Bite",aliases:["biting"],flag:'bite'},
wind:{name:"Wind",aliases:[],flag:'wind'},
removal:{name:"Removal",aliases:[]},
hazards:{name:"Hazards",aliases:[]},
pivot:{name:"Pivot",aliases:[]},
trapping:{name:"Trapping",aliases:["trap"]},
selfko:{name:"Self KO",aliases:[]},
burn:{name:"Burns",aliases:[]},
paralyze:{name:"Paralyzes",aliases:["para","paralysis"]},
sleep:{name:"Sleeps",aliases:[]},
poison:{name:"Poisons",aliases:[]},
freeze:{name:"Freezes",aliases:[]},
natdex:{name:"National Dex",aliases:[],noNegate:true},
customgame:{name:"Custom Game",aliases:[],noNegate:true},
hackmons:{name:"Hackmons",aliases:[],noNegate:true},
bypass:{name:"Bypasses Substitute",aliases:[],flag:'bypasssub'},
spread:{name:"Spread",aliases:["multi target"]}
};







var POKEMON_FILTERS={
mega:{name:"Mega",aliases:["mega evolution","mega evolved","megas"]},
fe:{name:"Fully Evolved",aliases:[]},
recovery:{name:"Recovery",aliases:[]},
pivot:{name:"Pivot",aliases:[]},
phaze:{name:"Phaze",aliases:["phazing","force switch"]},
priority:{name:"Priority",aliases:[]},
removal:{name:"Removal",aliases:[]},
legendary:{name:"Legendary",aliases:[]},
boxlegend:{name:"Box Legends",aliases:[]},
mythical:{name:"Mythical",aliases:[]},
hazards:{name:"Hazards",aliases:[]},
selfko:{name:"Self KO",aliases:["self destruct","suicide"]},
restricted:{name:"Restricted",aliases:[]},
banned:{name:"Banned",aliases:[]},
realbulk:{name:"Real Bulk",aliases:["totalbulk","bulk"],noNegate:true},
stage1:{name:"Stage 1",aliases:["1","first stage","1st stage"],crossEvolution:true,noNegate:true},
stage2:{name:"Stage 2",aliases:["2","second stage","2nd stage"],crossEvolution:true,noNegate:true},
stage3:{name:"Stage 3",aliases:["3","third stage","3rd stage"],crossEvolution:true,noNegate:true}
};

var POKEMON_GROUPS={
legendary:('articuno zapdos moltres raikou entei suicune regirock regice registeel latias latios '+
'uxie mesprit azelf heatran regigigas cresselia cobalion terrakion virizion tornadus thundurus landorus '+
'typenull silvally tapukoko tapulele tapubulu tapufini cosmog cosmoem nihilego buzzwole pheromosa '+
'xurkitree celesteela kartana guzzlord poipole naganadel stakataka blacephalon kubfu urshifu regieleki '+
'regidrago glastrier spectrier enamorus wochien chienpao tinglu chiyu terapagos').split(' '),
boxlegend:('mewtwo lugia hooh kyogre groudon rayquaza dialga palkia giratina reshiram zekrom kyurem '+
'xerneas yveltal zygarde solgaleo lunala necrozma zacian zamazenta eternatus calyrex koraidon miraidon').split(' '),
mythical:('mew celebi jirachi deoxys phione manaphy darkrai shaymin arceus victini keldeo meloetta '+
'genesect diancie hoopa volcanion magearna marshadow zeraora meltan melmetal zarude pecharunt ogerpon '+
'okidogi munkidori fezandipiti').split(' ')

};
var POKEMON_UTILITY_MOVES={
recovery:('healorder junglehealing milkdrink moonlight morningsun recover roost shoreup slackoff '+
'softboiled strengthsap synthesis wish').split(' '),
pivot:'uturn voltswitch flipturn partingshot chillyreception teleport shedtail'.split(' '),
removal:'defog rapidspin mortalspin courtchange tidyup'.split(' '),
hazards:'stealthrock spikes toxicspikes stickyweb ceaselessedge stoneaxe'.split(' ')
};

function readSearchOr(value){
try{
var rows=JSON.parse(decodeURIComponent(value));
var allowed=['type','weak','resists','move','ability','tier','egggroup',
'category','moveflag','movecoverage','pokefilter'];
if(!Array.isArray(rows)||rows.length<2||rows.length>8||!rows.every(function(row){
if(!Array.isArray(row)||row.length!==2||
!row.every(function(part){return typeof part==='string'&&part.length<=180;}))return false;
var type=row[0].replace(/^!/,'');
if(!allowed.includes(type))return false;
if(type==='moveflag'){
return!!MOVE_PROPERTY_FILTERS[row[1]]&&row[1]!=='new'&&!MOVE_PROPERTY_FILTERS[row[1]].noNegate;
}
if(type==='pokefilter')return!!POKEMON_FILTERS[row[1]]&&!POKEMON_FILTERS[row[1]].noNegate;
return true;
}))return[];
return rows;
}catch(_unused){
return[];
}
}

var allMoveStats=function(n){return{atk:n,def:n,spa:n,spd:n,spe:n};};
var BOOST_OVERRIDES={
acidarmor:{def:2},agility:{spe:2},amnesia:{spd:2},ancientpower:allMoveStats(1),
aquastep:{spe:1},aromaticmist:{spd:1},aurawheel:{spe:1},autotomize:{spe:2},
barrier:{def:2},bellydrum:{atk:12},bulkup:{atk:1,def:1},calmmind:{spa:1,spd:1},
charge:{spd:1},chargebeam:{spa:1},clangoroussoul:allMoveStats(1),clangoroussoulblaze:allMoveStats(1),
coaching:{atk:1,def:1},coil:{atk:1,def:1,accuracy:1},cosmicpower:{def:1,spd:1},
cottonguard:{def:3},curse:{atk:1,def:1,spe:-1},defendorder:{def:1,spd:1},
defensecurl:{def:1},diamondstorm:{def:2},doubleteam:{evasion:1},
dragondance:{atk:1,spe:1},esperwing:{spe:1},extremeevoboost:allMoveStats(2),
fierydance:{spa:1},filletaway:{atk:2,spa:2,spe:2},flamecharge:{spe:1},
geargup:{atk:1,spa:1},geomancy:{spa:2,spd:2,spe:2},growth:{atk:1,spa:1},
harden:{def:1},honeclaws:{atk:1,accuracy:1},howl:{atk:1},irondefense:{def:2},
magneticflux:{def:1,spd:1},meditate:{atk:1},metalclaw:{atk:1},meteormash:{atk:1},
minimize:{evasion:2},mysticalpower:{spa:1},nastyplot:{spa:2},noretreat:allMoveStats(1),
ominouswind:allMoveStats(1),poweruppunch:{atk:1},psyshieldbash:{def:1},
quiverdance:{spa:1,spd:1,spe:1},rapidspin:{spe:1},rockpolish:{spe:2},
scaleshot:{def:-1,spe:1},sharpen:{atk:1},shellsmash:{atk:2,def:-1,spa:2,spd:-1,spe:2},
shelter:{def:2},shiftgear:{atk:1,spe:2},silverwind:allMoveStats(1),skullbash:{def:1},
steelwing:{def:1},stuffcheeks:{def:2},swordsdance:{atk:2},tailglow:{spa:3},
takeheart:{spa:1,spd:1},tidyup:{atk:1,spe:1},torchsong:{spa:1},trailblaze:{spe:1},
victorydance:{atk:1,def:1,spe:1},withdraw:{def:1},workup:{atk:1,spa:1},
electroshot:{spa:1},meteorbeam:{spa:1},

closecombat:{def:-1,spd:-1},superpower:{atk:-1,def:-1},overheat:{spa:-2},
dracometeor:{spa:-2},leafstorm:{spa:-2},fleurcannon:{spa:-2},psychoboost:{spa:-2},
makeitrain:{spa:-1},vcreate:{def:-1,spd:-1,spe:-1},hammerarm:{spe:-1},
icehammer:{spe:-1},dragonascent:{def:-1,spd:-1},hyperspacefury:{def:-1},
headlongrush:{def:-1,spd:-1},spinout:{spe:-2},clangingscales:{def:-1}
};


var TARGET_BOOST_OVERRIDES={

swagger:{atk:2},flatter:{spa:1},decorate:{atk:2,spa:2},spicyextract:{atk:2,def:-2},

growl:{atk:-1},leer:{def:-1},tailwhip:{def:-1},screech:{def:-2},charm:{atk:-2},
featherdance:{atk:-2},sweetscent:{evasion:-2},scaryface:{spe:-2},stringshot:{spe:-2},
cottonspore:{spe:-2},babydolleyes:{atk:-1},confide:{spa:-1},captivate:{spa:-2},
eerieimpulse:{spa:-2},metalsound:{spd:-2},faketears:{spd:-2},tickle:{atk:-1,def:-1},
nobleroar:{atk:-1,spa:-1},partingshot:{atk:-1,spa:-1},tearfullook:{atk:-1,spa:-1},
venomdrench:{atk:-1,spa:-1,spe:-1},strengthsap:{atk:-1},memento:{atk:-2,spa:-2},
playnice:{atk:-1},kinesis:{accuracy:-1},sandattack:{accuracy:-1},smokescreen:{accuracy:-1},
flash:{accuracy:-1},tarshot:{spe:-1},toxicthread:{spe:-1},defog:{evasion:-1}
};var




DexSearch=function(){











































































































function DexSearch(){var searchType=arguments.length>0&&arguments[0]!==undefined?arguments[0]:'';var formatid=arguments.length>1&&arguments[1]!==undefined?arguments[1]:'';var species=arguments.length>2&&arguments[2]!==undefined?arguments[2]:'';this.query='';this.dex=Dex;this.typedSearch=null;this.results=null;this.prependResults=null;this.resultsComponent=null;this.selection=0;this.exactMatch=false;this.negatedQuery=false;this.pendingOr=null;this.previewSetKey='';this.orCandidates=Object.create(null);this.autocompleteQuery='';this.team=null;this.teamIndex=-1;this.moveSlot=-1;this.firstPokemonColumn='Number';this.numAbilityCols=0;this.sortCol=null;this.reverseSort=false;this.filters=null;
this.setType(searchType,formatid,species);
}DexSearch.getTypeName=function getTypeName(type){switch(type){case'pokemon':return TL(["Pok\xE9mon"]);case'type':return TL(["Types"]);case'pokefilter':return TL(["Filters"]);case'move':return TL(["Moves"]);case'item':return TL(["Items"]);case'ability':return TL(["Abilities"]);case'egggroup':return TL(["Egg Groups"]);case'category':return TL(["Categories"]);case'tier':return TL(["Tiers"]);case'article':return TL(["Article"]);case'weak':return TL(["Weaknesses"]);case'resists':return TL(["Resistances"]);case'stone':return TL(["Mix and Mega Items"]);case'moveflag':return TL(["Move Properties"]);case'movecoverage':return TL(["Coverage (defending typing)"]);case'or':return TL(["OR filter"]);case'into':case'from':return TL(["Cross Evolution Filters"]);default:return DexSearch.typeName[type];}};var _proto=DexSearch.prototype;_proto.

getTypedSearch=function getTypedSearch(searchType){var format=arguments.length>1&&arguments[1]!==undefined?arguments[1]:'';var speciesOrSet=arguments.length>2&&arguments[2]!==undefined?arguments[2]:'';
if(!searchType)return null;
switch(searchType){
case'pokemon':return new BattlePokemonSearch('pokemon',format,speciesOrSet);
case'item':return new BattleItemSearch('item',format,speciesOrSet);
case'move':return new BattleMoveSearch('move',format,speciesOrSet);
case'ability':return new BattleAbilitySearch('ability',format,speciesOrSet);
case'type':return new BattleTypeSearch('type',format,speciesOrSet);
case'category':return new BattleCategorySearch('category',format,speciesOrSet);
}
return null;
};_proto.

find=function find(query){var _this$typedSearch,_this$typedSearch2,_this$typedSearch4,_this$typedSearch5,_this$typedSearch6,_this$typedSearch7;
var rawQuery=query;
if(!query.includes('|')){
this.pendingOr=null;
this.orCandidates=Object.create(null);
this.autocompleteQuery='';
}
if(this.typedSearch&&Dex.getTeambuilderMods(this.typedSearch.formatid).length){
var key=JSON.stringify([this.typedSearch.set,this.team,this.moveSlot]);
if(key!==this.previewSetKey){
this.previewSetKey=key;
this.results=null;
this.typedSearch.baseResults=null;
this.typedSearch.baseIllegalResults=null;
this.typedSearch.illegalReasons=null;
}
}
if(this.typedSearch){
this.typedSearch.team=this.team;
this.typedSearch.teamIndex=this.teamIndex;
this.typedSearch.moveSlot=this.moveSlot;
}
(_this$typedSearch=this.typedSearch)==null||_this$typedSearch.prepareFilters(this.filters);
if(this.typedSearch&&!this.typedSearch.illegalReasons&&(
['move','ability'].includes(this.typedSearch.searchType)||
this.typedSearch.searchType==='item'&&
Dex.getTeambuilderMods(this.typedSearch.formatid).includes('fortemons')||
this.typedSearch.searchType==='pokemon')){
this.typedSearch.getResults(this.filters,this.sortCol,this.reverseSort);
}
if(this.typedSearch)this.typedSearch.activeFilters=this.filters;
this.negatedQuery=/^\s*!/.test(query)&&
['pokemon','move'].includes(((_this$typedSearch2=this.typedSearch)==null?void 0:_this$typedSearch2.searchType)||'');
query=this.isCoverageQuery(rawQuery)||rawQuery.includes('|')?rawQuery.trimStart().toLowerCase():
(this.negatedQuery?'!':'')+toID(query);
if(this.query===query&&this.results){
return false;
}
this.query=query;
if(!query){var _this$typedSearch3;
this.results=((_this$typedSearch3=this.typedSearch)==null?void 0:_this$typedSearch3.getResults(this.filters,this.sortCol,this.reverseSort))||[];
if(!this.filters&&!this.sortCol&&this.prependResults){
this.results=[].concat(this.prependResults.slice(),this.results);
}
}else{
this.results=this.textSearch(rawQuery);
}
if(((_this$typedSearch4=this.typedSearch)==null?void 0:_this$typedSearch4.searchType)==='move')this.results=this.groupBannedMoves(this.results||[]);
if(((_this$typedSearch5=this.typedSearch)==null?void 0:_this$typedSearch5.searchType)==='item'){
this.results=this.groupBannedItems(this.results||[]);
if(Dex.getTeambuilderMods(this.typedSearch.formatid).includes('fortemons')){
this.results=this.groupBannedMoves(this.results);
var moves=this.cleanSections(this.results.filter(function(row){return row[0]==='header'||row[0]==='move';}));
var items=this.cleanSections(this.results.filter(function(row){return row[0]!=='move';}));
this.results=[].concat(moves,items);
}
}
if(((_this$typedSearch6=this.typedSearch)==null?void 0:_this$typedSearch6.searchType)==='ability')this.results=this.groupBannedAbilities(this.results||[]);
if(((_this$typedSearch7=this.typedSearch)==null?void 0:_this$typedSearch7.searchType)==='pokemon'){
this.results=this.groupBannedPokemon(this.results||[]);
this.results=this.groupGods(this.results);
}
this.selection=this.getFirstResultIndex();
return true;
};_proto.

cleanSections=function cleanSections(rows){
return rows.filter(function(row,i){return row[0]!=='header'||rows[i+1]&&rows[i+1][0]!=='header';});
};_proto.

groupBannedPokemon=function groupBannedPokemon(rows){var _this=this;
var search=this.typedSearch;
var banned=[];
var seen=[];
var matches=function(row){var _this$filters;
if(row[0]!=='pokemon')return false;
if((_this$filters=_this.filters)!=null&&_this$filters.some(function(_ref){var type=_ref[0];return type==='stone';})){
var species=_this.dex.species.get(row[1]);
if(species.requiredItems.length||species.battleOnly||species.isMega||species.isPrimal||
search.filter(row,[['pokefilter','restricted']]))return false;
}
return search.filter(row,[['pokefilter','banned']]);
};
var rest=rows.filter(function(row){
if(!matches(row))return true;
if(!seen.includes(row[1]))banned.push(row);
seen.push(row[1]);
return false;
});


if(!this.query)for(var _i2=0,_ref3=search.baseIllegalResults||[];_i2<_ref3.length;_i2++){var row=_ref3[_i2];
if(seen.includes(row[1])||!matches(row)||this.filters&&!search.filter(row,this.filters))continue;
banned.push(row);
seen.push(row[1]);
}
if(!banned.length)return rows;
search.sort(banned,this.sortCol&&!['type','ability'].includes(this.sortCol)?this.sortCol:'name',
this.reverseSort);
var clean=this.cleanSections(rest);
var illegal=clean.findIndex(function(row){return row[0]==='header'&&(
row[1]===TL(["Illegal results"])||row[1]===TL(["Illegal Pok\xE9mon"]));});
_callSpread(clean.splice,clean,[illegal<0?clean.length:illegal,0,['header',TL(["Banned Pok\xE9mon"])]].concat(banned));
return clean;
};_proto.

groupBannedItems=function groupBannedItems(rows){var _Dex$getTeambuilderFo;
var search=this.typedSearch;
var banned=((_Dex$getTeambuilderFo=Dex.getTeambuilderFormatData(search.formatid))==null?void 0:_Dex$getTeambuilderFo.bannedItems)||[];
var stones=search.getMnmStones();
var extracted=[];
var seen=[];
var rest=rows.filter(function(row){
if(row[0]!=='item'||!banned.includes(row[1])||stones.includes(row[1]))return true;
if(!seen.includes(row[1]))extracted.push(row);
seen.push(row[1]);
return false;
});
if(!extracted.length)return rows;
var clean=this.cleanSections(rest);
var illegal=clean.findIndex(function(row){return row[0]==='header'&&(
row[1]===TL(["Illegal results"])||row[1]===TL(["Illegal Items"]));});
_callSpread(clean.splice,clean,[illegal<0?clean.length:illegal,0,['header',TL(["Banned Items"])]].concat(extracted));
return clean;
};_proto.

groupBannedAbilities=function groupBannedAbilities(rows){var _Dex$getTeambuilderFo2;
var banned=((_Dex$getTeambuilderFo2=Dex.getTeambuilderFormatData(this.typedSearch.formatid))==null?void 0:_Dex$getTeambuilderFo2.bannedAbilities)||[];
var extracted=[];
var rest=rows.filter(function(row){
if(row[0]!=='ability'||!banned.includes(row[1]))return true;
extracted.push(row);
return false;
});
if(!extracted.length)return rows;
var clean=this.cleanSections(rest);
var illegal=clean.findIndex(function(row){return row[0]==='header'&&row[1]===TL(["Illegal results"]);});
_callSpread(clean.splice,clean,[illegal<0?clean.length:illegal,0,['header',TL(["Banned Abilities"])]].concat(extracted));
return clean;
};_proto.

groupGods=function groupGods(rows){var _this2=this,_this$team,_clean$;
var search=this.typedSearch;
if(!Dex.getTeambuilderMods(search.formatid).includes('godlygift'))return rows;
var gods=[];
var seen=[];
var rest=rows.filter(function(row){
if(row[0]!=='pokemon'||!_this2.isGodCandidate(row[1]))return true;
if(!seen.includes(row[1]))gods.push(row);
seen.push(row[1]);
return false;
});
if(!this.query){for(var _i4=0,_Object$keys2=
Object.keys(BattlePokedex);_i4<_Object$keys2.length;_i4++){var id=_Object$keys2[_i4];
if(seen.includes(id)||!this.isGodCandidate(id))continue;
var row=['pokemon',id];
if(!this.filters||search.filter(row,this.filters))gods.push(row);
}
}
if(!gods.length)return rows;
if(this.sortCol&&!['type','ability'].includes(this.sortCol)){
search.sort(gods,this.sortCol,this.reverseSort);
}
var clean=this.cleanSections(rest);
var sortIndex=clean.findIndex(function(row){return row[0]==='sortpokemon';});
if(sortIndex>0)_callSpread(clean.unshift,clean,clean.splice(sortIndex,1));
var hasGod=(_this$team=this.team)==null?void 0:_this$team.some(function(set){return!!Dex.getGodlyGiftDonor(set,search.formatid);});
var illegal=clean.findIndex(function(row){return row[0]==='header'&&(
row[1]===TL(["Illegal results"])||row[1]===TL(["Illegal Pok\xE9mon"]));});
var index=hasGod?illegal<0?clean.length:illegal:((_clean$=clean[0])==null?void 0:_clean$[0])==='sortpokemon'?1:0;
_callSpread(clean.splice,clean,[index,0,['header',TL(["Gods"])]].concat(gods));
return clean;
};_proto.

isGodCandidate=function isGodCandidate(id){
var search=this.typedSearch;
if(!search||!Dex.getTeambuilderMods(search.formatid).includes('godlygift')||
!BattlePokedex[id]||BattlePokedex[id].exists===false)return false;
return Dex.isGodlyGiftSpecies(this.dex.species.get(id),search.formatid);
};_proto.

getDisplayIllegalLabel=function getDisplayIllegalLabel(id){var _this$typedSearch8;
var label=this.illegalLabel(id);
return label==='Banned'||label==='Restricted'||
((_this$typedSearch8=this.typedSearch)==null?void 0:_this$typedSearch8.searchType)==='pokemon'&&this.isGodCandidate(id)?null:label;
};_proto.

groupBannedMoves=function groupBannedMoves(rows){var _this$filters2,_Dex$getTeambuilderFo3,_Dex$getTeambuilderFo4;
var search=this.typedSearch;
if((_this$filters2=this.filters)!=null&&_this$filters2.some(function(_ref4){var type=_ref4[0],id=_ref4[1];return type==='moveflag'&&['hackmons','customgame'].includes(id);}))return rows;
var banned=[].concat(Dex.getTeambuilderBannedMoves(search.formatid));
var fortes=search.searchType==='item'?search.getForteMoves(true):null;
if(fortes)_callSpread(banned.push,banned,(((_Dex$getTeambuilderFo3=Dex.getTeambuilderFormatData(search.formatid))==null?void 0:_Dex$getTeambuilderFo3.restrictedMoves)||[]).
filter(function(id){return!banned.includes(id);}));
var restricted=Dex.getTeambuilderMods(search.formatid).includes('revelationmons')&&
this.moveSlot>=0&&this.moveSlot<search.getTypes(this.dex.species.get(search.species)).length?
((_Dex$getTeambuilderFo4=Dex.getTeambuilderFormatData(search.formatid))==null?void 0:_Dex$getTeambuilderFo4.restrictedMoves)||[]:[];
if(!banned.length&&!restricted.length)return rows;
var learned=fortes||(search.baseResults||search.getBaseResults()).
filter(function(row){return row[0]==='move';}).map(function(row){return row[1];});
var bannedRows=[];
var restrictedRows=[];
var rest=rows.filter(function(row){
if(row[0]!=='move'||!learned.includes(row[1])||
!banned.includes(row[1])&&!restricted.includes(row[1]))return true;
var isBanned=banned.includes(row[1]);
(isBanned?bannedRows:restrictedRows).push(row);
search.illegalReasons[row[1]]=isBanned?'Banned':'Restricted';
return false;
});
if(!bannedRows.length&&!restrictedRows.length)return rows;
var clean=this.cleanSections(rest);
var illegal=clean.findIndex(function(row){return row[0]==='header'&&row[1]===TL(["Illegal results"]);});
var grouped=[];
if(restrictedRows.length)_callSpread(grouped.push,grouped,[['header',TL(["Restricted Moves"])]].concat(restrictedRows));
if(bannedRows.length)_callSpread(grouped.push,grouped,[['header',fortes?TL(["Banned Fortemons Moves"]):TL(["Banned Moves"])]].concat(bannedRows));
_callSpread(clean.splice,clean,[illegal<0?clean.length:illegal,0].concat(grouped));
return clean;
};_proto.

getFirstResultIndex=function getFirstResultIndex(){
if(!this.results)return 0;
for(var i=0;i<this.results.length;i++){
if(!DexSearch.unselectableResultTypes.includes(this.results[i][0]))return i;
}
return 0;
};_proto.

moveSelection=function moveSelection(offset){var _this$results,_this$resultsComponen,_this$resultsComponen2;
if(!((_this$results=this.results)!=null&&_this$results.length))return false;
var index=this.selection;
do{
index+=offset;
}while(this.results[index]&&DexSearch.unselectableResultTypes.includes(this.results[index][0]));
if(!this.results[index])return false;
this.selection=index;
(_this$resultsComponen=this.resultsComponent)==null||_this$resultsComponen.scrollSelectedResult();
(_this$resultsComponen2=this.resultsComponent)==null||_this$resultsComponen2.updateSelection();
return true;
};_proto.

selectResult=function selectResult(){var _this$results2;var index=arguments.length>0&&arguments[0]!==undefined?arguments[0]:this.selection;
var result=(_this$results2=this.results)==null?void 0:_this$results2[index];
while(result&&DexSearch.unselectableResultTypes.includes(result[0])){var _this$results3;
index++;
result=(_this$results3=this.results)==null?void 0:_this$results3[index];
}
if(!result)return null;
if(this.addFilter(result)){
this.selection=0;
return null;
}
return result;
};_proto.


getResultName=function getResultName(result){
if(['weak','resists','moveflag','movecoverage','pokefilter'].includes(result[0])||this.negatedQuery){
return this.getFilterName((this.negatedQuery?'!':'')+result[0],result[1]);
}
switch(result[0]){
case'pokemon':
return this.dex.species.get(result[1]).name;
case'item':case'stone':
return this.dex.items.get(result[1]).name;
case'ability':
return this.dex.abilities.get(result[1]).name;
case'move':
if(result[1].startsWith('_')){
var _result$1$slice$split=result[1].slice(1).split('_'),slot=_result$1$slice$split[0],moveid=_result$1$slice$split[1];
return this.dex.moves.get(moveid).name+'|'+slot;
}
return this.dex.moves.get(result[1]).name;
case'or':case'into':case'from':return this.getFilterName(result[0],result[1]);
case'html':
case'header':
return'';
default:
return result[1];
}
};_proto.

getFilterName=function getFilterName(type,value){var _this3=this;
if(type.startsWith('!'))return'!'+this.getFilterName(type.slice(1),value);
switch(type){
case'weak':return'Weak '+this.capitalizeFirst(value);
case'resists':return'Resists '+this.capitalizeFirst(value);
case'type':case'category':return this.capitalizeFirst(value);
case'stone':return this.dex.items.get(value).name;
case'into':return TL(["Into"])+' '+this.dex.species.get(value).name;
case'from':return this.dex.species.get(value).name+' '+TL(["Into"]);
case'moveflag':return this.getMovePropertyName(value);
case'pokefilter':return this.getPokemonFilterName(value);
case'movecoverage':return TL(["Coverage"])+' '+value;
case'or':return'('+readSearchOr(value).map(function(_ref5){var kind=_ref5[0],target=_ref5[1];return _this3.getFilterName(kind,target);}).join(' | ')+')';
case'move':return this.dex.moves.get(value).name;
case'ability':return this.dex.abilities.get(value).name;
case'pokemon':return this.dex.species.get(value).name;
default:return value;
}
};_proto.

getFilterPrefix=function getFilterPrefix(type){
if(!['type','weak','resists','ability','move','tier','egggroup','category',
'moveflag','movecoverage','pokefilter'].includes(type)){
return'';
}
return(this.negatedQuery?'!':'')+(type==='weak'?'Weak ':type==='resists'?'Resists ':'');
};_proto.

getPokemonFilterName=function getPokemonFilterName(id){
switch(id){
case'mega':return TL(["Mega"]);
case'fe':return TL(["Fully Evolved"]);
case'recovery':return TL(["Recovery"]);
case'pivot':return TL(["Pivot"]);
case'phaze':return TL(["Phaze"]);
case'priority':return TL(["Priority"]);
case'removal':return TL(["Removal"]);
case'legendary':return TL(["Legendary"]);
case'boxlegend':return TL(["Box Legends"]);
case'mythical':return TL(["Mythical"]);
case'hazards':return TL(["Hazards"]);
case'selfko':return TL(["Self KO"]);
case'restricted':return TL(["Restricted"]);
case'banned':return TL(["Banned"]);
case'realbulk':return TL(["Real Bulk"]);
case'stage1':return TL(["Stage 1"]);
case'stage2':return TL(["Stage 2"]);
case'stage3':return TL(["Stage 3"]);
}
return id;
};_proto.

getPokemonFilterSuggestions=function getPokemonFilterSuggestions(query){var _this4=this;
var id=toID(query);
return Object.keys(POKEMON_FILTERS).filter(function(key){var _this4$typedSearch;
var filter=POKEMON_FILTERS[key];
if(filter.crossEvolution&&!Dex.isCrossEvolution(((_this4$typedSearch=_this4.typedSearch)==null?void 0:_this4$typedSearch.formatid)||''))return false;
if(_this4.negatedQuery&&filter.noNegate)return false;
return[key,filter.name].concat(filter.aliases).some(function(name){return toID(name).startsWith(id);});
}).map(function(key){return['pokefilter',toID(key)];});
};_proto.

parseOrBranch=function parseOrBranch(text){var _this$typedSearch9,_this5=this,_this$typedSearch0;
text=text.trim();
var negated=text.startsWith('!');
if(negated)text=text.slice(1).trim();
var wrap=function(type,value){return[(negated?'!':'')+type,value];};
var id=toID(text);
var matchedType=this.dex.types.names().find(function(type){return toID(type)===id;});
if(matchedType)return wrap('type',matchedType);
if(((_this$typedSearch9=this.typedSearch)==null?void 0:_this$typedSearch9.searchType)==='move'){
var matchedCategory=['Physical','Special','Status'].find(function(category){return toID(category)===id;});
if(matchedCategory)return wrap('category',matchedCategory);
var _property=Object.keys(MOVE_PROPERTY_FILTERS).find(function(key){return key!=='new'&&
!MOVE_PROPERTY_FILTERS[key].noNegate&&
[key,MOVE_PROPERTY_FILTERS[key].name].concat(MOVE_PROPERTY_FILTERS[key].aliases).some(function(name){return toID(name)===id;});});
if(_property)return wrap('moveflag',_property);
if(this.isCoverageQuery(text)){
var targets=text.replace(/^(coverage|cov)\s*/i,'').split(/[\s,/]+/).filter(Boolean);
var types=targets.map(function(target){return _this5.dex.types.names().find(function(type){return toID(type)===toID(target);});});
if(types.length&&types.every(Boolean))return wrap('movecoverage',types.join('/'));
}
return null;
}
if(((_this$typedSearch0=this.typedSearch)==null?void 0:_this$typedSearch0.searchType)!=='pokemon')return null;
var property=this.getPokemonFilterSuggestions(text).find(function(row){
var filter=POKEMON_FILTERS[row[1]];
return!filter.noNegate&&[row[1],filter.name].concat(filter.aliases).some(function(name){return toID(name)===id;});
});
if(property)return wrap('pokefilter',property[1]);
var normalized=this.normalizeFilterQuery(text);
var matchup=['weak','resists'].find(function(mode){return normalized.startsWith(mode);});
if(matchup){
var target=this.dex.types.names().find(function(type){return toID(type)===normalized.slice(matchup.length);});
if(target)return wrap(matchup,target);
}
var explicit=/^(move|ability|tier|egggroup)\s*:\s*(.+)$/i.exec(text);
var value=explicit?explicit[2]:text;
if(!explicit||explicit[1].toLowerCase()==='ability'){
var ability=this.dex.abilities.get(value);
if(ability.exists)return wrap('ability',ability.name);
}
if(!explicit||explicit[1].toLowerCase()==='move'){
var move=this.dex.moves.get(value);
if(move.exists)return wrap('move',move.id);
}
if((!explicit||explicit[1].toLowerCase()==='tier')&&
/^(ag|uber|ou|uubl|uu|rubl|ru|nubl|nu|publ|pu|zu|nfe|lc)$/i.test(value)){
return wrap('tier',/^uber$/i.test(value)?'Uber':value.toUpperCase());
}
if((explicit==null?void 0:explicit[1].toLowerCase())==='egggroup'){
var matchedEgg=['Monster','Water 1','Bug','Flying','Field','Fairy','Grass','Human-Like','Water 3',
'Mineral','Amorphous','Water 2','Ditto','Dragon','Undiscovered'].find(function(egg){return toID(egg)===toID(value);});
if(matchedEgg)return wrap('egggroup',matchedEgg);
}
return null;
};_proto.

getOrSuggestion=function getOrSuggestion(id){
return this.orCandidates[id];
};_proto.
getAutocompleteQuery=function getAutocompleteQuery(){
return this.query.includes('|')?this.autocompleteQuery:this.query;
};_proto.
orBranchForSuggestion=function orBranchForSuggestion(row){
var type=row[0];
var value=row[1];
if(type==='pokefilter'){
if(!POKEMON_FILTERS[value]||POKEMON_FILTERS[value].noNegate)return null;
}else if(type==='moveflag'){
if(!MOVE_PROPERTY_FILTERS[value]||MOVE_PROPERTY_FILTERS[value].noNegate||value==='new')return null;
}else if(['type','weak','resists','category'].includes(type)){
value=this.capitalizeFirst(value);
}else if(type==='ability'){
value=this.dex.abilities.get(value).name;
}else if(type==='move'){
value=this.dex.moves.get(value).id;
}else if(type==='tier'){
var tiers={uber:'Uber',caplc:'CAP LC',capnfe:'CAP NFE'};
value=tiers[value]||value.toUpperCase();
}else if(type==='egggroup'){
return this.parseOrBranch((this.negatedQuery?'!':'')+'egggroup: '+value);
}
return[(this.negatedQuery?'!':'')+type,value];
};_proto.

orSuggestions=function orSuggestions(query){var _this$typedSearch11;
this.pendingOr=null;
this.orCandidates=Object.create(null);
this.exactMatch=false;
var parts=query.split('|');
var prior;
var branches=[];
if(!parts[0].trim()){var _this$filters3;
prior=(_this$filters3=this.filters)==null?void 0:_this$filters3[this.filters.length-1];
if(!prior)return[['header',TL(["Complete each filter on either side of |"])]];
_callSpread(branches.push,branches,prior[0]==='or'?readSearchOr(prior[1]):[prior]);
parts.shift();
}
var tail=parts.pop().trimStart();
var duplicate=function(branch){return branches.some(function(existing){return(
existing[0]===branch[0]&&existing[1]===branch[1]);});};for(var _i6=0;_i6<
parts.length;_i6++){var text=parts[_i6];
var branch=this.parseOrBranch(text);
if(!branch)return[['header',TL(["Complete each filter on either side of |"])]];
if(!duplicate(branch))branches.push(branch);
}
var originalQuery=this.query;
var originalFilters=this.filters;
this.query=tail;
this.autocompleteQuery=tail;
this.filters=prior?this.filters.slice(0,-1):this.filters;
var suggestions;
try{
if(tail){
suggestions=this.textSearch(tail);
}else{var _this$typedSearch1,_suggestions,_this$typedSearch10,_suggestions2;
this.negatedQuery=false;
suggestions=[['header',DexSearch.getTypeName('type')]].concat(
this.dex.types.names().map(function(type){return['type',toID(type)];}));
if(((_this$typedSearch1=this.typedSearch)==null?void 0:_this$typedSearch1.searchType)==='move')_callSpread((_suggestions=suggestions).push,_suggestions,[
['header',DexSearch.getTypeName('category')]].concat(
['physical','special','status'].map(function(id){return['category',id];}).slice(),[
['header',DexSearch.getTypeName('moveflag')]],this.getFilterSuggestions('')));
if(((_this$typedSearch10=this.typedSearch)==null?void 0:_this$typedSearch10.searchType)==='pokemon')_callSpread((_suggestions2=suggestions).push,_suggestions2,[
['header',TL(["Filters"])]].concat(this.getPokemonFilterSuggestions('')));
}
}finally{
this.query=originalQuery;
this.filters=originalFilters;
}
var rows=[];
var allowed=((_this$typedSearch11=this.typedSearch)==null?void 0:_this$typedSearch11.searchType)==='move'?['type','category','moveflag','movecoverage']:
['type','weak','resists','move','ability','tier','egggroup','pokefilter'];for(var _i8=0,_suggestions4=
suggestions;_i8<_suggestions4.length;_i8++){var row=_suggestions4[_i8];
if(row[0]==='header'){rows.push(row);continue;}
if(!allowed.includes(row[0]))continue;
var _branch=this.orBranchForSuggestion(row);
if(!_branch||duplicate(_branch))continue;
var value=encodeURIComponent(JSON.stringify([].concat(branches,[_branch])));
if(!readSearchOr(value).length||this.orCandidates[value])continue;
this.orCandidates[value]=row;
rows.push(['or',value]);
}
if(!Object.keys(this.orCandidates).length)return[['header',TL(["Complete each filter on either side of |"])]];
this.pendingOr={value:'',prior:prior};
return this.cleanSections(rows);
};_proto.

isCoverageQuery=function isCoverageQuery(query){var _this$typedSearch12;
return((_this$typedSearch12=this.typedSearch)==null?void 0:_this$typedSearch12.searchType)==='move'&&/^!?\s*(coverage|cov)(\s|$)/i.test(query.trimStart());
};_proto.

coverageSuggestions=function coverageSuggestions(query){
var arg=query.replace(/^(coverage|cov)\s*/i,'');
var tokens=arg.split(/[\s,/]+/).filter(Boolean).map(toID);
var partial=arg&&!/[\s,/]$/.test(arg)?tokens.pop()||'':'';
var types=this.dex.types.names().filter(function(type){return type!=='Stellar';});
var findType=function(id){return types.find(function(type){return toID(type)===id;});};
var fixed=[];for(var _i0=0;_i0<
tokens.length;_i0++){var id=tokens[_i0];
var type=findType(id);
if(!type)return[['html',TL(["Unknown defending type."])]];
if(!fixed.includes(type))fixed.push(type);
}
var rows=[];
if(fixed.length&&!partial)rows.push(['movecoverage',fixed.join('/')]);
var candidates=types.filter(function(type){return!fixed.includes(type)&&toID(type).startsWith(partial);});
candidates.sort(function(a,b){return Number(toID(b)===partial)-Number(toID(a)===partial);});for(var _i10=0;_i10<
candidates.length;_i10++){var _type=candidates[_i10];rows.push(['movecoverage',[].concat(fixed,[_type]).join('/')]);}
return rows;
};_proto.

getMovePropertyName=function getMovePropertyName(id){
switch(id){
case'multihit':return TL(["Multihit"]);
case'technician':return TL(["Technician"]);
case'new':return TL(["New"]);
case'sf':return TL(["Sheer Force"]);
case'slicing':return TL(["Slicing"]);
case'recoil':return TL(["Recoil"]);
case'stab':return TL(["STAB"]);
case'contact':return TL(["Contact"]);
case'punch':return TL(["Punch"]);
case'recovery':return TL(["Recovery"]);
case'crit':return TL(["Crit"]);
case'dance':return TL(["Dance"]);
case'priority':return TL(["Priority"]);
case'sound':return TL(["Sound"]);
case'phaze':return TL(["Phaze"]);
case'boostsstats':return TL(["Boosts Stats"]);
case'lowersstats':return TL(["Lowers Stats"]);
case'lowerstargetstats':return TL(["Lowers Target Stats"]);
case'bullet':return TL(["Bullet"]);
case'pulse':return TL(["Pulse"]);
case'powder':return TL(["Powder"]);
case'bite':return TL(["Bite"]);
case'wind':return TL(["Wind"]);
case'removal':return TL(["Removal"]);
case'hazards':return TL(["Hazards"]);
case'pivot':return TL(["Pivot"]);
case'trapping':return TL(["Trapping"]);
case'selfko':return TL(["Self KO"]);
case'burn':return TL(["Burns"]);
case'paralyze':return TL(["Paralyzes"]);
case'sleep':return TL(["Sleeps"]);
case'poison':return TL(["Poisons"]);
case'freeze':return TL(["Freezes"]);
case'natdex':return TL(["National Dex"]);
case'customgame':return TL(["Custom Game"]);
case'hackmons':return TL(["Hackmons"]);
case'bypass':return TL(["Bypasses Substitute"]);
case'spread':return TL(["Spread"]);
default:return id;
}
};_proto.

getMovePropertyMatchEnd=function getMovePropertyMatchEnd(id){
var name=this.getMovePropertyName(id);
var query=toID(this.getAutocompleteQuery());
for(var end=1;end<=name.length;end++){
if(toID(name.slice(0,end))===query)return end;
}
return query?name.length:0;
};_proto.

normalizeFilterQuery=function normalizeFilterQuery(query){
var id=toID(query);
var aliases=[
['resistantto','resists'],['resistances','resists'],['resistance','resists'],
['resistant','resists'],['resists','resists'],['resist','resists'],
['weaknesses','weak'],['weakness','weak'],['weakto','weak'],
['megastones','stone'],['megastone','stone'],['mixandmega','stone'],
['mixnmega','stone'],['mixmega','stone'],['stones','stone'],['stone','stone'],
['mega','stone'],['mnm','stone'],['mm','stone']];

var leadingType=this.dex.types.names().find(function(type){return id.startsWith(toID(type))&&id.length>toID(type).length;});
if(leadingType){
var typeid=toID(leadingType);
var suffix=id.slice(typeid.length);
var match=aliases.find(function(_ref6){var alias=_ref6[0],canonical=_ref6[1];return(canonical==='weak'||canonical==='resists')&&(
alias===suffix||suffix.length>=2&&alias.startsWith(suffix));});
if(match)return match[1]+typeid;
if(suffix==='weak')return'weak'+typeid;
}


if(!aliases.some(function(_ref7){var alias=_ref7[0];return alias===id;})&&
this.hasStoneQueryMatch(id)){
return'stone'+id;
}for(var _i12=0;_i12<
aliases.length;_i12++){var _ref8=aliases[_i12];var alias=_ref8[0];var canonical=_ref8[1];
if(id.startsWith(alias)){
var target=id.slice(alias.length);


if(canonical==='stone'&&target&&
!this.hasStoneQueryMatch(target))continue;
return canonical+target;
}
if(id.length>=3&&alias.startsWith(id)&&!canonical.startsWith(id))return canonical;
}
return id;
};_proto.

hasStoneQueryMatch=function hasStoneQueryMatch(query){var _this$typedSearch13,_this6=this;
return!!((_this$typedSearch13=this.typedSearch)!=null&&_this$typedSearch13.getMnmStones().some(function(item){return _this6.stoneQueryMatches(item,query);}));
};_proto.

stoneQueryMatches=function stoneQueryMatches(id,query){var _window$BattleAliases;
var resolved=toID(((_window$BattleAliases=window.BattleAliases)==null?void 0:_window$BattleAliases[query])||query);
if(id.startsWith(query)||id.startsWith(resolved))return true;
var donor=Dex.getMixAndMegaForme(this.dex,this.dex.items.get(id));
return!!donor&&(donor.base.id.startsWith(resolved)||donor.forme.id.startsWith(resolved));
};_proto.

getStoneMatchEnd=function getStoneMatchEnd(id){
var query=this.normalizeFilterQuery(this.getAutocompleteQuery()).replace(/^stone/,'');
if(!query)return 0;
var name=this.dex.items.get(id).name;
for(var end=1;end<=name.length;end++){
if(toID(name.slice(0,end))===query)return end;
}
return this.stoneQueryMatches(toID(id),query)?name.length:0;
};_proto.

getMatchupPrefixHighlight=function getMatchupPrefixHighlight(type){
if(type!=='weak'&&type!=='resists')return 0;
var query=this.normalizeFilterQuery(this.getAutocompleteQuery());
if(!query)return 0;
var prefix=type==='weak'?'Weak':'Resists';
var normalized=toID(prefix);
if(normalized.startsWith(query)){
for(var end=1;end<=prefix.length;end++){
if(toID(prefix.slice(0,end))===query)return end;
}
}
if(query.startsWith(normalized))return prefix.length;
return type==='weak'&&query.startsWith('weak')?4:0;
};_proto.

getMatchupHighlight=function getMatchupHighlight(id){
var query=this.normalizeFilterQuery(this.getAutocompleteQuery()).replace(/^(?:weak|resists)/,'');
return query&&id.startsWith(query)?query.length:0;
};_proto.

setType=function setType(searchType){var _this$typedSearch14;var format=arguments.length>1&&arguments[1]!==undefined?arguments[1]:'';var speciesOrSet=arguments.length>2&&arguments[2]!==undefined?arguments[2]:'';
this.negatedQuery=false;

this.results=null;

if(searchType!==((_this$typedSearch14=this.typedSearch)==null?void 0:_this$typedSearch14.searchType)){
this.filters=null;
this.sortCol=null;
}
this.typedSearch=this.getTypedSearch(searchType,format,speciesOrSet);
this.numAbilityCols=0;
if(this.typedSearch){
this.dex=this.typedSearch.dex;
if(searchType==='pokemon'&&this.dex.gen>=3&&this.dex.modid!=='gen7letsgo'){
this.numAbilityCols=this.dex.gen<5?1:2;
}
}
};_proto.
getDisplayTypes=function getDisplayTypes(species){
return this.typedSearch&&(this.typedSearch.isMixAndMega()||Dex.isNicknameFormat(this.typedSearch.formatid)||
Dex.getTeambuilderMods(this.typedSearch.formatid).some(function(mod){return['thecardgame','bonustype'].includes(mod);}))?
this.getTypes(species):species.types;
};_proto.

getTypes=function getTypes(species){var _this$typedSearch15;
return((_this$typedSearch15=this.typedSearch)==null?void 0:_this$typedSearch15.getTypes(species,this.filters))||species.types;
};_proto.
getAbilities=function getAbilities(species){var _this$typedSearch16;
return((_this$typedSearch16=this.typedSearch)==null?void 0:_this$typedSearch16.getPreviewSpecies(species,this.filters).abilities)||species.abilities;
};_proto.
getNicknameFilterHeader=function getNicknameFilterHeader(){
var mods=this.typedSearch?Dex.getTeambuilderMods(this.typedSearch.formatid):[];
return mods.includes('inheritance')?TL(["Inheritance Filters"]):mods.includes('franticfusions')?
TL(["Frantic Fusions Filters"]):TL(["Cross Evolution Filters"]);
};_proto.
getDonorIconHTML=function getDonorIconHTML(type,id){var _this$typedSearch17;
if(id.startsWith('_'))id=id.split('_').slice(2).join('_');
var donor=type==='into'||type==='from'?this.dex.species.get(id):
this.dex.species.get(((_this$typedSearch17=this.typedSearch)==null?void 0:_this$typedSearch17.donors[toID(id)])||'');
if(!donor.exists)return'';
var title=(type==='into'||type==='from'?'':'Shared by ')+donor.name;
return"<span class=\"donor-icon\" title=\""+Dex.sanitizeName(title)+"\" style=\""+Dex.getPokemonIcon(donor.id)+"\"></span>";
};_proto.

getFormatFilterMatchEnd=function getFormatFilterMatchEnd(type,id){
var name=this.getFilterName(type,id);
var query=toID(this.getAutocompleteQuery());
for(var end=1;end<=name.length;end++){
if(toID(name.slice(0,end))===query)return end;
}
return 0;
};_proto.

getPokemonSelection=function getPokemonSelection(name){var _this$typedSearch18,_this$filters4,_this$filters5;
if(((_this$typedSearch18=this.typedSearch)==null?void 0:_this$typedSearch18.searchType)!=='pokemon'||!Dex.isNicknameFormat(this.typedSearch.formatid)){
return{species:name};
}
var into=(_this$filters4=this.filters)==null||(_this$filters4=_this$filters4.find(function(filter){return filter[0]==='into';}))==null?void 0:_this$filters4[1];
var from=(_this$filters5=this.filters)==null||(_this$filters5=_this$filters5.find(function(filter){return filter[0]==='from';}))==null?void 0:_this$filters5[1];
var species=this.dex.species.get(from||name);
var donor=this.dex.species.get(into||(from?name:''));
if(!Dex.getTeambuilderDonor(species,this.typedSearch.formatid,donor.name))return{species:name};
return{species:species.name,nickname:donor.name};
};_proto.

getPokemonFilterItem=function getPokemonFilterItem(){var _this$typedSearch19,_this$filters6;
if(((_this$typedSearch19=this.typedSearch)==null?void 0:_this$typedSearch19.searchType)!=='pokemon'||!this.typedSearch.isMixAndMega())return;
var id=(_this$filters6=this.filters)==null||(_this$filters6=_this$filters6.find(function(filter){return filter[0]==='stone';}))==null?void 0:_this$filters6[1];
if(!id)return;
var item=this.dex.items.get(id);
return Dex.getMixAndMegaForme(this.dex,item)?item.name:undefined;
};_proto.

getStonePreview=function getStonePreview(itemid){var _search$set;
var search=this.typedSearch;
if(!(search!=null&&search.isMixAndMega())||!((_search$set=search.set)!=null&&_search$set.species))return null;
var item=search.dex.items.get(itemid);
if(!Dex.getMixAndMegaForme(search.dex,item))return null;
return Dex.getMixAndMegaSpecies(search.dex.species.get(search.set.species),search.formatid,itemid);
};_proto.
isNoHoldsBarred=function isNoHoldsBarred(){
return!!this.typedSearch&&Dex.getTeambuilderMods(this.typedSearch.formatid).includes('noholdsbarred');
};_proto.

getCombinedStatsHTML=function getCombinedStatsHTML(stats){
return"<span class=\"col statcol\"><em>HP</em><br />"+stats.hp+"</span>"+("<span class=\"col statcol\"><em>Off</em><br />"+(
stats.atk+stats.spa)+"</span>")+("<span class=\"col statcol\"><em>Res</em><br />"+(
stats.def+stats.spd)+"</span>")+("<span class=\"col statcol\"><em>Spe</em><br />"+
stats.spe+"</span>");
};_proto.

getMove=function getMove(id){var slot=arguments.length>1&&arguments[1]!==undefined?arguments[1]:this.moveSlot;
var move=this.dex.moves.get(id);
return this.typedSearch?Dex.getTeambuilderMove(move,this.typedSearch.formatid,this.typedSearch.set,slot):move;
};_proto.
getBaseStats=function getBaseStats(species){var _this$typedSearch20;
return((_this$typedSearch20=this.typedSearch)==null?void 0:_this$typedSearch20.getBaseStats(species,this.filters))||species.baseStats;
};_proto.

capitalizeFirst=function capitalizeFirst(str){
return str.charAt(0).toUpperCase()+str.slice(1);
};_proto.
addFilter=function addFilter(entry){var _this7=this;
if(!this.typedSearch)return false;
entry=entry.slice();
var _entry=entry,type=_entry[0];
var negated=type.startsWith('!')||this.negatedQuery;
if(type.startsWith('!'))type=type.slice(1);
if(type==='or'&&['pokemon','move'].includes(this.typedSearch.searchType)){
if(!readSearchOr(entry[1]).length)return false;
this.filters||(this.filters=[]);
var last=this.filters[this.filters.length-1];
var pending=this.pendingOr;
if(last&&pending!=null&&pending.prior&&!!this.orCandidates[entry[1]]&&
last[0]===pending.prior[0]&&last[1]===pending.prior[1]){
this.filters.pop();
}
this.filters.push(['or',entry[1]]);
this.pendingOr=null;
this.results=null;
return true;
}

if(this.typedSearch.searchType==='pokemon'){
if((type==='into'||type==='from')&&Dex.isNicknameFormat(this.typedSearch.formatid)){
var species=this.dex.species.get(entry[1]);
if(negated||!species.exists||species.battleOnly||(
Dex.isCrossEvolution(this.typedSearch.formatid)?
type==='into'?!Dex.isCrossEvolutionDonor(species,this.typedSearch.formatid):!species.nfe:
type==='into'&&!Dex.isNicknameDonor(species,this.typedSearch.formatid)))return false;
this.filters=(this.filters||[]).filter(function(filter){return filter[0]!=='into'&&filter[0]!=='from';});
this.filters.push([type,species.id]);
this.results=null;
return true;
}
if(type==='stone'){
if(negated||!this.typedSearch.getMnmStones().includes(toID(entry[1])))return false;
this.filters=(this.filters||[]).filter(function(filter){return filter[0]!=='stone';});
this.filters.push(['stone',toID(entry[1])]);
this.results=null;
return true;
}
if(type==='pokefilter'){
var _filter=POKEMON_FILTERS[entry[1]];
if(!_filter||negated&&_filter.noNegate||
_filter.crossEvolution&&!Dex.isCrossEvolution(this.typedSearch.formatid))return false;
}
if(type===this.sortCol)this.sortCol=null;
if(!['type','weak','resists','move','ability','egggroup','tier','pokefilter'].includes(type))return false;
if(['type','weak','resists'].includes(type))entry[1]=this.capitalizeFirst(entry[1]);
if(type==='move')entry[1]=toID(entry[1]);
if(type==='ability')entry[1]=this.dex.abilities.get(entry[1]).name;
if(type==='tier'){

var tierTable={
uber:"Uber",
caplc:"CAP LC",
capnfe:"CAP NFE"
};
entry[1]=toID(entry[1]);
entry[1]=tierTable[entry[1]]||entry[1].toUpperCase();
}
entry[0]=(negated?'!':'')+type;
if(!this.filters)this.filters=[];
this.results=null;for(var _i14=0,_this$filters8=
this.filters;_i14<_this$filters8.length;_i14++){var _filter2=_this$filters8[_i14];
if(_filter2[0]===entry[0]&&_filter2[1]===entry[1]){
return true;
}
}
this.filters.push(entry.slice(0,2));
return true;
}else if(this.typedSearch.searchType==='move'){
if(type===this.sortCol)this.sortCol=null;
if(!['type','category','pokemon','moveflag','movecoverage','pokefilter'].includes(type))return false;
if(type==='moveflag'&&(!Object.keys(MOVE_PROPERTY_FILTERS).includes(entry[1])||
negated&&MOVE_PROPERTY_FILTERS[entry[1]].noNegate))return false;
if(type==='movecoverage'){
var types=entry[1].split('/').map(function(id){return _this7.dex.types.get(id);});
if(!types.length||types.some(function(effect){return!effect.exists||effect.name==='Stellar';}))return false;
entry[1]=types.map(function(effect){return effect.name;}).join('/');
}
if(type==='type')entry[1]=this.capitalizeFirst(entry[1]);
if(type==='category')entry[1]=this.capitalizeFirst(entry[1]);
if(type==='pokemon')entry[1]=toID(entry[1]);
entry[0]=(negated?'!':'')+type;
if(!this.filters)this.filters=[];
if(!this.filters.some(function(filter){return filter[0]===entry[0]&&filter[1]===entry[1];})){
this.filters.push(entry.slice(0,2));
}
this.results=null;
return true;
}
return false;
};_proto.

removeFilter=function removeFilter(entry){
if(!this.filters)return false;
if(entry){
var filterid=entry.join(':');
var deleted=null;

for(var i=0;i<this.filters.length;i++){
if(filterid===this.filters[i].join(':')){
deleted=this.filters[i];
this.filters.splice(i,1);
break;
}
}
if(!deleted)return false;
}else{
this.filters.pop();
}
if(!this.filters.length)this.filters=null;
this.results=null;
return true;
};_proto.

toggleSort=function toggleSort(sortCol){
if(this.sortCol===sortCol){
if(!this.reverseSort){
this.reverseSort=true;
}else{
this.sortCol=null;
this.reverseSort=false;
}
}else{
this.sortCol=sortCol;
this.reverseSort=false;
}
this.results=null;
};_proto.

filterLabel=function filterLabel(filterType){var _this$typedSearch21;
if(filterType==='move'&&((_this$typedSearch21=this.typedSearch)==null?void 0:_this$typedSearch21.searchType)==='item'&&
Dex.getTeambuilderMods(this.typedSearch.formatid).includes('fortemons'))return null;
if(this.typedSearch&&this.typedSearch.searchType!==filterType){
return'Filter';
}
return null;
};_proto.
illegalLabel=function illegalLabel(id){var _this$typedSearch22;
var search=this.typedSearch;
var data=search&&Dex.getTeambuilderFormatData(search.formatid);

if((search==null?void 0:search.searchType)==='ability'&&data!=null&&data.bannedAbilities.includes(id))return'Banned';
if((search==null?void 0:search.searchType)==='item'&&data!=null&&data.bannedItems.includes(id))return'Banned';
if((search==null?void 0:search.searchType)==='item'&&Dex.getTeambuilderMods(search.formatid).includes('fortemons')&&
this.dex.moves.get(id).exists&&!this.dex.items.get(id).exists){
return search.getForteMoves().includes(id)?null:search.getForteMoves(true).includes(id)?'Banned':'Illegal';
}
if((search==null?void 0:search.searchType)==='item'&&search.getMnmBannedItems().includes(id))return'Banned';
return((_this$typedSearch22=this.typedSearch)==null||(_this$typedSearch22=_this$typedSearch22.illegalReasons)==null?void 0:_this$typedSearch22[id])||null;
};_proto.

getTier=function getTier(species){var _this$typedSearch23;
return((_this$typedSearch23=this.typedSearch)==null?void 0:_this$typedSearch23.getTier(species))||'';
};_proto.

textSearch=function textSearch(query){var _this$typedSearch24,_this$typedSearch25,_this$typedSearch26,_this8=this,_this$typedSearch27;
if(query.includes('|')&&['pokemon','move'].includes(((_this$typedSearch24=this.typedSearch)==null?void 0:_this$typedSearch24.searchType)||'')){
return this.orSuggestions(query);
}
var searchType=(_this$typedSearch25=this.typedSearch)==null?void 0:_this$typedSearch25.searchType;
if(searchType==='item'&&(_this$typedSearch26=this.typedSearch)!=null&&_this$typedSearch26.isMixAndMega()){
var _rows=this.searchIndex(query);
var stones=this.typedSearch.getMnmStones();
var stoneRows=_rows.filter(function(row){return row[0]==='item'&&stones.includes(row[1]);});
var rest=_rows.filter(function(row){return row[0]!=='item'||!stones.includes(row[1]);});
if(!stoneRows.length)return _rows;
return[].concat(this.typedSearch.groupMnmItems(stoneRows).slice(),
rest.filter(function(row,i){return row[0]!=='header'||rest[i+1]&&rest[i+1][0]!=='header';}));
}
if(searchType!=='pokemon'&&searchType!=='move')return this.searchIndex(query);
this.negatedQuery=/^\s*!/.test(query);
var body=(this.isCoverageQuery(query)?query.trimStart():query.trim()).replace(/^!\s*/,'');
var types=this.dex.types.names();
var rows=body?this.searchIndex(body):[];
if(!body&&this.negatedQuery){var _rows2,_rows3;
rows=[['header',DexSearch.getTypeName('type')]].concat(types.map(function(type){return['type',toID(type)];}));
if(searchType==='move')_callSpread((_rows2=rows).push,_rows2,[['header',DexSearch.getTypeName('category')]].concat(
['physical','special','status'].map(function(id){return['category',id];}).slice(),[
['header',DexSearch.getTypeName('moveflag')]],this.getFilterSuggestions('')));
if(searchType==='pokemon')_callSpread((_rows3=rows).push,_rows3,[['header',TL(["Filters"])]].concat(this.getPokemonFilterSuggestions('')));
}
if(this.negatedQuery){
var filterTypes=searchType==='pokemon'?
['type','weak','resists','move','ability','tier','egggroup','pokefilter']:
['type','category','moveflag','movecoverage'];
rows=rows.filter(function(_ref9){var type=_ref9[0];return type==='header'||filterTypes.includes(type);});
}
if(this.filters)rows=rows.filter(function(row){return _this8.typedSearch.filter(row,_this8.filters);});
if(searchType==='pokemon'&&(_this$typedSearch27=this.typedSearch)!=null&&_this$typedSearch27.illegalReasons){var _rows4;
var illegal=[];
rows=rows.filter(function(row){
if(row[0]==='pokemon'&&_this8.illegalLabel(row[1])){
illegal.push(row);
return false;
}
return row[0]!=='header'||row[1]!==TL(["Illegal Pok\xE9mon"])&&row[1]!==TL(["Illegal results"]);
});
rows=rows.filter(function(row,i){return row[0]!=='header'||rows[i+1]&&rows[i+1][0]!=='header';});
if(illegal.length)_callSpread((_rows4=rows).push,_rows4,[['header',TL(["Illegal Pok\xE9mon"])]].concat(illegal));
}
this.results=rows.filter(function(row,i){return row[0]!=='header'||rows[i+1]&&rows[i+1][0]!=='header';});
return this.results;
};_proto.


getFilterSuggestions=function getFilterSuggestions(query){var _this$typedSearch28,_this9=this,_this$typedSearch29;
if(((_this$typedSearch28=this.typedSearch)==null?void 0:_this$typedSearch28.searchType)==='move'){
if(this.isCoverageQuery(query))return this.coverageSuggestions(query);
var _normalized=toID(query);
return Object.keys(MOVE_PROPERTY_FILTERS).filter(function(id){var _this9$filters;
if(_this9.negatedQuery&&MOVE_PROPERTY_FILTERS[id].noNegate)return false;
if(id==='new'&&!/hackmons|bh$|stabmons|staaabmons/.test(_this9.typedSearch.format)&&
!Dex.getTeambuilderMods(_this9.typedSearch.formatid).some(function(mod){return(
['crossevolution','convergence','alphabetcup','inheritance','typemons','camove'].includes(mod));})&&
!((_this9$filters=_this9.filters)!=null&&_this9$filters.some(function(_ref0){var type=_ref0[0],value=_ref0[1];return type==='moveflag'&&value==='hackmons';})))return false;
var property=MOVE_PROPERTY_FILTERS[id];
return[id,property.name].concat(property.aliases).some(function(name){return toID(name).startsWith(_normalized);});
}).sort(function(a,b){
var exact=function(id){return[id,MOVE_PROPERTY_FILTERS[id].name].concat(MOVE_PROPERTY_FILTERS[id].aliases).
some(function(name){return toID(name)===_normalized;});};
return Number(exact(b))-Number(exact(a));
}).map(function(id){return['moveflag',toID(id)];});
}
if(((_this$typedSearch29=this.typedSearch)==null?void 0:_this$typedSearch29.searchType)!=='pokemon'||!query&&!this.negatedQuery)return[];
var normalized=this.normalizeFilterQuery(query);
var types=this.dex.types.names();
var rows=this.getPokemonFilterSuggestions(query);
['weak','resists'].forEach(function(mode){
if(!normalized.startsWith(mode))return;
_callSpread(rows.push,rows,types.filter(function(type){return toID(mode+type).startsWith(normalized);}).
map(function(type){return[mode,toID(type)];}));
});
if(!this.negatedQuery&&Dex.isNicknameFormat(this.typedSearch.formatid)){
var into=/^into\s+(.+)$/i.exec(query.trim());
var from=/^(.+?)\s+into$/i.exec(query.trim());
var text=(into==null?void 0:into[1])||(from==null?void 0:from[1]);
if(text){
var exact=this.dex.species.get(text);
var candidates=[exact].concat(Object.keys(BattlePokedex).filter(function(id){return id.startsWith(toID(text));}).
map(function(id){return _this9.dex.species.get(id);}));
var seen=[];for(var _i16=0;_i16<
candidates.length;_i16++){var species=candidates[_i16];
if(!species.exists||species.battleOnly||seen.includes(species.id))continue;
if(Dex.isCrossEvolution(this.typedSearch.formatid)?
into?!Dex.isCrossEvolutionDonor(species,this.typedSearch.formatid):!species.nfe:
into&&!Dex.isNicknameDonor(species,this.typedSearch.formatid))continue;
rows.push([into?'into':'from',species.id]);
seen.push(species.id);
if(seen.length===8)break;
}
}
}
if(!this.negatedQuery){
var partial=normalized.replace(/^stone/,'');
_callSpread(rows.push,rows,this.typedSearch.getMnmStones().filter(function(id){return _this9.stoneQueryMatches(id,partial);}).
map(function(id){return['stone',id];}));
}
return rows;
};_proto.

searchIndex=function searchIndex(query){var _this$typedSearch30,_this$typedSearch31,_topbuf,_topbuf2,_topbuf3,_topbuf4,_topbuf5;
var filterSuggestions=this.getFilterSuggestions(query);
var filterQuery=this.normalizeFilterQuery(query);
query=toID(query);

this.exactMatch=false;
var searchType=((_this$typedSearch30=this.typedSearch)==null?void 0:_this$typedSearch30.searchType)||'';




var searchTypeIndex=searchType?DexSearch.typeTable[searchType]:-1;


var qFilterType='';
if(query.endsWith('type')){
if(query.slice(0,-4)in window.BattleTypeChart){
query=query.slice(0,-4);
qFilterType='type';
}
}


var i=DexSearch.getClosest(query);
this.exactMatch=BattleSearchIndex[i][0]===query||filterSuggestions.some(function(_ref1){var type=_ref1[0],id=_ref1[1];return(
type==='into'?query==='into'+id:type==='from'?query===id+'into':
type==='movecoverage'?['cov','coverage'].some(function(prefix){return query===prefix+toID(id);}):
type==='pokefilter'?[id,POKEMON_FILTERS[id].name].concat(POKEMON_FILTERS[id].aliases).
some(function(name){return toID(name)===query;}):
type==='moveflag'?[id,MOVE_PROPERTY_FILTERS[id].name].concat(MOVE_PROPERTY_FILTERS[id].aliases).
some(function(name){return toID(name)===query;}):
type==='stone'?filterQuery===id||filterQuery==='stone'+id:filterQuery===type+id);});







var passType='';


















var searchPasses=[['normal',i,query]];



if(query.length>1)searchPasses.push(['alias',i,query]);





var queryAlias;
if(query in BattleAliases){
if(['sub','tr'].includes(query)||!toID(BattleAliases[query]).startsWith(query)){
queryAlias=toID(BattleAliases[query]);
var aliasPassType=queryAlias==='hiddenpower'?'exact':'normal';
searchPasses.unshift([aliasPassType,DexSearch.getClosest(queryAlias),queryAlias]);
}
this.exactMatch=true;
}



if(!filterSuggestions.length&&!this.exactMatch&&BattleSearchIndex[i][0].substr(0,query.length)!==query){

var matchLength=query.length-1;
if(!i)i++;
while(matchLength&&
BattleSearchIndex[i][0].substr(0,matchLength)!==query.substr(0,matchLength)&&
BattleSearchIndex[i-1][0].substr(0,matchLength)!==query.substr(0,matchLength)){
matchLength--;
}
var matchQuery=query.substr(0,matchLength);
while(i>=1&&BattleSearchIndex[i-1][0].substr(0,matchLength)===matchQuery)i--;
searchPasses.push(['fuzzy',i,'']);
}











var bufs=[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]];
var seenInBuf=bufs.map(function(){return Object.create(null);});
var topbufIndex=-1;

var count=0;
var nearMatch=false;


var instafilter=null;
var instafilterSort=[0,1,2,5,4,3,6,7,8];
var illegal=(_this$typedSearch31=this.typedSearch)==null?void 0:_this$typedSearch31.illegalReasons;


for(i=0;i<BattleSearchIndex.length;i++){
if(!passType){
var searchPass=searchPasses.shift();
if(!searchPass)break;
passType=searchPass[0];
i=searchPass[1];
query=searchPass[2];
}

var entry=BattleSearchIndex[i];
var id=entry[0];
var type=entry[1];

if(!id)break;

if(passType==='fuzzy'){

if(count>=2){
passType='';
continue;
}
nearMatch=true;
}else if(passType==='exact'){

if(count>=1){
passType='';
continue;
}
}else if(id.substr(0,query.length)!==query){

passType='';
continue;
}

if(entry.length>2){

if(passType!=='alias')continue;
}else{

if(passType==='alias')continue;
}

var typeIndex=DexSearch.typeTable[type];


if(query.length===1&&typeIndex!==(searchType?searchTypeIndex:1))continue;


if(searchType==='pokemon'&&(typeIndex===5||typeIndex>7))continue;

if(searchType==='move'&&(typeIndex!==8&&typeIndex>4||typeIndex===3))continue;

if(searchType==='move'&&illegal&&typeIndex===1)continue;

if((searchType==='ability'||searchType==='item')&&typeIndex!==searchTypeIndex&&
!(searchType==='item'&&type==='move'&&
Dex.getTeambuilderMods(this.typedSearch.formatid).includes('fortemons')))continue;

if(qFilterType==='type'&&typeIndex!==2)continue;

if((id==='megax'||id==='megay')&&'mega'.startsWith(query))continue;

var matchStart=0;
var matchEnd=0;
if(passType==='alias'){


matchStart=entry[3];
var originalIndex=entry[2];
if(matchStart){
matchEnd=matchStart+query.length;
matchStart+=(BattleSearchIndexOffset[originalIndex][matchStart]||'0').charCodeAt(0)-48;
matchEnd+=(BattleSearchIndexOffset[originalIndex][matchEnd-1]||'0').charCodeAt(0)-48;
}
id=BattleSearchIndex[originalIndex][0];
}else{
matchEnd=query.length;
if(matchEnd)matchEnd+=(BattleSearchIndexOffset[i][matchEnd-1]||'0').charCodeAt(0)-48;
}


if(queryAlias===id&&query!==id)continue;

if(searchType&&searchTypeIndex!==typeIndex){

if(!instafilter||instafilterSort[typeIndex]<instafilterSort[instafilter[2]]){
instafilter=[type,id,typeIndex];
}
}


if(topbufIndex<0&&searchTypeIndex<2&&passType==='alias'&&!bufs[1].length&&bufs[2].length){
topbufIndex=2;
}

if(illegal&&typeIndex===searchTypeIndex){





if(!bufs[typeIndex].length&&!bufs[0].length){
bufs[0]=[['header',DexSearch.getTypeName(type)]];
}
if(!(id in illegal))typeIndex=0;

if(id in illegal&&searchTypeIndex===1){
typeIndex=8;
if(!bufs[typeIndex].length){
bufs[typeIndex]=[['header',TL(["Illegal Pok\xE9mon"])]];
}
}
}else{
if(!bufs[typeIndex].length){
bufs[typeIndex]=[['header',DexSearch.getTypeName(type)]];
}
}


if(id in seenInBuf[typeIndex])continue;
seenInBuf[typeIndex][id]=true;

bufs[typeIndex].push([type,id,matchStart,matchEnd]);

count++;
}

var matchupRows=filterSuggestions.filter(function(row){return row[0]==='weak'||row[0]==='resists';});
if(matchupRows.length){var _bufs$;
if(!bufs[2].length){
bufs[2]=[['header',DexSearch.getTypeName('type')]];
topbufIndex=2;
}
(_bufs$=bufs[2]).push.apply(_bufs$,matchupRows);
}
var stoneRows=filterSuggestions.filter(function(row){return row[0]==='stone';});
var pokemonRows=filterSuggestions.filter(function(row){return row[0]==='pokefilter';});
var topbuf=pokemonRows.length?[['header',TL(["Filters"])]].concat(pokemonRows):[];
if(stoneRows.length)_callSpread((_topbuf=topbuf).push,_topbuf,[['header',TL(["Mix and Mega Filters"])]].concat(stoneRows));
var propertyRows=filterSuggestions.filter(function(row){return row[0]==='moveflag';});
if(propertyRows.length)_callSpread((_topbuf2=topbuf).push,_topbuf2,[['header',DexSearch.getTypeName('moveflag')]].concat(propertyRows));
var crossRows=filterSuggestions.filter(function(row){return row[0]==='into'||row[0]==='from';});
if(crossRows.length)_callSpread((_topbuf3=topbuf).push,_topbuf3,[['header',this.getNicknameFilterHeader()]].concat(crossRows));
var coverageRows=filterSuggestions.filter(function(row){return row[0]==='movecoverage';});
if(coverageRows.length)_callSpread((_topbuf4=topbuf).push,_topbuf4,[['header',DexSearch.getTypeName('movecoverage')]].concat(coverageRows));
_callSpread((_topbuf5=topbuf).push,_topbuf5,filterSuggestions.filter(function(row){return row[0]==='html';}));
if(nearMatch){
topbuf=[['html',"<em>No exact match found. The closest matches alphabetically are:</em>"]];
}
if(topbufIndex>=0){
topbuf=topbuf.concat(bufs[topbufIndex]);
bufs[topbufIndex]=[];
}
if(searchTypeIndex>=0){
topbuf=topbuf.concat(bufs[0]);
topbuf=topbuf.concat(bufs[searchTypeIndex]);
bufs[searchTypeIndex]=[];
bufs[0]=[];
}

if(instafilter&&count+filterSuggestions.length<20){

bufs.push(this.instafilter(searchType,instafilter[0],instafilter[1]));
}

this.results=Array.prototype.concat.apply(topbuf,bufs);
return this.results;
};_proto.
instafilter=function instafilter(searchType,fType,fId){var _this$typedSearch32;
var buf=[];
var illegalBuf=[];
var illegal=(_this$typedSearch32=this.typedSearch)==null?void 0:_this$typedSearch32.illegalReasons;
if(searchType==='pokemon'){
switch(fType){
case'type':
var type=fId.charAt(0).toUpperCase()+fId.slice(1);
var typeName=TL.type[type]||type;
buf.push(['header',TL(["","-type Pok\xE9mon"],typeName)]);
for(var id in BattlePokedex){
if(!BattlePokedex[id].types)continue;
if(this.getTypes(this.dex.species.get(id)).includes(type)){
(illegal&&id in illegal?illegalBuf:buf).push(['pokemon',id]);
}
}
break;
case'ability':
var ability=Dex.abilities.get(fId).name;
var abilityName=TL(Dex.abilities.get(fId));
buf.push(['header',TL([""," Pok\xE9mon"],abilityName)]);
for(var _id in BattlePokedex){
if(!BattlePokedex[_id].abilities)continue;
if(Object.values(this.getAbilities(this.dex.species.get(_id))).includes(ability)){
(illegal&&_id in illegal?illegalBuf:buf).push(['pokemon',_id]);
}
}
break;
}
}else if(searchType==='move'){
switch(fType){
case'type':
var _type2=fId.charAt(0).toUpperCase()+fId.slice(1);
var _typeName=TL.type[_type2]||_type2;
buf.push(['header',TL(["","-type moves"],_typeName)]);
for(var _id2 in BattleMovedex){
if(BattleMovedex[_id2].type===_type2){
(illegal&&_id2 in illegal?illegalBuf:buf).push(['move',_id2]);
}
}
break;
case'category':
var category=fId.charAt(0).toUpperCase()+fId.slice(1);
var categoryName=TL.tag[fId]||category;
buf.push(['header',TL([""," moves"],categoryName)]);
for(var _id3 in BattleMovedex){
if(BattleMovedex[_id3].category===category){
(illegal&&_id3 in illegal?illegalBuf:buf).push(['move',_id3]);
}
}
break;
}
}
return[].concat(buf,illegalBuf);
};DexSearch.

getClosest=function getClosest(query){

var left=0;
var right=BattleSearchIndex.length-1;
while(right>left){
var mid=Math.floor((right-left)/2+left);
if(BattleSearchIndex[mid][0]===query&&(mid===0||BattleSearchIndex[mid-1][0]!==query)){

return mid;
}else if(BattleSearchIndex[mid][0]<query){
left=mid+1;
}else{
right=mid-1;
}
}
if(left>=BattleSearchIndex.length-1)left=BattleSearchIndex.length-1;else
if(BattleSearchIndex[left+1][0]&&BattleSearchIndex[left][0]<query)left++;
if(left&&BattleSearchIndex[left-1][0]===query)left--;
return left;
};return DexSearch;}();DexSearch.typeTable={pokemon:1,type:2,tier:3,move:4,item:5,ability:6,egggroup:7,category:8,article:9,weak:10,resists:11,stone:12,moveflag:13,movecoverage:14,or:15,into:16,from:17,pokefilter:18};DexSearch.typeName={pokemon:"Pok\xE9mon",type:'Type',tier:'Tiers',move:'Moves',item:'Items',ability:'Abilities',egggroup:'Egg group',category:'Category',article:'Article',weak:'Weaknesses',resists:'Resistances',stone:'Mix and Mega Items',moveflag:'Move Properties',movecoverage:'Coverage',or:'OR filter',into:'Cross Evolution Filters',from:'Cross Evolution Filters',pokefilter:'Filters'};DexSearch.unselectableResultTypes=['header','html','sortpokemon','sortmove'];var


BattleTypedSearch=function(){











































































































































function BattleTypedSearch(searchType){var format=arguments.length>1&&arguments[1]!==undefined?arguments[1]:'';var speciesOrSet=arguments.length>2&&arguments[2]!==undefined?arguments[2]:'';this.formatid=void 0;this.activeFilters=null;this.baseStatsCache=Object.create(null);this.previewItem='';this.previewCache=Object.create(null);this.mnmStones=null;this.donors=Object.create(null);this.team=null;this.teamIndex=-1;this.moveSlot=-1;this.omEnabled=true;this.searchType=void 0;this.dex=Dex;this.format='';this.species='';this.set=null;this.formatType=null;this.isDoubles=false;this.baseResults=null;this.baseIllegalResults=null;this.illegalReasons=null;this.results=null;this.sortRow=null;this.
































































































































































































































































































convergencePools=Object.create(null);this.
providerPools=Object.create(null);this.
providerPoolKey='';this.formatid=format;this.searchType=searchType;this.baseResults=null;this.baseIllegalResults=null;if(format.startsWith('gen')){var gen=Number(format.charAt(3))||6;format=format.slice(4)||'customgame';this.dex=Dex.forGen(gen);}else if(!format){this.dex=Dex;}if(format.startsWith('dlc1')&&this.dex.gen===8){if(format.includes('doubles')){this.formatType='ssdlc1doubles';this.isDoubles=true;}else{this.formatType='ssdlc1';}format=format.slice(4);}if(format.startsWith('predlc')){if(format.includes('doubles')){this.formatType='predlcdoubles';this.isDoubles=true;}else{this.formatType='predlc';}format=format.slice(6);}if(format.startsWith('dlc1')&&this.dex.gen===9){if(format.includes('doubles')){this.formatType='svdlc1doubles';this.isDoubles=true;}else{this.formatType='svdlc1';}format=format.slice(4);}if(format.startsWith('stadium')){this.formatType='stadium';format=format.slice(7);if(!format)format='ou';}if(format.includes('champions')){this.formatType='champions';this.dex=Dex.mod('champions');format=format.slice(9);if(format.includes('doubles')||format.startsWith('vgc')){this.formatType='championsdoubles';this.isDoubles=true;}if(format.startsWith('vgc')||format.startsWith('bss'))format='ubers';}if(format.startsWith('vgc')){this.formatType='doubles';this.isDoubles=true;}if(format==='vgc2020'){this.formatType='ssdlc1doubles';}if(format.startsWith('vgc2023')){this.formatType=format.endsWith('rege')?'svdlc1doubles':'predlcdoubles';}if(format.includes('bdsp')){if(format.includes('doubles')){this.formatType='bdspdoubles';this.isDoubles=true;}else{this.formatType='bdsp';}format=format.slice(4);this.dex=Dex.mod('gen8bdsp');}if(format.includes('bw1')){this.formatType='bw1';this.dex=Dex.mod('gen5bw1');}if(format.includes('adv200')){this.formatType='rs';this.dex=Dex.mod('gen3rs');}if(format.includes('frlg')){this.formatType='frlg';this.dex=Dex.mod('gen3frlg');format=format.slice(4);}if(format==='partnersincrime')this.formatType='doubles';if(format.startsWith('ffa')||format==='freeforall')this.formatType='doubles';if(format.includes('letsgo')){this.formatType='letsgo';this.dex=Dex.mod('gen7letsgo');}if(format.includes('nationaldex')||format.startsWith('nd')||format.includes('natdex')){var _this$formatType;format=format.startsWith('nd')?format.slice(2):format.includes('natdex')?format.slice(6):format.slice(11);this.formatType=(_this$formatType=this.formatType)!=null&&_this$formatType.includes('champions')?'natdexchampions':'natdex';if(!format)format='ou';this.isDoubles=format.includes('doubles');}if(format.includes('doubles')&&this.dex.gen>4&&!this.formatType){this.formatType='doubles';this.isDoubles=true;}if(this.formatType==='letsgo')format=format.slice(6);if(format.includes('metronome')){this.formatType='metronome';}if(format.endsWith('nfe')){format=format.slice(3);this.formatType='nfe';if(!format)format='ou';}if((format.endsWith('lc')||format.startsWith('lc'))&&format!=='caplc'&&!this.formatType){this.formatType='lc';}if(format.endsWith('draft')){var _this$formatType2;format=(_this$formatType2=this.formatType)!=null&&_this$formatType2.includes('champions')?'ag':format.slice(0,-5);if(!format)format='anythinggoes';}this.format=format;this.species='';this.set=null;if(typeof speciesOrSet==='string'){if(speciesOrSet)this.species=speciesOrSet;}else{this.set=speciesOrSet;this.species=toID(this.set.species);}}var _proto2=BattleTypedSearch.prototype;_proto2.isMixAndMega=function isMixAndMega(){return Dex.isMixAndMega(this.formatid);};_proto2.getForteMoves=function getForteMoves(){var _Dex$getTeambuilderFo5,_this0=this;var includeBanned=arguments.length>0&&arguments[0]!==undefined?arguments[0]:false;if(!this.species||!Dex.getTeambuilderMods(this.formatid).includes('fortemons'))return[];var native=BattleMoveSearch.getNativePool(this.formatid,this.species);var restricted=((_Dex$getTeambuilderFo5=Dex.getTeambuilderFormatData(this.formatid))==null?void 0:_Dex$getTeambuilderFo5.restrictedMoves)||[];var banned=Dex.getTeambuilderBannedMoves(this.formatid);return native.filter(function(id){var _this0$set;return _this0.dex.moves.get(id).category!=='Status'&&(includeBanned||!restricted.includes(id)&&!banned.includes(id))&&!((_this0$set=_this0.set)!=null&&_this0$set.moves.some(function(name){return toID(name)===id;}))&&!_this0.dex.items.get(id).exists;});};_proto2.getMnmBannedItems=function getMnmBannedItems(){var _window$BattleTeambui,_this1=this;if(!this.isMixAndMega())return[];var banned=((_window$BattleTeambui=window.BattleTeambuilderTable)==null||(_window$BattleTeambui=_window$BattleTeambui.mnmBannedItems)==null?void 0:_window$BattleTeambui[this.formatid])||[];return banned.filter(function(id){return!!Dex.getMixAndMegaForme(_this1.dex,_this1.dex.items.get(id));});};_proto2.groupMnmItems=function groupMnmItems(rows){var banned=this.getMnmBannedItems();var legalRows=rows.filter(function(row){return!banned.includes(row[1]);});var bannedRows=rows.filter(function(row){return banned.includes(row[1]);});return[].concat((legalRows.length?[['header',DexSearch.getTypeName('stone')]].concat(legalRows):[]).slice(),bannedRows.length?[['header',TL(["Banned Mix and Mega Items"])]].concat(bannedRows):[]);};_proto2.getMnmStones=function getMnmStones(){var _this10=this;if(!this.isMixAndMega())return[];if(this.mnmStones)return this.mnmStones;this.mnmStones=Object.keys(window.BattleItems||{}).map(function(id){return _this10.dex.items.get(id);}).filter(function(item){return item.exists&&item.num>=0&&item.gen<=_this10.dex.gen&&!!Dex.getMixAndMegaForme(_this10.dex,item);}).sort(function(a,b){return a.name.localeCompare(b.name);}).map(function(item){return item.id;});return this.mnmStones;};_proto2.getPreviewSpecies=function getPreviewSpecies(species,filters){var _filters$find,_this$set,_filters$find2,_this$set2,_filters$find3,_this$previewCache,_species$id;var cross=Dex.isNicknameFormat(this.formatid);if(!this.isMixAndMega()&&!cross)return species;var item=(filters==null||(_filters$find=filters.find(function(filter){return filter[0]==='stone';}))==null?void 0:_filters$find[1])||((_this$set=this.set)==null?void 0:_this$set.item)||'';var into=(filters==null||(_filters$find2=filters.find(function(filter){return filter[0]==='into';}))==null?void 0:_filters$find2[1])||((_this$set2=this.set)==null?void 0:_this$set2.name)||'';var from=(filters==null||(_filters$find3=filters.find(function(filter){return filter[0]==='from';}))==null?void 0:_filters$find3[1])||'';var key=item+'|'+into+'|'+from;if(this.previewItem!==key){this.previewCache=Object.create(null);this.previewItem=key;}(_this$previewCache=this.previewCache)[_species$id=species.id]||(_this$previewCache[_species$id]=cross?Dex.getTeambuilderSpecies(from?this.dex.species.get(from):species,this.formatid,Object.assign({},this.set,{name:from?species.name:into})):Dex.getMixAndMegaSpecies(species,this.formatid,item));return this.previewCache[species.id];};_proto2.hasPreviewAbility=function hasPreviewAbility(species,name,filters){var _Dex$getTeambuilderFo6;if((_Dex$getTeambuilderFo6=Dex.getTeambuilderFormatData(this.formatid))!=null&&_Dex$getTeambuilderFo6.bannedAbilities.includes(toID(name)))return false;if(Object.values(this.getPreviewSpecies(species,filters).abilities).includes(name))return true;if(Dex.getTeambuilderMods(this.formatid).includes('convergence')){return Dex.getConvergenceDonors(species,this.formatid).some(function(donor){return Object.values(donor.abilities).includes(name);});}return false;};_proto2.getTypes=function getTypes(species,filters){if(this.searchType==='pokemon'&&Dex.getTeambuilderMods(this.formatid).some(function(mod){return['camomons','camove'].includes(mod);}))return species.types;return this.isMixAndMega()||Dex.isNicknameFormat(this.formatid)?this.getPreviewSpecies(species,filters).types:Dex.getTeambuilderTypes(species,this.formatid,this.set);};_proto2.getBaseStats=function getBaseStats(species){var filters=arguments.length>1&&arguments[1]!==undefined?arguments[1]:this.activeFilters;if(this.isMixAndMega()||Dex.isNicknameFormat(this.formatid)){return this.getPreviewSpecies(species,filters).baseStats;}if(this.formatid.endsWith('natureswap'))return species.baseStats;if(Dex.getTeambuilderMods(this.formatid).includes('tiershift')){return Dex.getTeambuilderStats(species,this.formatid,this.set||undefined);}if(Dex.getTeambuilderMods(this.formatid).includes('godlygift')){if(Dex.isGodlyGiftSpecies(species,this.formatid))return species.baseStats;return Dex.getTeambuilderStats(species,this.formatid,this.set||undefined,this.team,this.teamIndex);}var stats=this.baseStatsCache[species.id];if(!stats){stats=Dex.getTeambuilderStats(species,this.formatid,this.set||undefined,this.team,this.teamIndex);this.baseStatsCache[species.id]=stats;}return stats;};_proto2.prepareFilters=function prepareFilters(filters){};_proto2.getResults=function getResults(filters,sortCol,reverseSort){var _this11=this;this.prepareFilters(filters||null);this.activeFilters=filters||null;if(sortCol==='type'){return[this.sortRow].concat(BattleTypeSearch.prototype.getDefaultResults.call(this,reverseSort));}else if(sortCol==='category'){return[this.sortRow].concat(BattleCategorySearch.prototype.getDefaultResults.call(this,reverseSort));}else if(sortCol==='ability'){return[this.sortRow].concat(BattleAbilitySearch.prototype.getDefaultResults.call(this,reverseSort));}if(!this.baseResults){this.baseResults=this.getBaseResults();}if(!this.baseIllegalResults){var legalityFilter={};for(var _i18=0,_this$baseResults2=this.baseResults;_i18<_this$baseResults2.length;_i18++){var _ref10=_this$baseResults2[_i18];var resultType=_ref10[0];var value=_ref10[1];if(resultType===this.searchType)legalityFilter[value]=1;}this.baseIllegalResults=[];this.illegalReasons={};for(var id in this.getTable()){if(!(id in legalityFilter)){this.baseIllegalResults.push([this.searchType,id]);this.illegalReasons[id]='Illegal';}}}var results;var illegalResults;if(filters){results=[];illegalResults=[];for(var _i20=0,_this$baseResults4=this.baseResults;_i20<_this$baseResults4.length;_i20++){var result=_this$baseResults4[_i20];if(this.filter(result,filters)){if(results.length&&result[0]==='header'&&results[results.length-1][0]==='header'){results[results.length-1]=result;}else{results.push(result);}}}if(results.length&&results[results.length-1][0]==='header'){results.pop();}for(var _i22=0,_this$baseIllegalResu2=this.baseIllegalResults;_i22<_this$baseIllegalResu2.length;_i22++){var _result=_this$baseIllegalResu2[_i22];if(this.filter(_result,filters)){illegalResults.push(_result);}}}else{results=[].concat(this.baseResults);illegalResults=null;}if(this.defaultFilter){results=this.defaultFilter(results);}if(sortCol){results=results.filter(function(_ref11){var rowType=_ref11[0];return rowType===_this11.searchType;});results=this.sort(results,sortCol,reverseSort);if(illegalResults){illegalResults=illegalResults.filter(function(_ref12){var rowType=_ref12[0];return rowType===_this11.searchType;});illegalResults=this.sort(illegalResults,sortCol,reverseSort);}}if(this.sortRow){results=[this.sortRow].concat(results);}if(illegalResults!=null&&illegalResults.length){results=[].concat(results.slice(),[['header',TL(["Illegal results"])]],illegalResults);}return results;};_proto2.getLearnsetTable=function getLearnsetTable(){var _BattleTeambuilderTab;var key=this.getTableKey().replace(/doubles$/,'');return(_BattleTeambuilderTab=BattleTeambuilderTable[key])!=null&&_BattleTeambuilderTab.learnsets?BattleTeambuilderTable[key]:BattleTeambuilderTable;};_proto2.getTableKey=function getTableKey(){var gen=this.dex.gen;switch(this.formatType){case'doubles':return"gen"+gen+"doubles";case'letsgo':return'gen7letsgo';case'bdsp':return'gen8bdsp';case'bdspdoubles':return'gen8bdspdoubles';case'bw1':return'gen5bw1';case'rs':return'gen3rs';case'frlg':return'gen3frlg';case'nfe':return"gen"+gen+"nfe";case'lc':return"gen"+gen+"lc";case'ssdlc1':return'gen8dlc1';case'ssdlc1doubles':return'gen8dlc1doubles';case'predlc':return'gen9predlc';case'predlcdoubles':return'gen9predlcdoubles';case'svdlc1':return'gen9dlc1';case'svdlc1doubles':return'gen9dlc1doubles';case'natdex':return"gen"+gen+"natdex";case'metronome':return"gen"+gen+"metronome";case'stadium':return"gen"+gen+"stadium"+(gen>1?gen:'');case'champions':return'champions';case'championsdoubles':return'championsdoubles';case'natdexchampions':return'natdexchampions';default:return"gen"+gen;}};_proto2.firstLearnsetid=function firstLearnsetid(speciesid){var table=this.getLearnsetTable();if(speciesid in table.learnsets)return speciesid;var species=this.dex.species.get(speciesid);if(!species.exists)return'';var baseLearnsetid=toID(species.baseSpecies);if(typeof species.battleOnly==='string'&&species.battleOnly!==species.baseSpecies){baseLearnsetid=toID(species.battleOnly);}if(baseLearnsetid in table.learnsets)return baseLearnsetid;return'';};_proto2.nextLearnsetid=function nextLearnsetid(learnsetid,speciesid){var checkingMoves=arguments.length>2&&arguments[2]!==undefined?arguments[2]:false;if(learnsetid==='lycanrocdusk'||speciesid==='rockruff'&&learnsetid==='rockruff'){return'rockruffdusk';}var lsetSpecies=this.dex.species.get(learnsetid);if(!lsetSpecies.exists)return'';if(lsetSpecies.id==='gastrodoneast')return'gastrodon';if(lsetSpecies.id==='pumpkaboosuper')return'pumpkaboo';if(lsetSpecies.id==='sinisteaantique')return'sinistea';if(lsetSpecies.id==='tatsugiristretchy')return'tatsugiri';var next=lsetSpecies.battleOnly||lsetSpecies.changesFrom||lsetSpecies.prevo;if(next)return toID(next);if(checkingMoves&&!lsetSpecies.prevo&&lsetSpecies.baseSpecies&&this.dex.species.get(lsetSpecies.baseSpecies).prevo){var baseEvo=this.dex.species.get(lsetSpecies.baseSpecies);while(baseEvo.prevo){baseEvo=this.dex.species.get(baseEvo.prevo);}return toID(baseEvo);}return'';};_proto2.
canLearn=function canLearn(speciesid,moveid){var filters=arguments.length>2&&arguments[2]!==undefined?arguments[2]:this.activeFilters;
var mods=this.omEnabled?Dex.getTeambuilderMods(this.formatid):[];
if(mods.length&&Dex.getTeambuilderBannedMoves(this.formatid).includes(moveid))return false;
if(Dex.isNicknameFormat(this.formatid)){var _filters$find4,_filters$find5,_this$set3;
var from=filters==null||(_filters$find4=filters.find(function(filter){return filter[0]==='from';}))==null?void 0:_filters$find4[1];
var base=this.dex.species.get(from||speciesid);
var name=from?this.dex.species.get(speciesid).name:
(filters==null||(_filters$find5=filters.find(function(filter){return filter[0]==='into';}))==null?void 0:_filters$find5[1])||((_this$set3=this.set)==null?void 0:_this$set3.name);
var donor=Dex.getTeambuilderDonor(base,this.formatid,name);
if(donor||from){
var native=BattleMoveSearch.getNativePool(this.formatid,base.id).includes(moveid);
if(donor&&mods.includes('inheritance')){
return BattleMoveSearch.getNativePool(this.formatid,donor.id).includes(moveid);
}
if(donor&&mods.includes('crossevolution')){
return native||BattleMoveSearch.getNativePool(this.formatid,donor.id).includes(moveid);
}
return native;
}
}
if(this.canLearnNative(speciesid,moveid))return true;
if(mods.includes('convergence')){
if(this.canLearnNative(speciesid,'sketch')){
return BattleMoveSearch.getNativePool(this.formatid,speciesid).includes(moveid);
}
var species=this.dex.species.get(speciesid);
if(species.isMega||species.isPrimal)species=this.dex.species.get(species.baseSpecies);
var key=species.types.slice().sort().join('/');
if(!this.convergencePools[key]){
var pool=Object.create(null);for(var _i24=0,_Dex$getConvergenceDo2=
Dex.getConvergenceDonors(species,this.formatid);_i24<_Dex$getConvergenceDo2.length;_i24++){var _donor=_Dex$getConvergenceDo2[_i24];for(var _i26=0,_BattleMoveSearch$get2=
BattleMoveSearch.getNativePool(this.formatid,_donor.id);_i26<_BattleMoveSearch$get2.length;_i26++){var id=_BattleMoveSearch$get2[_i26];pool[id]=true;}
}
this.convergencePools[key]=pool;
}
return!!this.convergencePools[key][moveid];
}
if(mods.some(function(mod){return['alphabetcup','camove','typemons','crossevolution','stabmons'].includes(mod);})){var _this$set4,_this$set5;
var _key=JSON.stringify([(_this$set4=this.set)==null?void 0:_this$set4.name,(_this$set5=this.set)==null?void 0:_this$set5.moves,this.team]);
if(_key!==this.providerPoolKey){
this.providerPoolKey=_key;
this.providerPools=Object.create(null);
}
if(!this.providerPools[speciesid]){var _this$set6;
var search=new BattleMoveSearch('move',this.formatid,Object.assign({},
this.set,{species:speciesid,moves:((_this$set6=this.set)==null?void 0:_this$set6.moves)||[]})
);
search.team=this.team;
this.providerPools[speciesid]=search.getBaseResults().filter(function(row){return row[0]==='move';}).map(function(row){return row[1];});
}
return this.providerPools[speciesid].includes(moveid);
}
return false;
};_proto2.
canLearnNative=function canLearnNative(speciesid,moveid){var _this$formatType3,_this$formatType4;
var move=this.dex.moves.get(moveid);
if((_this$formatType3=this.formatType)!=null&&_this$formatType3.includes('natdex')&&move.isNonstandard&&
move.isNonstandard!=='Past'&&move.isNonstandard!=='Unobtainable'){
return false;
}
var gen=this.dex.gen;
var genChar=""+gen;
if(
this.format.startsWith('vgc')||
this.format.startsWith('bss')||
this.format.startsWith('battlespot')||
this.format.startsWith('battlestadium')||
this.format.startsWith('battlefestival')||
this.dex.gen===9&&!((_this$formatType4=this.formatType)!=null&&_this$formatType4.includes('natdex')))
{
if(gen===9){
genChar='a';
}else if(gen===8){
genChar='g';
}else if(gen===7){
genChar='q';
}else if(gen===6){
genChar='p';
}
}
var learnsetid=this.firstLearnsetid(speciesid);
var table=this.getLearnsetTable();
while(learnsetid){
var learnset=table.learnsets[learnsetid];
var eggMovesOnly=this.eggMovesOnly(learnsetid,speciesid);
if(learnset&&moveid in learnset&&(!this.format.startsWith('tradebacks')?learnset[moveid].includes(genChar):
learnset[moveid].includes(genChar)||learnset[moveid].includes(""+(gen+1))&&move.gen===gen)&&(
!eggMovesOnly||learnset[moveid].includes('e')&&this.dex.gen===9))
{
return true;
}
learnsetid=this.nextLearnsetid(learnsetid,speciesid,true);
}
return false;
};_proto2.
getTier=function getTier(pokemon){
if(this.formatType==='metronome'){
return pokemon.num>=0?String(pokemon.num):pokemon.tier;
}
var table=window.BattleTeambuilderTable;
var tableKey=this.getTableKey();
if(table!=null&&table[tableKey]){
table=table[tableKey];
}
if(!table)return pokemon.tier;

var id=pokemon.id;
if(id in table.overrideTier){
return table.overrideTier[id];
}
if(id.endsWith('totem')&&id.slice(0,-5)in table.overrideTier){
return table.overrideTier[id.slice(0,-5)];
}
id=toID(pokemon.baseSpecies);
if(id in table.overrideTier){
return table.overrideTier[id];
}

return pokemon.tier;
};_proto2.
eggMovesOnly=function eggMovesOnly(child,father){
if(this.dex.species.get(child).baseSpecies===this.dex.species.get(father).baseSpecies)return false;
var baseSpecies=father;
while(father){
if(child===father)return false;
father=this.nextLearnsetid(father,baseSpecies);
}
return true;
};return BattleTypedSearch;}();var








BattlePokemonSearch=function(_BattleTypedSearch2){function BattlePokemonSearch(){var _this12;for(var _len=arguments.length,args=new Array(_len),_key2=0;_key2<_len;_key2++){args[_key2]=arguments[_key2];}_this12=_BattleTypedSearch2.call.apply(_BattleTypedSearch2,[this].concat(args))||this;_this12.
mnmStoneActive=false;_this12.
pokemonFilterCache=Object.create(null);_this12.
pokemonFilterContext='';_this12.
utilityMoves=Object.create(null);_this12.
bannedPokemon=null;_this12.
















sortRow=['sortpokemon',''];return _this12;}_inheritsLoose(BattlePokemonSearch,_BattleTypedSearch2);var _proto3=BattlePokemonSearch.prototype;_proto3.prepareFilters=function prepareFilters(filters){var context=JSON.stringify([this.set,this.team,filters==null?void 0:filters.filter(function(_ref13){var type=_ref13[0];return['into','from','stone'].includes(type);})]);if(context!==this.pokemonFilterContext){this.pokemonFilterContext=context;this.pokemonFilterCache=Object.create(null);}var active=this.isMixAndMega()&&!!(filters!=null&&filters.some(function(_ref14){var type=_ref14[0];return type==='stone';}));if(active===this.mnmStoneActive)return;this.mnmStoneActive=active;this.baseResults=null;this.baseIllegalResults=null;this.illegalReasons=null;};_proto3.
getTable=function getTable(){
return BattlePokedex;
};_proto3.
getDefaultResults=function getDefaultResults(){
var genHeader=function(num){return TL(["Generation ",""],num);};
var results=[];
for(var id in BattlePokedex){
switch(id){
case'bulbasaur':
results.push(['header',genHeader('1')]);
break;
case'chikorita':
results.push(['header',genHeader('2')]);
break;
case'treecko':
results.push(['header',genHeader('3')]);
break;
case'turtwig':
results.push(['header',genHeader('4')]);
break;
case'victini':
results.push(['header',genHeader('5')]);
break;
case'chespin':
results.push(['header',genHeader('6')]);
break;
case'rowlet':
results.push(['header',genHeader('7')]);
break;
case'grookey':
results.push(['header',genHeader('8')]);
break;
case'sprigatito':
results.push(['header',genHeader('9')]);
break;
case'missingno':
results.push(['header',TL(["Glitch"])]);
break;
case'syclar':
results.push(['header',"CAP"]);
break;
case'pikachucosplay':
continue;
}
results.push(['pokemon',id]);
}
return results;
};_proto3.
getBaseResults=function getBaseResults(){var _this$formatType5,_this$formatType6,_this$formatType7,_this13=this,_this$formatType9,_table$metagameBans3;
var format=this.format;
if(!format)return this.getDefaultResults();
var isVGCOrBS=format.startsWith('battlespot')||format.startsWith('bss')||
format.startsWith('battlestadium')||format.startsWith('vgc');
var isHackmons=format.includes('hackmons')||format.endsWith('bh');
var isDoublesOrBS=isVGCOrBS||((_this$formatType5=this.formatType)==null?void 0:_this$formatType5.includes('doubles'));
var dex=this.dex;

var table=BattleTeambuilderTable;
if((format.endsWith('cap')||format.endsWith('caplc'))&&dex.gen<9){
table=table["gen"+dex.gen];
}else if(isVGCOrBS){
table=table["gen"+dex.gen+"vgc"];
}else if(dex.gen===9&&isHackmons&&!this.formatType){
table=table['bh'];
}else if(
table["gen"+dex.gen+"doubles"]&&dex.gen>4&&
this.formatType!=='letsgo'&&this.formatType!=='bdspdoubles'&&
this.formatType!=='ssdlc1doubles'&&this.formatType!=='predlcdoubles'&&
this.formatType!=='svdlc1doubles'&&!((_this$formatType6=this.formatType)!=null&&_this$formatType6.includes('champions'))&&
!((_this$formatType7=this.formatType)!=null&&_this$formatType7.includes('natdex'))&&(

format.includes('doubles')||format.includes('triples')||
format==='freeforall'||format.startsWith('ffa')||
format==='partnersincrime'))

{
table=table["gen"+dex.gen+"doubles"];
isDoublesOrBS=true;
}else if(dex.gen<9&&!this.formatType){
table=table["gen"+dex.gen];
}else if(this.formatType){
table=table[this.getTableKey()];
}

if(!table.tierSet){
table.tierSet=table.tiers.map(function(r){
if(typeof r==='string')return['pokemon',r];
return[r[0],r[1]];
});
table.tiers=null;
}
var tierSet=table.tierSet;
var slices=table.formatSlices;
if(
format==='ubers'||format==='uber'||format==='ubersuu'||
format==='4v4doublesuu'||format==='nationaldexdoubles')
{
tierSet=tierSet.slice(slices.Uber);
}else if(isVGCOrBS||isHackmons&&dex.gen===9&&!this.formatType){var _this$formatType8;
if(format.endsWith('series13')||format.endsWith('regj')||isHackmons){

}else if(
format==='vgc2010'||format==='vgc2016'||format.startsWith('vgc2019')||
format==='vgc2022'||format.endsWith('regg')||format.endsWith('regi'))
{
tierSet=tierSet.slice(slices["Restricted"]);
}else{
tierSet=tierSet.slice(slices.Regular);
}


if((_this$formatType8=this.formatType)!=null&&_this$formatType8.includes('dlc')){
tierSet=tierSet.filter(function(_ref15){var type=_ref15[0],id=_ref15[1];
return!['Unreleased','Illegal'].includes(_this13.getTier(_this13.dex.species.get(id)));
});
}

if(format.endsWith('regh')){
tierSet=tierSet.filter(function(_ref16){var type=_ref16[0],id=_ref16[1];
var tags=_this13.dex.species.get(_this13.dex.species.get(id).baseSpecies).tags;
return!tags.includes('Sub-Legendary')&&!tags.includes('Paradox')&&

!['gougingfire','ironboulder','ironcrown','ragingbolt'].includes(id);
});
}
}else if(format==='ou')tierSet=tierSet.slice(slices.OU);else
if(format==='uubl')tierSet=tierSet.slice(slices.UUBL);else
if(format==='uu')tierSet=tierSet.slice(slices.UU);else
if(format==='ru')tierSet=tierSet.slice(slices.RU||slices.UU);else
if(format==='nu')tierSet=tierSet.slice(slices.NU);else
if(format==='pu')tierSet=tierSet.slice(slices.PU);else
if(format==='zu')tierSet=tierSet.slice(slices.ZU);else
if(
format==='lc'||format==='lcuu'||format.startsWith('lc')||format!=='caplc'&&format.endsWith('lc'))
tierSet=tierSet.slice(slices.LC);else
if(format==='cap'||format.endsWith('cap')){
tierSet=tierSet.slice(0,slices.AG||slices.Uber).concat(tierSet.slice(slices.OU));
}else if(format==='caplc'){
tierSet=tierSet.slice(slices['CAP LC'],slices.AG||slices.Uber).concat(tierSet.slice(slices.LC));
}else if(format==='anythinggoes'||format.endsWith('ag')||format.startsWith('ag')){
tierSet=tierSet.slice(slices.AG);
}else if(isHackmons&&(dex.gen<9||this.formatType==='natdex')){
tierSet=tierSet.slice(slices.AG||slices.Uber);
}else if(format==='monotype'||format.startsWith('monothreat'))tierSet=tierSet.slice(slices.Uber);else
if(format==='doublesubers')tierSet=tierSet.slice(slices.DUber);else
if(format==='doublesou'&&dex.gen>4)tierSet=tierSet.slice(slices.DOU);else
if(format==='doublesuu')tierSet=tierSet.slice(slices.DUU);else
if(format==='doublesnu')tierSet=tierSet.slice(slices.DNU||slices.DUU);else
if((_this$formatType9=this.formatType)!=null&&_this$formatType9.startsWith('bdsp')||this.formatType==='letsgo'||this.formatType==='stadium'){
tierSet=tierSet.slice(slices.Uber);
}else if(this.formatType==='rs'||this.formatType==='frlg'){
tierSet=tierSet.slice(slices.Regular);
}else if(!isDoublesOrBS){
tierSet=[].concat(
tierSet.slice(slices.OU,slices.UU).slice(),
tierSet.slice(slices.AG,slices.Uber).slice(),
tierSet.slice(slices.Uber,slices.OU).slice(),
tierSet.slice(slices.UU));

}else{
tierSet=[].concat(
tierSet.slice(slices.DOU,slices.DUU).slice(),
tierSet.slice(slices.DUber,slices.DOU).slice(),
tierSet.slice(slices.DUU));

}
var customBanlists=[
'1v1','2v2doubles','lcuu','freeforall','ubersuu','almostanyability','balancedhackmons','godlygift','mixandmega','sharedpower','stabmons',
'12switch','350cup','alphabetcup','badnboosted','battlefields','biomechmons','camomons','categoryswap','categoryswap',
'convergence','crossevolution','categoryswap','ferventimpersonation','foresighters','formemons','fortemons','franticfusions',
'fullpotential','inheritance','inverse','natureswap','partnersincrime','passiveaggressive','pokebilities',
'pokemoves','relayrace','revelationmons','sharingiscaring','teradonation','teraoverride','thecardgame',
'thelosersgame','trademarked','triples','typesplit','voltturnmayhem','flipped','monotype','stabmonsmixandmega',
'aaa','bh','doubles',
'tiershift','linked','4v4doublesuu','pokebilitiesaaa'];

if(dex.gen>=6){var _table$metagameBans,_table$metagameBans2;
if(customBanlists.includes(format)&&(_table$metagameBans=table.metagameBans)!=null&&_table$metagameBans[format]){
tierSet=tierSet.filter(function(_ref17){var type=_ref17[0],id=_ref17[1];
if(id in table.metagameBans[format])return false;
if(!_this13.formatType&&dex.gen===9&&
'miraidon'in table.metagameBans[format]&&
'calyrexshadow'in table.metagameBans[format]&&
type==='header'&&id==='AG')
return false;
if(!_this13.formatType&&dex.gen===8&&
'zacian'in table.metagameBans[format]&&
'zaciancrowned'in table.metagameBans[format]&&
type==='header'&&id==='AG')
return false;
if((dex.gen===7||dex.gen===6)&&(
id==='AG'||id==='rayquazamega')&&
'megarayquazaclause'in table.metagameBans[format])
return false;
return true;
});
}
if((format==='doubles'||format==='monotype')&&this.formatType==='natdex'&&(_table$metagameBans2=table.metagameBans)!=null&&_table$metagameBans2[format]){
tierSet=tierSet.filter(function(_ref18){var type=_ref18[0],id=_ref18[1];
if(id in table.metagameBans[format])return false;
if('miraidon'in table.metagameBans[format]&&'calyrexshadow'in table.metagameBans[format]&&
type==='header'&&id==='AG')return false;
return true;
});
}
}
if(format==='35pokes'&&(_table$metagameBans3=table.metagameBans)!=null&&_table$metagameBans3.nationaldex35pokes){
tierSet=tierSet.filter(function(_ref19){var type=_ref19[0],id=_ref19[1];
if(id in table.metagameBans.nationaldex35pokes)return true;
return false;
});
}
if(dex.gen>=5){var _table$metagameBans4;
if(this.formatType!=='natdex'&&(
format==='monotype'||format.startsWith('monothreat'))&&(_table$metagameBans4=table.metagameBans)!=null&&_table$metagameBans4.monotype){
tierSet=tierSet.filter(function(_ref20){var type=_ref20[0],id=_ref20[1];
if(id in table.metagameBans.monotype)return false;
return true;
});
}
}


if(!(/^(battlestadium|vgc|doublesubers)/g.test(format)||format==='doubles'&&this.formatType==='natdex')){
tierSet=tierSet.filter(function(_ref21){var type=_ref21[0],id=_ref21[1];
if(type==='header'&&id==='DUber by technicality')return false;
if(type==='header'&&id==='Uber by technicality')return false;
if(type==='header'&&id==='AG by technicality')return false;
if(type==='pokemon')return!id.endsWith('gmax');
return true;
});
}

if(this.mnmStoneActive){var _Dex$getTeambuilderFo7;
var restricted=((_Dex$getTeambuilderFo7=Dex.getTeambuilderFormatData(this.formatid))==null?void 0:_Dex$getTeambuilderFo7.restrictedSpecies)||[];
tierSet=tierSet.filter(function(_ref22){var type=_ref22[0],id=_ref22[1];
if(type!=='pokemon')return true;
var species=_this13.dex.species.get(id);


return!restricted.includes(id)&&!species.isMega&&!species.isPrimal&&
!species.requiredItems.length&&!species.battleOnly;
});
}
return tierSet;
};_proto3.
matchesPokemonFilter=function matchesPokemonFilter(species,id,context){var _species$evos,_this14=this;

if(id==='realbulk')return true;
if(id==='mega')return!!species.isMega;
if(id==='fe')return!((_species$evos=species.evos)!=null&&_species$evos.length);
if(id==='restricted'){var _BattleTeambuilderTab2,_Dex$getTeambuilderFo8;
var restricted=((_BattleTeambuilderTab2=BattleTeambuilderTable.restrictedPokemon)==null?void 0:_BattleTeambuilderTab2[Dex.getTeambuilderFormatKey(this.formatid)])||((_Dex$getTeambuilderFo8=
Dex.getTeambuilderFormatData(this.formatid))==null?void 0:_Dex$getTeambuilderFo8.restrictedSpecies)||[];
return restricted.includes(species.id);
}
if(id==='banned'){
if(!this.bannedPokemon){var _Dex$getTeambuilderFo9;
var format=Dex.formats.get(this.formatid);
var prefix="gen"+this.dex.gen+(format.isChampions?'champions':'')+(format.isNatDex?'nationaldex':'');
var available=new BattlePokemonSearch('pokemon',prefix+"anythinggoes").
getBaseResults().filter(function(row){return row[0]==='pokemon';}).map(function(row){return row[1];});
var declared=(_Dex$getTeambuilderFo9=Dex.getTeambuilderFormatData(this.formatid))==null?void 0:_Dex$getTeambuilderFo9.bannedSpecies;
var legal=new BattlePokemonSearch('pokemon',this.formatid).
getBaseResults().filter(function(row){return row[0]==='pokemon';}).map(function(row){return row[1];});
this.bannedPokemon=available.filter(function(speciesid){return(
declared?declared.includes(speciesid):!legal.includes(speciesid));});
}
return this.bannedPokemon.includes(species.id);
}
if(POKEMON_GROUPS[id])return POKEMON_GROUPS[id].includes(toID(species.baseSpecies||species.name));
if(id.startsWith('stage')){
var stage=1;
var current=species;
var seen=[species.id];
while(current.prevo&&stage<4){
current=this.dex.species.get(current.prevo);
if(!current.exists||seen.includes(current.id))return false;
seen.push(current.id);
stage++;
}
return stage===Number(id.slice(-1));
}
var donorContext=context.filter(function(_ref23){var type=_ref23[0];return['into','from','stone'].includes(type);}).
map(function(row){return row.join(':');}).join('|');
var key=id+"|"+species.id+"|"+donorContext;
if(key in this.pokemonFilterCache)return this.pokemonFilterCache[key];
if(!this.utilityMoves[id]){var _POKEMON_UTILITY_MOVE;
this.utilityMoves[id]=((_POKEMON_UTILITY_MOVE=POKEMON_UTILITY_MOVES[id])==null?void 0:_POKEMON_UTILITY_MOVE.map(toID))||Object.keys(BattleMovedex).filter(function(moveid){
var move=_this14.dex.moves.get(moveid);
if(!move.exists||move.gen>_this14.dex.gen)return false;
if(id==='priority')return move.category!=='Status'&&move.id!=='bide'&&move.priority>0;
if(id==='phaze')return!!move.filterData.forceSwitch||
['roar','whirlwind','dragontail','circlethrow'].includes(moveid);
if(id==='selfko')return!!move.filterData.selfdestruct||
['explosion','selfdestruct','mistyexplosion','memento','finalgambit','healingwish','lunardance'].includes(moveid);
return false;
}).map(toID);
}
var matches=this.utilityMoves[id].some(function(moveid){return _this14.canLearn(species.id,moveid,context);});
this.pokemonFilterCache[key]=matches;
return matches;
};_proto3.

filter=function filter(row,filters){var _this15=this;var context=arguments.length>2&&arguments[2]!==undefined?arguments[2]:filters;
if(!filters||row[0]!=='pokemon')return true;
var species=this.dex.species.get(row[1]);
if(!species.exists)return false;for(var _i28=0;_i28<
filters.length;_i28++){var _ref24=filters[_i28];var rawType=_ref24[0];var value=_ref24[1];
var negated=rawType.startsWith('!');
var type=negated?rawType.slice(1):rawType;
var matches=void 0;
switch(type){
case'or':matches=readSearchOr(value).some(function(branch){return _this15.filter(row,[branch],context);});break;
case'pokefilter':matches=this.matchesPokemonFilter(species,value,context);break;
case'into':matches=!!Dex.getTeambuilderDonor(species,this.formatid,value);break;
case'from':matches=!!Dex.getTeambuilderDonor(this.dex.species.get(value),this.formatid,species.name);break;
case'type':matches=this.getTypes(species,context).includes(value);break;
case'egggroup':matches=species.eggGroups.includes(value);break;
case'tier':matches=this.getTier(species)===value;break;
case'ability':
matches=this.hasPreviewAbility(species,value,context);
break;
case'move':matches=this.canLearn(species.id,value,context);break;
case'weak':case'resists':{

var effectiveness=1;
var types=this.getTypes(species,context);
if(!types.length)return false;for(var _i30=0;_i30<
types.length;_i30++){var defenderType=types[_i30];
var matchup=Dex.getTeambuilderTypeMatchup(value,defenderType,this.formatid);
effectiveness*=matchup===3?0:matchup===1?2:matchup===2?0.5:1;
}
matches=type==='weak'?effectiveness>1:effectiveness<1;
break;
}
default:continue;
}
if(matches===negated)return false;
}
return true;
};_proto3.

sort=function sort(results,sortCol,reverseSort){var _this16=this;
var sortOrder=reverseSort?-1:1;
if(['hp','atk','def','spa','spd','spe'].includes(sortCol)){var _this$activeFilters;
var combined=Dex.getTeambuilderMods(this.formatid).includes('noholdsbarred');
var bulk=(sortCol==='def'||sortCol==='spd')&&((_this$activeFilters=
this.activeFilters)==null?void 0:_this$activeFilters.some(function(_ref25){var type=_ref25[0],id=_ref25[1];return type==='pokefilter'&&id==='realbulk';}));
if(bulk){
var values=Object.create(null);for(var _i32=0;_i32<
results.length;_i32++){var _ref26=results[_i32];var id=_ref26[1];
var stats=this.getBaseStats(this.dex.species.get(id));

var hp=stats.hp===1?1:2*stats.hp+204;
var defense=combined?
Math.floor((2*Math.max(stats.def,stats.spd)+99)*11/10)+
2*Math.min(stats.def,stats.spd)+36:
Math.floor((2*stats[sortCol]+99)*11/10);
values[id]=hp*defense;
}
return results.sort(function(a,b){return(values[b[1]]-values[a[1]])*sortOrder;});
}
return results.sort(function(_ref27,_ref28){var rowType1=_ref27[0],id1=_ref27[1];var rowType2=_ref28[0],id2=_ref28[1];
var base1=_this16.getBaseStats(_this16.dex.species.get(id1));
var base2=_this16.getBaseStats(_this16.dex.species.get(id2));
var pair=combined?
{atk:'spa',def:'spd',spa:'atk',spd:'def'}[sortCol]:null;
var stat1=base1[sortCol]+(pair?base1[pair]:0);
var stat2=base2[sortCol]+(pair?base2[pair]:0);
return(stat2-stat1)*sortOrder;
});
}else if(sortCol==='bst'){
return results.sort(function(_ref29,_ref30){var rowType1=_ref29[0],id1=_ref29[1];var rowType2=_ref30[0],id2=_ref30[1];
var base1=_this16.getBaseStats(_this16.dex.species.get(id1));
var base2=_this16.getBaseStats(_this16.dex.species.get(id2));
var bst1=base1.hp+base1.atk+base1.def+base1.spa+base1.spd+base1.spe;
var bst2=base2.hp+base2.atk+base2.def+base2.spa+base2.spd+base2.spe;
if(_this16.dex.gen===1){
bst1-=base1.spd;
bst2-=base2.spd;
}
return(bst2-bst1)*sortOrder;
});
}else if(sortCol==='name'){
return results.sort(function(_ref31,_ref32){var rowType1=_ref31[0],id1=_ref31[1];var rowType2=_ref32[0],id2=_ref32[1];
var name1=id1;
var name2=id2;
return(name1<name2?-1:name1>name2?1:0)*sortOrder;
});
}
throw new Error("invalid sortcol");
};return BattlePokemonSearch;}(BattleTypedSearch);var


BattleAbilitySearch=function(_BattleTypedSearch3){function BattleAbilitySearch(){return _BattleTypedSearch3.apply(this,arguments)||this;}_inheritsLoose(BattleAbilitySearch,_BattleTypedSearch3);var _proto4=BattleAbilitySearch.prototype;_proto4.
getTable=function getTable(){
return BattleAbilities;
};_proto4.
getDefaultResults=function getDefaultResults(reverseSort){
var results=[];
for(var id in BattleAbilities){
results.push(['ability',id]);
}
if(reverseSort)results.reverse();
return results;
};_proto4.
getBaseResults=function getBaseResults(){var _this$set8;
if(!this.species)return this.getDefaultResults();
var format=this.format;
var isHackmons=format.includes('hackmons')||format.endsWith('bh');
var isAAA=format==='almostanyability'||format.includes('aaa');
var dex=this.dex;
var species=Dex.getTeambuilderSpecies(dex.species.get(this.species),this.formatid,this.set);
var abilitySet=[['header',TL(["Abilities"])]];

if(species.isMega){
abilitySet.unshift(['html',"Will be <strong>"+species.abilities['0']+"</strong> after Mega Evolving."]);
species=dex.species.get(species.baseSpecies);
}
abilitySet.push(['ability',toID(species.abilities['0'])]);
if(species.abilities['1']){
abilitySet.push(['ability',toID(species.abilities['1'])]);
}
if(species.abilities['H']){
abilitySet.push(['header',TL(["Hidden Ability"])]);
abilitySet.push(['ability',toID(species.abilities['H'])]);
}
if(species.abilities['S']){
abilitySet.push(['header',TL(["Special Event Ability"])]);
abilitySet.push(['ability',toID(species.abilities['S'])]);
}
if(isAAA||format.includes('metronomebattle')||isHackmons){
var abilities=[];
for(var i in this.getTable()){
var ability=dex.abilities.get(i);
if(ability.isNonstandard){var _this$formatType0;
if(isAAA&&(_this$formatType0=this.formatType)!=null&&_this$formatType0.includes('champions')&&ability.isNonstandard==='Unobtainable'){

}else{
continue;
}
}
if(ability.gen>dex.gen)continue;
abilities.push(ability.id);
}

var goodAbilities=[['header',TL(["Abilities"])]];
var poorAbilities=[['header',TL(["Situational Abilities"])]];
var badAbilities=[['header',TL(["Unviable Abilities"])]];for(var _i34=0,_abilities$sort$map2=
abilities.sort().map(function(abil){return dex.abilities.get(abil);});_i34<_abilities$sort$map2.length;_i34++){var _ability=_abilities$sort$map2[_i34];
var rating=_ability.rating;
if(_ability.id==='normalize')rating=3;
if(rating>=3){
goodAbilities.push(['ability',_ability.id]);
}else if(rating>=2){
poorAbilities.push(['ability',_ability.id]);
}else{
badAbilities.push(['ability',_ability.id]);
}
}
abilitySet=[].concat(goodAbilities,poorAbilities,badAbilities);
if(species.isMega){
if(isAAA){
abilitySet.unshift(['html',"Will be <strong>"+species.abilities['0']+"</strong> after Mega Evolving."]);
}

}
}
this.donors=Object.create(null);
if(this.omEnabled){var _this$set7,_Dex$getTeambuilderFo0,_abilitySet;
var mods=Dex.getTeambuilderMods(this.formatid);
var original=dex.species.get(this.species);
var own=Object.values(original.abilities).map(toID);
var donor=Dex.getTeambuilderDonor(original,this.formatid,(_this$set7=this.set)==null?void 0:_this$set7.name);
if(donor){for(var _i36=0,_Object$values2=
Object.values(donor.abilities);_i36<_Object$values2.length;_i36++){var name=_Object$values2[_i36];
if(!own.includes(toID(name)))this.donors[toID(name)]=donor.id;
}
}
if(mods.includes('convergence')||donor&&mods.includes('franticfusions')){
var members=mods.includes('convergence')?Dex.getConvergenceDonors(original,this.formatid):[donor];
var rows=abilitySet.filter(function(row){return row[0]==='ability';});
var seen=rows.map(function(row){return row[1];});for(var _i38=0;_i38<
members.length;_i38++){var member=members[_i38];for(var _i40=0,_Object$values4=
Object.values(member.abilities);_i40<_Object$values4.length;_i40++){var _name=_Object$values4[_i40];
var id=toID(_name);
if(seen.includes(id))continue;
rows.push(['ability',id]);
seen.push(id);
this.donors[id]=member.id;
}
}
abilitySet=[['header',TL(["Abilities"])]].concat(rows.sort(function(a,b){return a[1].localeCompare(b[1]);}));
}
var banned=((_Dex$getTeambuilderFo0=Dex.getTeambuilderFormatData(this.formatid))==null?void 0:_Dex$getTeambuilderFo0.bannedAbilities)||[];
var illegal=abilitySet.filter(function(row){return row[0]==='ability'&&banned.includes(row[1]);});
abilitySet=abilitySet.filter(function(row){return row[0]!=='ability'||!banned.includes(row[1]);});
if(illegal.length)_callSpread((_abilitySet=abilitySet).push,_abilitySet,[['header',TL(["Banned Abilities"])]].concat(illegal));
}
if(this.omEnabled&&this.isMixAndMega()&&(_this$set8=this.set)!=null&&_this$set8.item){
var _donor2=Dex.getMixAndMegaForme(dex,dex.items.get(this.set.item));
if(_donor2)abilitySet.unshift(['html',"Will be <strong>"+_donor2.forme.abilities['0']+"</strong> after Mega Evolving."]);
}
return abilitySet;
};_proto4.
filter=function filter(row,filters){
if(!filters)return true;
if(row[0]!=='ability')return true;
var ability=this.dex.abilities.get(row[1]);for(var _i42=0;_i42<
filters.length;_i42++){var _ref33=filters[_i42];var filterType=_ref33[0];var value=_ref33[1];
switch(filterType){
case'pokemon':
if(!Dex.hasAbility(this.dex.species.get(value),ability.name))return false;
break;
}
}
return true;
};_proto4.
sort=function sort(results,sortCol,reverseSort){
throw new Error("invalid sortcol");
};return BattleAbilitySearch;}(BattleTypedSearch);var


BattleItemSearch=function(_BattleTypedSearch4){function BattleItemSearch(){return _BattleTypedSearch4.apply(this,arguments)||this;}_inheritsLoose(BattleItemSearch,_BattleTypedSearch4);var _proto5=BattleItemSearch.prototype;_proto5.
getTable=function getTable(){
return BattleItems;
};_proto5.
getDefaultResults=function getDefaultResults(){
var table=BattleTeambuilderTable;
var formatTable=table[this.getTableKey()];
if(formatTable!=null&&formatTable.itemSet||formatTable!=null&&formatTable.items){
table=formatTable;
}else if(this.dex.gen<9){
table=table["gen"+this.dex.gen];
}
if(!table.itemSet){
table.itemSet=table.items.map(function(r){
if(typeof r==='string'){
return['item',r];
}
return[r[0],r[1]];
});
table.items=null;
}
return table.itemSet;
};_proto5.
getBaseResults=function getBaseResults(){var _this$set9;
if(!this.species)return this.getDefaultResults();
var speciesName=this.dex.species.get(this.species).name;
var results=this.getDefaultResults();
var fortes=this.getForteMoves(true);
if(fortes.length)return[['header',TL(["Fortemons Moves"])]].concat(fortes.map(function(id){return['move',id];}),results);
if(this.isMixAndMega()){
var stones=this.getMnmStones();
var banned=this.getMnmBannedItems();
var previews=[].concat(stones.slice(),banned.filter(function(id){return!stones.includes(id);}));
return[].concat(this.groupMnmItems(previews.map(function(id){return['item',id];})).slice(),
results.filter(function(row){return row[0]!=='item'||!previews.includes(row[1]);}));
}
var speciesSpecific=[];
var abilitySpecific=[];
var abilityItem={
protosynthesis:'boosterenergy',
quarkdrive:'boosterenergy'



}[toID((_this$set9=this.set)==null?void 0:_this$set9.ability)];for(var _i44=0;_i44<
results.length;_i44++){var _item$itemUser;var row=results[_i44];
if(row[0]!=='item')continue;
var item=this.dex.items.get(row[1]);
if((_item$itemUser=item.itemUser)!=null&&_item$itemUser.includes(speciesName))speciesSpecific.push(row);
if(abilityItem===item.id)abilitySpecific.push(row);
}
if(speciesSpecific.length){
return[
['header',TL(["Specific to ",""],TL(this.dex.species.get(speciesName)))]].concat(
speciesSpecific,
results);

}
if(abilitySpecific.length){
return[
['header',TL(["Specific to ",""],TL(this.dex.abilities.get(this.set.ability)))]].concat(
abilitySpecific,
results);

}
return results;
};_proto5.
defaultFilter=function defaultFilter(results){
if(this.species&&!this.dex.species.get(this.species).nfe){
results.splice(results.findIndex(function(row){return row[1]==='eviolite';}),1);
return results;
}
return results;
};_proto5.
filter=function filter(row,filters){
return true;
};_proto5.
sort=function sort(results,sortCol,reverseSort){
throw new Error("invalid sortcol");
};return BattleItemSearch;}(BattleTypedSearch);var


BattleMoveSearch=function(_BattleTypedSearch5){function BattleMoveSearch(){var _this17;for(var _len2=arguments.length,args=new Array(_len2),_key3=0;_key3<_len2;_key3++){args[_key3]=arguments[_key3];}_this17=_BattleTypedSearch5.call.apply(_BattleTypedSearch5,[this].concat(args))||this;_this17.



















movePool='';_this17.
addedMoveIds=[];_this17.






























































































stabmonsTypesCache=Object.create(null);_this17.














































































sortRow=['sortmove',''];return _this17;}_inheritsLoose(BattleMoveSearch,_BattleTypedSearch5);BattleMoveSearch.getNativePool=function getNativePool(formatid,species){var pools=arguments.length>2&&arguments[2]!==undefined?arguments[2]:[];var key=formatid+"|"+species+"|"+pools.map(function(row){return row.join(':');}).join(',');var cached=this.nativePoolCache[key];if(cached)return cached;var search=new BattleMoveSearch('move',formatid,species);search.omEnabled=false;search.prepareFilters(pools);var moves=search.getBaseResults().filter(function(row){return row[0]==='move';}).map(function(row){return row[1];});if(this.nativePoolCount>=512){this.nativePoolCache=Object.create(null);this.nativePoolCount=0;}this.nativePoolCount++;this.nativePoolCache[key]=moves;return moves;};var _proto6=BattleMoveSearch.prototype;_proto6.prepareFilters=function prepareFilters(filters){var selected=function(id){return!!(filters!=null&&filters.some(function(_ref34){var type=_ref34[0],value=_ref34[1];return type==='moveflag'&&value===id;}));};var pool=selected('customgame')?'customgame':selected('hackmons')?'hackmons':selected('natdex')?'natdex':'';if(pool===this.movePool)return;this.movePool=pool;this.baseResults=null;this.baseIllegalResults=null;this.illegalReasons=null;this.results=null;};_proto6.getMove=function getMove(id){return Dex.getTeambuilderMove(this.dex.moves.get(id),this.formatid,this.set,this.moveSlot);};_proto6.matchesProperty=function matchesProperty(id,move){var _move$secondaries,_this$set0;var property=MOVE_PROPERTY_FILTERS[id];if(!property)return false;if(property.flag)return!!move.flags[property.flag];var data=move.filterData;var damaging=move.category!=='Status';var listHas=function(ids){return ids.split(' ').includes(move.id);};var boostHas=function(effects,sign){return effects.some(function(effect){return['atk','def','spa','spd','spe','accuracy','evasion'].some(function(stat){return((effect==null?void 0:effect[stat])||0)*sign>0;});});};switch(id){case'multihit':return Array.isArray(move.multihit)?move.multihit[1]>1:(move.multihit||0)>1;case'technician':return damaging&&move.basePower>0&&move.basePower<=60&&!move.damage&&!data.damageCallback;case'new':return this.addedMoveIds.includes(move.id);case'sf':return damaging&&!!((_move$secondaries=move.secondaries)!=null&&_move$secondaries.length);case'recoil':return!!move.recoil||!!data.mindBlownRecoil||listHas('mindblown steelbeam chloroblast highjumpkick supercellslam axekick');case'stab':return damaging&&this.getTypes(this.dex.species.get(((_this$set0=this.set)==null?void 0:_this$set0.species)||this.species)).includes(move.type);case'crit':return!!data.willCrit||move.critRatio>1||listHas('frostbreath stormthrow wickedblow surgingstrikes flowertrick');case'priority':return move.priority>0;case'phaze':return!!data.forceSwitch||listHas('whirlwind roar dragontail circlethrow');case'boostsstats':case'lowersstats':case'lowerstargetstats':{var _data$self,_data$selfBoost;var selfTarget=['self','allies','allySide','adjacentAlly','adjacentAllyOrSelf'].includes(move.target);var self=[selfTarget?data.boosts:undefined,(_data$self=data.self)==null?void 0:_data$self.boosts,(_data$selfBoost=data.selfBoost)==null?void 0:_data$selfBoost.boosts].concat((move.secondaries||[]).map(function(effect){var _effect$self;return(_effect$self=effect.self)==null?void 0:_effect$self.boosts;}).slice(),[BOOST_OVERRIDES[move.id]]);var target=[selfTarget?undefined:data.boosts].concat((move.secondaries||[]).map(function(effect){return effect.boosts;}).slice(),[TARGET_BOOST_OVERRIDES[move.id]]);return id==='boostsstats'?boostHas([].concat(self,target),1):boostHas(id==='lowersstats'?self:target,-1);}case'removal':return listHas('defog rapidspin mortalspin courtchange tidyup');case'hazards':return listHas('spikes toxicspikes stealthrock stickyweb ceaselessedge stoneaxe');case'pivot':return move.id!=='revivalblessing'&&!!data.selfSwitch||listHas('uturn voltswitch flipturn partingshot chillyreception teleport shedtail batonpass');case'trapping':return['partiallytrapped','trapped','octolock'].includes(data.volatileStatus||'')||listHas('block meanlook spiderweb anchorshot spiritshackle thousandwaves jawlock octolock firespin '+'whirlpool wrap bind clamp infestation magmastorm sandtomb snaptrap thundercage fairylock');case'selfko':return!!data.selfdestruct||listHas('explosion selfdestruct mistyexplosion memento finalgambit healingwish lunardance');case'burn':case'paralyze':case'sleep':case'poison':case'freeze':{var _extra$move$id;var names={brn:'burn',par:'paralyze',slp:'sleep',psn:'poison',tox:'poison',frz:'freeze'};var statuses=[move.target!=='self'?move.status:''].concat((move.secondaries||[]).map(function(effect){return effect.status;}));var extra={triattack:['burn','paralyze','freeze'],direclaw:['poison','paralyze','sleep'],yawn:['sleep'],mortalspin:['poison']};return statuses.some(function(status){return names[status]===id;})||(move.id!=='triattack'||this.dex.gen>=2)&&!!((_extra$move$id=extra[move.id])!=null&&_extra$move$id.includes(id));}case'spread':return['allAdjacentFoes','allAdjacent'].includes(move.target);case'natdex':case'hackmons':case'customgame':return true;}return false;};_proto6.moveCovers=function moveCovers(move,types){if(move.category==='Status'||!types.length||move.ohko||move.damage||move.filterData.damageCallback||!move.basePower&&!move.basePowerCallback)return false;var effectiveness=1;for(var _i46=0,_ref36=move.id==='flyingpress'?[move.type,Dex.getTeambuilderMods(this.formatid).includes('thecardgame')?'Normal':'Flying']:[move.type];_i46<_ref36.length;_i46++){var attack=_ref36[_i46];for(var _i48=0;_i48<types.length;_i48++){var defense=types[_i48];if(move.id==='freezedry'&&defense==='Water'){effectiveness*=2;continue;}if(move.id==='thousandarrows'&&(defense==='Flying'||Dex.getTeambuilderMods(this.formatid).includes('thecardgame')&&defense==='Normal'))continue;var code=Dex.getTeambuilderTypeMatchup(attack,defense,this.formatid);effectiveness*=code===1?2:code===2?0.5:code===3?0:1;}}return effectiveness>1;};_proto6.canGainStabmonsMove=function canGainStabmonsMove(species,move){var _this$formatType1,_this$formatType10,_this$formatType11;var champions=!!((_this$formatType1=this.formatType)!=null&&_this$formatType1.includes('champions'));var natdex=!!((_this$formatType10=this.formatType)!=null&&_this$formatType10.includes('natdex'));var championsOnly=champions&&!natdex;var minGen=championsOnly||(_this$formatType11=this.formatType)!=null&&_this$formatType11.includes('bdsp')||this.dex.gen===9&&!natdex?this.dex.gen:species.gen;var key=species.id+"|"+move.gen;var types=this.stabmonsTypesCache[key];var dexes=[];for(var gen=this.dex.gen;gen>=minGen&&gen>=move.gen;gen--){dexes.push(championsOnly?this.dex:Dex.forGen(gen));}if(champions&&natdex&&dexes.length)dexes.unshift(this.dex);if(!types){types=[];var data=Dex.getTeambuilderFormatData(this.formatid);var allowed=function(mon){var _data$unbannedSpecies,_data$unbannedTags;return mon.exists&&(!championsOnly||!mon.isNonstandard||(data==null||(_data$unbannedSpecies=data.unbannedSpecies)==null?void 0:_data$unbannedSpecies.includes(mon.id))||(data==null||(_data$unbannedTags=data.unbannedTags)==null?void 0:_data$unbannedTags.includes(toID(mon.isNonstandard))));};for(var _i50=0;_i50<dexes.length;_i50++){var dex=dexes[_i50];var pokemon=dex.species.get(species.name);var originals=[];var sourceNames=championsOnly?Array.isArray(pokemon.battleOnly)?pokemon.battleOnly:[pokemon.battleOnly||pokemon.name]:Array.isArray(pokemon.changesFrom)?pokemon.changesFrom:[pokemon.changesFrom||pokemon.name];for(var _i52=0;_i52<sourceNames.length;_i52++){var name=sourceNames[_i52];originals.push(dex.species.get(name));}for(var _i54=0;_i54<originals.length;_i54++){var _types;var original=originals[_i54];if(allowed(original))_callSpread((_types=types).push,_types,original.types);}if(!championsOnly){var base=dex.species.get(pokemon.baseSpecies);for(var _i56=0,_ref38=base.otherFormes||[];_i56<_ref38.length;_i56++){var _dex$species$get$evos;var _name2=_ref38[_i56];if(base.prevo&&(_dex$species$get$evos=dex.species.get(base.prevo).evos)!=null&&_dex$species$get$evos.includes(_name2))continue;var forme=dex.species.get(_name2);if(allowed(forme)&&!forme.battleOnly&&originals.map(function(original){return original.name;}).includes(forme.changesFrom||'')){var _types2;_callSpread((_types2=types).push,_types2,forme.types);}}}var prevo=pokemon.prevo;while(prevo){var _types3;var prior=dex.species.get(prevo);if(!prior.exists)break;if(allowed(prior))_callSpread((_types3=types).push,_types3,prior.types);prevo=prior.prevo;}}this.stabmonsTypesCache[key]=types;}return dexes.some(function(dex){return types.includes(dex.moves.get(move.id).type);});};_proto6.nationalDexMoves=function nationalDexMoves(species){var tables=[BattleTeambuilderTable.learnsets];for(var gen=1;gen<=this.dex.gen;gen++){var _BattleTeambuilderTab3;tables.push((_BattleTeambuilderTab3=BattleTeambuilderTable["gen"+gen])==null?void 0:_BattleTeambuilderTab3.learnsets);}var keys=[];while(species.exists&&!keys.includes(species.id)){keys.push(species.id,toID(species.baseSpecies));if(species.battleOnly){var sources=Array.isArray(species.battleOnly)?species.battleOnly:[species.battleOnly];_callSpread(keys.push,keys,sources.map(toID));}if(!species.prevo)break;species=this.dex.species.get(species.prevo);}var ids=[];for(var _i58=0;_i58<keys.length;_i58++){var key=keys[_i58];for(var _i60=0;_i60<tables.length;_i60++){var table=tables[_i60];for(var _i62=0,_Object$keys4=Object.keys((table==null?void 0:table[key])||{});_i62<_Object$keys4.length;_i62++){var id=_Object$keys4[_i62];var move=this.dex.moves.get(id);if(!ids.includes(id)&&move.exists&&move.gen<=this.dex.gen&&!move.isZ&&!move.isMax&&!['LGPE','Unobtainable','CAP','Gigantamax'].includes(move.isNonstandard||''))ids.push(id);}}}return ids;};_proto6.
getTable=function getTable(){
return BattleMovedex;
};_proto6.
getDefaultResults=function getDefaultResults(){
var results=[];
results.push(['header',TL(["Moves"])]);
for(var id in BattleMovedex){
switch(id){
case'paleowave':
results.push(['header',TL(["CAP moves"])]);
break;
case'magikarpsrevenge':
continue;
}
results.push(['move',id]);
}
return results;
};_proto6.
moveIsNotUseless=function moveIsNotUseless(id,species,moves,set){var _this$formatType12;






var dex=this.dex;

var abilityid=set?toID(set.ability):'';
var itemid=set?toID(set.item):'';

if(dex.gen===1){

if([
'acidarmor','amnesia','bind','blizzard','clamp','confuseray','counter','firespin','growth','headbutt','hyperbeam','mirrorcoat','mirrormove','pinmissile','razorleaf','sing','slash','sludge','twineedle','wrap'].
includes(id)){
return true;
}


if([
'disable','haze','leechseed','roar','triattack','waterfall','whirlwind','bonemerang'].
includes(id)){
return false;
}


switch(id){
case'bubblebeam':return!moves.includes('surf')&&!moves.includes('blizzard');
case'doubleedge':return!moves.includes('bodyslam');
case'doublekick':return!moves.includes('submission');
case'firepunch':return!moves.includes('fireblast');
case'megadrain':return!moves.includes('razorleaf')&&!moves.includes('surf');
case'megakick':return!moves.includes('hyperbeam');
case'reflect':return!moves.includes('barrier')&&!moves.includes('acidarmor');
case'stomp':return!moves.includes('headbutt');
case'submission':return!moves.includes('highjumpkick');
case'thunderpunch':return!moves.includes('thunderbolt');
case'triattack':return!moves.includes('bodyslam');
}

if(this.formatType==='stadium'){
if(['doubleedge','focusenergy','haze'].includes(id))return true;
if(['hyperbeam','sing','hypnosis'].includes(id))return false;
switch(id){
case'fly':return!moves.includes('drillpeck');
case'dig':return!moves.includes('earthquake');
}
}
}

if(this.formatType==='letsgo'){
if(['megadrain','teleport'].includes(id))return true;
}

if(this.formatType==='metronome'){
if(id==='metronome')return true;
}

if(itemid==='pidgeotite')abilityid='noguard';
if(itemid==='blastoisinite')abilityid='megalauncher';
if(itemid==='aerodactylite')abilityid='toughclaws';
if(itemid==='glalitite')abilityid='refrigerate';

switch(id){
case'fakeout':case'flamecharge':case'nuzzle':case'poweruppunch':case'trailblaze':
return abilityid!=='sheerforce';
case'solarbeam':case'solarblade':
return['desolateland','drought','chlorophyll','orichalcumpulse'].includes(abilityid)||itemid==='powerherb';
case'dynamicpunch':case'grasswhistle':case'inferno':case'sing':
return abilityid==='noguard';
case'heatcrash':case'heavyslam':
return species.weightkg>=(species.evos?75:130);
case'aerialace':
return['technician','toughclaws'].includes(abilityid)&&!moves.includes('bravebird');
case'ancientpower':
return['serenegrace','technician'].includes(abilityid)||!moves.includes('powergem');
case'aquajet':
return!moves.includes('jetpunch');
case'aurawheel':
return species.baseSpecies==='Morpeko';
case'axekick':
return!moves.includes('highjumpkick');
case'barrier':
return!moves.includes('acidarmor');
case'bellydrum':
return moves.includes('aquajet')||moves.includes('jetpunch')||moves.includes('extremespeed')||
['iceface','unburden'].includes(abilityid);
case'bulletseed':
return['skilllink','technician'].includes(abilityid);
case'chillingwater':
return!moves.includes('scald');
case'counter':case'mirrorcoat':
return species.baseStats.hp>=65;
case'dazzlinggleam':
return!moves.includes('alluringvoice')||((_this$formatType12=this.formatType)==null?void 0:_this$formatType12.includes('doubles'));
case'darkvoid':
return dex.gen<7;
case'dualwingbeat':
return abilityid==='technician'||!moves.includes('drillpeck');
case'electroshot':
return true;
case'feint':
return abilityid==='refrigerate';
case'futuresight':
return dex.gen>5;
case'grassyglide':
return abilityid==='grassysurge';
case'gyroball':
return species.baseStats.spe<=60;
case'headbutt':
return abilityid==='serenegrace';
case'hex':
return!moves.includes('infernalparade');
case'hiddenpowerelectric':
return!(dex.gen<4&&moves.includes('thunderpunch'))&&!moves.includes('thunderbolt');
case'hiddenpowerfighting':
return!(dex.gen<4&&moves.includes('brickbreak'))&&!moves.includes('aurasphere')&&!moves.includes('focusblast');
case'hiddenpowerfire':
return!(dex.gen<4&&moves.includes('firepunch'))&&!moves.includes('flamethrower')&&
!moves.includes('mysticalfire')&&!moves.includes('burningjealousy')&&
!(dex.gen>5&&moves.includes('incinerate'));
case'hiddenpowergrass':
return!(dex.gen<4&&moves.includes('leafblade'))||
dex.gen>3&&!moves.includes('energyball')&&!moves.includes('grassknot')&&!moves.includes('gigadrain');
case'hiddenpowerice':
return!moves.includes('icebeam')&&dex.gen<4&&!moves.includes('icepunch')||
dex.gen>5&&!moves.includes('aurorabeam')&&!moves.includes('glaciate');
case'hiddenpowerflying':
return dex.gen<4&&!moves.includes('drillpeck');
case'hiddenpowerbug':
return dex.gen<4&&!moves.includes('megahorn');
case'hiddenpowerpsychic':
return species.baseSpecies==='Unown';
case'hyperspacefury':
return species.id==='hoopaunbound';
case'hypnosis':
return dex.gen<4&&!moves.includes('sleeppowder')||dex.gen>6&&abilityid==='baddreams';
case'icepunch':
return!moves.includes('icespinner')||['sheerforce','ironfist'].includes(abilityid)||itemid==='punchingglove';
case'iciclecrash':
return!moves.includes('mountaingale');
case'iciclespear':
return dex.gen>3;
case'icywind':

return species.baseSpecies==='Keldeo'||this.isDoubles;
case'incinerate':
return dex.gen>5&&
!moves.includes('flamethrower')&&!moves.includes('mysticalfire')&&!moves.includes('burningjealousy');
case'infestation':
return moves.includes('stickyweb');
case'irondefense':
return!moves.includes('acidarmor')&&!moves.includes('barrier');
case'irontail':
return dex.gen>5&&!moves.includes('ironhead')&&!moves.includes('gunkshot')&&!moves.includes('poisonjab');
case'jumpkick':
return!moves.includes('highjumpkick')&&!moves.includes('axekick');
case'lastresort':
return set&&set.moves.length<3;
case'leafblade':
return true;
case'leechlife':
return dex.gen>6;
case'magiccoat':
return dex.gen>3;
case'meteorbeam':
return true;
case'mysticalfire':
return dex.gen>6&&!moves.includes('flamethrower');
case'naturepower':
return dex.gen===5;
case'needlearm':
return dex.gen<4;
case'nightslash':
return!moves.includes('crunch')&&!(moves.includes('knockoff')&&dex.gen>=6);
case'outrage':
return dex.gen>3&&!moves.includes('glaiverush');
case'petaldance':
return abilityid==='owntempo';
case'phantomforce':
return!moves.includes('poltergeist')&&!moves.includes('shadowclaw')||this.isDoubles;
case'poisonfang':
return species.types.includes('Poison')&&!moves.includes('gunkshot')&&!moves.includes('poisonjab');
case'raindance':
return dex.gen<4;
case'relicsong':
return species.id==='meloetta';
case'refresh':
return!moves.includes('aromatherapy')&&!moves.includes('healbell');
case'risingvoltage':
return abilityid==='electricsurge'||abilityid==='hadronengine';
case'rocktomb':
return abilityid==='technician';
case'selfdestruct':
return dex.gen<5&&!moves.includes('explosion');
case'shadowpunch':
return abilityid==='ironfist'&&!moves.includes('ragefist');
case'shelter':
return!moves.includes('acidarmor')&&!moves.includes('irondefense');
case'skyuppercut':
return dex.gen<4;
case'smackdown':
return species.types.includes('Ground');
case'smartstrike':
return species.types.includes('Steel')&&!moves.includes('ironhead');
case'soak':
return abilityid==='unaware';
case'steelwing':
return!moves.includes('ironhead');
case'stompingtantrum':
return!moves.includes('earthquake')&&!moves.includes('drillrun')||this.isDoubles;
case'stunspore':
return!moves.includes('thunderwave');
case'sunnyday':
return dex.gen<4;
case'technoblast':
return dex.gen>5&&itemid.endsWith('drive')||itemid==='dousedrive';
case'teleport':
return dex.gen>7;
case'temperflare':
return!moves.includes('flareblitz')&&!moves.includes('pyroball')&&!moves.includes('sacredfire')&&
!moves.includes('bitterblade')&&!moves.includes('firepunch')||this.isDoubles;
case'terrainpulse':case'waterpulse':
return['megalauncher','technician'].includes(abilityid)&&!moves.includes('originpulse');
case'thief':
return dex.gen===2;
case'toxicspikes':
return abilityid!=='toxicdebris';
case'triattack':
return dex.gen>3;
case'trickroom':
return species.baseStats.spe<=100;
case'wildcharge':
return!moves.includes('supercellslam');
case'zapcannon':
return abilityid==='noguard'||dex.gen<4&&!moves.includes('thunderwave');
}

if(this.isDoubles&&BattleMoveSearch.GOOD_DOUBLES_MOVES.includes(id)){
return true;
}

var move=dex.moves.get(id);
if(!move.exists)return true;
if((move.status==='slp'||id==='yawn')&&dex.gen===9&&!this.formatType){
return false;
}
if(move.category==='Status'){
return BattleMoveSearch.GOOD_STATUS_MOVES.includes(id);
}
if(move.basePower<75){
return BattleMoveSearch.GOOD_WEAK_MOVES.includes(id)||abilityid==='technician'&&move.basePower===60;
}
if(id==='skydrop')return true;

if(move.flags['charge']){
return itemid==='powerherb';
}
if(move.flags['recharge']){
return false;
}
if(move.flags['slicing']&&abilityid==='sharpness'){
return true;
}
return!BattleMoveSearch.BAD_STRONG_MOVES.includes(id);
};_proto6.












getBaseResults=function getBaseResults(){var _this$formatType13,_this$set1,_this18=this;
if(!this.species)return this.getDefaultResults();
var dex=this.dex;
var species=dex.species.get(this.species);
var format=this.format;
var isHackmons=format.includes('hackmons')||format.endsWith('bh');
var isSTABmons=format.includes('stabmons')||format==='staaabmons';
var isTradebacks=format.includes('tradebacks');
var regionBornLegality=dex.gen>=6&&(
/^battle(spot|stadium|festival)/.test(format)||format.startsWith('bss')||
format.startsWith('vgc')||dex.gen===9&&!((_this$formatType13=this.formatType)!=null&&_this$formatType13.includes('natdex')));

var learnsetid=this.firstLearnsetid(species.id);
var moves=[];
var sketchMoves=[];
var sketch=false;
var gen=""+dex.gen;
var lsetTable=this.getLearnsetTable();
while(learnsetid){
var learnset=lsetTable.learnsets[learnsetid];
if(learnset){
for(var moveid in learnset){var _this$formatType14,_this$formatType15,_BattleTeambuilderTab4,_this$formatType16,_BattleTeambuilderTab5,_this$formatType17,_BattleTeambuilderTab6;
var learnsetEntry=learnset[moveid];
var move=dex.moves.get(moveid);
var minGenCode={6:'p',7:'q',8:'g',9:'a'};
if(regionBornLegality&&!learnsetEntry.includes(minGenCode[dex.gen])){
continue;
}
if(
this.eggMovesOnly(learnsetid,species.id)&&(
!learnsetEntry.includes('e')||dex.gen!==9))
{
continue;
}
if(
!learnsetEntry.includes(gen)&&(
!isTradebacks?true:!(move.gen<=dex.gen&&learnsetEntry.includes(""+(dex.gen+1)))))
{
continue;
}
if(!((_this$formatType14=this.formatType)!=null&&_this$formatType14.includes('natdex'))&&move.isNonstandard==="Past"){
continue;
}
if(
(_this$formatType15=this.formatType)!=null&&_this$formatType15.startsWith('dlc1')&&(_BattleTeambuilderTab4=
BattleTeambuilderTable['gen8dlc1'])!=null&&_BattleTeambuilderTab4.nonstandardMoves.includes(moveid))
{
continue;
}
if(
(_this$formatType16=this.formatType)!=null&&_this$formatType16.includes('predlc')&&(_BattleTeambuilderTab5=
BattleTeambuilderTable['gen9predlc'])!=null&&_BattleTeambuilderTab5.nonstandardMoves.includes(moveid))
{
continue;
}
if(
(_this$formatType17=this.formatType)!=null&&_this$formatType17.includes('svdlc1')&&(_BattleTeambuilderTab6=
BattleTeambuilderTable['gen9dlc1'])!=null&&_BattleTeambuilderTab6.nonstandardMoves.includes(moveid))
{
continue;
}
if(moves.includes(moveid))continue;
moves.push(moveid);
if(moveid==='sketch')sketch=true;
if(moveid==='hiddenpower'){
moves.push(
'hiddenpowerbug','hiddenpowerdark','hiddenpowerdragon','hiddenpowerelectric','hiddenpowerfighting','hiddenpowerfire','hiddenpowerflying','hiddenpowerghost','hiddenpowergrass','hiddenpowerground','hiddenpowerice','hiddenpowerpoison','hiddenpowerpsychic','hiddenpowerrock','hiddenpowersteel','hiddenpowerwater'
);
}
}
}
learnsetid=this.nextLearnsetid(learnsetid,species.id,true);
}
var nativeMoves=moves.slice();
if(sketch||isHackmons){
if(isHackmons)moves=[];
for(var id in BattleMovedex){
if(!format.startsWith('cap')&&(id==='paleowave'||id==='shadowstrike'))continue;
var _move=dex.moves.get(id);
if(_move.gen>dex.gen||!_move.exists)continue;
if(sketch){
if(_move.flags['nosketch']||_move.isMax||_move.isZ)continue;
if(_move.isNonstandard&&_move.isNonstandard!=='Past')continue;
if(_move.isNonstandard==='Past'&&this.formatType!=='natdex')continue;
sketchMoves.push(_move.id);
}else{
if(!(dex.gen<8||this.formatType==='natdex')&&_move.isZ)continue;
if(typeof _move.isMax==='string')continue;
if(_move.isMax&&dex.gen>8)continue;
if(_move.isNonstandard==='Past'&&this.formatType!=='natdex')continue;
if(_move.isNonstandard==='LGPE'&&this.formatType!=='letsgo')continue;
moves.push(_move.id);
}
}
}
if(this.formatType==='metronome')moves=['metronome'];
if(isSTABmons&&this.omEnabled){var _Dex$getTeambuilderFo1;
var _restricted=((_Dex$getTeambuilderFo1=Dex.getTeambuilderFormatData(this.formatid))==null?void 0:_Dex$getTeambuilderFo1.restrictedMoves)||[];
for(var _id4 in this.getTable()){
var _move2=dex.moves.get(_id4);
if(moves.includes(_id4)||_restricted.includes(_id4)||!Dex.isTeambuilderMoveAvailable(_move2,this.formatid))continue;
if(this.canGainStabmonsMove(species,_move2))moves.push(_id4);
}
}

this.donors=Object.create(null);
var mods=this.omEnabled?Dex.getTeambuilderMods(this.formatid):[];
var data=Dex.getTeambuilderFormatData(this.formatid);
var restricted=(data==null?void 0:data.restrictedMoves)||[];
var donor=this.omEnabled?Dex.getTeambuilderDonor(species,this.formatid,(_this$set1=this.set)==null?void 0:_this$set1.name):null;
var fromDonor=function(member){var _this18$activeFilters;
return BattleMoveSearch.getNativePool(_this18.formatid,member.id,(_this18$activeFilters=_this18.activeFilters)==null?void 0:_this18$activeFilters.filter(function(_ref39){var type=_ref39[0],value=_ref39[1];return(
type==='moveflag'&&['natdex','hackmons','customgame'].includes(value));}));
};
if(donor&&mods.includes('inheritance'))moves=[];
var members=mods.includes('convergence')?Dex.getConvergenceDonors(species,this.formatid):
donor&&(mods.includes('crossevolution')||mods.includes('inheritance'))?[donor]:[];for(var _i64=0;_i64<
members.length;_i64++){var member=members[_i64];for(var _i66=0,_fromDonor2=
fromDonor(member);_i66<_fromDonor2.length;_i66++){var _id5=_fromDonor2[_i66];
if(moves.includes(_id5))continue;
moves.push(_id5);
if(!nativeMoves.includes(_id5))this.donors[_id5]=member.id;
}
}
var letters=[species.id[0]];
var ancestor=species;
while(ancestor.prevo||ancestor.changesFrom==='Silvally'){
ancestor=dex.species.get(ancestor.changesFrom==='Silvally'?'Type: Null':ancestor.prevo);
if(!ancestor.exists||letters.length>5)break;
letters.push(ancestor.id[0]);
}
var sharedType;
if(mods.includes('typemons')){for(var _i68=0,_ref41=
this.team||[];_i68<_ref41.length;_i68++){var set=_ref41[_i68];
var native=fromDonor(dex.species.get(set.species));
var extra=void 0;for(var _i70=0,_set$moves2=
set.moves;_i70<_set$moves2.length;_i70++){var name=_set$moves2[_i70];
if(toID(name)&&!native.includes(toID(name))&&!restricted.includes(toID(name))&&
!Dex.getTeambuilderBannedMoves(this.formatid).includes(toID(name))&&
Dex.isTeambuilderMoveAvailable(dex.moves.get(name),this.formatid)){extra=name;break;}
}
if(extra){sharedType=dex.moves.get(extra).type;break;}
}
}
if(mods.some(function(mod){return['alphabetcup','camove','typemons'].includes(mod);})){
for(var _id6 in BattleMovedex){
var _move3=dex.moves.get(_id6);
if(restricted.includes(_id6)||!Dex.isTeambuilderMoveAvailable(_move3,this.formatid))continue;
if(mods.includes('camove')||mods.includes('alphabetcup')&&letters.includes(_id6[0])||
mods.includes('typemons')&&_move3.type===sharedType){
if(!moves.includes(_id6))moves.push(_id6);
}
}
}
if(sketch)_callSpread(nativeMoves.push,nativeMoves,sketchMoves.filter(function(id){return!nativeMoves.includes(id);}));
if(this.movePool==='natdex'){var _moves;
var historical=this.nationalDexMoves(species);
_callSpread((_moves=moves).push,_moves,historical.filter(function(id){return!moves.includes(id);}));
_callSpread(nativeMoves.push,nativeMoves,historical.filter(function(id){return!nativeMoves.includes(id);}));
}else if(this.movePool==='hackmons'||this.movePool==='customgame'){
moves=Object.keys(BattleMovedex).filter(function(id){var _this18$formatType;
var move=dex.moves.get(id);
if(!move.exists||move.gen>dex.gen)return false;
if(_this18.movePool==='customgame')return true;
return!move.isZ&&!move.isMax&&(!move.isNonstandard||
move.isNonstandard==='Past'&&!!((_this18$formatType=_this18.formatType)!=null&&_this18$formatType.includes('natdex'))||
move.isNonstandard==='LGPE'&&_this18.formatType==='letsgo');
});
sketchMoves=[];
}
this.addedMoveIds=moves.filter(function(id){return!nativeMoves.includes(id);});

moves.sort();
sketchMoves.sort();

var usableMoves=[];
var uselessMoves=[];
var fortemons=Dex.getTeambuilderMods(this.formatid).includes('fortemons');for(var _i72=0,_moves3=
moves;_i72<_moves3.length;_i72++){var _id7=_moves3[_i72];
var isUsable=fortemons||this.moveIsNotUseless(_id7,species,moves,this.set);
if(isUsable){
if(!usableMoves.length)usableMoves.push(['header',TL(["Moves"])]);
usableMoves.push(['move',_id7]);
}else{
if(!uselessMoves.length)uselessMoves.push(['header',TL(["Usually useless moves"])]);
uselessMoves.push(['move',_id7]);
}
}
if(sketchMoves.length){
usableMoves.push(['header',TL(["Sketched moves"])]);
uselessMoves.push(['header',TL(["Useless sketched moves"])]);
}for(var _i74=0,_sketchMoves2=
sketchMoves;_i74<_sketchMoves2.length;_i74++){var _id8=_sketchMoves2[_i74];
var _isUsable=this.moveIsNotUseless(_id8,species,sketchMoves,this.set);
if(_isUsable){
usableMoves.push(['move',_id8]);
}else{
uselessMoves.push(['move',_id8]);
}
}
return[].concat(usableMoves,uselessMoves);
};_proto6.
filter=function filter(row,filters){var _this19=this;
if(!filters||row[0]!=='move')return true;
var move=this.getMove(row[1]);for(var _i76=0;_i76<
filters.length;_i76++){var _ref42=filters[_i76];var rawType=_ref42[0];var value=_ref42[1];
var negated=rawType.startsWith('!');
var type=negated?rawType.slice(1):rawType;
var matches=void 0;
switch(type){
case'or':matches=readSearchOr(value).some(function(branch){return _this19.filter(row,[branch]);});break;
case'type':matches=move.type===value;break;
case'category':matches=move.category===value;break;
case'movecoverage':matches=this.moveCovers(move,value.split('/'));break;
case'moveflag':{
matches=this.matchesProperty(value,move);
break;
}
case'pokemon':matches=this.canLearn(value,move.id);break;
default:continue;
}
if(matches===negated)return false;
}
return true;
};_proto6.

sort=function sort(results,sortCol,reverseSort){var _this20=this;
var sortOrder=reverseSort?-1:1;
switch(sortCol){
case'power':
var powerTable={
"return":102,frustration:102,spitup:300,trumpcard:200,naturalgift:80,grassknot:120,
lowkick:120,gyroball:150,electroball:150,flail:200,reversal:200,present:120,
wringout:120,crushgrip:120,heatcrash:120,heavyslam:120,fling:130,magnitude:150,
beatup:24,punishment:1020,psywave:1250,nightshade:1200,seismictoss:1200,
dragonrage:1140,sonicboom:1120,superfang:1350,endeavor:1399,sheercold:1501,
fissure:1500,horndrill:1500,guillotine:1500
};
return results.sort(function(_ref43,_ref44){var rowType1=_ref43[0],id1=_ref43[1];var rowType2=_ref44[0],id2=_ref44[1];
var move1=_this20.getMove(id1);
var move2=_this20.getMove(id2);
var pow1=move1.basePower||powerTable[id1]||(move1.category==='Status'?-1:1400);
var pow2=move2.basePower||powerTable[id2]||(move2.category==='Status'?-1:1400);
return(pow2-pow1)*sortOrder;
});
case'accuracy':
return results.sort(function(_ref45,_ref46){var rowType1=_ref45[0],id1=_ref45[1];var rowType2=_ref46[0],id2=_ref46[1];
var accuracy1=_this20.getMove(id1).accuracy||0;
var accuracy2=_this20.getMove(id2).accuracy||0;
if(accuracy1===true)accuracy1=101;
if(accuracy2===true)accuracy2=101;
return(accuracy2-accuracy1)*sortOrder;
});
case'priority':
return results.sort(function(a,b){return(
(_this20.getMove(b[1]).priority-_this20.getMove(a[1]).priority)*sortOrder||
a[1].localeCompare(b[1]));});
case'pp':
return results.sort(function(_ref47,_ref48){var rowType1=_ref47[0],id1=_ref47[1];var rowType2=_ref48[0],id2=_ref48[1];
var pp1=_this20.getMove(id1).pp||0;
var pp2=_this20.getMove(id2).pp||0;
return(pp2-pp1)*sortOrder;
});
case'name':
return results.sort(function(_ref49,_ref50){var rowType1=_ref49[0],id1=_ref49[1];var rowType2=_ref50[0],id2=_ref50[1];
var name1=id1;
var name2=id2;
return(name1<name2?-1:name1>name2?1:0)*sortOrder;
});
}
throw new Error("invalid sortcol");
};return BattleMoveSearch;}(BattleTypedSearch);BattleMoveSearch.nativePoolCache=Object.create(null);BattleMoveSearch.nativePoolCount=0;BattleMoveSearch.GOOD_STATUS_MOVES=['acidarmor','agility','aromatherapy','auroraveil','autotomize','banefulbunker','batonpass','bellydrum','bulkup','burningbulwark','calmmind','chillyreception','clangoroussoul','coil','cottonguard','courtchange','curse','defog','destinybond','detect','disable','dragondance','encore','extremeevoboost','filletaway','geomancy','glare','haze','healbell','healingwish','healorder','heartswap','honeclaws','kingsshield','leechseed','lightscreen','lovelykiss','lunardance','magiccoat','maxguard','memento','milkdrink','moonlight','morningsun','nastyplot','naturesmadness','noretreat','obstruct','painsplit','partingshot','perishsong','protect','quiverdance','recover','reflect','reflecttype','rest','revivalblessing','roar','rockpolish','roost','shedtail','shellsmash','shiftgear','shoreup','silktrap','slackoff','sleeppowder','sleeptalk','softboiled','spikes','spikyshield','spore','stealthrock','stickyweb','strengthsap','substitute','switcheroo','swordsdance','synthesis','tailglow','tailwind','taunt','thunderwave','tidyup','toxic','transform','trick','victorydance','whirlwind','willowisp','wish','yawn'];BattleMoveSearch.GOOD_WEAK_MOVES=['accelerock','acrobatics','aquacutter','avalanche','barbbarrage','bonemerang','bouncybubble','bulletpunch','buzzybuzz','ceaselessedge','circlethrow','clearsmog','doubleironbash','dragondarts','dragontail','drainingkiss','endeavor','facade','firefang','flipturn','flowertrick','freezedry','frustration','geargrind','gigadrain','grassknot','gyroball','icefang','iceshard','iciclespear','infernalparade','knockoff','lastrespects','lowkick','machpunch','mortalspin','mysticalpower','naturesmadness','nightshade','nuzzle','pikapapow','populationbomb','psychocut','psyshieldbash','pursuit','quickattack','ragefist','rapidspin','return','rockblast','ruination','saltcure','scorchingsands','seismictoss','shadowclaw','shadowsneak','sizzlyslide','stoneaxe','storedpower','stormthrow','suckerpunch','superfang','surgingstrikes','tachyoncutter','tailslap','thunderclap','tripleaxel','tripledive','twinbeam','uturn','vacuumwave','veeveevolley','voltswitch','watershuriken','weatherball'];BattleMoveSearch.BAD_STRONG_MOVES=['belch','burnup','crushclaw','dragonrush','dreameater','eggbomb','firepledge','flyingpress','futuresight','grasspledge','hyperbeam','hyperfang','hyperspacehole','jawlock','landswrath','megakick','megapunch','mistyexplosion','muddywater','nightdaze','pollenpuff','rockclimb','selfdestruct','shelltrap','skyuppercut','slam','strength','submission','synchronoise','takedown','thrash','uproar','waterpledge'];BattleMoveSearch.GOOD_DOUBLES_MOVES=['allyswitch','bulldoze','coaching','electroweb','faketears','fling','followme','healpulse','helpinghand','junglehealing','lifedew','lunarblessing','muddywater','pollenpuff','psychup','ragepowder','safeguard','skillswap','snipeshot','wideguard','decorate','snarl'];var


BattleCategorySearch=function(_BattleTypedSearch6){function BattleCategorySearch(){return _BattleTypedSearch6.apply(this,arguments)||this;}_inheritsLoose(BattleCategorySearch,_BattleTypedSearch6);var _proto7=BattleCategorySearch.prototype;_proto7.
getTable=function getTable(){
return{physical:1,special:1,status:1};
};_proto7.
getDefaultResults=function getDefaultResults(reverseSort){
var results=[
['category','physical'],
['category','special'],
['category','status']];

if(reverseSort)results.reverse();
return results;
};_proto7.
getBaseResults=function getBaseResults(){
return this.getDefaultResults();
};_proto7.
filter=function filter(row,filters){
throw new Error("invalid filter");
};_proto7.
sort=function sort(results,sortCol,reverseSort){
throw new Error("invalid sortcol");
};return BattleCategorySearch;}(BattleTypedSearch);var


BattleTypeSearch=function(_BattleTypedSearch7){function BattleTypeSearch(){return _BattleTypedSearch7.apply(this,arguments)||this;}_inheritsLoose(BattleTypeSearch,_BattleTypedSearch7);var _proto8=BattleTypeSearch.prototype;_proto8.
getTable=function getTable(){
return window.BattleTypeChart;
};_proto8.
getDefaultResults=function getDefaultResults(reverseSort){
var results=[];
for(var id in window.BattleTypeChart){
results.push(['type',id]);
}
if(reverseSort)results.reverse();
return results;
};_proto8.
getBaseResults=function getBaseResults(){
return this.getDefaultResults();
};_proto8.
filter=function filter(row,filters){
throw new Error("invalid filter");
};_proto8.
sort=function sort(results,sortCol,reverseSort){
throw new Error("invalid sortcol");
};return BattleTypeSearch;}(BattleTypedSearch);
//# sourceMappingURL=battle-dex-search.js.map