// Mená v texte scény ako bubliny: rozpoznanie mena v ktoromkoľvek páde, roly (šéf, kuchárka…) a výmena osoby so zachovaním pádu.
// Bublina v texte = <span class="who" data-p="id postavy">Renátou Novákovou</span> – v exporte, v AI aj v staršej verzii ostane obyčajný text.
(function (root) {
  'use strict';
  const CASES = ['N', 'G', 'D', 'A', 'L', 'I'];      // kto, koho, komu, koho, o kom, s kým
  const low = (s) => String(s || '').toLowerCase(), soften = (s) => s.replace(/ň$/, 'n').replace(/ď$/, 'd').replace(/ť$/, 't').replace(/ľ$/, 'l');
  const SOFT = /(c|č|š|ž|dz|dž|j|ď|ť|ň|ľ)$/, MALE_A = /^(míša|miša|saša|nikita|luka|ilja|ilia|jura|sláva|béla|gejza|jožka|ferko|ďura|kosťa|vaňa|kuba)$/, FEM_CONS = /^(dagmar|ester|miriam|nikol|nicol|nicole|ingrid|karin|vivien|elizabet|ruth|jennifer|carmen|noemi|naomi|zoe|chloe|abigail|betty|emily|lucy|vanessa|mercedes|marlen|helen|kim|sarah|hannah|dolores)$/;
  // pády jedného slova: pole [N, G, D, A, L, I], každý pád = zoznam tvarov (prvý sa vypisuje, ostatné sa iba rozpoznajú)
  function decl(w, g, surname) {
    const l = low(w), cut = (n) => w.slice(0, w.length - n), one = (...x) => [[w], ...x.map((y) => (Array.isArray(y) ? y : [y]))];
    if (surname && /(ia|ie|iu|ô|á|é|í|ú|ý)[^aeiouyáéíóúýô]+[ay]$/.test(l) && (g === 'F') === /a$/.test(l)) { const s = cut(1); return g === 'F' ? one(s + 'ej', s + 'ej', s + 'u', s + 'ej', s + 'ou') : one(s + 'eho', s + 'emu', s + 'eho', s + 'om', s + 'ym'); }      // Biela, Čierny
    if (g === 'F') {
      if (/á$/.test(l)) { const s = cut(1); return one(s + 'ej', s + 'ej', s + 'ú', s + 'ej', s + 'ou'); }
      if (/ea$/.test(l)) { const s = cut(1); return one(s + 'y', s + 'i', s + 'u', s + 'i', s + 'ou'); }
      if (/a$/.test(l)) { const s = cut(1); if (/[iy]$/i.test(s) || SOFT.test(low(s))) { const t = soften(s); return one(t + 'e', t + 'i', s + 'u', t + 'i', s + 'ou'); } return one(s + 'y', s + 'e', s + 'u', s + 'e', s + 'ou'); }
      return one(w, w, w, w, w);
    }
    if (/ý$/.test(l)) { const s = cut(1); return one(s + 'ého', s + 'ému', s + 'ého', s + 'om', s + 'ým'); }
    if (/í$/.test(l)) { const s = cut(1); return one(s + 'ieho', s + 'iemu', s + 'ieho', s + 'om', s + 'ím'); }
    if (/[iye]$/.test(l)) return one(w + 'ho', w + 'mu', w + 'ho', w + 'm', w + 'm');
    if (/[oó]$/.test(l)) { const s = cut(1); return one(s + 'a', s + 'ovi', s + 'a', s + 'ovi', s + 'om'); }
    if (/a$/.test(l)) { const s = cut(1); return one(s + 'u', s + 'ovi', s + 'u', s + 'ovi', s + 'om'); }
    // vkladné e / o: Peter – Petra, Hudec – Hudca, Vlček – Vlčka, Pavol – Pavla
    let s = w; const alt = /(ter|der)$/.test(l) && !/^(walter|dieter|gunter|günter)$/.test(l) || /^(pavol|pavel)$/.test(l) || /[^aeiouyáéíóúýô]ec$/.test(l) || /[^aeiouyáéíóúýô][eo]k$/.test(l) ? w.slice(0, -2) + w.slice(-1) : '';
    const both = (e) => (alt ? (/ek$/.test(l) && !surname ? [s + e, alt + e] : [alt + e, s + e]) : [s + e]);
    return [[w], both('a'), [...both('ovi'), ...both('u')], both('a'), [...both('ovi'), ...both('u')], both('om')];
  }
  const title = (s) => String(s || '').split(/(\s+|-)/).map((w) => (w.length > 1 && w === w.toUpperCase() ? w[0] + w.slice(1).toLowerCase() : w)).join('');
  const gender = (q) => {
    const p = title(q.name).trim().split(/\s+/), f = low(p[0]), s = low(p.length > 1 ? p[p.length - 1] : '');
    if (/á$/.test(s)) return 'F'; if (s && /ý$/.test(s)) return 'M'; if (FEM_CONS.test(f)) return 'F'; if (/[aá]$/.test(f)) return MALE_A.test(f) ? 'M' : 'F'; return 'M';
  };
  // domácke podoby: napísané „Maťom“ nájde postavu „Martin Novák“ a prepíše sa na „Martinom Novákom“
  const NICK = { martin: 'maťo maťko', matej: 'maťo mato', matúš: 'maťo', peter: 'peťo peťko', jozef: 'jožo jožko dodo', ján: 'jano janko', jaroslav: 'jaro jarko', miroslav: 'miro mirko', michal: 'mišo miško', milan: 'milanko', pavol: 'paľo palo paľko', juraj: 'juro ďuro ďurko', štefan: 'števo števko pišta', tomáš: 'tomi tomáško', marek: 'mareček', róbert: 'robo robko', ľubomír: 'ľubo', ľuboš: 'ľubo', vladimír: 'vlado vladko', rastislav: 'rasťo', stanislav: 'stano', andrej: 'andy', františek: 'fero ferko', karol: 'karči', ladislav: 'laco', roman: 'romanko', branislav: 'braňo', dušan: 'duško', anton: 'tono', igor: 'igorko', richard: 'rišo', samuel: 'samo', dominik: 'domino', filip: 'filipko', jakub: 'kubo kubko', lukáš: 'lukáško', patrik: 'paťo', adam: 'adamko', viktor: 'viki', eduard: 'edo', gabriel: 'gabo', alexander: 'alex', daniel: 'dano danko', imrich: 'imro', norbert: 'noro', radoslav: 'rado',
    renáta: 'renča renátka', katarína: 'katka kaťa', mária: 'majka marika', anna: 'anka anička', zuzana: 'zuzka', jana: 'janka', martina: 'maťa martinka', monika: 'monča', veronika: 'veronka vera nika', štefánia: 'števka', kristína: 'kika kristínka', barbora: 'baška bara', alžbeta: 'betka', lucia: 'lucka', andrea: 'andrejka', petra: 'peťa peťka', eva: 'evka evička', ivana: 'ivka ivanka', michaela: 'miška mišela', natália: 'naty natálka', gabriela: 'gabika gabi', helena: 'helenka', simona: 'simonka simča', dominika: 'domi domča', viktória: 'viki viktorka', nikola: 'nika', alexandra: 'saška', tatiana: 'táňa', ľudmila: 'ľudka', patrícia: 'paťa', silvia: 'silvinka', daniela: 'danka', miroslava: 'mirka', jaroslava: 'jarka', stanislava: 'stanka', magdaléna: 'magda', margita: 'gitka', terézia: 'terka', dagmar: 'dáša' };
  // Kľúčové slová rolí sa berú z Postáv (rola, začiatok popisu). KIN = slová, ktoré znamenajú to isté – použijú sa, iba keď presné slovo nemá nikto.
  const KIN = ['šéf majiteľ konateľ riaditeľ', 'šéfová šéfka majiteľka konateľka riaditeľka', 'kuchár šéfkuchár', 'kuchárka šéfkuchárka', 'čašník obsluhujúci', 'čašníčka servírka', 'barman', 'barmanka', 'manažér prevádzkar', 'manažérka prevádzkarka', 'recepčný', 'recepčná', 'upratovač', 'upratovačka chyžná', 'otec oco ocko tato tatino', 'mama matka mamina mamka', 'syn', 'dcéra', 'brat', 'sestra', 'manžel muž', 'manželka žena', 'priateľ', 'priateľka', 'dedo dedko starký', 'babka babička starká', 'strýko ujo', 'teta', 'svokor', 'svokra', 'zať', 'nevesta', 'vnuk', 'vnučka', 'moderátor', 'moderátorka', 'hosť', 'sused', 'susedka', 'kamarát', 'kamarátka', 'brigádnik', 'brigádnička', 'pomocník', 'pomocníčka', 'pizzer', 'cukrár', 'cukrárka', 'vedúci', 'vedúca', 'účtovník', 'účtovníčka', 'starosta', 'starostka'].map((x) => x.split(' '));
  const KNOWN = new Map(KIN.flatMap((l) => l.map((w) => [w, l])));
  const IRR = { vedúci: 'vedúci vedúceho vedúcemu vedúceho vedúcom vedúcim', obsluhujúci: 'obsluhujúci obsluhujúceho obsluhujúcemu obsluhujúceho obsluhujúcom obsluhujúcim', vedúca: 'vedúca vedúcej vedúcej vedúcu vedúcej vedúcou', chyžná: 'chyžná chyžnej chyžnej chyžnú chyžnej chyžnou', svokor: 'svokor svokra svokrovi svokra svokrovi svokrom', žena: 'žena ženy žene ženu žene ženou', starosta: 'starosta starostu starostovi starostu starostovi starostom' };
  const declRole = (w, g) => (IRR[w] ? IRR[w].split(' ').map((x) => [x]) : decl(w, g));
  // „hlavný kuchár, Maťov otec“ → kuchár, otec; „syn majiteľa“ → syn (majiteľa nie je táto osoba)
  function roleWords(q) {
    const out = new Set();
    for (const seg of low(q.role).split(/[,;/+&()–]|\s(?:a|aj|i|zároveň|-)\s/)) { const ws = seg.split(/[^\p{L}]+/u).filter(Boolean); let i = 0; while (i < ws.length - 1 && !KNOWN.has(ws[i]) && /(ý|í|á|ia|ov|in|ova|ina)$/.test(ws[i])) i++; if (ws[i] && ws[i].length > 2) out.add(ws[i]); }
    for (const w of low(q.desc).replace(/<[^>]+>/g, ' ').slice(0, 80).split(/[^\p{L}]+/u)) if (KNOWN.has(w)) out.add(w);
    return [...out];
  }
  const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const PREP = { G: 'bez do od z zo u pri okolo podľa vedľa namiesto kvôli pre'.split(' '), D: 'k ku proti voči vďaka oproti'.split(' '), A: 'pre cez za na'.split(' '), L: 'o v vo na pri po'.split(' '), I: 's so nad pod pred za medzi'.split(' ') };

  // PP: názov značky v ktoromkoľvek páde (Tesco, Tesca, v Tescu; Kaufland, v Kauflande); viacslovné podľa posledného slova
  function brandForms(w) {
    const l = low(w), s = w.slice(0, -1), F = /[oe]$/.test(l) ? ['a', 'u', 'om', 'e'].map((x) => s + x) : /a$/.test(l) ? ['y', 'e', 'u', 'i', 'ou'].map((x) => s + x) : /[bcdfghjklmnpqrstvwxzčďľňšťž]$/.test(l) ? ['u', 'a', 'e', 'i', 'om', 'ovi'].map((x) => w + x) : [];
    return [w, ...F].map(low);
  }
  function buildPP(list) { const m = new Map(); for (const b of list) { const p = low(b).split(/[\s-]+/).filter(Boolean); if (!p.length || b.length < 2) continue; for (const f of brandForms(p[p.length - 1])) { const l = m.get(f) || []; l.push({ name: b, pre: p.slice(0, -1) }); l.sort((x, y) => y.pre.length - x.pre.length); m.set(f, l); } } return m; }
  const ppId = (s) => 'pp:' + fold(low(s)).replace(/[^a-z0-9]+/g, '-');
  function lookPP(M, word, before) {      // → {name, len}; before = text pred slovom; malým písmenom iba značky, ktoré sú v PP napísané veľkým (káva v PP ostane slovo)
    const l = M.get(low(word)); if (!l) return null; const small = word[0] === low(word[0]) && !/^\d/.test(word);
    for (const b of l) { if (small && b.name[0] === low(b.name[0])) continue; if (!b.pre.length) return { name: b.name, len: 0 }; const m = new RegExp('(' + b.pre.map((x) => x.replace(/[^\p{L}\p{N}]/gu, '\\$&')).join('[\\s\u00a0-]+') + '[\\s\u00a0-]+)$', 'iu').exec(before); if (m) return { name: b.name, len: m[1].length }; }
    return null;
  }

  // slovník z postáv: tvar malými písmenami → [{q, first (napísaný základ mena), cs}]
  function build(people) {
    const map = new Map(), sur = new Map(), info = new Map(), role = new Map(), kin = new Map();
    const put = (m, k, v) => { const l = m.get(k) || []; const o = l.find((x) => x.q === v.q && x.base === v.base); if (o) { for (const c of v.cs) if (!o.cs.includes(c)) o.cs.push(c); } else l.push(v); m.set(k, l); };
    for (const q of people) {
      const parts = title(q.name).trim().split(/\s+/).filter(Boolean); if (!parts.length || parts[0].length < 2) continue;
      const g = gender(q), first = parts[0], rest = parts.slice(1); info.set(q.id, { q, g, first, rest });
      const bases = [first, ...String(NICK[low(first)] || '').split(' ').filter(Boolean).map((n) => n[0].toUpperCase() + n.slice(1))];
      bases.forEach((b, bi) => decl(b, g).forEach((f, c) => f.forEach((x) => put(map, low(x), { q, base: b, cs: [CASES[c]], nick: bi > 0 }))));
      if (rest.length) decl(rest[rest.length - 1], g, true).forEach((f, c) => f.forEach((x) => put(sur, low(x), { q, base: first, cs: [CASES[c]], sur: true })));
    }
    // skutočné meno má prednosť pred domáckou podobou (postava Nika pred Veronikou)
    for (const [k, l] of map) if (l.some((x) => !x.nick)) map.set(k, l.filter((x) => !x.nick));
    // tvary rolí: presné slová z Postáv + slová s rovnakým významom (iba ako náhrada)
    const add = (m, w, g, id) => declRole(w, g).forEach((f, c) => f.forEach((x) => { const l = m.get(x) || []; const o = l.find((y) => y.id === id); if (o) { if (!o.cs.includes(CASES[c])) o.cs.push(CASES[c]); } else l.push({ id, cs: [CASES[c]] }); m.set(x, l); }));
    for (const { q, g } of info.values()) for (const w of roleWords(q)) { add(role, w, g, q.id); for (const v of KNOWN.get(w) || []) if (v !== w) add(kin, v, g, q.id); }
    // bez diakritiky: „sef“, „majitel“, „Renatou“ sa nájdu tiež
    const plain = (m) => { const r = new Map(); for (const [k, l] of m) { const f = fold(k); if (f !== k && !m.has(f) && !r.has(f)) r.set(f, l); } return r; };
    return { map, sur, info, role, kin, mapF: plain(map), surF: plain(sur), roleF: plain(role), kinF: plain(kin) };
  }
  function nameIn(D, id, c, full, base) {
    const x = D.info.get(id); if (!x) return ''; const i = CASES.indexOf(c);
    return [decl(base || x.first, x.g)[i][0], ...(full ? x.rest.map((r) => decl(r, x.g, true)[i][0]) : [])].join(' ');
  }
  const pickCase = (cs, prev) => { if (cs.length < 2) return cs[0]; const p = low(prev); for (const c of cs) if (PREP[c] && PREP[c].includes(p)) return c; return cs[0]; };
  // Tvary mien, ktoré sú zároveň obyčajné slová (samo, rada, viera, misku, jaro…). Malým písmenom
  // alebo na začiatku vety sa nemenia samy – iba v základnom tvare sa meno ponúkne.
  const COMMON = new Set('samo sama samu same sami samy samom samou jaro jara jare jaru jari jarom rado rada rady rade radu radou radom rad viera viery viere vieru vierou stane stanu stany stana stanom mila mile milo milu milou mily milom milan slava slavy slave slavu slavou slavo slavom zlata zlate zlatu zlatou zlato zlatom dana dane danu danou dano danom dan dany roman romane romanu romanom romany romana marka marku marky maja maje maju majom majou maj majo majka majku majky majke majkou domina domine dominu dominy vlada vlade vladu vlady vladou bara bare baru barom bary barou vera nada nade nadu nadou nadej hana hane hanu hanou hany peta pete petu petou pata pate patu pato patou patom paty ruža ruže ružu ružou kata kate katu katom katou katy ada tina tiny tine misa mise misu misou misy misi miska miske misku miskou misky misko dusko dusku duske duskom duska dusky duskou lucka lucke lucku luckou lucky matka matke matku matkou matky matko matkom matkovi mata mate matu matou maty palka palku palke palkou palky pala pale palu palou palom paly betka jarka jarku jarke jarkou jarky jarkom jarko august augusta auguste augustu augustom julia julie juliu april zora zory zore zoru zorou kveta kvety kvete kvetu kvetou kvetom ruza ruze ruzu ruzou malina maliny jasna svetla mina miny mine minu minou mino minom mira mire miru mirom miera mier leto ema len jan nina vila hviezda bozena bozene laska beata klara olga ela elan jana'.split(' ').filter((w) => !/^(nina|olga|ela|jana|jan|milan|bozena|bozene|klara|beata|julia|juliu|betka|ema)$/.test(w)));
  const ADJ = /((ia|ie|iu|á|é|í|ú|ý)[^aeiouyáéíóúý]+[aeyu]|ý|á|é|í|ého|ému|ým|ej|ú|ou|om|ieho|iemu|ím)$/;
  // slovo → {kind: 'name' | 'role', soft, hits: [{id, c, cs}]} | null; soft = iba ponúknuť, nemeniť samo. start = slovo je na začiatku vety. Iba vyhľadanie v slovníku.
  function look(D, word, prev, start) {
    if (word.length < 2) return null; const k = low(word), cap = word[0] !== low(word[0]), com = COMMON.has(k), ex = D.role.get(k) || D.kin.get(k);
    const out = (kind, l, soft) => ({ kind, soft: !!soft, hits: l.map((x) => ({ id: x.q ? x.q.id : x.id, c: pickCase(x.cs, prev), cs: x.cs, sur: !!x.sur })) });
    const nm = D.map.get(k) || (!ex && D.mapF.get(k));
    if (nm) { if (cap ? !(com && start) : k.length > 2 && !com) return out('name', nm); if (com && nm.some((x) => fold(low(x.base)) === fold(k)) && !ex) return out('name', nm, true); }
    const sr = D.sur.get(k) || (!ex && D.surF.get(k));
    if (sr) { if (cap && !(start && (com || ADJ.test(k)))) return out('name', sr); if (cap || (k.length > 3 && !com && !ADJ.test(k))) return out('name', sr, true); }
    const r = ex || D.roleF.get(k) || D.kinF.get(k);
    return r ? out('role', r) : null;
  }
  const sentence = (before) => /(^|[.!?…:;\n„"“(–-])[\s\u00a0]*$/.test(before);
  // TÍMY: názov v ktoromkoľvek páde (Tím A – tímu A, Modrý tím – s modrým tímom, Modrí – s Modrými aj „modrý tím“). V bubline ostane napísaný tvar.
  const TIM = { všetci: 'všetci všetkých všetkým všetkými', tím: 'tím tímu tíme tímom tímy tímov tímoch tímami', team: 'team teamu teame teamom teamy teamov teamoch teamami', skupina: 'skupina skupiny skupine skupinu skupinou', družstvo: 'družstvo družstva družstvu družstve družstvom', partia: 'partia partie partii partiu partiou', štáb: 'štáb štábu štábe štábom' };
  const adjM = (s) => ['ý', 'ého', 'ému', 'om', 'ým'].map((e) => s + e), HEAD = /^(tím|team|skupina|družstvo|partia|štáb)$/;
  const TIRR = { ženy: 'ženy žien ženám ženy ženách ženami', mamy: 'mamy mám mamám mamy mamách mamami', dámy: 'dámy dám dámam dámy dámach dámami', baby: 'baby báb babám baby babách babami', deti: 'deti detí deťom deti deťoch deťmi', ľudia: 'ľudia ľudí ľuďom ľudí ľuďoch ľuďmi', hostia: 'hostia hostí hosťom hostí hosťoch hosťami', dievčatá: 'dievčatá dievčat dievčatám dievčatá dievčatách dievčatami', bratia: 'bratia bratov bratom bratov bratoch bratmi', rodičia: 'rodičia rodičov rodičom rodičov rodičoch rodičmi' };
  // podstatné meno ako názov tímu: [N, G, D, A, L, I] – Kuchyňa, Rajón (vec, nie osoba), Majitelia, Kuchári, Čašníci, Čašníčky, Áčko, Vedenie
  function declTeam(w) {
    const l = low(w), s = l.slice(0, -1), K = (k, i, a) => [l, k + 'ov', k + 'om', a || k + 'ov', k + 'och', k + i]; if (TIRR[l]) return TIRR[l].split(' ');
    if (/ovia$/.test(l)) return K(l.slice(0, -4), 'ami'); if (/telia$/.test(l)) return K(l.slice(0, -3) + 'ľ', 'mi'); if (/[^aeiouyáéíóúý]ia$/.test(l) && !/(c|n|t|r|p)ia$/.test(l)) return K(l.slice(0, -2), 'mi');
    if (/ci$/.test(l)) return /[^aeiouyáéíóúý]ci$/.test(l) ? K(s, 'ami') : K(s.slice(0, -1) + 'k', 'mi'); if (/i$/.test(l)) return K(s, 'mi');
    if (/[^aeiouyáéíóúý]ky$/.test(l)) { const b = l.slice(0, -2), long = /(á|é|í|ó|ú|ý|ŕ|ĺ|ô|ia|ie|iu)[^aeiouyáéíóúý]+$/.test(b); return [l, b + (long ? 'ok' : 'iek'), s + (long ? 'am' : 'ám'), l, s + (long ? 'ach' : 'ách'), s + 'ami']; }
    if (/ie$/.test(l)) return [l, s + 'a', s + 'u', l, l.slice(0, -2) + 'í', l.slice(0, -2) + 'ím']; if (/[ye]$/.test(l)) return K(s, 'mi', l);
    if (/o$/.test(l)) return [l, s + 'a', s + 'u', l, s + (/([kgh]|ch)$/.test(s) ? 'u' : 'e'), s + 'om'];
    if (/osť$/.test(l)) { const t = s + 't'; return [l, t + 'i', t + 'i', l, t + 'i', l + 'ou']; }
    if (/a$/.test(l)) return decl(l, 'F').map((x) => x[0]); if (/[^bcčdďfghjklľmnňpqrsštťvwxzž]$/.test(l)) return [l, l, l, l, l, l];
    return [l, l + 'u', l + 'u', l, l + (/([kgh]|ch)$/.test(l) ? 'u' : /([cčšžjďťňľ]|[áe]l)$/.test(l) ? 'i' : 'e'), l + 'om'];
  }
  const isPl = (w) => /([^aeiouyáéíóúý]ia|[^aeiouyáéíóúý]i|[^aeiouyáéíóúý]ky)$/.test(low(w)) && !/(c|n|t|r|p)ia$/.test(low(w)) || !!TIRR[low(w)];      // názov = viac ľudí
  function teamForms(w) {      // usporiadané tvary slova; rovnaký druh slova má rovnaké poradie (zmena tímu zachová pád)
    const l = low(w), s = l.slice(0, -1); if (TIM[l]) return TIM[l].split(' '); if (l.length < 2 || /\d/.test(l)) return [l];
    if (/ý$/.test(l)) return adjM(s); if (/á$/.test(l) && !TIRR[l]) return ['á', 'ej', 'ú', 'ou'].map((e) => s + e); if (/í$/.test(l)) return ['í', 'ých', 'ým', 'ými'].map((e) => s + e); if (/é$/.test(l)) return ['é', 'ých', 'ým', 'ými', 'ého', 'ému', 'om'].map((e) => s + e);
    return [...new Set(declTeam(l))];
  }
  // slová názvu: za „tím, skupina…“ sa už neskloňuje (z Tímu Kuchyňa, z Tímu A)
  const teamWords = (name) => { let h = false; return String(name || '').split(/[^\p{L}\p{N}]+/u).filter(Boolean).map((w) => { const f = h ? [low(w)] : teamForms(w); if (HEAD.test(low(w))) h = true; return f; }); };
  function buildTeams(list) {
    const m = new Map(), put = (t, words, sure, pl) => { const e = { t, words, sure, pl }; for (const f of new Set(words[words.length - 1].flatMap((x) => [x, fold(x)]))) { const l = m.get(f) || []; l.push(e); l.sort((x, y) => y.words.length - x.words.length); m.set(f, l); } };
    for (const t of list) { const F = teamWords(t.name), w = low(t.name).trim(); if (!F.length || (F.length === 1 && w.length < 3)) continue; put(t, F, F.length > 1, F.length === 1 && isPl(w)); if (F.length === 1 && /[íý]$/.test(w)) for (const x of ['tím', 'team']) put(t, [adjM(w.slice(0, -1)), TIM[x].split(' ')], true); }
    return m;
  }
  // „všetkých hostí, všetkým stolom, zo všetkých síl“ = obyčajný text: za slovom ide podstatné meno v tom istom páde
  const ALLN = /^(hostia|ľudia|zákazníci|zamestnanci|účastníci|súťažiaci|traja|štyria|piati|ostatní|hostí|ľudí|detí|dní|vecí|častí|síl|jedál|miest|žien|jedl[áa]|strán|smerov|troch|štyroch)$/, ALLX = /^(potom|domov|znova|dokopy|som|tam|sám|nám|vám|nami|vami|medzi|mňa|okom)$/;
  const allNoun = (w, next) => { const k = low(w), n = low(next); if (!n || ALLX.test(n)) return false; if (ALLN.test(n)) return true; if (n.length < 4) return false; return /ch$/.test(k) ? /(ov|ých|ich|och|ách|iach|iek|ôb|nok|čok)$/.test(n) : /mi$/.test(k) ? /mi$/.test(n) : /m$/.test(k) ? /(om|ám|iam|ým)$/.test(n) : false; };
  const canon = (F, w) => { const l = low(w); return F.includes(l) ? l : F.find((x) => fold(x) === l) || ''; };      // aj bez diakritiky: „majitelov“ → majiteľov
  // → {t, len, soft, forms} ; vec (Kuchyňa, Rajón) sa malým písmenom alebo na začiatku vety iba ponúkne („v kuchyni“ môže byť miesto), ľudia (Majitelia, Kuchári) sa menia aj malým; písmeno tímu (A, B) musí byť veľké
  function lookTeam(M, word, before, start) {
    const k = low(word), small = word[0] === k[0], l = M && M.get(k); if (!l || (word.length === 1 && word === k && !/\d/.test(word))) return null;
    for (const e of l) {
      let at = before.length, ok = true; const forms = [canon(e.words[e.words.length - 1], word)];
      for (let i = e.words.length - 2; i >= 0 && ok; i--) { const m = /([\p{L}\p{N}]+)[\s\u00a0-]+$/u.exec(before.slice(0, at)), c = m && canon(e.words[i], m[1]); if (c) { at = m.index; forms.unshift(c); } else ok = false; }
      if (!ok) continue; const pv = low((/([\p{L}]+)[\s\u00a0]+$/u.exec(before) || [])[1]); if (e.t.all && forms[0] === 'všetkým' && PREP.I.includes(pv)) return null;      // „so všetkým“ = s celou vecou
      const one = !e.sure && !e.t.all, om = e.pl && /om$/.test(k);
      if (om && small && PREP.I.includes(pv)) return null;      // „s majiteľom“ = jeden človek
      return { t: e.t, forms, len: before.length - at, soft: one && (small || start) && !((e.pl || /í$/.test(forms[0])) && !om) };
    }
    return null;
  }
  const teamText = (t, typed, forms) => {      // názov veľkými ostane veľkými, inak veľké prvé písmeno a ostatné ako v názve
    const W = String(t.name).split(/[^\p{L}\p{N}]+/u).filter(Boolean), up = (x) => x[0].toUpperCase() + x.slice(1); if (t.name === t.name.toUpperCase() || (typed.length > 2 && typed === typed.toUpperCase() && /\p{L}{2}/u.test(typed))) return (forms ? forms.join(' ') : typed).toUpperCase();
    return forms ? forms.map((f, i) => (!i || (W.length === forms.length && W[i][0] !== low(W[i][0])) ? up(f) : f)).join(' ') : up(typed);
  };
  // názov tímu v páde (N, G, D, A, L, I)
  const CI = { všetci: [0, 1, 2, 1, 1, 3], ý: [0, 1, 2, 0, 3, 4], á: [0, 1, 1, 2, 1, 3], í: [0, 1, 2, 1, 1, 3], tím: [0, 1, 1, 0, 2, 3], team: [0, 1, 1, 0, 2, 3], štáb: [0, 1, 1, 0, 2, 3], skupina: [0, 1, 2, 3, 2, 4], partia: [0, 1, 2, 3, 2, 4], družstvo: [0, 1, 2, 0, 3, 4] };
  function teamIn(name, c) {
    const k = CASES.indexOf(c); let h = false; return String(name).replace(/[\p{L}\p{N}]+/gu, (w) => {
      const l = low(w); if (h || l.length < 2 || /\d/.test(l)) return w; if (HEAD.test(l)) h = true; const t = CI[l] || (TIRR[l] ? null : CI[/[ýáí]$/.test(l) ? l.slice(-1) : '']), v = t ? teamForms(l)[t[k]] : declTeam(l)[k];
      return w === w.toUpperCase() ? v.toUpperCase() : w[0] !== low(w[0]) ? v[0].toUpperCase() + v.slice(1) : v;
    });
  }
  // ten istý pád v inom tíme: „z tímu A“ → „z Modrého tímu“
  function teamSwap(a, b, typed, prev) {
    const t = low(typed), alt = /^\S+í$/i.test(a.name) ? a.name.slice(0, -1) + 'ý tím' : a.name, cs = CASES.filter((c) => low(teamIn(a.name, c)) === t || low(teamIn(alt, c)) === t); return teamIn(b.name, cs.length ? pickCase(cs, prev) : 'N');
  }
  // Hotový text (jeden textový uzol): všetky istotné mená a PP → [{a, b, id, c, full} | {a, b, pp}]. Neisté (viac osôb, roly, iné priezvisko) sa vynechajú.
  function scan(D, PPm, text, inScene, TM) {
    const T = [...text.matchAll(/[\p{L}\p{N}]+/gu)].map((m) => ({ w: m[0], a: m.index, b: m.index + m[0].length })), out = [], gap = (i) => (T[i + 1] ? text.slice(T[i].b, T[i + 1].a) : '');
    let from = 0;
    for (let i = 0; i < T.length; i++) {
      const t = T[i], before = text.slice(0, t.a), prev = i && /^[\s\u00a0]+$/.test(gap(i - 1)) ? T[i - 1].w : '';
      const tm = lookTeam(TM, t.w, before, sentence(before)); if (tm && !tm.soft && t.a - tm.len >= from && !(tm.t.all && /^[\s\u00a0]+$/.test(gap(i)) && allNoun(tm.forms[0], T[i + 1].w))) { const a = t.a - tm.len; out.push({ a, b: t.b, team: tm.t, forms: tm.forms }); from = t.b; continue; }
      const br = PPm && lookPP(PPm, t.w, before); if (br && t.a - br.len >= from) { let a = t.a - br.len; const p = /(^|[^\p{L}\p{N}])PP:?[\s\u00a0]+$/u.exec(text.slice(from, a)); if (p) a = from + p.index + p[1].length; out.push({ a, b: t.b, pp: br.name }); from = t.b; continue; }
      const f = look(D, t.w, prev, sentence(before)); if (!f || f.kind !== 'name' || f.soft || t.w.length < 3) continue;
      let H = f.hits, b = t.b, c = null, full = null, nx = /^[\s\u00a0]+$/.test(gap(i)) ? T[i + 1] : null;
      const upper = t.w === t.w.toUpperCase();
      if (nx && !H[0].sur) {      // za krstným menom priezvisko tej istej osoby → jedna bublina; iné veľké slovo → môže to byť iný človek
        const l = D.sur.get(low(nx.w)) || D.surF.get(low(nx.w)) || [], k = H.filter((h) => l.some((x) => x.q.id === h.id));
        if (k.length) { H = k; b = nx.b; i++; if (k.length === 1) { const cs = l.find((x) => x.q.id === k[0].id).cs.filter((x) => k[0].cs.includes(x)); if (cs.length) c = pickCase(cs, prev); } }
        else if (nx.w[0] !== low(nx.w[0]) && !upper && !lookPP(PPm || new Map(), nx.w, '') && !D.map.get(low(nx.w))) continue;
      }
      if (H.length > 1) { const k = H.filter((h) => (inScene || []).includes(h.id)); if (k.length === 1) H = k; }
      if (H.length !== 1) continue; out.push({ a: t.a, b, id: H[0].id, c: c || H[0].c, caps: upper }); from = b;
    }
    return out;
  }
  const api = { teamIn, scan, buildTeams, lookTeam, teamSwap, teamText, brandForms, buildPP, lookPP, ppId, CASES, decl, gender, build, look, nameIn, title };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.RDNames = api; if (typeof document === 'undefined') return;

  // ---------- písanie a bubliny ----------
  // „Všetci“ = zatočená guľôčka vo farbách všetkých tímov (ako čakací kruh na Macu); bez tímov dúhová
  const swirl = (cols) => {
    const L = cols.length > 1 ? cols : ['#FF5F57', '#FFBD2E', '#34C759', '#0A84FF', '#AF52DE', '#FF2D87'], C = L.length < 5 ? [...L, ...L] : L, n = C.length, pt = (r, a) => `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`, A = (i) => i * 2 * Math.PI / n - 1.57, arm = (i) => `${pt(30, A(i) - 0.95)} ${pt(50, A(i))}`;
    const seg = C.map((c, i) => `<path fill="${c}" stroke="${c}" d="M50 50Q${arm(i)}A50 50 0 0 1 ${pt(50, A(i + 1))}Q${pt(30, A(i + 1) - 0.95)} 50 50Z"/>`).join('');
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="g" cx=".35" cy=".25" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient></defs>${seg}<circle cx="50" cy="50" r="50" fill="url(#g)"/></svg>`).replace(/'/g, '%27')}") center/cover`;
  };
  api.swirl = swirl; api.ppId = ppId;
  api.ui = function (o) {      // o: {people(), photo(q), scene(el) → [id], on(), brands() → [názov], logo(názov) → dataURL|'', findLogo(názov), pickLogo(názov, tlačidlo), addBrand(názov, el)}
    let D = null, sig = '', pop = null, popKey = null, last = null, skip = '';
    let PP = new Map(), ppSig = '', TM = null, tmSig = '';
    // tímy: farebná guľôčka + názov
    const TL = () => { const l = o.teams(); return [...l, { id: 'vsetci', all: true, name: 'Všetci', color: swirl(l.map((t) => t.color)) }]; };
    const teams = () => { const l = TL(), s = l.map((t) => [t.id, t.name, t.color].join('|')).join('\n'); if (s !== tmSig || !TM) { tmSig = s; TM = buildTeams(l); tmCss.textContent = l.map((t) => `body:not(.who-off) .rt .who[data-p="${CSS.escape('tm:' + t.id)}"]{--tm:${t.color}}`).join('\n'); } return TM; };
    const tmCss = document.createElement('style'); document.head.append(tmCss);
    const teamSpan = (t, text) => span('tm:' + t.id, text || t.name);
    const teamBtn = (t, fn, on) => { const i = el$('i', 'whodot' + (t.all ? ' all' : '')), b = el$('button', on ? 'on' : '', i, t.name); i.style.background = t.color; b.type = 'button'; b.onclick = fn; return b; };
    const css = document.createElement('style'); document.head.append(css);
    const el$ = (t, c, ...k) => { const e = document.createElement(t); if (c) e.className = c; e.append(...k.filter((x) => x != null)); return e; };
    const thumbs = new Map(), ratio = new Map();
    const drawCss = () => { css.textContent = [...thumbs].map(([id, u]) => `body:not(.who-off) .rt .who[data-p="${CSS.escape(id)}"]${id.startsWith('pp:') ? ' b::after' : ''}{${id.startsWith('pp:') ? "content:'';" : ''}background-image:url("${u}")${id.startsWith('pp:') ? `;width:${Math.min(4.2, (ratio.get(id) || 1) * 1.05 + .3).toFixed(2)}em;margin:0 .35em` : ''}}`).join('\n'); };
    let cssT = null; const thumb = (q) => {      // malá fotka 40 px, aby bublina neťahala veľký obrázok
      const im = new Image(); im.onload = () => { const s = Math.min(im.naturalWidth, im.naturalHeight) || 40, c = document.createElement('canvas'); c.width = c.height = 40; const x = c.getContext('2d'); x.beginPath(); x.arc(20, 20, 20, 0, 7); x.clip(); x.fillStyle = '#d5dae2'; x.fillRect(0, 0, 40, 40); x.drawImage(im, ((im.naturalWidth || s) - s) / 2, 0, s, s, 0, 0, 40, 40); try { thumbs.set(q.id, c.toDataURL()); } catch (_) {} clearTimeout(cssT); cssT = setTimeout(drawCss, 50); }; im.src = o.photo(q);
    };
    const refresh = () => { const P = o.people().filter((q) => q.name), s = P.map((q) => [q.id, q.name, q.role, String(q.desc || '').slice(0, 200), (q.photo || '').length].join('|')).join('\n'); if (D && s === sig) return D; sig = s; D = build(P); for (const k of [...thumbs.keys()]) if (!k.startsWith('pp:')) thumbs.delete(k); P.forEach(thumb); return D; };
    const brands = () => { const l = o.brands(), s = l.join('|'); if (s !== ppSig) { ppSig = s; PP = buildPP(l); } return PP; };
    const logo = (id, url) => { if (url && thumbs.get(id) !== url) { thumbs.set(id, url); const im = new Image(); im.onload = () => { ratio.set(id, im.naturalWidth / (im.naturalHeight || 1)); clearTimeout(cssT); cssT = setTimeout(drawCss, 50); }; im.src = url; } };
    const logosIn = (el) => { for (const s of el.querySelectorAll('.who[data-p^="pp:"]')) logo(s.dataset.p, o.logo(s.textContent.replace(/^PP\s+/, ''))); };
    const ppSpan = (name) => { const s = span(ppId(name), ''), have = o.logo(name); s.append(el$('b', '', 'PP'), ' ' + name.toUpperCase()); if (have) logo(ppId(name), have); else o.findLogo(name).then((u) => logo(ppId(name), u)).catch(() => {}); return s; };
    const lock = (el) => { for (const s of el.querySelectorAll('span.who')) s.contentEditable = 'false'; };
    const fire = (el) => el.dispatchEvent(new Event('input', { bubbles: true }));
    const span = (id, text, c, base) => { const s = el$('span', 'who', text); s.dataset.p = id; s.contentEditable = 'false'; s._c = c; s._base = base; return s; };
    const hide = () => { if (pop) { pop.remove(); pop = null; popKey = null; } };
    const show = (at, node, key) => { hide(); pop = node; popKey = key; node.classList.add('whopop'); node.addEventListener('mousedown', (e) => e.preventDefault()); document.body.append(node); const r = at.getBoundingClientRect(), w = node.offsetWidth, hh = node.offsetHeight; node.style.left = Math.max(8, Math.min(r.left - 6, innerWidth - w - 8)) + 'px'; node.style.top = (r.bottom + hh + 10 > innerHeight ? Math.max(8, r.top - hh - 6) : r.bottom + 6) + 'px'; };
    const person = (id, text, sub, fn, on) => { const q = D.info.get(id).q, im = el$('img'); im.src = thumbs.get(id) || o.photo(q); const b = el$('button', on ? 'on' : '', im, el$('b', '', text), el$('small', '', sub || q.role || '')); b.type = 'button'; b.onclick = fn; return b; };
    const caretAfter = (n, off) => { const r = document.createRange(); r.setStart(n, off); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
    // slovo (node, a–b) nahradí bublinou; kurzor ostane za oddeľovačom
    function put(el, n, a, b, h, typed) {
      if (!n.isConnected || n.data.slice(a, b) !== typed) return hide();
      const caps = typed.length > 1 && typed === typed.toUpperCase(), full = h.pp || h.team ? '' : nameIn(D, h.id, h.c, true, h.base), s = h.pp ? ppSpan(h.pp) : h.team ? teamSpan(h.team, teamText(h.team, typed, h.forms)) : span(h.id, caps ? full.toUpperCase() : full, h.c, h.base);
      const sel = getSelection(), co = sel.anchorNode === n ? sel.anchorOffset : -1, tail = n.splitText(b); n.data = n.data.slice(0, a); tail.before(s); if (h.team && h.team.all) s._typed = typed;
      if (co >= b) caretAfter(tail, co - b); last = { s, typed, el }; hide(); fire(el);
    }
    const EDGE = /[\s\u00a0.,;:!?)\]…"“”/–-]$/;
    function check(el, atEnd) {
      const sel = getSelection(), n = sel.anchorNode; if (!sel.isCollapsed || !n || n.nodeType !== 3) return; const p = n.parentElement; if (!p || p.closest('.who,.gfx,.prestrih,.clif,a')) return;
      const to = sel.anchorOffset, end = atEnd ? to : to - 1, pre = n.data.slice(Math.max(0, end - 60), end), m = /([\p{L}\p{N}]+)$/u.exec(pre); if (!m) return;
      const word = m[1], a = end - word.length; if (word === skip) { skip = ''; return; } skip = '';
      // priezvisko dopísané hneď za bublinou tej istej osoby sa nezdvojí
      const before = n.data.slice(0, a), prevS = /^[\s\u00a0]*$/.test(before) ? n.previousSibling : null;
      if (prevS && prevS._typed && prevS.dataset.p === 'tm:vsetci' && allNoun(prevS.textContent, word)) { const ty = prevS._typed; n.data = ty + n.data; prevS.remove(); caretAfter(n, to + ty.length); fire(el); return check(el, atEnd); }      // „všetkých hostí“ → späť text
      if (prevS && prevS.classList && prevS.classList.contains('who')) { const l = refresh().sur.get(low(word)) || D.surF.get(low(word)); if (l && l.some((x) => x.q.id === prevS.dataset.p)) { n.data = n.data.slice(end); caretAfter(n, Math.min(to - end, n.length)); fire(el); return; }
        // „Martin“ sa zmenil na Martina Nováka, ale píšete „Martin Hudec“ → druhý Martin
        const was = D.info.get(prevS.dataset.p), z = was && l && l.find((x) => low(D.info.get(x.q.id).first) === low(was.first)); if (z) { prevS.textContent = nameIn(D, z.q.id, prevS._c || 'N', true); prevS.dataset.p = z.q.id; n.data = n.data.slice(end); caretAfter(n, Math.min(to - end, n.length)); fire(el); return; } }
      const start = sentence(before) && !(before.trim() === '' && n.previousSibling && !/^(BR|DIV)$/.test(n.previousSibling.nodeName));
      const tm = lookTeam(teams(), word, before, start); if (tm) { const a2 = a - tm.len, ty = n.data.slice(a2, end), go = () => put(el, n, a2, end, { team: tm.t, forms: tm.forms }, ty); if (!tm.soft) return go(); const box = el$('div', '', el$('div', 'whoteams', teamBtn(tm.t, go, true)), el$('div', 'whohint', 'Tab vloží tím · píšte ďalej a text ostane')), r = document.createRange(); r.setStart(n, a2); r.setEnd(n, end); return show(r, box, go); }
      const br = lookPP(brands(), word, before); if (br) { const a2 = a - br.len; return put(el, n, a2, end, { pp: br.name }, n.data.slice(a2, end)); }
      const f = look(refresh(), word, (/([\p{L}]+)[\s\u00a0]+$/u.exec(before) || [])[1] || '', start); if (!f) return hide();
      let H = f.hits; if (f.kind === 'name' && H.length > 1 && !f.soft) { const inS = o.scene(el) || [], k = H.filter((x) => inS.includes(x.id)); if (k.length === 1) H = k; }
      if (f.kind === 'name' && !f.soft && H.length === 1) return put(el, n, a, end, H[0], word);
      const box = el$('div', ''), go = H.slice(0, 6).map((x) => () => put(el, n, a, end, x, word)); H.slice(0, 6).forEach((x, i) => box.append(person(x.id, nameIn(D, x.id, x.c, true, x.base), '', go[i], !i)));
      box.append(el$('div', 'whohint', 'Tab vloží prvé meno · píšte ďalej a text ostane')); const r = document.createRange(); r.setStart(n, a); r.setEnd(n, end); show(r, box, go[0]);
    }
    // klik na bublinu: iná osoba v rovnakom páde, iný tvar, iba meno, obyčajný text
    function edit(s) {
      if (s.dataset.p.startsWith('tm:')) {
        const el = s.closest('.rt'), L = TL(), cur = L.find((t) => 'tm:' + t.id === s.dataset.p), box = el$('div', ''), w = el$('div', 'whoteams'), act = el$('div', 'whoact'), txt = el$('button', '', 'Obyčajný text');
        for (const t of L) w.append(teamBtn(t, () => { if (t !== cur) { s.textContent = cur ? teamSwap(cur, t, s.textContent, s.previousSibling && s.previousSibling.nodeType === 3 ? (/([\p{L}]+)[\s\u00a0]+$/u.exec(s.previousSibling.data) || [])[1] : '') : t.name; s.dataset.p = 'tm:' + t.id; } hide(); fire(el); }, t === cur));
        txt.type = 'button'; txt.onclick = () => { s.replaceWith(document.createTextNode(s.textContent)); hide(); fire(el); }; act.append(txt); box.append(w);
        if (cur) { const f = el$('div', 'whoforms'), cp = s.textContent === s.textContent.toUpperCase(); for (const v of new Set(CASES.map((c) => (cp ? teamIn(cur.name, c).toUpperCase() : teamIn(cur.name, c))))) { const b = el$('button', low(v) === low(s.textContent) ? 'on' : '', v); b.type = 'button'; b.onclick = () => { s.textContent = v; hide(); fire(el); }; f.append(b); } if (f.children.length > 1) box.append(f); }      // iný pád
        box.append(act); show(s, box, null); return;
      }
      if (s.dataset.p.startsWith('pp:')) {
        const el = s.closest('.rt'), name = s.textContent.replace(/^PP\s+/, ''), box = el$('div', ''), im = el$('img', 'pplogo'), hd = el$('div', 'pphead', im, el$('b', '', name)), grid = el$('div', 'ppgrid', 'Hľadám logá…'), act = el$('div', 'whoact'), own = el$('button', '', 'Vlastné logo…'), txt = el$('button', '', 'Obyčajný text');
        im.src = o.logo(name) || 'data:,'; im.hidden = !o.logo(name); own.type = txt.type = 'button'; own.onclick = () => { hide(); o.ownLogo(name).then((u) => logo(s.dataset.p, u)); }; txt.onclick = () => { s.replaceWith(document.createTextNode(name)); hide(); fire(el); };
        act.append(own, txt); box.append(hd, grid, act); show(s, box, null);
        o.logos(name).then((L) => { grid.textContent = L.length ? '' : 'Logo sa na internete nenašlo – vložte vlastné.'; for (const g of L) { const b = el$('button', ''), i = el$('img'); i.src = g.thumb; b.type = 'button'; b.title = g.title; b.append(i); b.onclick = () => { hide(); o.setLogo(name, g).then((u) => logo(s.dataset.p, u)); }; grid.append(b); } }).catch(() => { grid.textContent = 'Logá sa teraz nedajú načítať.'; });
        return;
      }
      const el = s.closest('.rt'); refresh(); const x = D.info.get(s.dataset.p), t = s.textContent, caps = t === t.toUpperCase(), full = / /.test(t), base = s._base && nameIn(D, s.dataset.p, s._c, full, s._base).toLowerCase() === low(t) ? s._base : x && x.first;
      const prev = s.previousSibling && s.previousSibling.nodeType === 3 ? (/([\p{L}]+)[\s\u00a0]+$/u.exec(s.previousSibling.data) || [])[1] || '' : '';
      const cs = x ? CASES.filter((c) => low(nameIn(D, s.dataset.p, c, full, base)) === low(t)) : [], w = low(t.split(' ')[0]), hit = (D.map.get(w) || []).find((h) => h.q.id === s.dataset.p), C = s._c || pickCase(cs.length ? cs : hit ? hit.cs : ['N'], prev);
      const set = (id, c, f, b) => { const v = nameIn(D, id, c, f, b); s.textContent = caps ? v.toUpperCase() : v; s.dataset.p = id; s._c = c; s._base = b; hide(); fire(el); };
      const box = el$('div', ''), inS = o.scene(el) || [], list = [...D.info.keys()].sort((p, q) => inS.includes(q) - inS.includes(p)), L = el$('div', 'wholist');
      for (const id of list) L.append(person(id, nameIn(D, id, C, full), '', () => set(id, C, full), id === s.dataset.p)); box.append(L);
      if (x) { const f = el$('div', 'whoforms'), seen = new Set(); for (const c of CASES) { const v = nameIn(D, s.dataset.p, c, false, base); if (seen.has(v)) continue; seen.add(v); const b = el$('button', v === nameIn(D, s.dataset.p, C, false, base) ? 'on' : '', v); b.type = 'button'; b.onclick = () => set(s.dataset.p, c, full, base); f.append(b); } box.append(f); }
      const act = el$('div', 'whoact'), b1 = el$('button', '', full ? 'Iba krstné meno' : 'Meno aj priezvisko'), b2 = el$('button', '', 'Obyčajný text'); b1.type = b2.type = 'button'; b1.onclick = () => set(s.dataset.p, C, !full, base); b2.onclick = () => { s.replaceWith(document.createTextNode(t)); hide(); fire(el); };
      if (x && x.rest.length) act.append(b1); act.append(b2); box.append(act); show(s, box, null);
    }
    // tlačidlo v lište: označené slovo (alebo slovo pri kurzore) → postava alebo PP; bez slova sa postava vloží na kurzor
    function choose() {
      const sel = getSelection(), n0 = sel.anchorNode, el = n0 && (n0.nodeType === 1 ? n0 : n0.parentElement).closest('.rt'); if (!el) return; refresh();
      let r = sel.getRangeAt(0).cloneRange(); const n = r.startContainer;
      if (r.collapsed && n.nodeType === 3) { let a = r.startOffset, b = a; while (a > 0 && /[\p{L}\p{N}]/u.test(n.data[a - 1])) a--; while (b < n.length && /[\p{L}\p{N}]/u.test(n.data[b])) b++; r.setStart(n, a); r.setEnd(n, b); }
      const raw = r.toString(), t = raw.trim(); if (t.length > 60 || /\n/.test(t)) return; if (raw !== t && r.startContainer === r.endContainer) { r.setStart(r.startContainer, r.startOffset + raw.search(/\S|$/)); r.setEnd(r.startContainer, r.startOffset + t.length); }
      const pre = r.startContainer.nodeType === 3 ? r.startContainer.data.slice(0, r.startOffset) : '', prev = (/([\p{L}]+)[\s\u00a0]+$/u.exec(pre) || [])[1] || '', w = t.split(/\s+/)[0] || '', f = w && look(D, w, prev), P = low(prev), byPrep = ['I', 'L', 'D', 'G', 'A'].find((c) => PREP[c].includes(P));
      const C = f && f.hits.length ? f.hits[0].c : byPrep || 'N', first = f ? f.hits.map((h) => h.id) : [], inS = o.scene(el) || [], rank = (id) => (first.includes(id) ? 0 : inS.includes(id) ? 1 : 2);
      const ins = (s) => { hide(); r.deleteContents(); r.insertNode(s); const e = document.createRange(); e.setStartAfter(s); e.collapse(true); sel.removeAllRanges(); sel.addRange(e); fire(el); };
      const box = el$('div', ''), L = el$('div', 'wholist'); for (const id of [...D.info.keys()].sort((p, q) => rank(p) - rank(q))) { const v = nameIn(D, id, C, true); L.append(person(id, v, '', () => ins(span(id, v, C)), first[0] === id)); }
      box.append(t ? el$('div', 'whohint', `Zmeniť „${t}“ na postavu`) : el$('div', 'whohint', 'Vložiť postavu'), L);
      if (TL().length) { const w = el$('div', 'whoteams'); for (const x of TL()) w.append(teamBtn(x, () => ins(teamSpan(x, teamIn(x.name, C))))); box.append(w); }
      if (t.length > 1) { const act = el$('div', 'whoact'), b = el$('button', '', `Urobiť z toho PP ${t.toUpperCase()}`); b.type = 'button'; b.onclick = () => { o.addBrand(t, el); ins(ppSpan(t)); }; act.append(b); box.append(act); }
      const all = el$('div', 'whoact'), b1 = el$('button', '', 'Mená v tejto scéne'), b2 = el$('button', '', 'V celom scenári'); b1.type = b2.type = 'button'; b1.onclick = () => { hide(); o.sweepAll(el); }; b2.onclick = () => { hide(); o.sweepAll(); }; all.append(b1, b2); box.append(all);
      show(t ? r : r.getClientRects().length ? r : el, box, null);
    }
    // už napísaný text: html scény → {html, n, pp: [značky]}; bloky GFX/prestrih/cliffhanger, odkazy a hotové bubliny ostanú tak
    function sweep(html, inScene) {
      const t = document.createElement('template'); t.innerHTML = html || ''; refresh(); let n = 0; const pp = new Set(), W = document.createTreeWalker(t.content, NodeFilter.SHOW_TEXT), N = []; while (W.nextNode()) if (!W.currentNode.parentElement || !W.currentNode.parentElement.closest('.who,.gfx,.prestrih,.clif,a')) N.push(W.currentNode);
      for (const x of N) for (const h of scan(D, brands(), x.data, inScene, teams()).reverse()) {
        const tail = x.splitText(h.b), old = x.data.slice(h.a); x.data = x.data.slice(0, h.a); let e;
        if (h.pp) { e = el$('span', 'who', el$('b', '', 'PP'), ' ' + h.pp.toUpperCase()); e.dataset.p = ppId(h.pp); pp.add(h.pp); } else if (h.team) { e = el$('span', 'who', teamText(h.team, old, h.forms)); e.dataset.p = 'tm:' + h.team.id; } else { const v = nameIn(D, h.id, h.c, true); e = el$('span', 'who', h.caps ? v.toUpperCase() : v); e.dataset.p = h.id; }
        if (old) { tail.before(e); n++; }
      }
      const box = document.createElement('div'); box.append(t.content); return { html: n ? box.innerHTML : html, n, pp: [...pp] };
    }
    document.addEventListener('input', (e) => { if (!o.on() || e.inputType !== 'insertText' || e.isComposing || !e.data) return; if (!EDGE.test(e.data)) { if (pop) hide(); last = null; return; } const el = e.target.closest && e.target.closest('.rt'); if (el) { last = null; check(el); } });
    document.addEventListener('beforeinput', (e) => { if (!o.on() || !/^insert(Paragraph|LineBreak)$/.test(e.inputType)) return; const el = e.target.closest && e.target.closest('.rt'); if (el) { hide(); check(el, true); if (pop) hide(); } });
    document.addEventListener('keydown', (e) => {
      if (pop && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return hide(); }
      if (pop && popKey && e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); return popKey(); }
      if (e.key === 'Backspace' && last && last.s.isConnected) {      // hneď po premene: Backspace vráti presne to, čo ste napísali
        const { s, typed, el } = last, t = s.nextSibling, sel = getSelection(); last = null; if (sel.anchorNode !== t || sel.anchorOffset > 1) return; e.preventDefault(); e.stopPropagation(); const n = document.createTextNode(typed), off = sel.anchorOffset; s.replaceWith(n); caretAfter(t, off); el.normalize(); skip = typed; fire(el); return;
      }
      if (e.key.length > 1 && e.key !== 'Shift') last = null;
    }, true);
    document.addEventListener('click', (e) => { const s = e.target.closest && e.target.closest('.rt span.who'); if (s) { if (o.on()) edit(s); } else if (pop && !e.target.closest('.whopop, #fmt')) hide(); });
    addEventListener('scroll', (e) => { if (pop && !(e.target.closest && e.target.closest('.whopop'))) hide(); }, true);
    return { lock: (el) => { lock(el); logosIn(el); teams(); }, refresh, hide, choose, sweep, thumb: (id) => thumbs.get(id) || '',
      ready: async () => { refresh(); const P = o.people().filter((q) => q.name), t = Date.now(); while (Date.now() - t < 3000 && P.some((q) => !thumbs.has(q.id))) await new Promise((r) => setTimeout(r, 30)); } };      // malé fotky pre PDF
  };
})(typeof window !== 'undefined' ? window : globalThis);
