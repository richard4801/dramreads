/* Sample data for the prototype. Nothing here talks to a server. */
const TODAY = new Date('2026-11-29T09:00:00');
const SEED_VERSION = 4;
const ME = { id: 'priya', name: 'Priya Nair', email: 'priya.nair@mailbox.test', ini: 'PN' };
const EDITOR = { name: 'Claire Hobbs', ini: 'CH' };

const OUTLINERS = [
  { id: 'priya', name: 'Priya Nair', ini: 'PN', c: 'c1', rate: 2.5, appr: 91, active: 'The Silver Moon Returns', month: 14, chapters: 76, joined: 'Mar 2026', late: 0, bio: 'Werewolf, billionaire and contract-marriage specialist. Writes tight outlines with strong chapter hooks.' },
  { id: 'tomas', name: 'Tomás Vega', ini: 'TV', c: 'c2', rate: 3.0, appr: 96, active: 'No active book', month: 38, chapters: 212, joined: 'Jan 2026', late: 0, bio: 'Fast, clean outliner. Strong on slow-burn pacing and family drama.' },
  { id: 'hannah', name: 'Hannah Cole', ini: 'HC', c: 'c3', rate: 1.75, appr: 88, active: 'No active book', month: 31, chapters: 140, joined: 'Apr 2026', late: 1, bio: 'Sports romance and campus. Needs a nudge on deadlines, great on banter.' },
  { id: 'dele', name: 'Dele Adeyemi', ini: 'DA', c: 'c4', rate: 4.0, appr: 97, active: 'The Prince\'s Substitute Bride', month: 29, chapters: 188, joined: 'Dec 2025', late: 0, bio: 'Our most senior outliner. Reliable on royal and arranged-marriage plots.' },
  { id: 'sofia', name: 'Sofia Marchetti', ini: 'SM', c: 'c5', rate: 2.0, appr: 82, active: 'Winter at Harrow Hall', month: 12, chapters: 64, joined: 'Jun 2026', late: 1, bio: 'Gothic and period romance. Lovely prose, often runs late.' },
  { id: 'jun', name: 'Jun Park', ini: 'JP', c: 'c1', rate: 0.5, appr: 100, active: 'Reborn the Week Before the Wedding', month: 9, chapters: 18, joined: 'Oct 2026', late: 0, bio: 'New this autumn. Starter rate, perfect approval record so far.' },
];

const BRIEFS = [
  { id: 'farmer', t: "My farmer husband is the city's richest man", theme: 'She married a man with muddy boots. He owns the skyline.', tropes: ['Hidden identity', 'Contract marriage', 'Slow burn'], lead: 'Female lead', len: 60, status: 'open', pal: 0, days: 30, min: 1500,
    premise: "Lin Wei is sold into a quiet marriage with a farmer from the edge of town to clear her family's debt. He grows rice, mends fences and never raises his voice. What she doesn't know is that the same man quietly bought every building her old employer rents, and he is waiting for her to ask the right question.",
    free: ['Why is he hiding as a farmer? Choose a reason that makes him sympathetic, not controlling.', 'Who is the rival who recognises him first, and what do they want?', 'Where does Lin Wei draw her own line, and what does it cost her?'],
    trends: ['Cosy-to-corporate reveal arcs', 'Female lead keeps her own career', 'Small-town warmth against city cruelty'] },
  { id: 'bastard', t: 'I married the bastard son on purpose', theme: 'Transmigrated into the wrong bride, and chose to stay.', tropes: ['Transmigration', 'Billionaire', 'Bride and husband swap'], lead: 'Female lead', len: 80, status: 'open', pal: 1, days: 30, min: 1800,
    premise: "Nora wakes up inside a novel as the sister who was supposed to marry the heir. The family swaps her for the disinherited bastard son at the altar. She knows how the book ends: he takes everything back. She decides to stay on purpose.",
    free: ['How much of the original novel does Nora remember, and what has already changed?', 'What does the bastard son want that is bigger than revenge?', 'Which secondary character is the first to notice she is not who she was?'],
    trends: ['Meta-knowledge heroines', 'Competent, funny female leads', 'Swap-the-fiance setups'] },
  { id: 'sports', t: 'Off the Ice, On Her Side', theme: 'The goalie who never loses has one rule: never date the coach\'s daughter.', tropes: ['Sports romance', 'Forbidden', 'Rivals to lovers'], lead: 'Dual lead', len: 48, status: 'open', pal: 2, days: 21, min: 1200,
    premise: "Mika is the new team physio. Cole is the goalie everyone blames for last season. Their first meeting is a shouting match in an ice bath. Every away game puts them in a smaller hotel corridor.",
    free: ['What is the injury Cole is hiding?', 'How does the coach find out, and who tells him?', 'What does Mika give up to stay?'],
    trends: ['Banter-forward pacing', 'Found-family locker rooms', 'Spicy-adjacent, closed door'] },
  { id: 'rebirth', t: 'Reborn the Week Before the Wedding', theme: 'She remembers every betrayal. She has seven days to rewrite them.', tropes: ['Rebirth', 'Revenge', 'Second chance'], lead: 'Female lead', len: 70, status: 'claimed', by: 'jun', pal: 3, days: 30, min: 1500,
    premise: "Seven days before her wedding, Ivy wakes with ten years of memories from a life that ended badly. Her fiance, her sister and her mother all have parts to play.",
    free: ['Which betrayal does she undo first?', 'Who in her old life was kind, and does she dare trust them now?', 'What does revenge cost her?'],
    trends: ['Short fuse, long game', 'Quietly competent heroine'] },
  { id: 'mafia', t: 'Signed to the Don', theme: 'A contract wife, a ninety-day clause, and a man who never reads the fine print.', tropes: ['Mafia', 'Contract marriage', 'Enemies to lovers'], lead: 'Dual lead', len: 60, status: 'progress', by: 'priya', pal: 5, book: 'B', days: 45, min: 1500,
    premise: "Gia is a corporate lawyer who drafts the one contract the Moretti family cannot refuse: ninety days of marriage in exchange for her brother's freedom.",
    free: ['What is the clause only Gia knows about?', 'Who inside the family wants the marriage to fail?'],
    trends: ['Lawyer heroines', 'Morally grey heroes with rules'] },
  { id: 'wolf', t: 'The Silver Moon Returns', theme: 'She sealed her wolf for love. He sealed her out.', tropes: ['Werewolf', 'Billionaire', 'Secret baby'], lead: 'Female lead', len: 90, status: 'progress', by: 'priya', pal: 6, book: 'A', days: 45, min: 1500,
    premise: "Elysia gives up her royal wolf core to live as a human beside Lucas Lachlan, only to be thrown out in the rain on the same night. A hidden Alpha has been watching over her for twelve years.",
    free: ['How does the ritual change her, physically and emotionally?', 'What does Alexander owe her, exactly, and does she ever learn it?', 'Where does Lucas become sympathetic, if anywhere?'],
    trends: ['Werewolf royalty', 'Secret baby with a found father', 'Redemption through sacrifice'] },
  { id: 'prince', t: "The Prince's Substitute Bride", theme: 'Her twin ran. She walked down the aisle instead.', tropes: ['Royal', 'Substitute bride', 'Arranged marriage'], lead: 'Female lead', len: 64, status: 'progress', by: 'dele', pal: 7, days: 30, min: 1500, premise: 'A palace wedding, the wrong twin and a crown prince who noticed at once.', free: [], trends: [] },
  { id: 'ceo', t: 'The CEO Who Forgot Her Name', theme: 'Amnesia, an office, and a ring he does not remember buying.', tropes: ['Amnesia', 'CEO', 'Second chance'], lead: 'Dual lead', len: 50, status: 'draft', pal: 4, days: 30, min: 1200, premise: 'Draft in progress.', free: [], trends: [] },
];
const BRIEF = id => S.briefs.find(b => b.id === id);
const OUT = id => OUTLINERS.find(o => o.id === id);

const SEC = [
  { id: 'title', n: 'Title' }, { id: 'blurb', n: 'Blurb' }, { id: 'chars', n: 'Characters' }, { id: 'settings', n: 'Settings' },
  { id: 'exposition', n: 'Exposition', plot: 1 }, { id: 'rising', n: 'Rising action', plot: 1 }, { id: 'middle', n: 'Middle', plot: 1 },
  { id: 'climax', n: 'Climax', plot: 1 }, { id: 'falling', n: 'Falling action', plot: 1 }, { id: 'ending', n: 'Ending', plot: 1 },
];
const SUB = { exposition: 'Plot, movement 1 of 6', rising: 'Plot, movement 2 of 6', middle: 'Plot, movement 3 of 6', climax: 'Plot, movement 4 of 6', falling: 'Plot, movement 5 of 6', ending: 'Plot, movement 6 of 6' };
const STATUS = { draft: 'Draft', submitted: 'Submitted', changes: 'Changes requested', approved: 'Approved' };

const ROLES = ['FL', 'ML', 'ML2', 'Villainess', 'Side character'];
const CF = [['appearance', 'Appearance'], ['personality', 'Personality'], ['wound', 'Secret or wound'], ['arc', 'Arc'], ['rel', 'Relationships']];

const BOOKS = {
  A: { id: 'A', brief: 'wolf', pal: 6, title: 'The Silver Moon Returns', stage: 'General outline', due: '2026-12-14' },
  B: { id: 'B', brief: 'mafia', pal: 5, title: 'Signed to the Don', stage: 'Chapter outlines', due: '2026-12-22' },
};

const SEED = () => ({
  v: SEED_VERSION, role: 'owner', claims: { }, declined: {},
  briefs: JSON.parse(JSON.stringify(BRIEFS)),
  reqs: [
    { id: 'r1', brief: 'farmer', by: 'tomas', at: 'Nov 28' },
    { id: 'r2', brief: 'sports', by: 'hannah', at: 'Nov 27' },
  ],
  sec: {
    A: { title: 'approved', blurb: 'approved', chars: 'changes', settings: 'draft', exposition: 'submitted', rising: 'submitted', middle: 'draft', climax: 'draft', falling: 'draft', ending: 'draft' },
    B: { title: 'approved', blurb: 'approved', chars: 'approved', settings: 'approved', exposition: 'approved', rising: 'approved', middle: 'approved', climax: 'approved', falling: 'approved', ending: 'approved' },
  },
  secNote: { A: { chars: 'Valerie needs a wound of her own, not just ambition. Add what she lost, and what Lucas gave her that she cannot get elsewhere. Alexander\'s arc card is thin.' } },
  text: {
    A: {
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
    B: {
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
  },
  chars: {
    A: [
      { name: 'Elysia Vale', role: 'FL', age: '27', appearance: 'Silver-grey eyes that turn pale gold when her wolf stirs. Tall, composed, dresses like armour.', personality: 'Loyal to a fault, then merciless once the loyalty is spent. Dry humour she keeps for the children.', wound: 'Sealed her own nature for a man who never saw her. She believes love means giving things up.', arc: 'Learns that her power is not a debt to be repaid. Ends as Queen Alpha by choice, not duty.', rel: 'Alexander: patient trust turning into love. Lucas: ruin, then peace. Leo, Maya and Kai: the reason she breaks the seal.' },
      { name: 'Alexander Thorne', role: 'ML', age: '34', appearance: 'Dark hair, a surgeon\'s hands, a scar through the left eyebrow he never explains.', personality: 'Calm, patient and utterly ruthless about the people he protects.', wound: 'A childhood debt to a girl who saved his life.', arc: 'Gives up the Alpha title to prove he chooses her.', rel: 'Elysia and the triplets.' },
      { name: 'Lucas Lachlan', role: 'ML2', age: '29', appearance: 'Polished, handsome, always slightly overdressed.', personality: 'Charming in public, cowardly in private.', wound: 'A father who measured him by revenue.', arc: 'Falls, then gives the one honest thing he has: his life, and his rights over the children.', rel: 'Valerie (accomplice), Elysia (the one he threw away).' },
      { name: 'Valerie Miller', role: 'Villainess', age: '28', appearance: 'Sleek, immaculate, a smile that arrives a second late.', personality: 'Strategic, envious, convinced she is the practical one.', wound: '', arc: '', rel: 'Elysia (former best friend), Lucas.' },
    ],
    B: [
      { name: 'Gia Rossi', role: 'FL', age: '29', appearance: 'Sharp bob, sharper suits.', personality: 'Precise, funny when cornered.', wound: 'Her brother is all the family she has.', arc: 'From contract to chosen partner.', rel: 'Dante, her brother Nico.' },
      { name: 'Dante Moretti', role: 'ML', age: '35', appearance: 'Quiet, broad-shouldered, wears gloves indoors.', personality: 'Reads people, never contracts.', wound: 'His father\'s lessons.', arc: 'Learns to be read.', rel: 'Gia, his uncle Enzo.' },
    ],
  },
  comments: [
    { id: 'c1', book: 'A', sec: 'exposition', p: 0, s: 66, e: 175, quote: 'willingly performs an ancient ritual to seal away her royal wolf core', thread: [{ by: 'Claire Hobbs', role: 'e', t: 'Show the cost on the page. The reader needs to feel what she gave up before Lucas takes everything else.', at: 'Nov 27' }, { by: 'Priya Nair', role: 'o', t: 'Agreed, I will add a beat of the ritual itself.', at: 'Nov 28' }], resolved: false },
    { id: 'c2', book: 'A', sec: 'rising', p: 1, s: 52, e: 110, quote: 'a private check by Alexander\'s trusted pack doctor', thread: [{ by: 'Claire Hobbs', role: 'e', t: 'Why does he test that night? Give him a reason, or the reader will think he knows.', at: 'Nov 27' }], resolved: false },
  ],
  chap: {
    B: Array.from({ length: 18 }, (_, i) => ({ n: i + 1, status: i < 9 ? 'approved' : i === 9 ? 'changes' : i < 12 ? 'submitted' : i < 15 ? 'draft' : 'empty' })),
  },
  chapNote: { B: { 10: 'Beat 3 reads as a repeat of chapter 8. Move the confrontation to the end and open with Gia alone in the elevator.' } },
  chapText: {},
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
  },
  /* o: what Priya has not read; the rest: what the editor has not read, per outliner */
  unread: { o: 2, priya: 0, tomas: 1, sofia: 0, dele: 0 },
  notes: {
    w: [
      { id: 'w1', ic: 'flag', t: 'Claire asked for changes to Characters', at: '2h ago', to: '#/w/outline/A' },
      { id: 'w2', ic: 'comment', t: 'New comment on Rising action', at: 'Yesterday', to: '#/w/outline/A' },
      { id: 'w3', ic: 'clock', t: 'The Silver Moon Returns is due in 15 days', at: 'Today', to: '#/w/outline/A' },
      { id: 'w4', ic: 'check', t: 'Title and Blurb were approved', at: 'Nov 27', to: '#/w/outline/A', read: 1 },
      { id: 'w5', ic: 'brief', t: 'New brief posted: Off the Ice, On Her Side', at: 'Nov 27', to: '#/w/brief/sports', read: 1 },
      { id: 'w6', ic: 'wallet', t: 'Payday soon: $35.00 pays 25 to 30 December', at: 'Nov 25', to: '#/w/pay', read: 1 },
      { id: 'w7', ic: 'wallet', t: 'Your rate is now $2.50 per chapter outline', at: 'Nov 24', to: '#/w/pay', read: 1 },
      { id: 'w8', ic: 'check', t: 'Chapters 1 to 9 of Signed to the Don approved', at: 'Nov 23', to: '#/w/chapters/B', read: 1 },
      { id: 'w9', ic: 'info', t: 'Reborn the Week Before the Wedding went to another outliner', at: 'Nov 20', to: '#/w/home', read: 1 },
    ],
    d: [
      { id: 'd1', ic: 'users', t: 'Tomás Vega requested My farmer husband is the city\'s richest man', at: 'Nov 28', to: '#/d/briefs?tab=claims' },
      { id: 'd2', ic: 'list', t: 'Priya Nair submitted chapters 11 and 12', at: 'Nov 28', to: '#/d/review/B?tab=chapters' },
      { id: 'd3', ic: 'alert', t: 'Winter at Harrow Hall is 5 days late', at: 'Today', to: '#/d/outliner/sofia' },
      { id: 'd4', ic: 'users', t: 'Hannah Cole requested Off the Ice, On Her Side', at: 'Nov 27', to: '#/d/briefs?tab=claims' },
      { id: 'd5', ic: 'pen', t: 'Priya Nair submitted Exposition and Rising action', at: 'Nov 27', to: '#/d/review/A' },
      { id: 'd6', ic: 'comment', t: 'Priya Nair replied on Exposition', at: 'Nov 28', to: '#/d/review/A', read: 1 },
      { id: 'd7', ic: 'download', t: 'New draft of My Husband Owns the Rain from WordArchitect', at: 'Nov 22', to: '#/d/book/rain', read: 1 },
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
