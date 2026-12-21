// Public campaign settings. The build inserts the resolved quiz origin here.
globalThis.CAMPAIGN = Object.freeze({
  quizURL: "https://bohan107.github.io/travix-mbti-preview/",
  campaignPost: "",
  profile: "https://x.com/Travix_fi"
});
globalThis.QUESTIONS = [
  ["Your group chat shares a trade as a Christmas gift. You:", ["Thanks. I have trust issues.", "I"], ["Already in. Never refuse a gift.", "E"], "ESFJ"],
  ["This coin: great story, ugly chart. You:", ["Long it. Charts are just lines.", "N"], ["Chart says no. I obey.", "S"], "ISFP"],
  ["Christmas Eve, 2am. Your long is one candle from its stop. You:", ["Let it hit. Back to sleep.", "T"], ["Move the stop. It’s Christmas.", "F"], "ISTP"],
  ["Before you open a position, you have:", ["A feeling and a thumb.", "P"], ["Entry, stop, target. Color-coded.", "J"], "ESTJ"]
];
const profiles = [
  ["ISTJ","The Stop-Loss Monk","Your trade journal has a table of contents. Your last all-in bet still has its own chapter under “Never Again.”","ESTP","ENFP","One unplanned trade. You’ll return it with the receipt.","#7DF2CE"],
  ["ISFJ","The Stocking Hoarder","Perfect levels. Perfect alerts. You still knit a tiny stocking for every losing trade you can’t let go of.","ESFP","ENTP","Permission to let that one bag go. You know which one.","#FFB1C5"],
  ["INFJ","The Lonely Prophet","You called it six months early in a 40-post thread. Eleven views. You sold the day before it took off.","ENFP","ESTP","One reader who actually finishes your thread.","#C6ACFF"],
  ["INTJ","The Macro Hermit","A three-year thesis, a four-phase plan, and absolutely nobody to tell. Just how you like it.","ENTP","ESFP","A market that finally agrees with your thesis. ETA: 2029.","#94C9FF"],
  ["ISTP","The 3AM Sniper","In at 3:02. Out at 3:07. Asleep by 3:10. Even your roommate thinks you just got up for water.","ESTJ","ENFJ","A 3am wick with your name on it.","#90E3FA"],
  ["ISFP","The Chart Artist","Your trend lines belong in a museum. Your entry belongs in a true crime documentary.","ESFJ","ENTJ","A frame for your chart and a stop-loss for your feelings.","#FFAA7B"],
  ["INFP","The Bagholder Poet","Every position has a name and a backstory. You call it adoption, and you never sell family.","ENFJ","ESTJ","A stop-loss you will actually respect.","#FFA7D8"],
  ["INTP","The Galaxy Brain","Fourteen theories for the next rally. You traded two at 3am, both with stops. The other twelve are a podcast for one.","ENTJ","ESFJ","A backtest that actually finishes, and eight hours of sleep.","#B9BEFF"],
  ["ESTJ","The Desk Sergeant","Your group chat has an 8am stand-up and mandatory stops. Nobody asked. Everybody needed it.","ISTP","INFP","A group chat that actually reads the pinned rules.","#C0E788"],
  ["ESFJ","The Eggnog Host","You cheer every win, console every wipeout, and hold the group’s worst bag so nobody holds it alone.","ISFP","INTP","Someone who asks how YOUR trade went.","#FFCD82"],
  ["ENFJ","The Spaces Preacher","You convinced 400 people the coin was about to fly. Too bad the coin missed your Space.","INFP","ISTP","400 listeners and one coin that actually listens.","#FF928E"],
  ["ENTJ","The CEO of 5x","You run a $500 account like a hedge fund. Head of Risk, Chief Strategist, coffee intern. All you.","INTP","ISFP","A Head of Risk who isn’t also you.","#FFDD61"],
  ["ESTP","The Wick Hunter","You live for the wick. Tight stops, tighter attention span. You entered another trade halfway through this sentence.","ISTJ","INFJ","A wick so clean it gets its own Christmas card.","#FFB54B"],
  ["ESFP","The Liquidation Elf","Max leverage. No stop. The PnL screenshot is already in the chat. Win or wipeout, you’re the entertainment.","ISFJ","INTJ","A liquidation price more than 0.4% away.","#BAF076"],
  ["ENFP","The Narrative Surfer","You’re first into every new narrative and last out of every bag. Somehow, it’s always the same coins.","INFJ","ISTJ","One narrative you actually take profit on.","#61EBD8"],
  ["ENTP","The Contrarian Gremlin","You short whatever the timeline loves just to win the argument. One good call buys a year of bragging rights.","INTJ","ISFJ","A timeline that’s wrong every single day. Heaven.","#E6A9FC"]
];
// The collectible carries one short punchline. The full read stays in the quiz.
const quips={
 ISTJ:"I even backtest my regrets.",
 ISFJ:"Every bag gets a stocking.",
 INFJ:"Called it. Sold yesterday.",
 INTJ:"My thesis matures in 2029.",
 ISTP:"In at 3:02. Asleep by 3:10.",
 ISFP:"Great lines. Criminal entries.",
 INFP:"I can’t sell family.",
 INTP:"14 theories. Two trades.",
 ESTJ:"Read the pinned message.",
 ESFJ:"We hold bags together.",
 ENFJ:"400 listeners. Zero buyers.",
 ENTJ:"My $500 fund has a board.",
 ESTP:"Blink and I’m out.",
 ESFP:"Max leverage. Merry Rektmas.",
 ENFP:"First in. Last out. Again.",
 ENTP:"I shorted the group chat."
};
globalThis.TYPES = Object.fromEntries(profiles.map(([code,name,roast,partner,nemesis,gift,color]) => [code,{code,name,quip:quips[code],roast,partner,nemesis,gift,color}]));
globalThis.getType = choices => choices.map((v,i)=>QUESTIONS[i][v][1]).join("");

