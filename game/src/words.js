export const LETTER_VALUES = {
  A: 1, B: 2, C: 2, D: 2, E: 1,
  F: 2, G: 2, H: 3, I: 1, J: 5,
  K: 3, L: 1, M: 2, N: 1, O: 1,
  P: 2, Q: 5, R: 1, S: 1, T: 1,
  U: 2, V: 3, W: 3, X: 5, Y: 3,
  Z: 5,
};

// Four hundred familiar, spellable words: the tide can be fast, so every word length stays reachable.
export const WORDS = [
'ace','act','age','aim','air','ale','and','ant','arc','are',
'arm','art','ate','ban','bar','bat','bed','bee','bet','bin',
'bit','car','cat','den','dot','ear','eat','egg','elf','end',
'era','eye','fan','far','fat','fee','few','fly','fog','fox',
'fun','gap','gas','get','got','gum','gut','had','ham','has',
'hat','hay','hen','her','hid','him','hip','his','hit','hog',
'hop','hot','how','hum','hut','ice','ill','imp','ink','inn',
'ion','job','joy','key','kid','kin','kit','lab','lad','lag',
'lap','law','lay','leg','let','lid','lie','lip','lit','log',
'lot','low','mad','man','map','mat','may','men','met','mix',
'mob','mud','mug','nap','net','new','nil','nod','nor','not',
'now','nun','oak','oar','odd','off','oil','old','one','ore',
'our','out','owe','owl','own','pad','pal','pan','pat','paw',
'pay','pea','pen','pet','pie','pig','pin','pit','pod','pop',
'pot','pub','pup','put','rag','ram','ran','rap','rat','raw',
'red','rib','rid','rig','rim','rip','rob','rod','rot','row',
'rub','rug','run','sad','sat','saw','say','sea','set','sew',
'she','shy','sin','sip','sit','six','ski','sky','son','sow',
'soy','spa','spy','sun','tab','tag','tan','tap','tar','tax',
'tea','ten','the','tie','tin','tip','toe','ton','too','top',
'tot','tow','toy','tub','two','use','van','vet','via','vow',
'wag','war','was','wax','way','web','wet','who','why','wig',
'win','wit','woe','won','yes','yet','you','zip','zoo',
'acre','also','alto','amen','area','arid','atom','auto','ball','bare',
'base','bean','bear','beat','bell','belt','best','bill','bite','boat',
'bolt','bone','boot','born','call','care','cart','case','cast','cell',
'coal','coat','coin','cool','core','corn','cost','dare','dart','data',
'date','deal','dear','deer','dial','diet','dine','dirt','done',
'abide','about','actor','acute','adapt','adept','admit','adobe','adopt','adult',
'after','again','agent','agree','alarm','alert','alien','align','alike','alive',
'allow','alone','along','alter','amber','amend','among','ample','angel','anger',
'angle','apple','arena','argue','arise','armor','aroma','array','arrow','aside',
'asset','audio','audit','aware','bagel','beard','beast','begin','being','blade',
'blame','blast','blend','bless','bloom','blunt','board','boast','cake','bonus',
'brand','bread','bride','bring','broad','built',
'absorb','accent','access','across','action','actual','admire','afraid','almost','animal',
'annual','answer','appeal','appear','arrive','artist','aspect','assist','assume','attend',
'ballad','banana','banner','battle','beacon','before','belief','belong','beside','better',
'bitter','butter','button',
'balance','emotion','instead','soldier','someone','storage','student','suppose','surface','surgeon',
'sustain','tobacco','tonight','tourism','traffic',
'struggle','surprise','surround','transfer','treasure','tropical','umbrella','universe',
'wave','sail','tide','sand','surf','foam','dune','gull','crab','fish','ship','wind','rain','star','moon',
'bluff','shell','beach','coral','pearl','storm','cloud'
];

export const WORD_SET = new Set(WORDS);

export function isWord(text) {
  return WORD_SET.has(text.toLowerCase());
}

export function wordScore(word, multiplier) {
  const base = Array.from(word.toUpperCase()).reduce((total, letter) => total + (LETTER_VALUES[letter] ?? 0), 0);
  return base * word.length * multiplier;
}
