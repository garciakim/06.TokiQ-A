    (function () {
      'use strict';

      const DEFAULT_GEMINI_API_KEY = "";
      const GEMINI_API_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent";
      const API_KEY_STORAGE_KEY = "cozy_stream_pet_gemini_api_key";
      const OPENROUTER_KEY_STORAGE_KEY = "cozy_stream_pet_openrouter_api_key";
      const GROQ_KEY_STORAGE_KEY = "cozy_stream_pet_groq_api_key";
      const USER_NAME_STORAGE_KEY = "cozy_stream_pet_user_name";

      const state = {
        pet: 'fox',
        userName: '',
        gameTitle: 'DJMax Respect V',
        gameCategory: 'auto',
        promptCount: 10,
        intervalSeconds: 1200,
        remainingSeconds: 1200,
        prompts: [],
        previousPrompts: [],
        batchCount: 0,
        currentIndex: 0,
        isRunning: false,
        isPaused: false,
        isLoadingBatch: false,
        awaitingMoreConfirm: false,
        coffeeMode: false,
        savedPromptText: '',
        dialogueUntil: 0,
        timerId: null
      };

      const FALLBACK_PROMPTS = {
        music: [
          "What's your current favorite comfort track in {GAME}?",
          "Did you buy any DLC song packs for {GAME}, or sticking to the base tracklist?",
          "Was there a song you failed earlier—or a tricky hard note pattern that keeps tripping you up?",
          "Coffee check! Take a sip and shake out your wrists before the next chart.",
          "Which key mode or difficulty feels the most fun and relaxing to play right now?",
          "What's a song chart you used to struggle with that finally clicked for you?",
          "If you had to play one song in {GAME} on repeat for an hour, which one would it be?",
          "Do you play {GAME} with custom note skins, speed settings, or mostly default?",
          "Which song in {GAME} has the best background visuals or BGA?",
          "What's your warmup track when you first boot up {GAME}?",
          "Ever hit a full combo in {GAME} by pure instinct and then immediately panic?",
          "Which genre in {GAME} gets you in the flow state the fastest?",
          "Do you prefer fast, chaotic note streams in {GAME} or slow, groovy rhythms?",
          "What's the highest-level chart in {GAME} you're proud of clearing so far?",
          "Do you play {GAME} with headphones cranked up or chill speaker volume?",
          "Is there a classic song or collab track you really wish they'd add to {GAME}?",
          "How's your posture and wrist angle feeling after those last few songs?",
          "Do you ever mute the hitsounds in {GAME} or do you need the clack-clack rhythm?",
          "Which track in {GAME} has the catchiest melody that gets stuck in your head all day?",
          "If you could map your own custom chart in {GAME}, what song would you pick?",
          "Do you ever accidentally tap your feet along to the beat while playing {GAME}?",
          "What's the most surprising genre mashup you've stumbled across in {GAME}?",
          "Do you prefer chasing a higher accuracy score in {GAME} or just clearing new songs?",
          "Which artist featured in {GAME} would you love to see drop even more tracks?",
          "Is there a slow, emotional ballad in {GAME} you save for late-night chills?",
          "Do you like playing {GAME} with a bright lane background or keep it dimmed down?",
          "What's your go-to reset song when a tough chart in {GAME} tilts you a little?",
          "Do you ever watch replays of your best {GAME} clears just to admire the flow?",
          "If {GAME} had a cozy coffee-shop remix pack, would you pick it up instantly?",
          "Which pattern type in {GAME}—trills, chords, or hold notes—feels the best to nail?"
        ],
        fps_coop: [
          "Who was your starter character or main in {GAME}, and do you still pick them?",
          "Did you spend any money on skins, battle passes, or characters in {GAME}, or keeping it F2P?",
          "What's your favorite build or weapon loadout to run right now?",
          "Have you had any funny or chaotic co-op moments in {GAME} lately?",
          "Quick coffee break check! Grab a sip and relax your shoulders for a second.",
          "If you could give one chill tip to a new player jumping into {GAME}, what would it be?",
          "What's one cosmetic or skin in {GAME} you're secretly eyeing right now?",
          "Do you prefer playing {GAME} solo-queue chill mode or with a full squad?",
          "Which map or zone in {GAME} do you always enjoy getting?",
          "What's your favorite clutch or scuffed-but-it-worked play in {GAME}?",
          "If {GAME} nerfed your favorite weapon or skill tomorrow, what's your backup plan?",
          "How long does it usually take you to warm up your aim or movement in {GAME}?",
          "What's the funniest mistake you still make in {GAME} even after hours of playing?",
          "Do you chase meta builds in {GAME} or just run whatever feels fun?",
          "Which enemy or boss in {GAME} feels the most satisfying to take down?",
          "Coffee check! Unclench your jaw, drop your shoulders, and take a sip.",
          "Do you usually play support, frontline, or pure chaos DPS in {GAME}?",
          "What's the most hyped match ending or last-second save you've had in {GAME}?",
          "If you could remove one annoying map or modifier from {GAME}, which would it be?",
          "What's your go-to voice line, emote, or ping spam when something funny happens in {GAME}?",
          "Do you ever try goofy off-meta loadouts in {GAME} just to see if they work?",
          "What's the best piece of teamwork you've seen from a random teammate in {GAME}?",
          "Do you prefer tight, fast-paced arenas in {GAME} or huge open-field fights?",
          "How's your coffee/water status between queues in {GAME}?",
          "What's one sound cue in {GAME} that immediately makes you lock in?",
          "If {GAME} added a cozy hangout lobby with mini-games, what would you play?",
          "Do you stick with one favorite weapon in {GAME} or swap every single match?",
          "What's the funniest ragdoll or physics moment you've witnessed in {GAME}?",
          "Do you like grinding ranked/hard mode in {GAME} or keeping it strictly casual?",
          "If you could borrow one gadget or ability from {GAME} for errands, which one?"
        ],
        rpg: [
          "What made you pick the class, build, or starting path you're running in {GAME}?",
          "Which town, hub, or soundtrack in {GAME} feels the coziest to just idle in?",
          "Are you the type to read every single piece of lore in {GAME}, or mostly vibe through it?",
          "Have you found any side quests in {GAME} that were unexpectedly funny or memorable?",
          "Quick coffee break check! Grab a sip and rest your hands for a second.",
          "Who's your favorite companion, NPC, or party member in {GAME} so far (no spoilers!)?",
          "Do you hoard potions and rare items in {GAME} 'just in case' until the credits roll?",
          "What's your favorite part of {GAME}: exploration, combat, fashion, or crafting?",
          "Have you spent way too long customizing your character or gear in {GAME}?",
          "Which enemy design or zone in {GAME} really caught your eye recently?",
          "Do you prefer taking {GAME} slowly and exploring every corner, or pushing the main story?",
          "If you could actually live in one town from {GAME}, which one would you choose?",
          "What's one quality-of-life feature in {GAME} that you wish every RPG had?",
          "Ever wandered into a high-level area in {GAME} by accident and immediately ran away?",
          "Coffee check! Take a sip and stretch your wrists before the next grind or quest.",
          "What's your go-to combat strategy or party setup when a fight in {GAME} gets intense?",
          "Do you ever stop just to admire the skybox or background music in {GAME}?",
          "What's the luckiest rare drop or loot pull you've gotten in {GAME} so far?",
          "If you could bring one skill or magic spell from {GAME} into real life, what would it be?",
          "Do you keep multiple save files in {GAME} just in case, or live dangerously with one?",
          "What's the coziest campfire, inn, or safe-zone memory you've had in {GAME}?",
          "Do you enjoy crafting and cooking mini-games in {GAME}, or mostly skip them?",
          "Which shopkeeper or merchant in {GAME} has the best personality?",
          "Do you prefer turn-based strategy vibes or snappy real-time combat in {GAME}?",
          "Have you found a funny joke item or quirky piece of equipment in {GAME}?",
          "What's your favorite way to organize your inventory—neat freak or pure chaos?",
          "If {GAME} had a cozy fishing mini-game, how many hours would you lose to it?",
          "Do you like naming your characters something serious or something totally silly?",
          "Which region's color palette or weather in {GAME} looks the prettiest?",
          "Coffee check! Pause the inventory juggling and take a relaxing sip."
        ],
        action_adv: [
          "Are you playing {GAME} full stealth mode, or going in loud and chaotic?",
          "What's your favorite weapon, gadget, or movement ability to mess around with in {GAME}?",
          "Have you found any cool scenic spots or viewpoints in {GAME} just to stop and vibe?",
          "Quick coffee break check! Shake out your hands after all that dodging and parrying.",
          "What's the most chaotic or cinematic moment you've pulled off in {GAME} so far?",
          "Do you get easily distracted by side activities and cruising around in {GAME}?",
          "Has any boss or tough encounter in {GAME} made you lean forward in your chair?",
          "Which district, map area, or soundtrack vibe in {GAME} is your favorite so far?",
          "If you could steal one vehicle, gadget, or skill from {GAME} for real life, what would it be?",
          "Are you sticking to the main mission in {GAME}, or exploring every alleyway first?",
          "Ever accidentally triggered a huge fight in {GAME} when you were just trying to vibe?",
          "How's the combat feel in {GAME} today—smooth flow state or pure panic dodging?",
          "Do you ever use photo mode in {GAME}, or are you always on the move?",
          "What's your favorite outfit or aesthetic to rock while exploring {GAME}?",
          "Have you discovered any cool hidden shortcuts or secrets in {GAME} yet?",
          "Do you prefer mastering parries and counters in {GAME}, or just dodging everything?",
          "If you had to survive 24 hours in {GAME}'s world, what's your game plan?",
          "What's the funniest NPC interaction or physics glitch you've seen in {GAME}?",
          "Coffee check! Unclench your grip on the controller or mouse for a second.",
          "Which moment in {GAME} made you go 'okay, that was actually really cool'?",
          "Do you ever just cruise or walk around slowly in {GAME} to soak in the ambience?",
          "What's your favorite traversal mechanic in {GAME}—grappling, driving, or parkour?",
          "Have you stumbled into any hilarious random encounters while exploring {GAME}?",
          "Do you like tackling side missions first in {GAME} so you're overpowered later?",
          "Which boss or rival theme music in {GAME} goes way harder than it needs to?",
          "Do you prefer playing {GAME} during daytime weather or moody rainy nights?",
          "Have you accidentally launched yourself off a ledge or ramp in {GAME} yet?",
          "What's one tiny environmental detail in {GAME} that impressed you?",
          "Do you stick to one signature weapon in {GAME} or switch styles mid-fight?",
          "If you could snap a postcard screenshot of {GAME} right now, what's in the frame?"
        ],
        horror: [
          "Are you playing {GAME} with the lights on or full dark-room brave mode?",
          "What's the creepiest sound effect or ambient noise in {GAME} so far?",
          "Have you paused {GAME} yet just to take a deep breath and recover?",
          "Quick coffee check! Drop your shoulders—nothing is behind you in real life.",
          "Would you survive 10 minutes inside {GAME}, or are you leaving immediately?",
          "Do you prefer slow, tense atmosphere in {GAME} or sudden jump scares?",
          "Which hallway, room, or area in {GAME} gave you the worst chills?",
          "Are you checking every corner for loot in {GAME}, or just sprinting to the exit?",
          "What's been the biggest jump scare or 'nope' moment in {GAME} today?",
          "Do you talk out loud to the monsters in {GAME} when you get nervous?",
          "If {GAME} let you turn on a cozy flashlight or nightlight, would you?",
          "Which item or safe room in {GAME} feels like the biggest relief to find?",
          "Do you play horror games like {GAME} with loud headphones or slightly lowered volume?",
          "Have you trusted a door or corner in {GAME} that immediately betrayed you?",
          "If you had to bring one comfort item into {GAME}'s world, what would it be?",
          "Coffee check! Unclench your jaw, blink, and grab a warm sip.",
          "What's the funniest panic reaction you've had while playing {GAME}?",
          "Do you like solving puzzles under pressure in {GAME}, or do they make you panic?",
          "Which enemy or creepy detail in {GAME} has the coolest design?",
          "Do you take breaks after intense sections in {GAME}, or push straight through?",
          "Have you ever screamed internally at a completely harmless shadow in {GAME}?",
          "Do you prefer classic flashlight tension in {GAME} or eerie daylight horror?",
          "What's your strategy when you hear footsteps in {GAME}—hide immediately or investigate?",
          "If you had a cozy pet sidekick following you through {GAME}, would it feel less scary?",
          "Do you read every creepy note and diary entry you find in {GAME}?",
          "Which sound—creaking floors, distant humming, or silence—gets you most in {GAME}?",
          "Have you ever dropped your controller or jumped in your chair playing {GAME}?",
          "Do you save your healing items in {GAME} until the last possible second?",
          "What's your go-to comfort thought or cozy snack right after a scary {GAME} chapter?",
          "If {GAME} offered a 'friendly mode' where the monsters just waved, would you try it?"
        ],
        general: [
          "What's been your favorite cozy moment in {GAME} so far today?",
          "If you had to describe {GAME} to a friend in just three words, what would they be?",
          "What's one little detail or sound effect in {GAME} that you really appreciate?",
          "Quick coffee break check! Grab a sip and relax your shoulders for a second.",
          "Are you playing {GAME} with a goal in mind today, or just taking it easy?",
          "What's the funniest or most unexpected thing that happened to you in {GAME}?",
          "Does {GAME} feel like a 'late-night chill' game or a 'locked-in' game for you?",
          "What kind of snack or drink pairs best with playing {GAME}?",
          "Is there a mechanic in {GAME} that felt confusing at first but now feels super satisfying?",
          "What's one thing in {GAME} that always makes you laugh when it happens?",
          "Would you recommend {GAME} to someone who just wants to unwind after a long day?",
          "How's the soundtrack or ambience in {GAME} treating your ears today?",
          "What's your usual gaming setup vibe—lights dimmed, cozy blanket, or full desk mode?",
          "If you could add one tiny silly feature to {GAME}, what would it be?",
          "Coffee check! Blink, sit up a little taller, and take a nice sip.",
          "What made you feel like booting up {GAME} for today's hangout?",
          "Do you prefer playing {GAME} in short bursts or long cozy marathons?",
          "If {GAME} had a café inside it, what drink would you order there?",
          "What's one habit you always do in {GAME} that you can't stop doing?",
          "Is there another game with a similar vibe to {GAME} that you've been meaning to try?",
          "What color or mood best sums up your {GAME} session today?",
          "Have you found a favorite sound effect or button-press feel in {GAME} yet?",
          "Do you like playing {GAME} with cozy background rain sounds or pure game audio?",
          "What's one tiny achievement or personal milestone you'd love to hit in {GAME}?",
          "If {GAME} had a plushie mascot, would you put it on your desk?",
          "Do you tend to get completely absorbed in {GAME} and lose track of time?",
          "What's the most relaxing thing you can do in {GAME} when you're tired?",
          "If you could invite one friend to chill and watch {GAME} with you, what snack are you serving?",
          "Do you prefer learning {GAME} completely blind or checking a few cozy tips?",
          "Coffee check! Rest your eyes on something far away for 5 seconds, then take a sip."
        ]
      };

      const DEGEN_FALLBACK_PROMPTS = [
        "Be honest: how many hours of sleep did you sacrifice to grind {GAME}?",
        "Is {GAME} actually fun or are we just trapped in the sunken cost fallacy?",
        "Rate your current copium level playing {GAME} from 1 to 'I can quit whenever I want'.",
        "If chat took away your alt-tab privileges during {GAME}, how fast would you lose your mind?",
        "Quick sanity check: are you winning in {GAME} or just collecting emotional damage?",
        "How many 'just one more run' lies have you told yourself today in {GAME}?",
        "Do you actually like the meta in {GAME}, or do you just enjoy suffering efficiently?",
        "If your browser history was read out loud during this {GAME} lobby, are you surviving?",
        "Touch grass? Nah, how about one more scuffed queue in {GAME} instead?",
        "Be honest: are you actually maining your character in {GAME} for their kit, or strictly for the drip?",
        "How much of your brain is currently just simping for a fictional character in {GAME}?",
        "Would you survive a date with your {GAME} main, or are they an absolute walking red flag?",
        "Rate your 'down bad' level for your favorite character in {GAME} on a scale of 1 to 'already bought the merch'.",
        "If chat donated $50 to make you uninstall {GAME} right now, how fast are you folding?",
        "Are you locked in, or is your brain playing elevator music during this {GAME} run?",
        "Tell the truth: how many tabs of {GAME} wiki guides do you have open on your second monitor?",
        "If you blame lag one more time in {GAME}, does chat get to roast your aim?",
        "Is this a 'trust the process' {GAME} moment, or are we officially cooking nothing?",
        "How close are you to buying a totally unnecessary cosmetic in {GAME} to 'play better'?",
        "If your past self saw your current playtime in {GAME}, would they be proud or deeply concerned?",
        "Are you actually hydrated right now, or is your bloodstream 90% iced coffee and {GAME} adrenaline?",
        "What's the biggest 'skill issue' excuse you've unironically used while playing {GAME}?",
        "If chat could backseat-drive your {GAME} run for 5 minutes, how fast would we get game over?",
        "Be real: are you grinding {GAME} for fun, or just so the little number goes up?",
        "How many times have you said 'okay, I'm actually throwing' during {GAME} today?",
        "If your {GAME} gameplay was turned into a highlight reel, would it be hype clips or pure comedy?",
        "On a scale of 1 to 'goblin posture', how folded is your spine right now playing {GAME}?",
        "If {GAME} dropped a 10/10 baddie DLC tomorrow, how fast is your wallet opening?",
        "Are you vibing with the {GAME} soundtrack, or is it just masking the sound of your tilted sighs?",
        "Quick poll for yourself: is today a 'main character energy' {GAME} stream or a 'clown shoes' stream?"
      ];

      const CATEGORY_LABELS = {
        music: 'Music / Rhythm',
        fps_coop: 'Fast FPS / Online Co-op',
        rpg: 'RPG / JRPG',
        action_adv: 'Action-Adventure',
        horror: 'Horror',
        general: 'Other / Variety'
      };

      const PET_CHEERS = {
        fox: [
          "Yip! You're doing great.",
          "Warm ears, chill vibes. Keep going!",
          "No rush at all—enjoy the game.",
          "Tail wagging at maximum cozy speed!",
          "Soft paws, sharp focus—you've got this!",
          "Sending a little campfire warmth your way.",
          "Even a tiny break counts as progress!",
          "Cozy fox believes in your next clutch play.",
          "Blink, unclench your shoulders, and smile!",
          "Best seat in the café is right here cheering you on."
        ],
        uni: [
          "Sparkle check! Vibes are spotless.",
          "Take it easy and play at your own pace.",
          "Tiny horn boop for good luck!",
          "Pastel clouds and comfy gameplay ahead!",
          "You're radiating main-character cozy energy.",
          "A sprinkle of stardust for your next run!",
          "Zero stress, maximum sparkle—keep vibing.",
          "Magic horn glow says today is a good stream!",
          "Rest those wrists for a sec, you're doing amazing.",
          "Cheering with confetti and warm tea!"
        ],
        cth: [
          "Ph'nglui cozy vibes! You're doing great.",
          "Even ancient gods need a chill coffee break.",
          "Tiny eldritch tentacle pat for good luck!",
          "The stars are right... for comfy gaming.",
          "Happy little wing flap! Keep the vibe going.",
          "Sending cosmic warmth from the cozy abyss.",
          "No madness here—just good tunes and chill plays.",
          "Ancient wisdom says: hydrate and relax!",
          "Three tentacles up for your awesome energy!",
          "Best café shift ever, hanging out with you."
        ]
      };

      const PET_SNACK_LINES = {
        fox: [
          "Nom nom! Thanks for the warm cookie! 🍪",
          "Happy fox tail wag! Best snack ever.",
          "Crunch crunch! Extra cozy crumbs everywhere.",
          "That cookie tasted like warm cinnamon magic!",
          "Yip yip! Saving half for our next break.",
          "My ears perked straight up for that treat!",
          "+100 warmth, +100 gratitude. Thank you!",
          "Best café chef on stream right here!",
          "Little paw taps of pure cookie joy.",
          "So sweet! Ready to cheer you on twice as hard."
        ],
        uni: [
          "Sparkly cookie! +10 cozy luck! ✨",
          "Munch munch—thanks for sharing a treat!",
          "Rainbow sprinkles make everything 10x better!",
          "Happy prance! That hit the sweet spot.",
          "Tastes like clouds and vanilla sugar!",
          "Magic horn shimmer unlocked! Thank you!",
          "Best mid-session snack in the whole kingdom.",
          "Soft crunch, big smile. You're the best!",
          "Sharing cookies = instant cozy friendship.",
          "Glittery crumbs and happy unicorn noises!"
        ],
        cth: [
          "Mmm, cosmic cookie! +100 cozy sanity! 🍪",
          "Happy tentacle wiggle! Best offering ever.",
          "The ancient one approves of these chocolate chips.",
          "Tiny wing flutters of pure dessert bliss!",
          "Cronch! Worth rising from the cozy depths for.",
          "Offering accepted! Granting +50 comfy RNG.",
          "Better than starlight and way more buttery!",
          "Three tentacles trying to grab the last crumb.",
          "Peace, love, and freshly baked cookies.",
          "Thank you, mortal! My café apron is smiling."
        ]
      };

      const appCard = document.getElementById('appCard');
      const layoutDesktopBtn = document.getElementById('layoutDesktopBtn');
      const layoutPhoneBtn = document.getElementById('layoutPhoneBtn');

      const selectFoxBtn = document.getElementById('selectFoxBtn');
      const selectUniBtn = document.getElementById('selectUniBtn');
      const selectCthBtn = document.getElementById('selectCthBtn');

      const petButton = document.getElementById('petButton');
      const petWrapper = document.getElementById('petWrapper');
      const foxSvg = document.getElementById('foxSvg');
      const uniSvg = document.getElementById('uniSvg');
      const cthSvg = document.getElementById('cthSvg');

      const foxCoffee = document.getElementById('foxCoffee');
      const uniCoffee = document.getElementById('uniCoffee');
      const cthCoffee = document.getElementById('cthCoffee');

      const speechBubble = document.getElementById('speechBubble');

      const apiKeyInput = document.getElementById('apiKeyInput');
      const clearApiKeyBtn = document.getElementById('clearApiKeyBtn');
      const openrouterKeyInput = document.getElementById('openrouterKeyInput');
      const clearOpenrouterKeyBtn = document.getElementById('clearOpenrouterKeyBtn');
      const groqKeyInput = document.getElementById('groqKeyInput');
      const clearGroqKeyBtn = document.getElementById('clearGroqKeyBtn');
      const apiStatusBadge = document.getElementById('apiStatusBadge');

      const setupPanel = document.getElementById('setupPanel');
      const activePanel = document.getElementById('activePanel');

      const userNameInput = document.getElementById('userNameInput');
      const gameTitleInput = document.getElementById('gameTitleInput');
      const gameCategorySelect = document.getElementById('gameCategorySelect');
      const detectedCategoryLabel = document.getElementById('detectedCategoryLabel');
      const customCategoryWrap = document.getElementById('customCategoryWrap');
      const customCategoryInput = document.getElementById('customCategoryInput');

      const startBtn = document.getElementById('startBtn');
      const statusBox = document.getElementById('statusBox');
      const activeStatusBox = document.getElementById('activeStatusBox');

      const activeGameBadge = document.getElementById('activeGameBadge');
      const promptCounter = document.getElementById('promptCounter');
      const progressFill = document.getElementById('progressFill');
      const timerLabel = document.getElementById('timerLabel');
      const timerClock = document.getElementById('timerClock');

      const nextPromptBtn = document.getElementById('nextPromptBtn');
      const pauseResumeBtn = document.getElementById('pauseResumeBtn');
      const coffeeBtn = document.getElementById('coffeeBtn');
      const feedPetBtn = document.getElementById('feedPetBtn');
      const degenBtn = document.getElementById('degenBtn');
      const generateMoreBtn = document.getElementById('generateMoreBtn');
      const newSessionBtn = document.getElementById('newSessionBtn');

      function setLayoutMode(mode) {
        const isPhone = mode === 'phone';
        if (appCard) {
          appCard.classList.toggle('phone-mode', isPhone);
        }
        if (layoutDesktopBtn) {
          layoutDesktopBtn.classList.toggle('active', !isPhone);
        }
        if (layoutPhoneBtn) {
          layoutPhoneBtn.classList.toggle('active', isPhone);
        }
      }

      function getStoredUserName() {
        try {
          return (window.localStorage.getItem(USER_NAME_STORAGE_KEY) || '').trim();
        } catch (err) {
          return '';
        }
      }

      function saveUserName(name) {
        state.userName = (name || '').trim();
        try {
          if (state.userName) {
            window.localStorage.setItem(USER_NAME_STORAGE_KEY, state.userName);
          } else {
            window.localStorage.removeItem(USER_NAME_STORAGE_KEY);
          }
        } catch (err) {
          /* Ignore storage restrictions */
        }
      }

      function maybeMentionName(text, chance) {
        const name = (state.userName || '').trim();
        if (!name || !text) return text;
        if (text.toLowerCase().includes(name.toLowerCase())) return text;
        const probability = typeof chance === 'number' ? chance : 0.45;
        if (Math.random() > probability) return text;
        const firstChar = text.charAt(0);
        const rest = text.slice(1);
        const loweredFirst = firstChar === firstChar.toUpperCase() && !text.startsWith('I ')
          ? firstChar.toLowerCase() + rest
          : text;
        return name + ', ' + loweredFirst;
      }

      function setPet(petId) {
        if (!['fox', 'uni', 'cth'].includes(petId)) return;
        state.pet = petId;

        selectFoxBtn.classList.toggle('active', petId === 'fox');
        selectUniBtn.classList.toggle('active', petId === 'uni');
        selectCthBtn.classList.toggle('active', petId === 'cth');

        foxSvg.classList.toggle('hidden', petId !== 'fox');
        uniSvg.classList.toggle('hidden', petId !== 'uni');
        cthSvg.classList.toggle('hidden', petId !== 'cth');

        triggerBounce();
      }

      function triggerBounce() {
        petWrapper.classList.remove('bouncing');
        void petWrapper.offsetWidth;
        petWrapper.classList.add('bouncing');
      }

      function setCoffeeProps(visible) {
        foxCoffee.classList.toggle('hidden', !visible);
        uniCoffee.classList.toggle('hidden', !visible);
        cthCoffee.classList.toggle('hidden', !visible);
      }

      function showTemporaryDialogue(msg, durationMs) {
        const ms = durationMs || 3000;
        state.dialogueUntil = Date.now() + ms;
        speechBubble.textContent = msg;
        window.setTimeout(function () {
          if (Date.now() >= state.dialogueUntil && speechBubble.textContent === msg) {
            if (state.coffeeMode) {
              speechBubble.textContent = 'Coffee break! Take a sip, blink, and stretch your wrists.';
            } else if (state.isRunning) {
              speechBubble.textContent = state.prompts[state.currentIndex] || 'Enjoy your cozy session!';
            }
          }
        }, ms + 50);
      }

      function handlePetClick() {
        triggerBounce();
        if (state.coffeeMode) {
          showTemporaryDialogue(maybeMentionName("Sipping something warm together. Take your time!", 0.5), 3000);
          return;
        }
        const cheers = PET_CHEERS[state.pet] || PET_CHEERS.fox;
        const raw = cheers[Math.floor(Math.random() * cheers.length)];
        showTemporaryDialogue(maybeMentionName(raw, 0.5), 3000);
      }

      function feedPet() {
        triggerBounce();
        const lines = PET_SNACK_LINES[state.pet] || PET_SNACK_LINES.fox;
        const raw = lines[Math.floor(Math.random() * lines.length)];
        showTemporaryDialogue(maybeMentionName(raw, 0.5), 3000);
      }

      function formatMMSS(totalSeconds) {
        const clamped = Math.max(0, Math.floor(totalSeconds));
        const m = Math.floor(clamped / 60);
        const s = clamped % 60;
        return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
      }

      function getStoredApiKey() {
        try {
          return (window.localStorage.getItem(API_KEY_STORAGE_KEY) || '').trim();
        } catch (err) {
          return '';
        }
      }

      function saveApiKey(key) {
        try {
          if (key) {
            window.localStorage.setItem(API_KEY_STORAGE_KEY, key);
          } else {
            window.localStorage.removeItem(API_KEY_STORAGE_KEY);
          }
        } catch (err) {
          /* Ignore storage restrictions */
        }
        updateApiStatusBadge();
      }

      function getStoredKey(storageKey) {
        try {
          return (window.localStorage.getItem(storageKey) || '').trim();
        } catch (err) {
          return '';
        }
      }

      function saveStoredKey(storageKey, value) {
        try {
          if (value) {
            window.localStorage.setItem(storageKey, value);
          } else {
            window.localStorage.removeItem(storageKey);
          }
        } catch (err) {
          /* Ignore storage restrictions */
        }
        updateApiStatusBadge();
      }

      function getEffectiveApiKey() {
        const typed = (apiKeyInput ? apiKeyInput.value : '').trim();
        return typed || getStoredApiKey() || DEFAULT_GEMINI_API_KEY;
      }

      function getEffectiveOpenrouterKey() {
        const typed = (openrouterKeyInput ? openrouterKeyInput.value : '').trim();
        return typed || getStoredKey(OPENROUTER_KEY_STORAGE_KEY);
      }

      function getEffectiveGroqKey() {
        const typed = (groqKeyInput ? groqKeyInput.value : '').trim();
        return typed || getStoredKey(GROQ_KEY_STORAGE_KEY);
      }

      function getActiveProvider() {
        if (getEffectiveApiKey()) return { id: 'gemini', name: 'Gemini', key: getEffectiveApiKey() };
        if (getEffectiveOpenrouterKey()) return { id: 'openrouter', name: 'OpenRouter', key: getEffectiveOpenrouterKey() };
        if (getEffectiveGroqKey()) return { id: 'groq', name: 'Groq', key: getEffectiveGroqKey() };
        return null;
      }

      function updateApiStatusBadge() {
        const hasGemini = Boolean(getEffectiveApiKey());
        const hasOpenrouter = Boolean(getEffectiveOpenrouterKey());
        const hasGroq = Boolean(getEffectiveGroqKey());
        const savedCount = [hasGemini, hasOpenrouter, hasGroq].filter(Boolean).length;
        if (!apiStatusBadge) return;
        if (savedCount === 0) {
          apiStatusBadge.textContent = 'Using fallback bank';
        } else if (hasGemini) {
          apiStatusBadge.textContent = savedCount > 1 ? 'Gemini + ' + (savedCount - 1) + ' saved' : 'Gemini key ready';
        } else if (hasOpenrouter) {
          apiStatusBadge.textContent = savedCount > 1 ? 'OpenRouter + ' + (savedCount - 1) + ' saved' : 'OpenRouter key ready';
        } else {
          apiStatusBadge.textContent = 'Groq key ready';
        }
        apiStatusBadge.classList.toggle('saved', savedCount > 0);
      }

      function detectGameCategory(gameTitle) {
        const lower = (gameTitle || '').toLowerCase();
        if (
          lower.includes('djmax') || lower.includes('dj max') || lower.includes('osu') ||
          lower.includes('beat saber') || lower.includes('project diva') || lower.includes('muse dash') ||
          lower.includes('taiko') || lower.includes('rhythm') || lower.includes('sdvx') ||
          lower.includes('sound voltex') || lower.includes('beatmania') || lower.includes('arcaea')
        ) {
          return 'music';
        }
        if (
          lower.includes('descendant') || lower.includes('tfd') || lower.includes('fortnite') ||
          lower.includes('dbd') || lower.includes('dead by daylight') || lower.includes('valorant') ||
          lower.includes('monster hunter') || lower.includes('mhw') || lower.includes('apex') ||
          lower.includes('overwatch') || lower.includes('warframe') || lower.includes('destiny') ||
          lower.includes('cod') || lower.includes('call of duty') || lower.includes('helldivers')
        ) {
          return 'fps_coop';
        }
        if (
          lower.includes('.hack') || lower.includes('hack//g.u') || lower.includes('final fantasy') ||
          lower.includes('ff7') || lower.includes('ffvii') || lower.includes('persona') ||
          lower.includes('tales of') || lower.includes('kingdom hearts') || lower.includes('dragon quest') ||
          lower.includes('xenoblade') || lower.includes('elden ring') || lower.includes('jrpg') ||
          lower.includes('rpg') || lower.includes('chrono') || lower.includes('star ocean') ||
          lower.includes('black desert') || lower.includes('bdo')
        ) {
          return 'rpg';
        }
        if (
          lower.includes('cyberpunk') || lower.includes('gta') || lower.includes('grand theft auto') ||
          lower.includes('phantom blade') || lower.includes('sekiro') || lower.includes('red dead') ||
          lower.includes('ghost of tsushima') || lower.includes('god of war') || lower.includes('spider-man') ||
          lower.includes('batman') || lower.includes('uncharted') || lower.includes('tomb raider') ||
          lower.includes('yakuza') || lower.includes('like a dragon') || lower.includes('wukong') ||
          lower.includes('stellar blade') || lower.includes('devil may cry') || lower.includes('dmc')
        ) {
          return 'action_adv';
        }
        if (
          lower.includes('resident evil') || lower.includes('silent hill') || lower.includes('phasmophobia') ||
          lower.includes('outlast') || lower.includes('lethal company') || lower.includes('fnaf') ||
          lower.includes('five nights') || lower.includes('amnesia') || lower.includes('alan wake') ||
          lower.includes('dead space') || lower.includes('alien: isolation') || lower.includes('fatal frame') ||
          lower.includes('horror') || lower.includes('corpse party') || lower.includes('little nightmares') ||
          lower.includes('poppy playtime') || lower.includes('subnautica')
        ) {
          return 'horror';
        }
        return 'general';
      }

      function resolveCategory(gameTitle) {
        const selected = gameCategorySelect ? gameCategorySelect.value : 'auto';
        if (selected && selected !== 'auto') {
          return selected;
        }
        return detectGameCategory(gameTitle);
      }

      function updateDetectedCategoryUI() {
        if (!detectedCategoryLabel || !gameCategorySelect) return;
        const selected = gameCategorySelect.value;
        if (customCategoryWrap) {
          customCategoryWrap.classList.toggle('hidden', selected !== 'general');
        }
        if (selected === 'auto') {
          const detected = detectGameCategory(gameTitleInput.value);
          detectedCategoryLabel.textContent = 'Detected: ' + (CATEGORY_LABELS[detected] || 'Other / Variety');
        } else {
          detectedCategoryLabel.textContent = '';
        }
      }

      function getCategoryDisplayLabel(category) {
        if (category === 'general' && customCategoryInput && customCategoryInput.value.trim()) {
          return customCategoryInput.value.trim();
        }
        return CATEGORY_LABELS[category] || 'Variety';
      }

      function shuffleArray(arr) {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const temp = copy[i];
          copy[i] = copy[j];
          copy[j] = temp;
        }
        return copy;
      }

      function setStatusNotice(text) {
        if (statusBox) statusBox.textContent = text || '';
        if (activeStatusBox) activeStatusBox.textContent = text || '';
      }

      function getFallbackPrompts(gameTitle, category, targetCount) {
        const resolved = category || resolveCategory(gameTitle);
        const safeName = gameTitle && gameTitle.trim() ? gameTitle.trim() : 'this game';
        const desired = Math.max(1, targetCount || state.promptCount || 3);
        const customTag = resolved === 'general' && customCategoryInput ? customCategoryInput.value.trim() : '';

        let rawList;
        if (customTag) {
          rawList = [
            "What drew you to this " + customTag + " vibe with " + safeName + " today?",
            "What's the most memorable or classic " + customTag + " detail in " + safeName + " so far?",
            "Have you hit a tricky moment or fun surprise in " + safeName + " yet?",
            "Quick coffee check! Grab a sip and relax your shoulders for a second.",
            "How does " + safeName + " compare to other " + customTag + " games you've played?",
            "Are you aiming for a specific goal today, or just taking " + safeName + " at a chill pace?"
          ];
        } else {
          const bank = FALLBACK_PROMPTS[resolved] || FALLBACK_PROMPTS.general;
          rawList = bank.map(function (line) {
            return line.replace(/\{GAME\}/g, safeName);
          });
        }

        const prevSet = new Set(
          (state.previousPrompts || []).map(function (p) { return p.toLowerCase(); })
        );
        const fresh = shuffleArray(rawList).filter(function (line) {
          return !prevSet.has(line.toLowerCase());
        });
        const pool = fresh.length >= desired ? fresh : fresh.concat(shuffleArray(rawList));

        return pool.slice(0, desired).map(function (line) {
          return maybeMentionName(line, 0.45);
        });
      }

      function buildSystemInstruction(category, targetCount, autoClassifyGameTitle) {
        const count = Math.max(1, targetCount || state.promptCount || 3);
        let categoryRules = '';
        const customTag = category === 'general' && customCategoryInput ? customCategoryInput.value.trim() : '';

        if (category === 'music') {
          categoryRules =
            "Category: Music / Rhythm game. " +
            "STRICT RULES: Do NOT ask about skins or cosmetics. " +
            "Asking if they bought paid songs or DLC song packs IS great to include. " +
            "Include a question about a song they failed or a tricky/hard note pattern.";
        } else if (category === 'fps_coop') {
          categoryRules =
            "Category: Fast FPS / Online Co-op game. " +
            "RULES: Microtransactions and cosmetics/skins ARE appropriate to ask about. " +
            "Also ask about starter character/main, favorite build or loadout, funny co-op moments, and a cozy coffee check-in.";
        } else if (category === 'rpg') {
          categoryRules =
            "Category: RPG / JRPG. " +
            "STRICT RULES: Do NOT ask about microtransactions, skins, or battle passes. " +
            "Do NOT ask about hard notes or rhythm mechanics. " +
            "Ask about tough enemies or bosses (WITHOUT spoilers), favorite party members/characters, favorite towns/music/areas, combat strategies, and a coffee check-in.";
        } else if (category === 'action_adv') {
          categoryRules =
            "Category: Action-Adventure (e.g., Cyberpunk, GTA V, GTA 6, Phantom Blade, Sekiro). " +
            "RULES: Focus on stealth vs loud playstyles, combat flow/parrying/dodging, favorite weapons/gadgets/vehicles, open-world distractions, cinematic or chaotic moments, and a cozy coffee check-in. " +
            "Do NOT ask about microtransactions, battle passes, or spoil story beats/endings.";
        } else if (category === 'horror') {
          categoryRules =
            "Category: Horror game (e.g., Resident Evil, Silent Hill, Phasmophobia, Outlast, Dead Space). " +
            "RULES: Keep it lighthearted, cozy-spooky, and NON-SPOILER. Ask about atmosphere, creepy sound design, lights on vs dark room, funny panic reactions, safe rooms, survival instincts, and comforting coffee check-ins. " +
            "Do NOT spoil plot twists, endings, or secret scares.";
        } else if (customTag) {
          categoryRules =
            "Category / Style: " + customTag + ". " +
            "Tailor the questions specifically to the feel, tropes, and community experience of " + customTag + " games.";
        } else if (autoClassifyGameTitle) {
          categoryRules =
            "Category: Auto-detect for \"" + autoClassifyGameTitle + "\". " +
            "First, internally identify the exact genre/category of \"" + autoClassifyGameTitle + "\" " +
            "(e.g., Music/Rhythm, Fast FPS/Online Co-op, RPG/JRPG, Action-Adventure, Horror, Platformer, Cozy Sim, Strategy, Fighting, etc.). " +
            "Then tailor all " + count + " questions specifically to that game's actual genre, core mechanics, and community vibe. " +
            "Do NOT ask about rhythm notes unless it is a rhythm game, do NOT ask about microtransactions/skins unless it is a live-service/F2P/competitive game, and NEVER spoil story beats or endings.";
        } else {
          categoryRules =
            "Category: Variety / General game. " +
            "Keep prompts light, opinion-based, cozy, and focused on vibes, soundtrack, funny/tricky moments, and a coffee check-in.";
        }

        const nameRule = state.userName
          ? " The streamer's name is \"" + state.userName + "\". Naturally mention their name in 1-2 of the prompts (not every single one)."
          : "";

        return (
          "You are a cozy, chill virtual stream pet helping a solo streamer avoid dead air during an offline recording. " +
          "Return strictly a JSON array of exactly " + count + " short, conversational, NON-SPOILER questions/prompts (under 20 words each). " +
          "Never spoil story beats, plot twists, endings, or secret bosses. " +
          categoryRules +
          nameRule
        );
      }

      async function fetchOpenAICompatiblePrompts(provider, systemInstruction, userQuery, count) {
        const endpoint = provider.id === 'openrouter'
          ? 'https://openrouter.ai/api/v1/chat/completions'
          : 'https://api.groq.com/openai/v1/chat/completions';
        let model = provider.id === 'openrouter'
          ? 'openrouter/free'
          : 'llama-3.3-70b-versatile';

        const headers = {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + provider.key
        };

        if (provider.id === 'openrouter') {
          headers['HTTP-Referer'] = window.location.origin && window.location.origin !== 'null'
            ? window.location.origin
            : 'https://cozystreampet.local';
          headers['X-Title'] = 'Cozy Stream Pet';
        }

        async function runRequest(modelId) {
          return fetch(endpoint, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify({
              model: modelId,
              messages: [
                { role: 'system', content: systemInstruction },
                { role: 'user', content: userQuery }
              ],
              temperature: 0.8
            })
          });
        }

        try {
          let response = await runRequest(model);

          if (response.status === 404 && provider.id === 'groq') {
            try {
              const modelsRes = await fetch('https://api.groq.com/openai/v1/models', {
                headers: { 'Authorization': 'Bearer ' + provider.key }
              });
              if (modelsRes.ok) {
                const modelsData = await modelsRes.json();
                const list = (modelsData && Array.isArray(modelsData.data)) ? modelsData.data : [];
                const chatCandidates = list.filter(function (m) {
                  const id = (m && m.id ? m.id : '').toLowerCase();
                  return id &&
                    !id.includes('whisper') &&
                    !id.includes('tts') &&
                    !id.includes('orpheus') &&
                    !id.includes('canopylabs') &&
                    !id.includes('playai') &&
                    !id.includes('audio') &&
                    !id.includes('speech') &&
                    !id.includes('guard') &&
                    !id.includes('embed') &&
                    !id.includes('vision');
                });
                const pick = chatCandidates.find(function (m) {
                  const id = (m && m.id ? m.id : '').toLowerCase();
                  return id.includes('llama') || id.includes('mixtral') || id.includes('gemma') || id.includes('qwen') || id.includes('deepseek');
                }) || chatCandidates[0];
                if (pick && pick.id) {
                  model = pick.id;
                  response = await runRequest(model);
                }
              }
            } catch (e) {
              /* Fall through to normal error handling below */
            }
          }

          if (response.status === 429) {
            return { prompts: null, source: 'fallback_quota', providerName: provider.name };
          }
          if (!response.ok) {
            const errText = await response.text().catch(function () { return ''; });
            const lowerErr = errText.toLowerCase();
            if (lowerErr.includes('quota') || lowerErr.includes('rate limit') || lowerErr.includes('limit')) {
              return { prompts: null, source: 'fallback_quota', providerName: provider.name };
            }
            return {
              prompts: null,
              source: 'fallback_error',
              providerName: provider.name,
              errorDetail: 'HTTP ' + response.status + ' (' + model + ')'
            };
          }

          const result = await response.json();
          const content = result && result.choices && result.choices[0] && result.choices[0].message
            ? String(result.choices[0].message.content || '').trim()
            : '';
          const match = content.match(/\[[\s\S]*\]/);
          if (match) {
            const parsed = JSON.parse(match[0]);
            if (Array.isArray(parsed) && parsed.length > 0) {
              const cleaned = parsed
                .map(function (item) { return String(item || '').trim(); })
                .filter(Boolean)
                .slice(0, count);
              if (cleaned.length > 0) {
                return { prompts: cleaned, source: 'ai', providerName: provider.name };
              }
            }
          }
          return {
            prompts: null,
            source: 'fallback_error',
            providerName: provider.name,
            errorDetail: 'invalid JSON response'
          };
        } catch (err) {
          return {
            prompts: null,
            source: 'fallback_error',
            providerName: provider.name,
            errorDetail: err && err.message ? err.message : 'network/CORS blocked'
          };
        }
      }

      async function fetchGeminiPrompts(gameTitle, durationMins, category, targetCount) {
        const count = Math.max(1, targetCount || state.promptCount || 3);
        const provider = getActiveProvider();
        if (!provider) {
          return { prompts: getFallbackPrompts(gameTitle, category, count), source: 'fallback' };
        }

        const customTag = category === 'general' && customCategoryInput ? customCategoryInput.value.trim() : '';
        const shouldAutoClassify = category === 'general' && !customTag;
        const systemInstruction = buildSystemInstruction(category, count, shouldAutoClassify ? gameTitle : '');
        const categoryName = shouldAutoClassify ? 'auto-detect exact genre from title' : getCategoryDisplayLabel(category);

        let avoidNote = '';
        if (state.previousPrompts && state.previousPrompts.length > 0) {
          avoidNote =
            " Do NOT repeat or closely paraphrase any of these earlier prompts: " +
            state.previousPrompts.slice(-24).join(' | ');
        }

        const userQuery = shouldAutoClassify
          ? "Identify the exact genre/category of \"" + gameTitle + "\" and generate exactly " + count +
            " non-spoiler, chill stream prompts tailored to that specific game and genre during a relaxed " +
            durationMins + "-minute session." + avoidNote
          : "Generate exactly " + count + " non-spoiler, chill stream prompts for someone playing \"" +
            gameTitle +
            "\" (" + categoryName + ") during a relaxed " +
            durationMins +
            "-minute session." +
            avoidNote;

        if (provider.id !== 'gemini') {
          const altResult = await fetchOpenAICompatiblePrompts(provider, systemInstruction, userQuery, count);
          if (altResult.prompts) return altResult;
          return {
            prompts: getFallbackPrompts(gameTitle, category, count),
            source: altResult.source,
            providerName: altResult.providerName,
            errorDetail: altResult.errorDetail
          };
        }

        const apiUrl = GEMINI_API_BASE_URL + '?key=' + encodeURIComponent(provider.key);
        const payload = {
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: "user", parts: [{ text: userQuery }] }],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
              type: "ARRAY",
              items: { type: "STRING" }
            }
          }
        };

        const delays = [1000, 2000];
        let isQuotaError = false;
        let lastError = '';

        for (let attempt = 0; attempt <= delays.length; attempt++) {
          try {
            const response = await fetch(apiUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });

            if (response.status === 429) {
              isQuotaError = true;
              break;
            }

            if (!response.ok) {
              const errText = await response.text().catch(function () { return ''; });
              if (errText.includes('RESOURCE_EXHAUSTED') || errText.toLowerCase().includes('quota')) {
                isQuotaError = true;
                break;
              }
              lastError = 'HTTP ' + response.status;
              throw new Error(lastError);
            }

            const result = await response.json();
            const rawText = result && result.candidates && result.candidates[0] &&
              result.candidates[0].content && result.candidates[0].content.parts &&
              result.candidates[0].content.parts[0] ? result.candidates[0].content.parts[0].text : '';

            if (!rawText) {
              lastError = 'empty response';
              throw new Error(lastError);
            }

            const parsed = JSON.parse(rawText);
            if (Array.isArray(parsed) && parsed.length >= 1) {
              const cleaned = parsed
                .map(function (item) { return String(item || '').trim(); })
                .filter(Boolean)
                .slice(0, count);
              if (cleaned.length > 0) {
                return { prompts: cleaned, source: 'ai', providerName: 'Gemini' };
              }
            }
            lastError = 'invalid JSON response';
            throw new Error(lastError);
          } catch (err) {
            lastError = err && err.message ? err.message : 'network/CORS blocked';
            if (attempt < delays.length) {
              await new Promise(function (resolve) {
                window.setTimeout(resolve, delays[attempt]);
              });
            }
          }
        }

        return {
          prompts: getFallbackPrompts(gameTitle, category, count),
          source: isQuotaError ? 'fallback_quota' : 'fallback_error',
          providerName: 'Gemini',
          errorDetail: lastError
        };
      }

      async function fetchDegenPrompt(gameTitle) {
        const safeName = gameTitle && gameTitle.trim() ? gameTitle.trim() : 'this game';
        const provider = getActiveProvider();

        function pickFallback() {
          const shuffled = shuffleArray(DEGEN_FALLBACK_PROMPTS);
          const prevSet = new Set(state.prompts.map(function (p) { return p.toLowerCase(); }));
          const pick = shuffled.find(function (line) {
            return !prevSet.has(line.replace(/\{GAME\}/g, safeName).toLowerCase());
          }) || shuffled[0];
          return maybeMentionName(pick.replace(/\{GAME\}/g, safeName), 0.55);
        }

        if (!provider) {
          return { text: pickFallback(), source: 'fallback' };
        }

        const namePart = state.userName ? " You may optionally mention \"" + state.userName + "\"." : "";
        const systemText = "You are a chaotic, playful Twitch-meme stream pet. Return strictly a JSON array with 1 short, funny, lighthearted 'degen gamer' meme question (under 22 words, PG-13, no slurs, no hate, no NSFW). Think sleep deprivation, gacha/sunken cost fallacy, copium, scuffed lobbies, or 'just one more run'." + namePart;
        const userText = "Give me 1 chaotic degen gamer meme question for someone playing \"" + safeName + "\".";

        if (provider.id !== 'gemini') {
          const altResult = await fetchOpenAICompatiblePrompts(provider, systemText, userText, 1);
          if (altResult.prompts && altResult.prompts[0]) {
            return { text: altResult.prompts[0], source: 'ai', providerName: provider.name };
          }
          return {
            text: pickFallback(),
            source: altResult.source,
            providerName: altResult.providerName,
            errorDetail: altResult.errorDetail
          };
        }

        const apiUrl = GEMINI_API_BASE_URL + '?key=' + encodeURIComponent(provider.key);
        const payload = {
          systemInstruction: { parts: [{ text: systemText }] },
          contents: [{ role: "user", parts: [{ text: userText }] }],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: { type: "ARRAY", items: { type: "STRING" } }
          }
        };

        try {
          const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });

          if (response.status === 429) {
            return { text: pickFallback(), source: 'fallback_quota', providerName: 'Gemini' };
          }
          if (!response.ok) {
            const errText = await response.text().catch(function () { return ''; });
            if (errText.includes('RESOURCE_EXHAUSTED') || errText.toLowerCase().includes('quota')) {
              return { text: pickFallback(), source: 'fallback_quota', providerName: 'Gemini' };
            }
            return { text: pickFallback(), source: 'fallback_error', providerName: 'Gemini', errorDetail: 'HTTP ' + response.status };
          }

          const result = await response.json();
          const rawText = result && result.candidates && result.candidates[0] &&
            result.candidates[0].content && result.candidates[0].content.parts &&
            result.candidates[0].content.parts[0] ? result.candidates[0].content.parts[0].text : '';
          const parsed = JSON.parse(rawText);
          if (Array.isArray(parsed) && parsed[0]) {
            return { text: String(parsed[0]).trim(), source: 'ai', providerName: 'Gemini' };
          }
        } catch (err) {
          return {
            text: pickFallback(),
            source: 'fallback_error',
            providerName: 'Gemini',
            errorDetail: err && err.message ? err.message : 'network/CORS blocked'
          };
        }

        return { text: pickFallback(), source: 'fallback_error', providerName: 'Gemini' };
      }

      function stopTimer() {
        if (state.timerId !== null) {
          window.clearInterval(state.timerId);
          state.timerId = null;
        }
      }

      function renderActiveState() {
        promptCounter.textContent = (state.currentIndex + 1) + ' / ' + state.prompts.length;
        timerClock.textContent = state.awaitingMoreConfirm ? '00:00' : formatMMSS(state.remainingSeconds);

        const pct = (!state.awaitingMoreConfirm && state.intervalSeconds > 0)
          ? (state.remainingSeconds / state.intervalSeconds) * 100
          : 0;
        progressFill.style.width = Math.max(0, Math.min(100, pct)) + '%';

        if (generateMoreBtn) {
          generateMoreBtn.classList.toggle('hidden', !state.awaitingMoreConfirm);
        }

        if (state.awaitingMoreConfirm) {
          timerLabel.textContent = 'Batch complete!';
          if (Date.now() >= state.dialogueUntil) {
            speechBubble.textContent = maybeMentionName(
              "We finished all " + state.prompts.length + " questions! Want me to generate 10 more?",
              0.5
            );
          }
          pauseResumeBtn.innerHTML = '<span aria-hidden="true">⏸️</span><span>Pause</span>';
          pauseResumeBtn.disabled = true;
          nextPromptBtn.disabled = true;
          return;
        }

        pauseResumeBtn.disabled = false;
        nextPromptBtn.disabled = state.isLoadingBatch;

        if (!state.coffeeMode && Date.now() >= state.dialogueUntil) {
          speechBubble.textContent = state.prompts[state.currentIndex] || 'Enjoy your cozy session!';
        }

        pauseResumeBtn.innerHTML = (state.isPaused || state.coffeeMode)
          ? '<span aria-hidden="true">▶️</span><span>Resume</span>'
          : '<span aria-hidden="true">⏸️</span><span>Pause</span>';
        timerLabel.textContent = state.coffeeMode
          ? 'On coffee break (paused)'
          : (state.isPaused ? 'Paused' : 'Next prompt in');
      }

      function getNoticeForSource(source, providerName, errorDetail) {
        const name = providerName || 'API';
        if (source === 'fallback_quota') {
          return name + ' API limit is full (429/quota reached) — using fallback questions instead.';
        }
        if (source === 'fallback_error') {
          const detail = errorDetail ? ' (' + errorDetail + ')' : '';
          return 'Could not reach ' + name + ' API' + detail + ' — using shuffled fallback questions.';
        }
        return '';
      }

      async function loadNextBatch() {
        if (state.isLoadingBatch) return;
        state.isLoadingBatch = true;
        state.awaitingMoreConfirm = false;
        stopTimer();

        if (state.coffeeMode) {
          state.coffeeMode = false;
          setCoffeeProps(false);
          coffeeBtn.classList.remove('active');
        }

        const completedCount = state.prompts.length;
        const targetCount = state.promptCount;

        if (generateMoreBtn) {
          generateMoreBtn.disabled = true;
          generateMoreBtn.textContent = 'Generating 10 more...';
        }
        nextPromptBtn.disabled = true;
        timerLabel.textContent = 'Refreshing prompts...';
        speechBubble.textContent = 'All ' + completedCount + ' done! Grabbing ' + targetCount + ' fresh cozy questions for you...';
        triggerBounce();

        state.previousPrompts = state.previousPrompts.concat(state.prompts).slice(-40);
        state.batchCount += 1;

        const outcome = await fetchGeminiPrompts(state.gameTitle, 200, state.gameCategory, targetCount);

        state.prompts = outcome.prompts;
        state.currentIndex = 0;
        state.remainingSeconds = state.intervalSeconds;
        state.dialogueUntil = 0;
        state.isLoadingBatch = false;
        nextPromptBtn.disabled = false;
        if (generateMoreBtn) {
          generateMoreBtn.disabled = false;
          generateMoreBtn.textContent = '✨ Generate 10 More Questions';
        }

        setStatusNotice(getNoticeForSource(outcome.source, outcome.providerName, outcome.errorDetail));

        if (state.isRunning) {
          renderActiveState();
          triggerBounce();
          startTimer();
        }
      }

      function promptForMoreQuestions() {
        stopTimer();
        state.awaitingMoreConfirm = true;
        state.isPaused = false;
        if (state.coffeeMode) {
          state.coffeeMode = false;
          setCoffeeProps(false);
          coffeeBtn.classList.remove('active');
        }
        state.dialogueUntil = 0;
        triggerBounce();
        renderActiveState();
      }

      function advancePrompt() {
        if (!state.prompts.length || state.isLoadingBatch || state.awaitingMoreConfirm) return;
        if (state.currentIndex + 1 >= state.prompts.length) {
          promptForMoreQuestions();
          return;
        }
        state.currentIndex += 1;
        state.remainingSeconds = state.intervalSeconds;
        state.dialogueUntil = 0;
        if (state.coffeeMode) {
          state.coffeeMode = false;
          setCoffeeProps(false);
          coffeeBtn.classList.remove('active');
        }
        triggerBounce();
        renderActiveState();
      }

      function startTimer() {
        stopTimer();
        state.timerId = window.setInterval(function () {
          if (!state.isRunning || state.isPaused || state.coffeeMode || state.isLoadingBatch || state.awaitingMoreConfirm) {
            return;
          }
          state.remainingSeconds -= 1;
          if (state.remainingSeconds <= 0) {
            advancePrompt();
          } else {
            renderActiveState();
          }
        }, 1000);
      }

      async function startSession() {
        const title = gameTitleInput.value.trim() || 'Chill Variety Session';
        const resolvedCategory = resolveCategory(title);
        state.gameTitle = title;
        state.gameCategory = resolvedCategory;
        state.userName = userNameInput ? userNameInput.value.trim() : '';
        state.promptCount = 10;
        state.intervalSeconds = 1200;
        state.previousPrompts = [];
        state.batchCount = 0;
        state.dialogueUntil = 0;
        state.awaitingMoreConfirm = false;

        const categoryLabel = getCategoryDisplayLabel(resolvedCategory);
        const activeProvider = getActiveProvider();
        startBtn.disabled = true;
        startBtn.textContent = 'Preparing cozy prompts...';
        setStatusNotice(
          activeProvider
            ? 'Generating 10 non-spoiler ' + categoryLabel + ' prompts via ' + activeProvider.name + '...'
            : 'Loading 10 curated ' + categoryLabel + ' prompts...'
        );

        const outcome = await fetchGeminiPrompts(title, 200, resolvedCategory, state.promptCount);

        state.prompts = outcome.prompts;
        state.currentIndex = 0;
        state.remainingSeconds = state.intervalSeconds;
        state.isRunning = true;
        state.isPaused = false;
        state.coffeeMode = false;

        setCoffeeProps(false);
        coffeeBtn.classList.remove('active');
        activeGameBadge.textContent = title;

        setupPanel.classList.add('hidden');
        activePanel.classList.remove('hidden');

        startBtn.disabled = false;
        startBtn.textContent = 'Start Cozy Session';
        setStatusNotice(getNoticeForSource(outcome.source, outcome.providerName, outcome.errorDetail));

        renderActiveState();
        triggerBounce();
        startTimer();
      }

      async function injectDegenQuestion() {
        if (!state.isRunning || state.isLoadingBatch) return;
        degenBtn.disabled = true;
        const originalHtml = degenBtn.innerHTML;
        degenBtn.innerHTML = '<span aria-hidden="true">🔥</span><span>Cooking chaos...</span>';

        const result = await fetchDegenPrompt(state.gameTitle);

        const insertIndex = Math.min(state.currentIndex + 1, state.prompts.length);
        state.prompts.splice(insertIndex, 0, result.text);
        state.currentIndex = insertIndex;
        state.remainingSeconds = state.intervalSeconds;
        state.dialogueUntil = 0;

        if (state.coffeeMode) {
          state.coffeeMode = false;
          setCoffeeProps(false);
          coffeeBtn.classList.remove('active');
        }

        degenBtn.disabled = false;
        degenBtn.innerHTML = originalHtml;

        const notice = getNoticeForSource(result.source, result.providerName, result.errorDetail);
        if (notice) setStatusNotice(notice);

        triggerBounce();
        renderActiveState();
      }

      function togglePause() {
        if (state.coffeeMode) {
          toggleCoffeeBreak();
          return;
        }
        state.isPaused = !state.isPaused;
        renderActiveState();
      }

      function toggleCoffeeBreak() {
        state.coffeeMode = !state.coffeeMode;
        state.isPaused = state.coffeeMode;
        setCoffeeProps(state.coffeeMode);
        coffeeBtn.classList.toggle('active', state.coffeeMode);
        triggerBounce();

        if (state.coffeeMode) {
          state.savedPromptText = speechBubble.textContent;
          speechBubble.textContent = maybeMentionName(
            'Coffee break! Take a sip, blink, and stretch your wrists.',
            0.6
          );
          renderActiveState();
        } else {
          state.dialogueUntil = 0;
          speechBubble.textContent = state.prompts[state.currentIndex] || state.savedPromptText || 'Welcome back!';
          renderActiveState();
        }
      }

      function resetToSetup() {
        stopTimer();
        state.isRunning = false;
        state.isPaused = false;
        state.coffeeMode = false;
        state.awaitingMoreConfirm = false;
        state.dialogueUntil = 0;

        setCoffeeProps(false);
        coffeeBtn.classList.remove('active');
        if (generateMoreBtn) {
          generateMoreBtn.classList.add('hidden');
        }

        activePanel.classList.add('hidden');
        setupPanel.classList.remove('hidden');
        setStatusNotice('');
        speechBubble.textContent = "Ready when you are! Pick a game below and let's hang out.";
      }

      if (layoutDesktopBtn) {
        layoutDesktopBtn.addEventListener('click', function () { setLayoutMode('desktop'); });
      }
      if (layoutPhoneBtn) {
        layoutPhoneBtn.addEventListener('click', function () { setLayoutMode('phone'); });
      }

      selectFoxBtn.addEventListener('click', function () { setPet('fox'); });
      selectUniBtn.addEventListener('click', function () { setPet('uni'); });
      selectCthBtn.addEventListener('click', function () { setPet('cth'); });

      petButton.addEventListener('click', handlePetClick);

      gameTitleInput.addEventListener('input', updateDetectedCategoryUI);
      if (gameCategorySelect) {
        gameCategorySelect.addEventListener('change', updateDetectedCategoryUI);
      }

      if (userNameInput) {
        userNameInput.value = getStoredUserName();
        state.userName = userNameInput.value.trim();
        userNameInput.addEventListener('input', function () {
          saveUserName(userNameInput.value);
        });
      }

      if (apiKeyInput) {
        apiKeyInput.value = getStoredApiKey();
        apiKeyInput.addEventListener('input', function () {
          saveApiKey(apiKeyInput.value.trim());
        });
      }

      if (clearApiKeyBtn) {
        clearApiKeyBtn.addEventListener('click', function () {
          if (apiKeyInput) apiKeyInput.value = '';
          saveApiKey('');
        });
      }

      if (openrouterKeyInput) {
        openrouterKeyInput.value = getStoredKey(OPENROUTER_KEY_STORAGE_KEY);
        openrouterKeyInput.addEventListener('input', function () {
          saveStoredKey(OPENROUTER_KEY_STORAGE_KEY, openrouterKeyInput.value.trim());
        });
      }

      if (clearOpenrouterKeyBtn) {
        clearOpenrouterKeyBtn.addEventListener('click', function () {
          if (openrouterKeyInput) openrouterKeyInput.value = '';
          saveStoredKey(OPENROUTER_KEY_STORAGE_KEY, '');
        });
      }

      if (groqKeyInput) {
        groqKeyInput.value = getStoredKey(GROQ_KEY_STORAGE_KEY);
        groqKeyInput.addEventListener('input', function () {
          saveStoredKey(GROQ_KEY_STORAGE_KEY, groqKeyInput.value.trim());
        });
      }

      if (clearGroqKeyBtn) {
        clearGroqKeyBtn.addEventListener('click', function () {
          if (groqKeyInput) groqKeyInput.value = '';
          saveStoredKey(GROQ_KEY_STORAGE_KEY, '');
        });
      }

      startBtn.addEventListener('click', startSession);
      nextPromptBtn.addEventListener('click', advancePrompt);
      pauseResumeBtn.addEventListener('click', togglePause);
      coffeeBtn.addEventListener('click', toggleCoffeeBreak);
      feedPetBtn.addEventListener('click', feedPet);
      degenBtn.addEventListener('click', injectDegenQuestion);
      if (generateMoreBtn) {
        generateMoreBtn.addEventListener('click', loadNextBatch);
      }
      newSessionBtn.addEventListener('click', resetToSetup);

      updateApiStatusBadge();
      updateDetectedCategoryUI();
    })();