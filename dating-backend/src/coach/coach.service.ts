import { Injectable } from '@nestjs/common';

interface FlaggedContext {
  text: string;
  matchName: string;
}

const TIPS = [
  'Be genuinely curious — ask follow-up questions about what they share.',
  'Keep your first message short and specific to something in their video.',
  'Avoid generic openers like "hey" — reference something real you noticed.',
  'Confidence comes across in how you carry yourself on camera, not just what you say.',
  'Don\'t rush — great connections build naturally over several exchanges.',
  'Be yourself from the start. Authenticity is more attractive than perfection.',
  'Listen actively — people feel valued when they know they\'ve been heard.',
  'Humor goes a long way, but read the room before going full comedian.',
  'Share something real about yourself early — vulnerability invites vulnerability.',
  'End conversations on a high note so they look forward to your next message.',
];

const KEYWORDS: Record<string, string> = {
  'first message': 'A great first message is short, specific, and ends with a question — like "That hiking spot looks incredible, where is that?"',
  'first date': 'Suggest something low-pressure — coffee, a walk, or something active. It keeps things relaxed and easy to cut short if needed.',
  nervous: 'Nerves are normal! Try focusing on the other person instead of yourself — genuine curiosity is calming.',
  shy: 'Shyness can actually be charming. Start with a simple, low-pressure comment on something in their video.',
  rejected: 'Rejection stings, but it\'s just a numbers game. Each "no" gets you closer to the right person. Keep going.',
  ghosted: 'Being ghosted says more about them than you. Don\'t take it personally — move forward with confidence.',
  boring: 'To avoid being boring, ask open-ended questions and share your own stories. Make it a real conversation.',
  awkward: 'Awkward moments can actually be endearing. Own it with humor and it becomes a fun memory.',
  message: 'A great opener is short, specific, and ends with a question. Reference something real from their video.',
  date: 'Suggest something low-pressure for a first date — coffee, a walk, or something active. It keeps things relaxed.',
  first: 'First impressions are about energy more than words. Be warm, be present, and smile.',
  confidence: 'Confidence is built through action, not thought. Put yourself out there and it grows naturally.',
  video: 'Your video is your first impression. Be natural, let your personality show, and don\'t overthink it.',
  bio: 'A great bio is specific and a little playful. Instead of "I love hiking", try "always planning the next trail — send trail recs 🏔️".',
};

@Injectable()
export class CoachService {
  getAdvice(data: { prompt?: string; flaggedMessages?: FlaggedContext[] }): { advice: string } {
    const prompt = (data.prompt ?? '').toLowerCase();
    const flagged = data.flaggedMessages ?? [];

    if (flagged.length > 0) {
      const matchName = flagged[0].matchName;
      const excerpts = flagged.map((f) => `"${f.text}"`).join(', ');
      const baseAdvice = this.getKeywordAdvice(prompt);
      return {
        advice: `Looking at the flagged message${flagged.length > 1 ? 's' : ''} from ${matchName} — ${excerpts}. ${baseAdvice}`,
      };
    }

    return { advice: this.getKeywordAdvice(prompt) };
  }

  private getKeywordAdvice(prompt: string): string {
    for (const [keyword, response] of Object.entries(KEYWORDS)) {
      if (prompt.includes(keyword)) return response;
    }
    return TIPS[Math.floor(Math.random() * TIPS.length)];
  }
}
