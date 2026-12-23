// Findings bank. Written by Claude, not copied from a clinical source: review before relying on it.
//
// Each row: [slug, finding, why, score it is easily confused with]
// {P} becomes "The patient" or "The baby"; {p} is the lowercase form.
// Slugs must stay unique and stable within their group, because statistics refer to them.
// A finding must describe only its own component, so any combination reads consistently.

const EYE = {
  4: [
    ['watching', '{P} is already looking around as you walk up.', 'The eyes were open before anyone spoke or touched.', 3],
    ['tracks', "{P}'s eyes are open and follow you as you set down your bag.", 'No stimulus was needed.', 3],
    ['blinking', "{P}'s eyes are open and blinking, but the gaze is blank and fixed on nothing.", 'Eye opening measures arousal, not awareness. A blank stare still counts as spontaneous.', 3],
    ['on-off', "{P}'s eyes open and close on their own while you stand quietly nearby.", 'They open without any stimulus, even if not constantly.', 3],
  ],
  3: [
    ['greeting', "{P}'s eyes are closed. They open when you say hello.", 'Speech was the stimulus. No touch or pressure was needed.', 4],
    ['shout', "{P}'s eyes stay closed at a normal speaking voice, then open when you shout.", 'A raised voice is still sound.', 2],
    ['door', "{P}'s eyes are closed until something heavy drops loudly nearby, then they open.", 'Any sound counts, not only speech.', 4],
    ['drifts', "{P}'s eyes open when you speak, then drift shut each time you stop.", 'They need sound to open again, so this is not spontaneous.', 4],
  ],
  2: [
    ['nail', "{P}'s eyes stay closed when you shout. They open when you press on a fingernail.", 'Sound failed and pressure worked.', 3],
    ['trapezius', "{P}'s eyes do not open to loud speech. They open during a trapezius squeeze.", 'Pressure was needed.', 3],
    ['brief', "{P}'s eyes ignore your voice, flick open for a second with nail bed pressure, then close.", 'Brief opening still counts, and it took pressure.', 1],
    ['repeat', "You call out loudly twice and {p}'s eyes stay shut. Pressing a nail bed opens them.", 'Score the stimulus that worked, not the first one tried.', 3],
  ],
  1: [
    ['nothing', "{P}'s eyes stay closed to shouting, nail bed pressure and a trapezius squeeze.", 'Sound and pressure were both tried, with no opening.', 2],
    ['held', "{P}'s eyes do not open to sound or pressure. When you lift the lids to check pupils, they fall shut.", 'You opening the lids does not count.', 2],
    ['grimace', "{P}'s eyes stay tightly shut through shouting and nail bed pressure, though the face grimaces.", 'A grimace is not eye opening.', 2],
    ['no-change', "{P}'s eyes are closed, with no swelling. Loud sound and firm pressure do not open them.", 'Nothing prevents opening, so this is a true 1 and not NT.', 2],
  ],
};

// Same eye findings, but without a trapezius squeeze, which the infant motor findings avoid too.
const reword = (rows, slug, text) => rows.map((row) => (row[0] === slug ? [slug, text, ...row.slice(2)] : row));
const INFANT_EYE = {
  ...EYE,
  2: reword(EYE[2], 'trapezius', "{P}'s eyes do not open to loud speech. They open with firm toe pressure."), // slug kept for saved statistics
  1: reword(EYE[1], 'nothing', "{P}'s eyes stay closed to shouting, nail bed pressure and firm toe pressure."),
};

const ADULT_VERBAL = {
  5: [
    ['all-three', '{P} correctly tells you their name, where they are and the month.', 'Person, place and time are all correct.', 4],
    ['slow', '{P} answers slowly, but gets name, location and month right.', 'Slow but correct answers are still oriented.', 4],
    ['slurred', "{P}'s speech is slurred but understandable. Name, place and month are all correct.", 'This scores content, not clear pronunciation.', 4],
    ['upset', '{P} is irritable and swears at you, but correctly gives name, place and month.', 'Rudeness is not disorientation.', 3],
  ],
  4: [
    ['wrong-year', '{P} talks in full sentences and knows their name, but gives the wrong year.', 'Conversation is possible, but an orientation answer is wrong.', 5],
    ['wrong-place', '{P} chats with you but insists you are both at a train station. You are not.', 'Sentences make sense, but place is wrong.', 5],
    ['repeats', '{P} speaks in sentences, asks "what happened?" every minute, and cannot tell you the month.', 'Conversational but not oriented to time.', 5],
    ['wrong-person', '{P} calls you by a relative\'s name, talks about dinner plans, and cannot say where they are.', 'Coherent sentences with disorientation are confused, not just words.', 3],
  ],
  3: [
    ['random', 'Asked what happened, {p} says "blue... Tuesday... no."', 'Real words, but no conversation.', 4],
    ['cursing', '{P} shouts single swear words at random and does not answer any question.', 'Recognizable words without sentences or exchange.', 4],
    ['one-word', '{P} answers every question, whatever it is, with "water."', 'An understandable word, not a conversation.', 4],
    ['name-only', '{P} calls out "Mom" now and then, with no reply to your questions.', 'A clear word is more than a sound.', 2],
  ],
  2: [
    ['moan', '{P} moans, but you cannot make out any words.', 'Sound without words.', 3],
    ['groan-pressure', '{P} is silent until you apply pressure, then groans.', 'A groan to pressure is still a sound.', 1],
    ['mumble', '{P} makes low mumbling noises. None of it forms a word.', 'If no word can be recognized, score sounds.', 3],
    ['grunt', '{P} grunts each time you ask a question.', 'Timing it to your question does not make it a word.', 3],
  ],
  1: [
    ['silent', '{P} makes no sound to questions, shouting or pressure.', 'Nothing blocks speech, and there is no response.', 2],
    ['breath', '{P} is silent apart from breathing, even with firm pressure. The airway is clear and there is no tube.', 'Breathing noise is not a verbal response, and nothing makes it untestable.', 2],
    ['mouth', '{P} moves their lips slightly, but no sound comes out with questions or pressure.', 'Lip movement without sound does not count.', 2],
    ['no-tube', '{P} has no airway device and gives no voice response of any kind.', 'With nothing preventing speech, this is 1 and not NT.', 2],
  ],
};

const ADULT_MOTOR = {
  6: [
    ['two-fingers', 'Asked to hold up two fingers, {p} does it.', 'A specific command was followed.', 5],
    ['squeeze-release', '{P} squeezes your hand when told, and lets go when told.', 'Releasing on command shows this is not just a grasp reflex.', 5],
    ['one-side', "{P}'s left arm and leg do not move. The right hand gives a thumbs up when asked.", 'Score the best response. One side obeying is a 6.', 1],
    ['tongue', '{P} sticks out their tongue when you ask.', 'Any clear command counts, not only limb movement.', 5],
  ],
  5: [
    ['trap-reach', '{P} follows no commands. With a trapezius squeeze, a hand comes up and pushes yours away.', 'The hand reached above the clavicle to the stimulus.', 4],
    ['brow-reach', '{P} follows no commands. With pressure at the brow, a hand comes up to the forehead.', 'Reaching the site of a head stimulus is localizing.', 4],
    ['cross', '{P} follows no commands. When you squeeze the left trapezius, the right hand crosses over to grab your fingers.', 'Purposeful reaching to the source is localizing.', 4],
    ['mixed', '{P} follows no commands. With a trapezius squeeze, the left arm only bends, but the right hand reaches your hand at the shoulder.', 'Score the best side.', 4],
  ],
  4: [
    ['pull-away', '{P} follows no commands. With nail bed pressure, the arm quickly pulls away. With a trapezius squeeze, the elbow bends but the hand never reaches your hand.', 'Quick bending without reaching the stimulus is normal flexion.', 5],
    ['rapid-bend', '{P} follows no commands. A trapezius squeeze makes the elbow bend rapidly, with the arm moving away from the body.', 'Rapid, variable bending is normal flexion. Abnormal flexion is slow and stereotyped.', 3],
    ['grasp', '{P} grips your fingers but never lets go when told. A trapezius squeeze makes the arm bend quickly, well short of your hand.', 'A grip without release can be a reflex, so it is not obeying.', 6],
    ['mixed', '{P} follows no commands. With nail bed pressure, the right arm straightens stiffly, but the left arm quickly pulls away. Neither hand reaches a trapezius squeeze.', 'Score the best side.', 2],
  ],
  3: [
    ['slow-chest', "With pressure, {p}'s arms bend slowly across the chest, with clenched fists and stiff, straight legs.", 'Slow, stereotyped bending across the chest is abnormal flexion.', 4],
    ['wrists', "With a trapezius squeeze, {p}'s elbows and wrists curl slowly inward to the chest with the thumbs clenched.", 'Arms moving to the core are flexion, not extension.', 2],
    ['same-way', "Each time you apply pressure, {p}'s forearm rotates and the arm draws slowly over the chest in the same way.", 'A fixed, repeated pattern separates this from withdrawal.', 4],
    ['mixed', "With pressure, {p}'s left arm straightens stiffly while the right arm curls slowly onto the chest.", 'Score the best side.', 2],
  ],
  2: [
    ['straighten', "With pressure, {p}'s arms straighten stiffly at the elbows and turn inward.", 'Straightening at the elbow is extension.', 3],
    ['wrists-out', "With a trapezius squeeze, {p}'s arms stiffen at the sides with the palms turned outward.", 'The arms extend away from the core.', 3],
    ['rigid', "Nail bed pressure makes {p}'s elbows lock straight and the legs stiffen.", 'The legs extend in both kinds of posturing, so look at the arms.', 3],
    ['one-arm', "With pressure, {p}'s right arm does nothing and the left arm straightens stiffly at the elbow.", 'Score the best side.', 1],
  ],
  1: [
    ['limp', "{P}'s arms and legs stay limp with nail bed pressure and a trapezius squeeze.", 'No movement to an adequate stimulus.', 2],
    ['still', '{P} does not move any limb to commands or firm pressure at several sites.', 'Several sites were tried, with no response.', 2],
    ['drop', "{P}'s lifted arm drops straight back down. Pressure on both sides causes no movement.", 'Falling with gravity is not a response.', 2],
    ['no-drugs', '{P} has had no paralytic drugs, and no limb moves with firm pressure.', 'Nothing prevents testing, so this is 1 and not NT.', 2],
  ],
};

const INFANT_VERBAL = {
  5: [
    ['coo', '{P} coos when a parent leans in.', 'Cooing is normal vocalizing for this age.', 4],
    ['babble', '{P} babbles "ba-ba-ba" while being held.', 'Babbling is the infant equivalent of oriented speech.', 4],
    ['happy', '{P} makes cheerful gurgling and babbling noises.', 'Normal, content vocalizing.', 4],
    ['settles', '{P} fusses for a moment, then settles and goes back to babbling.', 'Score the best response, which is babbling.', 4],
  ],
  4: [
    ['constant', '{P} cries irritably without being touched, and a parent cannot console them.', 'Irritable crying without a painful stimulus.', 3],
    ['fussy', '{P} is fussy and keeps crying while simply being held.', 'The crying does not depend on pain.', 3],
    ['no-coo', '{P} cries on and off by themselves. The parent says there has been no usual babbling.', 'Irritable crying has replaced normal vocalizing.', 5],
    ['restless', '{P} gives an irritable cry whenever anyone comes near, before being touched.', 'No pain was needed.', 3],
  ],
  3: [
    ['nail', '{P} is quiet until you press on a nail bed, then cries.', 'Crying only with pain.', 4],
    ['stops', '{P} cries with nail bed pressure and goes silent when you stop.', 'The cry depends on the painful stimulus.', 4],
    ['pinch', '{P} makes no sound with handling, but cries out with firm pressure.', 'Touch did not cause it. Pain did.', 4],
    ['weak', '{P} is silent until firm pressure, then gives a weak but definite cry.', 'A weak cry is still a cry, not a moan.', 2],
  ],
  2: [
    ['moan', '{P} is silent until you press on a nail bed, then moans.', 'A moan to pain, without a cry.', 3],
    ['low', '{P} gives a low moan with firm pressure, but never cries.', 'A moan scores below a cry.', 3],
    ['short', '{P} makes one short moan each time you apply pressure, and is otherwise silent.', 'There is a sound to pain, so it is not 1.', 1],
    ['repeat', '{P} is quiet with handling. Pressure on either side brings only a faint moan.', 'Faint sound still counts, but it is not a cry.', 3],
  ],
  1: [
    ['silent', '{P} makes no sound with handling or firm pressure.', 'No vocal response to pain.', 2],
    ['face', "{P}'s face scrunches with pressure, but no sound comes out.", 'A facial movement is not a vocal response.', 2],
    ['clear', '{P} has a clear airway and no tube, and stays silent with firm pressure.', 'Nothing prevents a cry, so this is 1 and not NT.', 2],
    ['breath', 'You hear only breathing from {p}, even with firm pressure.', 'Breathing noise is not a vocal response.', 2],
  ],
};

const INFANT_MOTOR = {
  6: [
    ['reach', '{P} reaches for your stethoscope.', 'Purposeful movement without prompting.', 5],
    ['kick', '{P} kicks and waves both arms normally, and grabs at a blanket.', 'Normal spontaneous movement.', 5],
    ['toy', '{P} grabs a toy and brings it to the mouth.', 'Purposeful movement is the infant equivalent of obeying commands.', 5],
    ['one-side', "{P}'s right arm is still, but the left hand reaches for a parent's face.", 'Score the best side.', 1],
  ],
  5: [
    ['foot', '{P} makes no purposeful movements unprompted, but pulls a foot away when you lightly touch it.', 'Light touch was enough. Pain was not needed.', 4],
    ['hand', '{P} lies still, then draws a hand back when you gently stroke it.', 'Withdrawing to touch, not pain.', 4],
    ['cuff', '{P} lies still, but pulls the arm away as you lightly place the cuff on it.', 'Light contact caused the withdrawal.', 6],
    ['sock', '{P} lies still, then pulls the leg back as you gently slide off a sock.', 'The movement came only with touch, so it is not spontaneous.', 6],
  ],
  4: [
    ['nail', '{P} does not react to light touch, but quickly pulls the hand away from nail bed pressure.', 'Pain was needed for withdrawal.', 5],
    ['foot', '{P} ignores a light stroke on the foot, but quickly pulls the leg back with firm toe pressure.', 'Withdrawal to pain only.', 5],
    ['quick', 'Light touch does nothing. With firm pressure, {p} quickly bends the arm up and away.', 'Quick movement away is withdrawal. Posturing is slow and stereotyped.', 3],
    ['mixed', "With firm pressure, {p}'s left arm straightens stiffly, but the right arm quickly pulls away. Light touch does nothing.", 'Score the best side.', 2],
  ],
  3: [
    ['curl', "With firm pressure, {p}'s arms curl slowly and stiffly onto the chest while the legs straighten.", 'Slow, stereotyped bending is abnormal flexion.', 4],
    ['fists', "Each time you apply pressure, {p}'s arms draw in to the chest with clenched fists and stiff legs.", 'The fixed pattern separates this from withdrawal.', 4],
    ['wrists', "With pressure, {p}'s elbows and wrists bend slowly inward and stay rigid.", 'Arms bending to the core are flexion, not extension.', 2],
    ['mixed', "With pressure, {p}'s left arm straightens stiffly and the right arm curls slowly onto the chest.", 'Score the best side.', 2],
  ],
  2: [
    ['straight', "With firm pressure, {p}'s arms straighten stiffly and turn inward.", 'Straightening at the elbow is extension.', 3],
    ['sides', "Pressure makes {p}'s arms lock straight at the sides, with stiff legs.", 'The arms extend away from the core.', 3],
    ['rigid', "Each time you apply pressure, {p}'s elbows extend and the whole body stiffens.", 'The elbows straighten, so this is not flexion.', 3],
    ['one-arm', "With pressure, {p}'s right arm does nothing and the left arm straightens stiffly.", 'Score the best side.', 1],
  ],
  1: [
    ['limp', "{P}'s arms and legs are limp, with no movement to touch or firm pressure.", 'No response to an adequate stimulus.', 2],
    ['drop', "{P}'s lifted arm falls back down, and firm pressure causes no movement.", 'Falling with gravity is not a response.', 2],
    ['sites', '{P} does not move any limb with firm pressure on either hand or foot.', 'Several sites were tried, with no response.', 2],
    ['no-drugs', '{P} has had no paralytic drugs, and no limb moves with firm pressure.', 'Nothing prevents testing, so this is 1 and not NT.', 2],
  ],
};

const expand = (scale, component, group) => Object.entries(group).flatMap(([score, rows]) =>
  rows.map(([slug, text, why, confusedWith]) => ({
    id: `${scale}-${component}${score}-${slug}`,
    scale, component, score: Number(score), text, why, confusedWith,
  })));

export const FINDINGS = [
  ...expand('adult', 'E', EYE),
  ...expand('adult', 'V', ADULT_VERBAL),
  ...expand('adult', 'M', ADULT_MOTOR),
  ...expand('infant', 'E', INFANT_EYE),
  ...expand('infant', 'V', INFANT_VERBAL),
  ...expand('infant', 'M', INFANT_MOTOR),
];

// Reasons a component cannot be tested. `setting` limits which call descriptions fit.
// `excludes` lists findings that do not make sense alongside the cause.
export const NT_CAUSES = [
  {
    id: 'nt-swollen', components: ['E'], setting: 'trauma',
    text: "Swelling has forced both of {p}'s eyes completely shut.",
    why: 'The eyes cannot open whatever the level of consciousness, so a 1 would be misleading.',
  },
  {
    id: 'nt-bandaged', components: ['E'], setting: 'transfer',
    text: "Both of {p}'s eyes are covered by surgical dressings that must stay in place.",
    why: 'Eye opening cannot be seen, so it cannot be scored.',
  },
  {
    id: 'nt-intubated', components: ['V'], setting: 'transfer',
    excludes: ['adult-M6-tongue', 'infant-M6-toy'],
    text: '{P} has an endotracheal tube in place.',
    why: 'The tube prevents speech. Eye and motor can still be tested.',
  },
  {
    id: 'nt-trach', components: ['V'], setting: 'transfer',
    text: '{P} has a tracheostomy with no speaking valve and cannot make vocal sounds.',
    why: 'The tracheostomy prevents voice. Eye and motor can still be tested.',
  },
  {
    id: 'nt-paralytic', components: ['E', 'V', 'M'], setting: 'transfer',
    text: '{P} is intubated, and the sending nurse says a paralytic drug was given minutes ago and is still working.',
    why: 'A paralytic blocks all voluntary movement, including the eyelids, so no component can be tested.',
  },
];
