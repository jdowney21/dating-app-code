import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lesson } from './lesson.entity';
import { UserProgress } from './user-progress.entity';

// userId now passed in from @CurrentUser() decorator — no hardcoded ID here

const SEED_LESSONS = [
  {
    order: 1, category: 'Profile', estimatedMinutes: 5, isPremium: false,
    title: 'Your Video Is Your First Impression',
    description: 'Learn how to make a video that shows the real you.',
    content: `Your video is the first thing someone sees before they ever read your bio or send a message. It sets the entire tone.\n\n**Be yourself on camera**\nAuthenticity beats perfection every time. A slightly shaky phone video where you're genuinely laughing will outperform a perfectly lit, scripted clip where you look stiff.\n\n**Show, don't tell**\nInstead of saying "I love coffee" in your bio, film yourself at your favorite café. Let people see your world.\n\n**The first 2 seconds matter most**\nPeople swipe fast. Start your video mid-action — hiking, cooking, laughing with friends. Don't open with a static shot of your face.\n\n**Good lighting, natural sound**\nFilm near a window. Use natural light. Skip the ring light if it makes you look like you're in an interrogation room.\n\n**Action item:** Record one 15-second video this week doing something you genuinely enjoy. Don't overthink it.`,
  },
  {
    order: 2, category: 'Messaging', estimatedMinutes: 5, isPremium: false,
    title: 'Writing Openers That Get Replies',
    description: 'The first message sets the tone for everything.',
    content: `Most first messages fail because they're generic. "Hey" and "How are you?" get ignored — not because the sender is bad, but because they're forgettable.\n\n**The formula: Specific + Curious + Short**\nReference something real from their video or bio, show genuine interest, and keep it under two sentences.\n\n❌ "Hey, you seem cool!"\n✅ "That bookshelf behind you in your video — are those organized by genre or color? Asking for my chaotic shelf."\n\n**End with a question**\nA question invites a response. Without one, your message is a dead end.\n\n**Don't overthink it**\nSpend 60 seconds max on a first message. The goal is to start a conversation, not write a novel.\n\n**Action item:** Find three things in someone's video you could genuinely comment on. Write one opener using the formula above.`,
  },
  {
    order: 3, category: 'Engagement', estimatedMinutes: 4, isPremium: false,
    title: 'Reading Energy in Video Comments',
    description: 'How to interpret what someone\'s comment style says about them.',
    content: `Comments on your video are data. The way someone comments tells you a lot about how they communicate and what they noticed.\n\n**Short comments with emoji** — casual, low-effort. They liked the vibe but aren't invested yet. Match their energy: keep your reply light and fun.\n\n**Detailed comments** — they paid attention. They're interested. This is your green light to go deeper in conversation.\n\n**Questions in comments** — gold. They want to know more. Answer fully and turn it back on them.\n\n**Inside-joke style comments** — high engagement. They want to establish a rapport. Play along.\n\n**Red flags in comments:**\n- Generic compliments with no specifics ("you're so pretty")\n- Immediately pushing to move to another platform\n- Comments that feel copy-pasted\n\n**Action item:** Go through your last 5 comments received and categorize them using the above. Notice any patterns?`,
  },
  {
    order: 4, category: 'Messaging', estimatedMinutes: 6, isPremium: false,
    title: 'The Art of the Follow-Up',
    description: 'Keep conversations alive without being pushy.',
    content: `Most conversations die not because of lack of interest — but because of poor follow-up timing and technique.\n\n**Wait for a natural gap before following up**\nIf you sent a message and got no reply, wait at least 24-48 hours before following up. More than one follow-up message looks desperate.\n\n**The good follow-up adds value**\nDon't just say "Hey, just checking in!" Instead:\n✅ "Saw this and thought of what you said about hiking — [link/observation]"\n✅ "Random but I tried that coffee place you mentioned — you were right"\n\n**Know when to let it go**\nTwo unanswered messages is your limit. If they're not responding, they're not interested right now. Move forward.\n\n**Conversations need momentum, not pressure**\nThe best conversations feel effortless. If you're working too hard to keep it going, step back.\n\n**Action item:** Review a conversation that faded. What was the last message? What could have been said instead to keep momentum?`,
  },
  {
    order: 5, category: 'Dating', estimatedMinutes: 5, isPremium: false,
    title: 'Planning a Low-Pressure First Date',
    description: 'The best first dates are simple, short, and fun.',
    content: `The dinner-and-movie first date is outdated. Here's why: dinner is long, faces you across a table in awkward silence, and movies prevent conversation entirely.\n\n**The golden rule: 60–90 minutes, active, public**\nCoffee, a walk, mini golf, a farmers market — these have built-in conversation starters and natural exit points if needed.\n\n**Suggest, don't ask**\nWeak: "What do you want to do?"\nStrong: "There's a great coffee spot near downtown — want to check it out Saturday afternoon?"\n\n**Plan for contingency**\nIf coffee goes well, suggest a walk. Keep it organic. Never plan a second activity in advance — let it happen naturally.\n\n**What to talk about:**\n- What they're excited about lately\n- Funny or embarrassing stories\n- Current obsessions (shows, hobbies, travel)\n- Avoid: exes, politics, trauma-dumping on a first date\n\n**Action item:** Pick a coffee spot or low-key activity near you and practice suggesting it in a message. Keep it specific and confident.`,
  },
  {
    order: 6, category: 'Resilience', estimatedMinutes: 4, isPremium: false,
    title: 'Recovering From Being Ghosted',
    description: 'It happens to everyone. Here\'s how to handle it with dignity.',
    content: `Getting ghosted feels personal. It's not.\n\n**Why ghosting happens (usually):**\n- They matched with someone else they clicked with more\n- Life got busy or complicated\n- They're conflict-averse and don't know how to say they're not interested\n- They're not ready for something real\n\nNone of these are about you.\n\n**What NOT to do:**\n- Send multiple follow-up messages\n- Post-mortem the conversation looking for what went wrong\n- Take it as a signal that something is wrong with you\n\n**What to do instead:**\n1. Give it 48 hours, then send one casual follow-up if you felt a real connection\n2. If still nothing — archive it mentally and move on\n3. Put energy into someone who's actively showing interest\n\n**Reframe it:** Ghosting is someone telling you they're not the right person — just doing it inefficiently. You saved time.\n\n**Action item:** Write down one thing you learned from a conversation that went well, regardless of the outcome.`,
  },
  {
    order: 7, category: 'Profile', estimatedMinutes: 5, isPremium: true,
    title: 'Confident Body Language on Camera',
    description: 'What your posture and presence communicate before you say a word.',
    content: `People decide how they feel about you in the first seconds of your video — mostly based on non-verbal cues.\n\n**Posture**\nSit or stand tall. Shoulders back, not hunched. This communicates confidence and openness subconsciously.\n\n**Eye contact with the lens**\nLooking at the camera feels like eye contact to the viewer. Looking at the screen while recording creates a disconnect.\n\n**Smile before you speak**\nWarm, genuine smiles are magnetic. A slight smile when you're not talking signals that you're enjoying life.\n\n**Hands and gestures**\nNatural hand gestures while speaking increase how engaging and trustworthy you appear. Stiff, hands-at-sides looks uncomfortable.\n\n**Energy calibration**\nHigh energy is not the same as loud. Match your natural energy but elevate it slightly for camera — cameras compress energy by about 20%.\n\n**Action item:** Watch your last video back with the sound off. What does your body language communicate? Adjust one thing.`,
  },
  {
    order: 8, category: 'Engagement', estimatedMinutes: 6, isPremium: true,
    title: 'Turning a Match Into a Conversation',
    description: 'Bridge the gap from mutual interest to real connection.',
    content: `Matching is easy. Starting a real conversation is where most people stall.\n\n**The transition from comment to DM**\nIf you've been going back and forth in comments, move to DMs naturally:\n✅ "I feel like we could talk about this forever — sliding into your DMs"\n\n**Depth over breadth**\nDon't ask five surface questions rapid-fire. Ask one good question, listen fully to the answer, and follow up on what they said.\n\n**The vulnerability ladder**\nGreat conversations go deeper gradually. Share something real (not heavy) early to signal it's safe to do the same.\n\n**Shared experience = connection**\nFind one thing you both care about and go deep on it. Inside references build rapport fast.\n\n**Know when to suggest a call or meeting**\nText conversations have a ceiling. After 3-5 good exchanges, suggest a video call or a meet-up. The longer you wait, the more it feels like pen pals.\n\n**Action item:** Next conversation, try asking one follow-up question based entirely on something they said. See how much deeper it goes.`,
  },
];

@Injectable()
export class LessonsService implements OnModuleInit {
  constructor(
    @InjectRepository(Lesson)
    private readonly lessonRepo: Repository<Lesson>,
    @InjectRepository(UserProgress)
    private readonly progressRepo: Repository<UserProgress>,
  ) {}

  async onModuleInit() {
    const count = await this.lessonRepo.count();
    if (count === 0) {
      await this.lessonRepo.save(SEED_LESSONS);
    }
  }

  async findAll(userId: string): Promise<(Lesson & { completed: boolean })[]> {
    const lessons = await this.lessonRepo.find({ order: { order: 'ASC' } });
    const progress = await this.progressRepo.find({ where: { userId } });
    const completedIds = new Set(progress.map((p) => p.lessonId));
    return lessons.map((l) => ({ ...l, completed: completedIds.has(l.id) }));
  }

  async complete(lessonId: string, userId: string): Promise<UserProgress> {
    const existing = await this.progressRepo.findOne({ where: { userId, lessonId } });
    if (existing) return existing;
    return this.progressRepo.save({ userId, lessonId });
  }

  async getProgress(userId: string): Promise<{ completed: number; total: number }> {
    const total = await this.lessonRepo.count();
    const completed = await this.progressRepo.count({ where: { userId } });
    return { completed, total };
  }
}
