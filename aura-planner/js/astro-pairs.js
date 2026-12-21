/* Aura — Aspect readings, one for every pair of planets.

   An aspect is an angle between two planets, and what it means depends on WHICH two.
   Venus with Saturn is not Venus with Uranus. Before this file every square in every
   chart read the same sentence, which is what a free chart generator does.

   Forty-five pairs, three tones each:
       blend     the two sit together  (conjunction)
       flow      they help each other  (trine, sextile)
       friction  they pull apart       (square, opposition)

   A pair is keyed in the order the planets appear in ORDER below, so Venus|Saturn is
   looked up whichever way round the aspect was found. A.aspectText falls back to the
   old general wording if a pair is ever missing, so a card is never blank. */
(function () {
  "use strict";
  var A = window.Aura;

  var ORDER = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"];

  /* which tone each aspect takes */
  var TONE = { Conjunction: "blend", Trine: "flow", Sextile: "flow", Square: "friction", Opposition: "friction" };

  A.astroPair = {

    /* ---- Sun ---- */
    "Sun|Moon": {
      blend: "What you want and what you need point the same way, which makes you whole-hearted and hard to divert. The risk is that you rarely stop to question your own reactions.",
      flow: "Your intentions and your instincts agree, so you recover from setbacks quickly. Decisions tend to sit well with you afterwards.",
      friction: "The part of you that pushes forward keeps tiring the part that needs rest. Growth comes from treating both as real rather than picking a side."
    },
    "Sun|Mercury": {
      blend: "You think as you are. Your mind and your sense of self are closely tied, so your opinions feel personal and a different view can land like a challenge.",
      flow: "You explain yourself easily and your words match who you are. Talking or writing something through is a reliable way for you to find clarity.",
      friction: "Your thinking runs ahead of your confidence, or trails behind it. Watch for talking yourself out of things you genuinely want."
    },
    "Sun|Venus": {
      blend: "Warmth is part of your identity. You draw people in without effort, and you would rather charm your way through a problem than fight it.",
      flow: "Being liked and being yourself rarely conflict. You have a natural sense of what makes a room, a room.",
      friction: "You soften yourself to keep the peace and then resent the shape you have taken. Being liked and being honest are both allowed."
    },
    "Sun|Mars": {
      blend: "You are direct, and you would rather act than deliberate. The same heat that gets things started can burn people who were only disagreeing.",
      flow: "Your energy is available when you want it. You start things and finish them without needing to be pushed.",
      friction: "You push hardest exactly when you are least sure, so effort goes into proving rather than doing. Rest is not a retreat."
    },
    "Sun|Jupiter": {
      blend: "You think in possibilities and other people catch it from you. Your scale is generous, which is a gift until it is a promise you cannot keep.",
      flow: "Confidence comes easily and doors open a little wider for you than for others. Luck looks like luck, but it is mostly your willingness to ask.",
      friction: "You overcommit, then scramble. The size of the idea is rarely the problem; the calendar is."
    },
    "Sun|Saturn": {
      blend: "You take yourself seriously, and have since you were young. Competence comes early, enjoyment comes later, and you have to choose it deliberately.",
      flow: "You are reliable without it costing you much. Long projects suit you because you can see past the dull middle.",
      friction: "A voice says it is not good enough yet. It made you capable and it will never be satisfied, so you have to decide when done is done."
    },
    "Sun|Uranus": {
      blend: "You are not built to blend in, and trying makes you restless. Your best work tends to be the thing nobody asked you for.",
      flow: "You can be original without being difficult. You spot the obvious thing everyone else has agreed not to mention.",
      friction: "You break things partly to feel free, including things that were working. Ask what the restlessness is actually about before you upend the week."
    },
    "Sun|Neptune": {
      blend: "You are permeable. You take on the mood of a room, which makes you unusually understanding and makes it hard to find your own edges.",
      flow: "Imagination is close at hand, and you can picture a life before you can explain it. That is a real planning skill, not a daydream.",
      friction: "Who you are gets blurry around other people's wants. Say the plain version out loud, even when the vague one is more comfortable."
    },
    "Sun|Pluto": {
      blend: "You go all in or not at all. There is real force in you, and it is more obvious to other people than it is to you.",
      flow: "You can go deep without being wrecked by it. Change that frightens others reads to you as overdue.",
      friction: "Control becomes the goal when the real feeling is fear. You already have more power here than the situation is giving you credit for."
    },

    /* ---- Moon ---- */
    "Moon|Mercury": {
      blend: "You think out loud and feel in words. Talking is how you work out what is actually bothering you.",
      flow: "You can say how you feel while you are feeling it, which spares you a great deal of trouble.",
      friction: "Feelings arrive before language does, so you either go quiet or say the sharp version. Give yourself the gap."
    },
    "Moon|Venus": {
      blend: "Comfort and beauty are the same need for you. A good room, a good meal and a settled feeling are not separate things.",
      flow: "You are easy company and you know how to make people feel welcome. Affection is uncomplicated for you.",
      friction: "You seek comfort in the exact places that cost you later. Notice the difference between soothing and avoiding."
    },
    "Moon|Mars": {
      blend: "Your feelings have a temper and an engine. You react fast, recover fast, and other people are still catching up.",
      flow: "You act on what you feel instead of sitting in it. Anger tends to clear rather than settle.",
      friction: "Irritation arrives before you know what is wrong. The flare is usually about something older than the thing in front of you."
    },
    "Moon|Jupiter": {
      blend: "You feel generously. Your moods are large and your kindness is real, which makes you the person others come to.",
      flow: "You bounce. Comfort is easy to find and easy to give, and you rarely stay low for long.",
      friction: "You soothe yourself with more — more food, more plans, more reassurance. The appetite is usually a feeling looking for a name."
    },
    "Moon|Saturn": {
      blend: "You learned early to manage your own feelings and not make a fuss. It made you steady, and it made asking for help feel like failure.",
      flow: "Your emotional life has a floor under it. You can be relied on in a crisis, including by yourself.",
      friction: "Needing things feels unsafe, so you minimise and call it being easy-going. Being cared for is a skill, and it can be learned late."
    },
    "Moon|Uranus": {
      blend: "Your moods change without warning and you need a surprising amount of freedom inside closeness. Routine comforts you less than it comforts other people.",
      flow: "You adapt quickly and you are not frightened by change in the people you love.",
      friction: "You pull away just as things get close, then wonder why it feels lonely. The urge to bolt is worth watching rather than obeying."
    },
    "Moon|Neptune": {
      blend: "You absorb what the people around you feel, often before they say it. The gift and the problem are the same: the boundary is thin.",
      flow: "Compassion comes naturally and you are a genuinely good listener. Music, water and quiet restore you.",
      friction: "You take on moods that were never yours and call it empathy. Ask whose feeling this is before you carry it."
    },
    "Moon|Pluto": {
      blend: "You feel things at depth and not briefly. What moves you, moves everything, and you rarely let anyone see the whole of it.",
      flow: "You can sit with heavy feelings without flinching, your own and other people's.",
      friction: "Intensity turns into holding on — to people, to grudges, to the version of events where you were wronged. Letting go is the work, repeatedly."
    },

    /* ---- Mercury ---- */
    "Mercury|Venus": {
      blend: "You say things gracefully. Tact comes easily, and so does smoothing over something that needed to stay rough.",
      flow: "You can be honest and kind in the same sentence, which is rarer than it sounds.",
      friction: "You soften the message until the message is gone. Pleasant is not the same as clear."
    },
    "Mercury|Mars": {
      blend: "You think fast and say it faster. Sharp, funny and occasionally cutting before you meant to be.",
      flow: "Your mind has drive behind it. You argue well and you make decisions without agonising.",
      friction: "You win the exchange and lose the person. The speed is an asset; the last ten percent of it is not."
    },
    "Mercury|Jupiter": {
      blend: "You think big and explain generously. Detail is not your favourite part, and it is usually where the problem turns out to be.",
      flow: "You learn quickly and teach naturally. You can hold the whole shape of a thing in your head.",
      friction: "The plan outruns the facts. Check the boring middle before you promise the ending."
    },
    "Mercury|Saturn": {
      blend: "You think carefully and say less than you know. People mistake the pause for uncertainty when it is precision.",
      flow: "You can concentrate. Long, hard material that defeats other people is simply work to you.",
      friction: "You edit yourself into silence and assume the quiet thought was the wrong one. It usually was not."
    },
    "Mercury|Uranus": {
      blend: "Your mind jumps. The connection nobody else made arrives whole, and the step-by-step explanation has to be reconstructed afterwards.",
      flow: "You are quick, original and genuinely hard to bore. You solve things sideways.",
      friction: "The thoughts arrive faster than you can order them, so good ideas get lost in the scatter. Write them down before you improve them."
    },
    "Mercury|Neptune": {
      blend: "You think in images and atmospheres rather than lists. Beautiful for writing, difficult for arrangements.",
      flow: "You can put words to things most people only feel. Intuition and language work together for you.",
      friction: "Facts blur. Confirm the time, the price and the date in writing, and keep the dreaming for where it belongs."
    },
    "Mercury|Pluto": {
      blend: "You do not do small talk for long. You want the real version, and you can usually tell when you are not getting it.",
      flow: "You research well and see through surfaces. Few people can hide much from you.",
      friction: "The mind circles, digs and will not drop it. Investigating is useful; rehearsing the same thought at 2am is not."
    },

    /* ---- Venus ---- */
    "Venus|Mars": {
      blend: "Wanting and being wanted run together in you. Attraction is strong, direct, and rarely subtle.",
      flow: "Affection and desire point the same way. You pursue what you love without much inner conflict.",
      friction: "What attracts you and what suits you are different things, and you know it while it is happening. The pattern is learnable."
    },
    "Venus|Jupiter": {
      blend: "You are warm, generous and good at enjoying yourself. Moderation is the lesson, not kindness.",
      flow: "You make people feel well treated, and good things tend to find their way back to you.",
      friction: "You overspend — money, affection, promises — in the warmth of the moment. The generosity is genuine; the arithmetic still applies."
    },
    "Venus|Saturn": {
      blend: "You love seriously and for the long run. Lightness takes practice, and loyalty never does.",
      flow: "Your affections are steady and your commitments hold. You build relationships that survive weather.",
      friction: "Love feels conditional on earning it, so you either hold back or over-give. You were not required to be useful to be wanted."
    },
    "Venus|Uranus": {
      blend: "You fall suddenly and you need room inside closeness. Conventional arrangements rarely fit you as given.",
      flow: "You keep relationships alive by keeping them interesting, and you are not threatened by someone else's independence.",
      friction: "The spark fades the moment things become certain, so you create turbulence to feel it again. Steady is not the same as dead."
    },
    "Venus|Neptune": {
      blend: "You love the ideal of the person, vividly and generously. It makes you tender, and it makes disappointment a recurring theme.",
      flow: "You give affection without keeping score, and beauty genuinely moves you.",
      friction: "You fill in the parts you cannot see and then feel betrayed by the real person. Look at the evidence, kindly, early."
    },
    "Venus|Pluto": {
      blend: "You do not love casually. What you want, you want completely, and anything lukewarm bores you quickly.",
      flow: "You can go to the depths with someone and come back. Intimacy does not frighten you.",
      friction: "Closeness slides into gripping, jealousy or testing. The intensity is not the problem; the need for certainty is."
    },

    /* ---- Mars ---- */
    "Mars|Jupiter": {
      blend: "You go large. Energy, confidence and appetite arrive together, and you would rather do too much than too little.",
      flow: "You act on opportunity without hesitating. Courage and timing cooperate.",
      friction: "You start at full size and run out halfway. Scale the first step down; keep the ambition."
    },
    "Mars|Saturn": {
      blend: "Your effort is controlled and sustained. You are the person still working when the fast starters have gone home.",
      flow: "You pace yourself well. Discipline costs you less than it costs most people.",
      friction: "You brake and accelerate at once, so effort feels heavier than it should. Begin before you feel ready; the readiness follows."
    },
    "Mars|Uranus": {
      blend: "You move suddenly and you do not ask first. Brilliant in an emergency, wearing in a routine.",
      flow: "Quick reflexes and real nerve. You act decisively when a situation changes.",
      friction: "Impatience makes the sharp exit look like the only exit. Put a night between the feeling and the action."
    },
    "Mars|Neptune": {
      blend: "Your drive runs on inspiration rather than discipline. When you believe in it you are unstoppable, and when you do not you cannot make yourself.",
      flow: "You work best towards something you find beautiful or worth it. Creative effort comes easily.",
      friction: "Energy drains for no visible reason and the aim keeps moving. Name the target plainly; vagueness is the real leak."
    },
    "Mars|Pluto": {
      blend: "Enormous staying power. Once you decide, you do not stop, and you can frighten people without intending to.",
      flow: "You can apply pressure steadily and go the distance. Hard, slow goals suit you.",
      friction: "The force turns into a battle of wills where none was required. Ask whether you want the outcome or the win."
    },

    /* ---- Jupiter ---- */
    "Jupiter|Saturn": {
      blend: "Ambition with a structure under it. You dream in a way that can actually be built, though it takes longer than you hoped.",
      flow: "You balance optimism and realism naturally, which makes you unusually good at long plans.",
      friction: "Hope and caution argue, so you lurch between overreaching and stalling. Both voices are right about different parts."
    },
    "Jupiter|Uranus": {
      blend: "Lucky breaks arrive through sudden change rather than steady progress. The unexpected turn is usually the good one.",
      flow: "You spot an opening before the crowd and have the nerve to take it.",
      friction: "Restlessness disguised as opportunity. Before you leap, check whether the new thing is better or only newer."
    },
    "Jupiter|Neptune": {
      blend: "Faith and imagination at full volume. You can see what something could become, which is inspiring and occasionally unmoored.",
      flow: "Generosity and compassion come easily, and you are drawn to work that means something.",
      friction: "The promise is bigger than the plan. Enthusiasm is not evidence; ask for the numbers."
    },
    "Jupiter|Pluto": {
      blend: "You think in transformations rather than improvements. When you commit to something it tends to change shape entirely.",
      flow: "You can take on large, difficult projects and see them through a complete rebuild.",
      friction: "Conviction hardens into certainty and certainty into pressure. Persuasion works better than force, even when you are right."
    },

    /* ---- Saturn ---- */
    "Saturn|Uranus": {
      blend: "You want security and freedom at the same time and refuse to give up either. It makes you a careful reformer.",
      flow: "You can change things without breaking them. Practical innovation is your register.",
      friction: "You build the structure and then resent it. Decide what the rule is for before you tear it down."
    },
    "Saturn|Neptune": {
      blend: "You give form to things that start as feelings. Dreams get drafted, costed and built — slowly.",
      flow: "You can be practical about intangible things, which makes you useful to people who cannot.",
      friction: "The ideal and the possible keep disappointing each other, and you drift between discipline and escape. Pick the small real version."
    },
    "Saturn|Pluto": {
      blend: "You endure. Pressure that would break other arrangements simply compacts you, and you rebuild on harder ground.",
      flow: "You handle serious responsibility and long-term difficulty with unusual steadiness.",
      friction: "You carry more than your share and call it strength. The limit is real even when you refuse to meet it."
    },

    /* ---- Uranus ---- */
    "Uranus|Neptune": {
      blend: "You sense which way things are turning before it is obvious. Shared by everyone born near you, so read it as the weather of your generation.",
      flow: "Intuition and originality support each other. You are comfortable with ideas that have not landed yet.",
      friction: "Vision outruns the practical step. Ground one piece of it in something you can do this week."
    },
    "Uranus|Pluto": {
      blend: "A generational charge towards upheaval rather than repair. You are impatient with arrangements that are merely traditional.",
      flow: "You can carry a change all the way through rather than only starting it, and you are not frightened by how much has to be rebuilt.",
      friction: "The urge to overturn arrives before the plan for afterwards. Build the replacement before you dismantle the original."
    },

    /* ---- Neptune ---- */
    "Neptune|Pluto": {
      blend: "A slow generational undercurrent rather than a personal trait. It shows in what your whole age group finds meaningful.",
      flow: "Depth and imagination reinforce each other quietly across your lifetime.",
      friction: "A long, impersonal tension between what is dissolving and what is being forced. Read it as context, not as a verdict on you."
    }
  };

  /* Returns the reading for one aspect. Falls back to the old general wording, so a
     missing pair shows something sensible instead of nothing. */
  A.aspectText = function (nameA, nameB, type) {
    var i = ORDER.indexOf(nameA), j = ORDER.indexOf(nameB);
    var key = (i <= j ? nameA + "|" + nameB : nameB + "|" + nameA);
    var pair = A.astroPair[key], tone = TONE[type];
    if (pair && tone && pair[tone]) return pair[tone];
    var kA = A.astroKeyword[nameA], kB = A.astroKeyword[nameB];
    return (A.astroAspect[type] || "") + (kA && kB ? " This links " + kA + " with " + kB + "." : "");
  };
})();
