/* Sample data for the prototype. Nothing here talks to a server. Every book hangs off a brief; S.books holds each book's whole life. */
const TODAY = new Date('2026-11-29T09:00:00');
const SEED_VERSION = 7;
/* the signed-in outliner; set from S.me in proto.js */
let ME = null;
const EDITOR = { name: 'Claire Hobbs', ini: 'CH' };

const OUTLINERS = [
  { id: 'priya', name: 'Priya Nair', email: 'priya.nair@mailbox.test', ini: 'PN', c: 'c1', rate: 2.5, appr: 91, month: 0, chapters: 76, joined: 'Mar 2026', late: 0, bio: 'Werewolf, billionaire and contract-marriage specialist. Writes tight outlines with strong chapter hooks.' },
  { id: 'tomas', name: 'Tomás Vega', ini: 'TV', c: 'c2', rate: 3.0, appr: 96, month: 38, chapters: 212, joined: 'Jan 2026', late: 0, bio: 'Fast, clean outliner. Strong on slow-burn pacing and family drama.' },
  { id: 'hannah', name: 'Hannah Cole', ini: 'HC', c: 'c3', rate: 1.75, appr: 88, month: 31, chapters: 140, joined: 'Apr 2026', late: 1, bio: 'Sports romance and campus. Needs a nudge on deadlines, great on banter.' },
  { id: 'dele', name: 'Dele Adeyemi', ini: 'DA', c: 'c4', rate: 4.0, appr: 97, month: 29, chapters: 188, joined: 'Dec 2025', late: 0, bio: 'Our most senior outliner. Reliable on royal and arranged-marriage plots.' },
  { id: 'sofia', name: 'Sofia Marchetti', ini: 'SM', c: 'c5', rate: 2.0, appr: 82, month: 12, chapters: 64, joined: 'Jun 2026', late: 1, bio: 'Gothic and period romance. Lovely prose, often runs late.' },
  { id: 'jun', name: 'Jun Park', ini: 'JP', c: 'c1', rate: 0.5, appr: 100, month: 9, chapters: 18, joined: 'Oct 2026', late: 0, bio: 'New this autumn. Starter rate, perfect approval record so far.' },
  { id: 'ana', name: 'Ana Okafor', email: 'ana.okafor@mailbox.test', ini: 'AO', c: 'c3', rate: 0, appr: null, month: 0, chapters: 0, joined: 'Nov 2026', late: 0, bio: 'Applied with a werewolf sample in November. On probation.' },
  { id: 'mina', name: 'Mina Sato', email: 'mina.sato@mailbox.test', ini: 'MS', c: 'c2', rate: 0, appr: null, month: 0, chapters: 0, joined: 'Nov 2026', late: 0, bio: 'Application approved this week. Invited, no brief yet.' },
];

const BRIEFS = [
  { id: 'farmer', posted: 'Nov 24', t: "My farmer husband is the city's richest man", theme: 'She married a man with muddy boots. He owns the skyline.', tropes: ['Hidden identity', 'Contract marriage', 'Slow burn'], lead: 'Female lead', len: 60, status: 'open', pal: 0, days: 30, min: 1500,
    premise: "Lin Wei is sold into a quiet marriage with a farmer from the edge of town to clear her family's debt. He grows rice, mends fences and never raises his voice. What she doesn't know is that the same man quietly bought every building her old employer rents, and he is waiting for her to ask the right question.",
    free: ['Why is he hiding as a farmer? Choose a reason that makes him sympathetic, not controlling.', 'Who is the rival who recognises him first, and what do they want?', 'Where does Lin Wei draw her own line, and what does it cost her?'],
    trends: ['Cosy-to-corporate reveal arcs', 'Female lead keeps her own career', 'Small-town warmth against city cruelty'] },
  { id: 'bastard', posted: 'Nov 26', t: 'I married the bastard son on purpose', theme: 'Transmigrated into the wrong bride, and chose to stay.', tropes: ['Transmigration', 'Billionaire', 'Bride and husband swap'], lead: 'Female lead', len: 80, status: 'open', pal: 1, days: 30, min: 1800,
    premise: "Nora wakes up inside a novel as the sister who was supposed to marry the heir. The family swaps her for the disinherited bastard son at the altar. She knows how the book ends: he takes everything back. She decides to stay on purpose.",
    free: ['How much of the original novel does Nora remember, and what has already changed?', 'What does the bastard son want that is bigger than revenge?', 'Which secondary character is the first to notice she is not who she was?'],
    trends: ['Meta-knowledge heroines', 'Competent, funny female leads', 'Swap-the-fiance setups'] },
  { id: 'sports', posted: 'Nov 27', t: 'Off the Ice, On Her Side', theme: 'The goalie who never loses has one rule: never date the coach\'s daughter.', tropes: ['Sports romance', 'Forbidden', 'Rivals to lovers'], lead: 'Dual lead', len: 48, status: 'open', pal: 2, days: 21, min: 1200,
    premise: "Mika is the new team physio. Cole is the goalie everyone blames for last season. Their first meeting is a shouting match in an ice bath. Every away game puts them in a smaller hotel corridor.",
    free: ['What is the injury Cole is hiding?', 'How does the coach find out, and who tells him?', 'What does Mika give up to stay?'],
    trends: ['Banter-forward pacing', 'Found-family locker rooms', 'Spicy-adjacent, closed door'] },
  { id: 'rebirth', posted: 'Nov 15', t: 'Reborn the Week Before the Wedding', theme: 'She remembers every betrayal. She has seven days to rewrite them.', tropes: ['Rebirth', 'Revenge', 'Second chance'], lead: 'Female lead', len: 70, status: 'assigned', by: 'jun', pal: 3, days: 30, min: 1500,
    premise: "Seven days before her wedding, Ivy wakes with ten years of memories from a life that ended badly. Her fiance, her sister and her mother all have parts to play.",
    free: ['Which betrayal does she undo first?', 'Who in her old life was kind, and does she dare trust them now?', 'What does revenge cost her?'],
    trends: ['Short fuse, long game', 'Quietly competent heroine'] },
  { id: 'mafia', posted: 'Oct 10', t: 'Signed to the Don', theme: 'A contract wife, a ninety-day clause, and a man who never reads the fine print.', tropes: ['Mafia', 'Contract marriage', 'Enemies to lovers'], lead: 'Dual lead', len: 60, status: 'assigned', by: 'priya', pal: 5, days: 45, min: 1500,
    premise: "Gia is a corporate lawyer who drafts the one contract the Moretti family cannot refuse: ninety days of marriage in exchange for her brother's freedom.",
    free: ['What is the clause only Gia knows about?', 'Who inside the family wants the marriage to fail?'],
    trends: ['Lawyer heroines', 'Morally grey heroes with rules'] },
  { id: 'wolf', posted: 'Nov 1', t: 'The Silver Moon Returns', theme: 'She sealed her wolf for love. He sealed her out.', tropes: ['Werewolf', 'Billionaire', 'Secret baby'], lead: 'Female lead', len: 90, status: 'assigned', by: 'priya', pal: 6, days: 45, min: 1500,
    premise: "Elysia gives up her royal wolf core to live as a human beside Lucas Lachlan, only to be thrown out in the rain on the same night. A hidden Alpha has been watching over her for twelve years.",
    free: ['How does the ritual change her, physically and emotionally?', 'What does Alexander owe her, exactly, and does she ever learn it?', 'Where does Lucas become sympathetic, if anywhere?'],
    trends: ['Werewolf royalty', 'Secret baby with a found father', 'Redemption through sacrifice'] },
  { id: 'prince', posted: 'Sep 28', t: "The Prince's Substitute Bride", theme: 'Her twin ran. She walked down the aisle instead.', tropes: ['Royal', 'Substitute bride', 'Arranged marriage'], lead: 'Female lead', len: 64, status: 'assigned', by: 'dele', pal: 7, days: 30, min: 1500, premise: 'A palace wedding, the wrong twin and a crown prince who noticed at once.', free: [], trends: [] },
  { id: 'ceo', posted: '', t: 'The CEO Who Forgot Her Name', theme: 'Amnesia, an office, and a ring he does not remember buying.', tropes: ['Amnesia', 'CEO', 'Second chance'], lead: 'Dual lead', len: 50, status: 'draft', pal: 4, days: 30, min: 1200, premise: 'Draft in progress.', free: [], trends: [] },
  { id: 'boss', posted: 'Nov 20', t: 'I Divorced Him and Married His Boss', theme: 'He signed the divorce papers in four minutes. His boss took five to propose.', tropes: ['Revenge marriage', 'CEO', 'Second chance'], lead: 'Female lead', len: 50, status: 'assigned', by: 'priya', pal: 4, days: 30, min: 1500,
    premise: "Mei signs the divorce papers her husband slides across a hospital table. The next morning his boss, the man who has quietly paid her mother's bills for a year, asks her to marry him for one reason he will not say out loud.",
    free: ['Why has the boss been paying her mother\'s bills?', 'How does the ex-husband find out, and when?', 'What does Mei want for herself, apart from either man?'],
    trends: ['Revenge with a soft centre', 'Older, steadier male lead'] },
  { id: 'pine', posted: 'Aug 30', t: 'Winter Wedding at Pine Hollow', theme: 'A snowed-in lodge, a cancelled wedding and the best man she swore off.', tropes: ['Snowed in', 'Second chance', 'Small town'], lead: 'Female lead', len: 24, status: 'assigned', by: 'priya', pal: 2, days: 60, min: 1200,
    premise: 'Hattie plans weddings for a living. When the bride runs on the eve of a Pine Hollow wedding, Hattie is snowed in for a week with the best man, who was once her fiance.',
    free: ['Why did they break up the first time?', 'Who helps the bride run, and why?'], trends: ['Cosy winter settings', 'Second-chance romance'] },
  { id: 'heir', posted: 'Oct 31', t: 'The Heir Who Came Back Wrong', theme: 'Declared dead for three years, he walks into his own funeral lunch.', tropes: ['Amnesia', 'Billionaire', 'Fake identity'], lead: 'Dual lead', len: 40, status: 'open', pal: 7, days: 30, min: 1400,
    premise: 'Julian Ashe was declared dead after a yacht fire. Three years later a man with his face, his scar and none of his cruelty arrives at the family table. Only his widow, Wren, suspects the difference is the point.',
    free: ['Is he Julian, or someone who survived in his place?', 'What does Wren gain if she keeps quiet?'], trends: ['Identity twists', 'Widow heroines with agency'] },
  /* probation briefs: the editor assigns these to new outliners; they never appear on the board */
  { id: 'trial1', posted: 'Nov 1', t: "The Wedding Planner's Revenge", theme: 'She planned his wedding to someone else. Then the bride vanished.', tropes: ['Revenge', 'Billionaire', 'Second chance'], lead: 'Female lead', len: 60, status: 'probation', pal: 3, days: 21, min: 1200,
    premise: 'Juno plans weddings for the rich. Her ex, now a billionaire, hires her to plan his. Two weeks before the date the bride disappears, and every clue points at Juno.',
    free: ['Who really made the bride disappear?', 'Why did he hire his ex, of all people?'], trends: ['Fast revenge arcs', 'Heroines with a trade'] },
  { id: 'trial2', posted: 'Nov 1', t: "Her Ex's Billionaire Uncle", theme: 'Dumped at the engagement party, she leaves with the one man her ex fears.', tropes: ['Revenge marriage', 'Age gap', 'Billionaire'], lead: 'Female lead', len: 60, status: 'probation', pal: 0, days: 21, min: 1200,
    premise: 'At her own engagement party Sasha is dumped in front of three hundred guests. The groom\'s uncle, who controls the family money, offers her a deal before the champagne goes flat.',
    free: ['What does the uncle want from the deal?', 'How does Sasha make the ex regret it without becoming cruel?'], trends: ['Public humiliation, private payback'] },
  { id: 'harrow', posted: 'Sep 20', t: 'Winter at Harrow Hall', theme: 'A governess, a silent boy and a house that keeps its own calendar.', tropes: ['Gothic', 'Period', 'Slow burn'], lead: 'Female lead', len: 54, status: 'assigned', by: 'sofia', pal: 6, days: 60, min: 1500,
    premise: 'Adela Finch arrives at Harrow Hall in the first snow to teach a boy who does not speak, for a master who will not be seen.', free: [], trends: [] },
];

const BRIEF = id => S.briefs.find(b => b.id === id);
const OUT = id => OUTLINERS.find(o => o.id === id);

/* the general outline follows the dramreads story outline template; the six phases sit inside "Full general outline" */
const SEC = [
  { id: 'title', n: 'Story title and genre', s: 'Title' }, { id: 'blurb', n: 'Blurb', s: 'Blurb' }, { id: 'chars', n: 'Cast and character profiles', s: 'Cast' },
  { id: 'exposition', n: 'Exposition', plot: 1 }, { id: 'rising', n: 'Rising action', plot: 1 }, { id: 'middle', n: 'Middle', plot: 1 },
  { id: 'climax', n: 'Climax', plot: 1 }, { id: 'falling', n: 'Falling action', plot: 1 }, { id: 'ending', n: 'Ending', plot: 1 },
];
const SUB = { exposition: 'Phase 1 of 6 · the starting crisis', rising: 'Phase 2 of 6 · the stakes climb', middle: 'Phase 3 of 6 · the turning point', climax: 'Phase 4 of 6 · the biggest confrontation', falling: 'Phase 5 of 6 · the fallout', ending: 'Phase 6 of 6 · how it resolves' };
const HELP = {
  title: 'Name the story and its category or genre.',
  blurb: 'A short, gripping blurb that highlights the main conflict and hooks the reader right away.',
  chars: 'One focused paragraph for each main character. Add or remove roles to fit your story.',
  plot: 'The complete journey of the heroine and the central romance, from opening to finale: the starting crisis, how the stakes climb, the biggest turning points, how the bond between the leads changes, and how the story resolves. Keep to the major phases; you do not need to break down every chapter here.',
};
const STATUS = { draft: 'Draft', submitted: 'Submitted', changes: 'Changes requested', approved: 'Approved', empty: 'Not started', editreq: 'Edit requested' };

/* cast roles from the template, with the guide's helper text */
const ROLES = {
  Heroine: 'Her core traits, her starting problem, what she actively fights to achieve, and what holds her back emotionally or romantically.',
  Hero: 'His personality, personal agenda and dynamic with the heroine. The exact spark between them, and the real friction keeping them apart.',
  'Antagonist or key supporting role': 'Who they are, what they want, and why their actions make logical sense to them. How they challenge the leads or shift the direction of the plot.',
};
const card = (role, name, p) => ({ role, name, p });
const RMAP = { FL: 'Heroine', ML: 'Hero', ML2: 'Hero', Villainess: 'Antagonist or key supporting role' };
const prof = c => card(RMAP[c.role] || 'Antagonist or key supporting role', c.name, [c.personality, c.wound, c.arc, c.rel].filter(Boolean).join(' '));

/* from the owner's outliner guidelines */
const STANDARDS = [
  ['Strong opening hook', 'Start in the middle of tension, conflict or a major turning point. Grab the reader from the first scene.'],
  ['Familiar tropes, fresh twist', 'Use proven commercial tropes readers love, such as contract marriage, hidden identity, rejected mate, betrayal, rebirth or secret heir, with a twist that keeps it unpredictable.'],
  ['Character agency', 'The leads make active choices that drive the plot. Never let the heroine be passive; even when she is wronged, show her thinking, planning and fighting back.'],
  ['High emotional payoff', 'Let readers feel the pain, betrayal or humiliation early so the comeback feels earned. Balance angst with sharp, satisfying payback.'],
  ['Electric romantic tension', 'Keep the chemistry alive with push and pull, forced proximity, longing or jealousy.'],
  ['Fast, eventful pacing', 'No filler scenes. Every chapter is eventful, not wordy, and every scene moves the plot or the romance forward.'],
  ['Immediate stakes and momentum', 'Within the first 3 chapters, show what the heroine stands to lose and what she is fighting to win. The first 5 chapters build unstoppable momentum.'],
  ['Escalating drama, solid logic', 'Raise the stakes steadily and naturally. No random conflicts, and no misunderstandings one conversation would solve.'],
  ['Realistic villains', 'Villains have depth, clear motives and believable logic: a real threat with their own goals, never a cartoon.'],
  ['Distinct, human dialogue', 'Sample lines sound natural. Every character has their own voice; nobody sounds like a clone.'],
  ['Simple, modern English', 'Clear, accessible English that reads quickly on a phone. No heavy or poetic description that slows the story.'],
  ['Strong, original cliffhangers', 'End every chapter on a sharp hook that makes the reader open the next one. No generic or cliché endings.'],
];
const CHREQ = [
  ['300 to 500+ words', 'Each chapter outline is at least 300 words. Scanty or vague summaries are not accepted; the more detail, the better.'],
  ['Clear beats', 'Break every chapter into Beat 1, Beat 2, Beat 3 and so on. Each beat shows what triggers the moment, how the characters react, and what changes as a result.'],
  ['Explicit detail for writers', 'A writer should be able to draft directly from the outline without guessing.'],
  ['Notes for the writer', 'Add direct notes on emotional tone, hidden motives or plot purpose so the writer knows exactly how to execute a scene.'],
];
const CH_MIN = 300, CH_GOAL = 500;
const BEAT_PH = 'What sparks this beat? What do the characters choose, and how do they react? What changes by the end of it?';

/* chapter titles and summaries the seed books start with; other chapters start blank */
const CHAPS_DON = [['The Clause in Paragraph Nine', 'Gia drafts the contract and slides it across Dante Moretti\'s table. He reads one line, then asks who wrote it.'], ['Ninety Days', 'The terms are set. Dante insists on a witness; Gia insists on separate rooms.'], ['A Very Small Wedding', 'Eleven guests, one priest and the uncle who does not clap.'], ['The Estate on the Lake', 'Gia unpacks into a bedroom with a lock on the wrong side.'], ['House Rules', 'Dante\'s mother explains what the family expects from a wife, contract or not.'], ['Quiet Money', 'A night at the club downstairs. Gia sees how the family really does business.'], ['What the Cook Knows', 'Gia befriends the one person who has been listening for twenty years.'], ['The First Lie', 'Dante covers for her in front of the uncle. It costs him something.'], ['Fine Print', 'Gia finds the page she did not write.'], ['The Elevator', 'A confrontation. Gia is left alone with the consequences of her own clause.'], ['Nico Calls', 'Gia\'s brother phones from custody with news that changes the price.'], ['Dead Letter', 'A leaked draft of the contract reaches the uncle.'], ['The Uncle\'s Offer', 'Enzo offers Gia a way out, for a price she can calculate.'], ['Hostile Witness', 'Gia is called to testify in a case she wrote the contract for.'], ['Seventy-One Days', 'Nineteen days remain and neither lead mentions the clause.']];
const CHAPS_POOL = [['The Morning After', 'The fallout from last night reaches the breakfast table.'], ['A Door Left Open', 'Someone has been in her room. Nothing is missing, which is worse.'], ['Terms and Conditions', 'The leads renegotiate, and both of them cheat.'], ['The Witness', 'A minor character sees too much and decides what it is worth.'], ['Cold Feet', 'One of them almost leaves. The other almost lets them.'], ['What the Letter Said', 'An old letter surfaces and rewrites a memory.'], ['The Long Table', 'A family dinner where every course is a threat.'], ['Snowfall', 'Stuck together, they run out of ways to avoid the conversation.']];

/* filler for seeded chapters, so approved chapters read like real 300-word outlines */
const BEAT_FILL = [
  'She does not wait to be told what happens next. She asks the one question nobody at the table wants to answer, watches who looks away first, and files the answer for later. Her hands are steady; her voice is not, and she lets it show, because the people in this room only trust what they think they have seen through. By the end of the scene she has an ally she did not expect and an enemy who now knows her name.',
  'The pressure arrives from outside. A message, a visitor or a rule she did not know about forces her to choose between protecting herself and protecting the plan. She chooses the plan, and it costs her: someone she cares about sees her lie and believes it. He notices the lie too, and instead of exposing her he covers for her in front of everyone. Neither of them says why. The push and pull between them sharpens, and the reader should feel both the heat and the risk.',
  'Alone, she works out what his help means and what it will cost her later. She makes a small, concrete move that only pays off chapters from now: she keeps a document, changes a lock, or tells a half-truth to the one person who will repeat it. Keep the tone tight and fast, with no long description. Every line of dialogue should sound like her, short and dry, never like a speech. The scene ends a beat before she is ready.',
];
const NOTE_FILL = 'Keep the pace quick. Plant the detail in beat 3 clearly; it pays off later. She should never look passive here, even when she is cornered.';
const HOOK_FILL = 'The door opens before she can hide what she has found, and the person standing there is the last one she expected.';

const allSec = st => Object.fromEntries(SEC.map(s => [s.id, st]));
/* runs of chapter statuses: [count, status, month approved] */
const runs = (...rs) => { const out = []; for (const [k, status, ap] of rs) for (let i = 0; i < k; i++) out.push({ n: out.length + 1, status, ...(ap ? { ap } : {}) }); return out; };
const shortText = (title, blurb, setting, plot) => ({ title: [title], blurb: [blurb], settings: [setting], exposition: [plot[0] || ''], rising: [plot[1] || ''], middle: [plot[2] || ''], climax: [plot[3] || ''], falling: [plot[4] || ''], ending: [plot[5] || ''] });
const blankText = title => ({ ...Object.fromEntries(SEC.map(s => [s.id, ['']])), title: [title] });
/* h(date, who, what): who is an outliner id, 'claire', or '' for the system */
const h = (d, who, v, ic = '') => ({ d, who, v, ic });
const book = o => ({ st: 'active', started: true, genre: '', secNote: {}, chars: [], chapNote: {}, chapText: {}, sub: {}, sent: false, ...o, chars: (o.chars || []).map(c => c.p !== undefined ? c : prof(c)) });

/* documents an outliner signs; more types can be added later */
const DOCS = {
  wfh: { t: 'Work for Hire agreement', sum: 'Everything you write for dramreads is commissioned work owned by dramreads.', body: ['This agreement is between dramreads and the outliner named below. dramreads commissions outlines, and the outliner writes them as work made for hire.', 'Ownership. Every general outline, chapter outline, note and other material you write for a dramreads brief belongs to dramreads from the moment it is written. You keep no rights in it and will not publish it anywhere else.', 'Payment. dramreads pays your agreed rate for each chapter outline an editor approves. Approvals in one month are paid between the 25th and the 30th of the following month. The general outline is not paid on its own.', 'Originality. You confirm that everything you submit is your own original work, written by you, and that you do not use AI to write, expand or polish it.', 'Ending. Either side can end this agreement with 14 days\' notice. Approved work stays paid and stays owned by dramreads.'] },
  nda: { t: 'Non-Disclosure Agreement', sum: 'Briefs, premises and outlines stay confidential.', body: ['This agreement protects the confidential material dramreads shares with you.', 'Confidential material. Briefs, premises, creative notes, editor comments and every outline you write or read on dramreads are confidential.', 'What you agree to. You will not share, copy, post or paste confidential material anywhere outside dramreads, including public tools and websites, and you will keep your sign-in private.', 'Watermarks. Briefs you can read carry your name and email, so a leak can be traced.', 'Duration. These duties continue after you stop working with dramreads.'] },
  addendum: { t: 'Book addendum', sum: 'Extra terms for one book, such as a special deadline or rate.', body: ['This addendum adds terms for one book to your Work for Hire agreement.', 'Everything in your Work for Hire agreement and Non-Disclosure Agreement still applies.', 'Where this addendum and the agreement differ for this book, this addendum wins.'] },
};
const STAGES = { invited: 'Invited', probation: 'Probation', offered: 'Contract offered', contracted: 'Contracted', ended: 'Probation ended' };
const WELCOME = first => ({ f: 'e', t: `Welcome to dramreads, ${first}! I'm Claire, your editor. Your first book is a probation brief: a general outline and chapter outlines 1 to 5. I'll assign it shortly. While you settle in: how did you hear about dramreads?`, at: 'Just now', r: 0, ask: 'heard' });

const SEED = () => ({
  v: SEED_VERSION, role: 'owner', me: 'priya',
  /* where each outliner is in onboarding; anyone not listed is contracted */
  people: {
    priya: { stage: 'contracted', rate: 2.5, since: 'Mar 4, 2026', heard: 'A friend', created: true },
    ana: { stage: 'probation', heard: 'Facebook', created: true },
    mina: { stage: 'invited' },
  },
  /* applications from the public site */
  apps: [
    { id: 'ap1', name: 'Rafael Ortiz', email: 'rafael.ortiz@mailbox.test', book: 'The Alpha Who Lied', link: 'stories.example/alpha-who-lied', views: 48200, genres: ['Werewolf', 'Second chance'], sample: 'rafael-ortiz-chapters-1-3.pdf', noai: true, at: 'Nov 28', st: 'new' },
    { id: 'ap2', name: 'Chloe Danso', email: 'chloe.danso@mailbox.test', book: 'Contract Bride of the Night King', link: 'stories.example/night-king', views: 12900, genres: ['Mafia', 'Contract marriage'], sample: 'chloe-danso-sample.docx', noai: true, at: 'Nov 27', st: 'new' },
    { id: 'ap3', name: 'Mina Sato', email: 'mina.sato@mailbox.test', book: 'Rebirth of the Discarded Heiress', link: 'stories.example/discarded-heiress', views: 31500, genres: ['Rebirth', 'Revenge'], sample: 'mina-sato-outlines-1-3.pdf', noai: true, at: 'Nov 24', st: 'approved', who: 'mina', dec: 'Nov 27' },
    { id: 'ap4', name: 'Ana Okafor', email: 'ana.okafor@mailbox.test', book: 'Moonbound to My Enemy', link: 'stories.example/moonbound', views: 8700, genres: ['Werewolf', 'Enemies to lovers'], sample: 'ana-okafor-sample.pdf', noai: true, at: 'Nov 10', st: 'approved', who: 'ana', dec: 'Nov 12' },
  ],
  /* monthly chapter outline limit, for review load: a default, per-outliner overrides, this-month raises, and November's usage */
  limits: { def: 50, per: { dele: 60 }, extra: {}, used: { priya: 45, dele: 60, tomas: 31, hannah: 20, sofia: 12, jun: 9, ana: 3 }, warned: { priya: { near: 1 }, dele: { full: 60 } } },
  docs: [
    { id: 'dc1', who: 'priya', type: 'wfh', st: 'signed', sent: 'Mar 3, 2026', signed: 'Mar 4, 2026, 09:12', name: 'Priya Nair' },
    { id: 'dc2', who: 'priya', type: 'nda', st: 'signed', sent: 'Mar 3, 2026', signed: 'Mar 4, 2026, 09:14', name: 'Priya Nair' },
    { id: 'dc3', who: 'priya', type: 'addendum', book: 'boss', st: 'pending', sent: 'Nov 27, 2026' },
    { id: 'dc4', who: 'tomas', type: 'wfh', st: 'signed', sent: 'Jan 8, 2026', signed: 'Jan 8, 2026, 16:40', name: 'Tomás Vega' },
    { id: 'dc5', who: 'tomas', type: 'nda', st: 'signed', sent: 'Jan 8, 2026', signed: 'Jan 8, 2026, 16:41', name: 'Tomás Vega' },
  ],
  briefs: JSON.parse(JSON.stringify(BRIEFS)),
  /* st: pending, declined, withdrawn. Approving a request turns it into a book */
  reqs: [
    { id: 'r1', brief: 'farmer', by: 'tomas', at: 'Nov 28', st: 'pending' },
    { id: 'r2', brief: 'sports', by: 'hannah', at: 'Nov 27', st: 'pending' },
    { id: 'r3', brief: 'bastard', by: 'priya', at: 'Nov 29', ago: '2h ago', st: 'pending' },
    { id: 'r4', brief: 'rebirth', by: 'priya', at: 'Nov 19', st: 'declined', dec: 'Nov 20', reason: 'Claire picked an outliner who asked first. Watch the board for the next rebirth brief.' },
  ],
  books: {
    moon: book({ id: 'moon', genre: 'Werewolf romance', brief: 'wolf', by: 'priya', claimed: 'Nov 3', due: '2026-12-14',
      sec: { ...allSec('submitted'), title: 'approved', blurb: 'approved' },
      secNote: { chars: 'Valerie needs a wound of her own, not just ambition. Add what she lost, and what Lucas gave her that she cannot get elsewhere. Alexander\'s arc card is thin.' },
      text: {
      title: ['The Silver Moon Returns'],
      blurb: ['Elysia gave up her royal wolf to live as an ordinary woman beside the man she loved. That night, he threw her into the rain.', 'Five years later she is a feared executive with three brilliant children and a billionaire Alpha who would burn the world to keep her. Then the man who broke her sees his own face in her sons.'],
      settings: ['Thorne Global\'s glass tower and the private estate behind its iron gates, where the pack\'s territory begins.', 'Lachlan Enterprises, once a rising star and soon a ruin. Valerie\'s family compound in the hills. The Global Werewolf High Council\'s hall of black stone.'],
      exposition: ['Elysia commits the ultimate act of devotion: she willingly performs an ancient ritual to seal away her royal wolf core, suppressing her immortal nature to live as a normal human beside Lucas Lachlan. But the moment the painful ritual ends, she goes to his penthouse only to walk in on Lucas in bed with her best friend, Valerie Miller.', 'Before Elysia can process the betrayal, Lucas coldly discards her. He mocks her sudden lack of status, steals her life work, and orders security to throw her out into the freezing rain. Bleeding and weak, she is hunted through the storm and collapses at the iron gates of Thorne Global\'s private estate.', 'Alexander Thorne, a billionaire Elite Alpha hiding as a corporate titan, personally pulls her from the mud. He reveals he has secretly watched over her for twelve years, bound by a childhood debt when she saved his life, and proves that Lucas\'s business success is a fraud built on stolen formulas and Valerie\'s family money.'],
      rising: ['Refusing to let her break, Alexander hires Elysia as his executive partner at Thorne Global. Together, they ambush Lucas at his major press conference, stripping him of key contracts and ruining his reputation on live television.', 'That same night, a private check by Alexander\'s trusted pack doctor confirms Elysia is six weeks pregnant with Lucas\'s child.'],
      middle: ['Rather than abandoning her, Alexander seals the medical records and legally claims the unborn children as his own heirs. Five years later, Elysia is a feared corporate leader raising three brilliant five-year-old triplets, Leo, Maya and Kai, who love Alexander as their true father.', 'Lucas sees the triplets at a corporate summit and notices his own features in the boys. Suspicion turns to obsession. Valerie hires investigators, finds anomalies in the children\'s blood records, and witnesses Alexander use superhuman strength to stop a car crash. She contacts underground rogue wolf-hunters.', 'Lucas demands a paternity test; Alexander announces his engagement to Elysia to give the triplets permanent legal protection. In the custody hearing all three children reject Lucas and hold on to Alexander.'],
      climax: ['The Global Werewolf High Council declares that a union between an Elite Alpha and a Royal Silver Moon heir threatens the balance of power, and orders Alexander to step down or face total war. He surrenders his company and his Alpha title without hesitation.', 'Valerie strikes with silver weaponry and kidnaps Maya. Alexander, Elysia and a repentant Lucas form a temporary truce to breach her stronghold. Valerie is defeated; Lucas takes a silver bullet meant for Elysia and, dying in her arms, signs away his parental rights.'],
      falling: ['With the internal enemies gone, the High Council launches a full invasion to destroy the Silver Moon bloodline. Crowned Queen Alpha, Elysia stands shoulder to shoulder with Alexander, leading human allies and allied packs, while the triplets show early signs of their own powers.'],
      ending: ['They defeat the Council\'s army and establish a fair, modern system of rule across the packs. Free from her past, Elysia marries Alexander in a sacred Moon Union ceremony, joining families, packs and corporate empires into one dynasty.'],
      },
      chars: [
      { name: 'Elysia Vale', role: 'FL', age: '27', appearance: 'Silver-grey eyes that turn pale gold when her wolf stirs. Tall, composed, dresses like armour.', personality: 'Loyal to a fault, then merciless once the loyalty is spent. Dry humour she keeps for the children.', wound: 'Sealed her own nature for a man who never saw her. She believes love means giving things up.', arc: 'Learns that her power is not a debt to be repaid. Ends as Queen Alpha by choice, not duty.', rel: 'Alexander: patient trust turning into love. Lucas: ruin, then peace. Leo, Maya and Kai: the reason she breaks the seal.' },
      { name: 'Alexander Thorne', role: 'ML', age: '34', appearance: 'Dark hair, a surgeon\'s hands, a scar through the left eyebrow he never explains.', personality: 'Calm, patient and utterly ruthless about the people he protects.', wound: 'A childhood debt to a girl who saved his life.', arc: 'Gives up the Alpha title to prove he chooses her.', rel: 'Elysia and the triplets.' },
      { name: 'Lucas Lachlan', role: 'ML2', age: '29', appearance: 'Polished, handsome, always slightly overdressed.', personality: 'Charming in public, cowardly in private.', wound: 'A father who measured him by revenue.', arc: 'Falls, then gives the one honest thing he has: his life, and his rights over the children.', rel: 'Valerie (accomplice), Elysia (the one he threw away).' },
      { name: 'Valerie Miller', role: 'Villainess', age: '28', appearance: 'Sleek, immaculate, a smile that arrives a second late.', personality: 'Strategic, envious, convinced she is the practical one.', wound: '', arc: '', rel: 'Elysia (former best friend), Lucas.' },
      ],
      chap: runs([90, 'empty']), sub: { outline: '2026-11-27' },
      hist: [h('Nov 1', 'claire', 'posted the brief', 'brief'), h('Nov 2', 'priya', 'requested the brief', 'users'), h('Nov 3', 'claire', 'approved the claim. Deadline Dec 14', 'check'), h('Nov 4', 'priya', 'started the general outline', 'pen'), h('Nov 10', 'priya', 'submitted the general outline', 'pen'), h('Nov 12', 'claire', 'approved the title and blurb and asked for changes to 7 sections', 'flag'), h('Nov 27', 'priya', 'resubmitted 7 sections', 'pen')] }),
    don: book({ id: 'don', genre: 'Mafia romance', brief: 'mafia', by: 'priya', claimed: 'Oct 12', due: '2026-12-22', sec: allSec('approved'),
      text: {
      title: ['Signed to the Don'],
      blurb: ['Gia Rossi drafts contracts for a living. Her brother\'s life depends on the one she writes for the Moretti family: ninety days of marriage, no touching, no lies.'],
      settings: ['A glass law firm on the 31st floor. The Moretti estate on Lake Erie. A basement club called Quiet Money.'],
      exposition: ['Gia\'s brother is arrested on a Moretti warehouse. She offers Dante Moretti a ninety-day marriage in exchange for the case disappearing.'],
      rising: ['The wedding is small and cold. Gia moves into the estate and discovers the contract has a clause only she knows about: a loophole that lets her leave.'],
      middle: ['Someone inside the family leaks the contract. Dante\'s uncle moves against them, and Gia has to choose whether to use the loophole.'],
      climax: ['On day eighty-nine the uncle takes Gia. Dante burns the contract to buy her back.'],
      falling: ['Gia testifies, the uncle falls, and the family fractures.'],
      ending: ['Gia signs a second contract, with one clause: forever.'],
      },
      chars: [
      { name: 'Gia Rossi', role: 'FL', age: '29', appearance: 'Sharp bob, sharper suits.', personality: 'Precise, funny when cornered.', wound: 'Her brother is all the family she has.', arc: 'From contract to chosen partner.', rel: 'Dante, her brother Nico.' },
      { name: 'Dante Moretti', role: 'ML', age: '35', appearance: 'Quiet, broad-shouldered, wears gloves indoors.', personality: 'Reads people, never contracts.', wound: 'His father\'s lessons.', arc: 'Learns to be read.', rel: 'Gia, his uncle Enzo.' },
      ],
      chap: runs([9, 'approved', '2026-11'], [1, 'changes'], [2, 'submitted'], [3, 'draft'], [45, 'empty']),
      chapNote: { 10: 'Beat 3 reads as a repeat of chapter 8. Move the confrontation to the end and open with Gia alone in the elevator.' }, sub: { chapters: '2026-11-28' },
      hist: [h('Oct 10', 'claire', 'posted the brief', 'brief'), h('Oct 11', 'priya', 'requested the brief', 'users'), h('Oct 12', 'claire', 'approved the claim. Deadline Dec 22', 'check'), h('Oct 20', 'priya', 'submitted the general outline', 'pen'), h('Oct 24', 'claire', 'approved the general outline. Chapters unlocked', 'check'), h('Nov 14', 'priya', 'submitted chapters 1 to 9', 'list'), h('Nov 23', 'claire', 'approved chapters 1 to 9', 'check'), h('Nov 24', 'priya', 'submitted chapter 10', 'list'), h('Nov 26', 'claire', 'asked for changes to chapter 10', 'flag'), h('Nov 28', 'priya', 'submitted chapters 11 and 12', 'list')] }),
    boss: book({ id: 'boss', genre: '', brief: 'boss', by: 'priya', claimed: 'Nov 27', due: '2026-12-27', started: false, sec: allSec('draft'), text: blankText('I Divorced Him and Married His Boss'), chap: runs([50, 'empty']),
      hist: [h('Nov 20', 'claire', 'posted the brief', 'brief'), h('Nov 26', 'priya', 'requested the brief', 'users'), h('Nov 27', 'claire', 'approved the claim. Deadline Dec 27', 'check')] }),
    pine: book({ id: 'pine', genre: 'Small-town romance', brief: 'pine', by: 'priya', st: 'complete', claimed: 'Sep 2', due: '2026-11-10', done: 'Nov 6', sent: true, sec: allSec('approved'),
      text: shortText('Winter Wedding at Pine Hollow', 'Hattie Bell has planned two hundred weddings and walked out of her own. Now a runaway bride has left her snowed in at Pine Hollow lodge with the best man she never married.', 'Pine Hollow lodge, a ski town with one road in. The chapel nobody heats.', ['The bride runs on the eve of the wedding; the road closes behind her.', 'Hattie and Sam split the guests between them to keep the peace.', 'A power cut, one fire, and the story of why they broke up.', 'The bride calls. Sam has known where she was all along.', 'Hattie forgives him on her own terms.', 'A wedding at Pine Hollow after all, a year later, and not the one anyone planned.']),
      chars: [{ name: 'Hattie Bell', role: 'FL', age: '31', appearance: 'Clipboard, red scarf, sensible boots.', personality: 'Organised, warm, allergic to surprises.', wound: 'Left her own wedding at the altar.', arc: 'Lets one thing go unplanned.', rel: 'Sam, the bride Lily.' }, { name: 'Sam Ortega', role: 'ML', age: '33', appearance: 'Snow in his beard, borrowed coat.', personality: 'Steady, stubborn, funny late at night.', wound: 'Was the one she left.', arc: 'Tells the truth first.', rel: 'Hattie, his cousin Lily.' }],
      chap: runs([19, 'approved', '2026-10'], [5, 'approved', '2026-11']),
      hist: [h('Aug 30', 'claire', 'posted the brief', 'brief'), h('Sep 1', 'priya', 'requested the brief', 'users'), h('Sep 2', 'claire', 'approved the claim. Deadline Nov 10', 'check'), h('Sep 12', 'priya', 'submitted the general outline', 'pen'), h('Sep 15', 'claire', 'approved the general outline. Chapters unlocked', 'check'), h('Oct 29', 'claire', 'approved chapters 1 to 19 across four batches', 'check'), h('Nov 6', 'claire', 'approved chapters 20 to 24. Book complete', 'check'), h('Nov 7', 'claire', 'sent the outline to WordArchitect', 'arrow')] }),
    heirold: book({ id: 'heirold', genre: 'Billionaire romance', brief: 'heir', by: 'priya', st: 'expired', claimed: 'Sep 30', due: '2026-10-30', sec: { ...allSec('draft'), title: 'approved', blurb: 'approved', chars: 'approved' },
      closed: 'The deadline passed on Oct 30 with the general outline unfinished, so the brief went back to the board.',
      text: shortText('The Heir Who Came Back Wrong', 'Three years after the yacht fire, Julian Ashe walks into his own funeral lunch.', '', ['Julian arrives at the lunch.']), chap: runs([40, 'empty']),
      hist: [h('Sep 28', 'claire', 'posted the brief', 'brief'), h('Sep 29', 'priya', 'requested the brief', 'users'), h('Sep 30', 'claire', 'approved the claim. Deadline Oct 30', 'check'), h('Oct 8', 'priya', 'submitted 3 sections', 'pen'), h('Oct 10', 'claire', 'approved the title, blurb and cast', 'check'), h('Oct 30', '', 'The claim expired. The brief went back to the board', 'alert')] }),
    reborn: book({ id: 'reborn', genre: 'Rebirth revenge', brief: 'rebirth', by: 'jun', claimed: 'Nov 20', due: '2026-12-20', sec: allSec('draft'),
      text: shortText('Reborn the Week Before the Wedding', 'Ivy wakes seven days before her wedding with ten years of memories.', 'The Lane family townhouse. The bridal boutique on Rue Verte.', ['Ivy wakes and checks the date twice.']), chap: runs([70, 'empty']),
      hist: [h('Nov 15', 'claire', 'posted the brief', 'brief'), h('Nov 18', 'jun', 'requested the brief', 'users'), h('Nov 20', 'claire', 'approved the claim. Deadline Dec 20', 'check'), h('Nov 21', 'jun', 'started the general outline', 'pen')] }),
    prince: book({ id: 'prince', genre: 'Royal romance', brief: 'prince', by: 'dele', claimed: 'Oct 1', due: '2026-12-31', sec: allSec('approved'),
      text: shortText('The Prince\'s Substitute Bride', 'Her twin ran. She walked down the aisle instead, and the crown prince noticed at once.', 'The summer palace at Vell. The twins\' family vineyard.', ['The wedding, the wrong twin, the vow.', 'The prince keeps her secret for a price.', 'The real bride writes from abroad.', 'The court finds out.', 'The prince chooses her in public.', 'A second, true wedding.']), chap: runs([19, 'approved'], [5, 'submitted'], [40, 'empty']), sub: { chapters: '2026-11-25' },
      hist: [h('Sep 28', 'claire', 'posted the brief', 'brief'), h('Oct 1', 'claire', 'assigned the book to Dele Adeyemi. Deadline Dec 31', 'check'), h('Oct 14', 'claire', 'approved the general outline. Chapters unlocked', 'check'), h('Nov 25', 'dele', 'submitted chapters 20 to 24', 'list')] }),
    'ana-trial': book({ id: 'ana-trial', genre: 'Revenge romance', brief: 'trial1', by: 'ana', prob: true, claimed: 'Nov 14', due: '2026-12-05', sec: allSec('approved'),
      text: shortText("The Wedding Planner's Revenge", 'Juno plans weddings for the rich. When her billionaire ex hires her to plan his, the bride vanishes and every clue points at Juno.', 'A wedding venue on the coast. Juno\'s studio above a florist.', ['Juno takes the job to pay her mother\'s debts.', 'The bride vanishes; the police call Juno first.', 'Juno and her ex work together to find the bride.', 'The bride\'s sister is behind it.', 'Juno clears her name in public.', 'Juno plans one last wedding: her own.']),
      chars: [{ name: 'Juno Park', role: 'FL', personality: 'Organised, proud, funny when nervous.', wound: 'Left by the man she is now working for.', arc: 'Stops planning other people\'s happiness.', rel: 'Ethan, her mother.' }, { name: 'Ethan Hale', role: 'ML', personality: 'Controlled, guilty, still in love.', wound: 'Chose money over Juno once.', arc: 'Chooses her in public.', rel: 'Juno, the missing bride.' }],
      chap: runs([1, 'approved'], [1, 'submitted'], [1, 'draft'], [2, 'empty']), sub: { chapters: '2026-11-28' },
      hist: [h('Nov 14', 'claire', 'assigned the probation brief. Scope: general outline and chapters 1 to 5. Deadline Dec 5', 'check'), h('Nov 20', 'ana', 'submitted the general outline', 'pen'), h('Nov 22', 'claire', 'approved the general outline. Chapters unlocked', 'check'), h('Nov 25', 'claire', 'approved chapter 1', 'check'), h('Nov 28', 'ana', 'submitted chapter 2', 'list')] }),
    hall: book({ id: 'hall', genre: 'Gothic romance', brief: 'harrow', by: 'sofia', claimed: 'Sep 25', due: '2026-11-24', sec: allSec('approved'),
      text: shortText('Winter at Harrow Hall', 'A governess, a silent boy and a house that keeps its own calendar.', 'Harrow Hall in the first snow.', ['Adela arrives.', 'The east wing clock strikes thirteen.', 'The boy draws the house.', 'The master is seen.', 'The thaw.', 'The third key.']), chap: runs([21, 'approved'], [3, 'draft'], [30, 'empty']),
      hist: [h('Sep 20', 'claire', 'posted the brief', 'brief'), h('Sep 25', 'claire', 'approved the claim. Deadline Nov 24', 'check'), h('Oct 9', 'claire', 'approved the general outline. Chapters unlocked', 'check'), h('Nov 18', 'claire', 'approved chapters 1 to 21', 'check'), h('Nov 24', '', 'The deadline passed with 33 chapters to go', 'alert')] }),
  },
  comments: [
    { id: 'c1', book: 'moon', sec: 'exposition', p: 0, s: 66, e: 175, quote: 'willingly performs an ancient ritual to seal away her royal wolf core', thread: [{ by: 'Claire Hobbs', role: 'e', t: 'Show the cost on the page. The reader needs to feel what she gave up before Lucas takes everything else.', at: 'Nov 27' }, { by: 'Priya Nair', role: 'o', t: 'Agreed, I will add a beat of the ritual itself.', at: 'Nov 28' }], resolved: false },
    { id: 'c2', book: 'moon', sec: 'rising', p: 1, s: 52, e: 110, quote: 'a private check by Alexander\'s trusted pack doctor', thread: [{ by: 'Claire Hobbs', role: 'e', t: 'Why does he test that night? Give him a reason, or the reader will think he knows.', at: 'Nov 27' }], resolved: false },
  ],
  /* one conversation per outliner; f: 'e' editor, 'o' outliner; r: read by the other side */
  msgs: {
    priya: [
      { f: 'e', t: 'Welcome back, Priya. Your November rate stays at $2.50 per approved chapter outline.', at: 'Nov 24, 10:12', r: 1 },
      { f: 'o', t: 'Thank you! Quick question: payday is the 25th to 30th, right?', at: 'Nov 24, 10:30', r: 1 },
      { f: 'e', t: 'Yes. November approvals are paid between 25 and 30 December.', at: 'Nov 24, 10:41', r: 1 },
      { f: 'e', t: 'I have left two comments on your exposition and rising action. The characters section needs a little more on Valerie.', at: 'Nov 27, 16:02', r: 1 },
      { f: 'o', t: 'On it. I will resubmit characters by Tuesday.', at: 'Nov 28, 09:15', r: 1 },
      { f: 'e', t: 'Perfect. Also attaching the house style sheet for werewolf lore.', at: 'Nov 28, 09:48', r: 0, att: 'werewolf-lore-style.pdf' },
      { f: 'e', t: 'Chapter 10 of Signed to the Don needs another pass, see my note. Chapters 11 and 12 are in my queue.', at: 'Nov 28, 11:20', r: 0 },
    ],
    tomas: [{ f: 'o', t: 'Is the farmer husband brief still open? I would like to take it.', at: 'Nov 28, 08:00', r: 0 }],
    sofia: [{ f: 'e', t: 'Your Harrow Hall outline is five days late. Can we agree a new date?', at: 'Nov 26, 14:00', r: 1 }],
    dele: [{ f: 'o', t: 'Chapter batch 20 to 24 is in.', at: 'Nov 25, 17:45', r: 1 }],
    ana: [{ ...WELCOME('Ana'), at: 'Nov 13, 10:00', r: 1 }, { f: 'o', t: 'Facebook', at: 'Nov 13, 10:20', r: 1 }, { f: 'e', t: 'Thanks, Ana! Your probation brief is in My books: a general outline and chapters 1 to 5. Take your time with chapter 2.', at: 'Nov 28, 15:00', r: 0 }],
    mina: [{ ...WELCOME('Mina'), at: 'Nov 27, 11:00' }],
  },
  /* o_<id>: what that outliner has not read; <id>: what the editor has not read in that conversation */
  unread: { o_priya: 2, o_ana: 1, o_mina: 1, priya: 0, tomas: 1, sofia: 0, dele: 0, ana: 0, mina: 0 },
  notes: {
    priya: [
      { id: 'w0', ic: 'clock', t: 'Heads-up: 45 of 50 chapter outlines used this month', at: 'Nov 28', to: '#/w/book/don/chapters' },
      { id: 'w1', ic: 'flag', t: 'Claire asked for changes to chapter 10 of Signed to the Don', at: 'Nov 26', to: '#/w/book/don/ch/10' },
      { id: 'w2', ic: 'check', t: 'Claire approved your claim on I Divorced Him and Married His Boss', at: 'Nov 27', to: '#/w/book/boss' },
      { id: 'w3', ic: 'comment', t: 'New comment on Rising action in The Silver Moon Returns', at: 'Yesterday', to: '#/w/book/moon/outline' },
      { id: 'w4', ic: 'clock', t: 'The Silver Moon Returns is due in 15 days', at: 'Today', to: '#/w/book/moon', read: 1 },
      { id: 'w5', ic: 'brief', t: 'New brief posted: Off the Ice, On Her Side', at: 'Nov 27', to: '#/w/brief/sports', read: 1 },
      { id: 'w6', ic: 'wallet', t: 'Payday soon: $35.00 pays 25 to 30 December', at: 'Nov 25', to: '#/w/pay', read: 1 },
      { id: 'w7', ic: 'check', t: 'Chapters 1 to 9 of Signed to the Don approved', at: 'Nov 23', to: '#/w/book/don/chapters', read: 1 },
      { id: 'w8', ic: 'info', t: 'Reborn the Week Before the Wedding went to another outliner', at: 'Nov 20', to: '#/w/books', read: 1 },
    ],
    ana: [{ id: 'a1', ic: 'check', t: 'Claire approved chapter 1 of your probation book', at: 'Nov 25', to: '#/w/book/ana-trial/chapters' }, { id: 'a2', ic: 'brief', t: 'Your probation brief is here: The Wedding Planner\'s Revenge', at: 'Nov 14', to: '#/w/book/ana-trial', read: 1 }],
    mina: [{ id: 'm1', ic: 'chat', t: 'Claire sent you a welcome message', at: 'Nov 27', to: '#/w/messages' }],
    d: [
      { id: 'da', ic: 'download', t: 'New application from Rafael Ortiz', at: 'Nov 28', to: '#/d/applications' },
      { id: 'd0', ic: 'users', t: 'Priya Nair requested I married the bastard son on purpose', at: '2h ago', to: '#/d/requests' },
      { id: 'd1', ic: 'users', t: 'Tomás Vega requested My farmer husband is the city\'s richest man', at: 'Nov 28', to: '#/d/requests' },
      { id: 'd2', ic: 'list', t: 'Priya Nair submitted chapters 11 and 12 of Signed to the Don', at: 'Nov 28', to: '#/d/review/don/chapters' },
      { id: 'd3', ic: 'alert', t: 'Winter at Harrow Hall is 5 days late', at: 'Today', to: '#/d/book/hall' },
      { id: 'd4', ic: 'users', t: 'Hannah Cole requested Off the Ice, On Her Side', at: 'Nov 27', to: '#/d/requests' },
      { id: 'd5', ic: 'pen', t: 'Priya Nair resubmitted the general outline of The Silver Moon Returns', at: 'Nov 27', to: '#/d/review/moon/outline' },
      { id: 'd6', ic: 'list', t: 'Dele Adeyemi submitted chapters 20 to 24', at: 'Nov 25', to: '#/d/review/prince/chapters', read: 1 },
      { id: 'd7', ic: 'download', t: 'New draft of My Husband Owns the Rain from WordArchitect', at: 'Nov 22', to: '#/d/lib/rain', read: 1 },
    ],
  },
  paid: {},
  newBook: true, merged: false,
  versions: { rain: [{ id: 'v3', label: 'Current', who: 'Claire Hobbs', at: 'Nov 28, 18:20' }, { id: 'v2', label: 'Before merge', who: 'WordArchitect', at: 'Nov 22, 09:00' }, { id: 'v1', label: 'First draft', who: 'WordArchitect', at: 'Nov 10, 14:00' }] },
  readEdits: {},
});

const LIB = [
  { id: 'rain', t: 'My Husband Owns the Rain', pal: 2, by: 'Dele Adeyemi', total: 62, done: 34, banner: true,
    blurb: 'Seraphine Cole sells umbrellas in a city that never stops raining. Her new husband says he cannot afford a wedding. He just happens to own the weather service, the harbour and, as she learns on the third night, the sky over her shop.',
    chs: ['The Umbrella Clause', 'A Husband in Rented Shoes', 'The Harbour Light', 'Dry Goods', 'What the Forecast Did Not Say', 'Seventeen Floors Down', 'The Wrong Kind of Quiet', 'Storm Season', 'A Receipt for a Kiss', 'The Man Behind the Barometer', 'Low Pressure', 'What She Kept in the Drawer'],
    pool: ['Seraphine had sold four thousand umbrellas in eleven years and had never once owned one that worked. It was the kind of joke the city told on itself, and she had stopped laughing around the second flood.', 'The man at the registry counter wore a borrowed tie and held his pen as if it might be taken from him. "Husband," the clerk said, and he nodded, as though the word were a coat he had been asked to try on.', 'Rain drummed the shop roof the way it always did, a patient, unhurried knocking. Somewhere under it, she thought she could hear him counting the seconds between each drop.', '"You could have told me," she said. He looked at the window, then at her hands, then at the little brass barometer on the shelf that had been wrong for years and was, tonight, exactly right.', 'There are lies that are kindnesses and lies that are doors. Seraphine stood in the hall with the key in her palm and could not tell, yet, which kind this was.', 'By morning the rain had stopped. Nobody in the city quite trusted it, and neither, she noticed, did he.'] },
  { id: 'cedar', t: 'Second Chance at Cedar Point', pal: 4, by: 'Hannah Cole', total: 48, done: 48, banner: false,
    blurb: 'Two seasons ago, Mika Tanaka left the best job of her life rather than lie for a team. Now the same team has hired her back to fix its worst goalie, a man who has never forgiven the one who left.',
    chs: ['Ice Bath Etiquette', 'The Physio Rule', 'Away Game', 'One Bed at the Motor Lodge', 'The Knee Nobody Mentions', 'Overtime', 'What the Coach Heard', 'The Locker Room Vote', 'Cold Open', 'Thaw', 'Playoff Eve', 'Cedar Point'],
    pool: ['The Cedar Point arena smelled the way it always had, of cold metal, floor wax and the faint sweetness of someone else\'s energy drink. Mika had imagined this walk a hundred times. In none of them was she carrying her own box.', '"You are late," Cole said, without looking up from the ice. "And you are standing in my crease." She stepped back exactly one pace, which he seemed to find more annoying than an argument.', 'There is a particular silence that falls when twenty men realise the new physio has just told their captain no. It lasted about three seconds. It was the best three seconds of her week.', 'He winced when he thought she wasn\'t watching, a small flinch at the bottom of every dive. She wrote it on her hand in biro, and washed it off before anyone could ask.', 'Coach Brennan\'s daughter was not, technically, Mika\'s problem. Unfortunately, Mika was starting to suspect that her problem was technically everything else.', 'The buzzer went and the whole building held its breath, and for once Cole did not look for the exit. He looked for her.'] },
  { id: 'harrow', t: 'Winter at Harrow Hall', pal: 6, by: 'Sofia Marchetti', total: 54, done: 21, banner: false,
    blurb: 'Governess Adela Finch arrives at Harrow Hall in the first snow, to teach a boy who does not speak and serve a master who will not be seen. The house keeps its own calendar, and every door she is told to leave shut is open by morning.',
    chs: ['The First Snow', 'A Boy Who Does Not Speak', 'The Locked East Wing', 'Dinner for One', 'What the Clocks Say', 'A Letter Not Sent', 'The Gardener\'s Warning', 'Candlelight', 'Thaw at Harrow', 'The Portrait Gallery', 'Midwinter', 'The Third Key'],
    pool: ['Snow had been falling since Carlisle, soft and endless, and by the time the carriage turned between the gateposts of Harrow Hall Adela could no longer have said which way was south.', 'The housekeeper looked her over once and, it seemed, found nothing to object to, which was somehow more unsettling than disapproval. "The master does not take callers," she said. "Nor does he take governesses, as a rule."', 'The boy sat at the schoolroom window and drew the same house, over and over, each time with one more window lit.', 'At midnight the east wing clock struck thirteen. Adela counted it twice, then went back to bed and did not sleep.', 'Letters went out from Harrow on Tuesdays and never came back. She wrote one anyway, and kept it in her sleeve like a stone.', 'It was only on the fourth morning that she noticed the footprints in the snow led up to the house, and not away.'] },
];

