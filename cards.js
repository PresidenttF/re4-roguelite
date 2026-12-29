// Cards and starting kits as they are in the mod (Roguelite.cpp, RogueliteText.h). _dev/check.js compares the texts.
// [Arabic name, English name, Arabic blessing, English blessing, Arabic curse, English curse, effect on the numbers shown, kind of curse (CurseKind)]
const CARDS = [
  ["الجشع", "Greed", "فلوس الغرف ×1.5", "Room money ×1.5", "تتلقى ضرر أكثر 20%", "You take 20% more damage", { money: 1.5, hurt: 1.2 }, "Hurt"],
  ["مصاص الدماء", "Vampire", "تتعالج 4% مع كل قتلة", "Heal 4% with every kill", "لا علاج بعد الغرف", "No healing between rooms", {}, "NoHeal"],
  ["المدفع الزجاجي", "Glass Cannon", "ضرر الأسلحة النارية +30%", "Gun damage +30%", "صحتك القصوى -25%", "Your max health -25%", { gun: 1.3, hp: .75 }, "MaxHp"],
  ["جلد حديدي", "Iron Skin", "صحتك القصوى +30%", "Your max health +30%", "الأعداء أسرع 15%", "Enemies 15% faster", { hp: 1.3, espd: 1.15 }, "FoeSpeed"],
  ["المقاتل المحترف", "Knife Fighter", "ضرر السكين +50%", "Knife damage +50%", "ضرر الأسلحة النارية -10%", "Gun damage -10%", { knife: 1.5, gun: .9 }, "Guns"],
  ["صائد الجوائز", "Bounty Hunter", "مكافأة النخبة ×2", "Elite reward ×2", "عدو نخبة إضافي في كل غرفة", "One more elite enemy in every room", {}, "Elites"],
  ["السوق السوداء", "Black Market", "أسعار التاجر -35%", "Merchant prices -35%", "فلوس الغرف ×0.7", "Room money ×0.7", { price: .65, money: .7 }, "Gold"],
  ["جزار المناشير", "Chainsaw Butcher", "مكافأة أبو منشار ×2 والنخبة ×1.5", "Chainsaw man reward ×2, elite reward ×1.5", "ما تتعالج عند نهاية الغرفة، لمدة 3 غرف", "No healing after rooms, for 3 rooms", {}, "NoHeal"],
  ["المقامر", "Gambler", "نص الحظ: 12000 بيزيتا الآن", "Half the time: 12000 pesetas now", "نص الحظ: تخسر نص فلوسك ونص صحتك", "Half the time: lose half your money and half your health", {}, "Luck"],
  ["المرتزق", "Mercenary", "5000 بيزيتا الآن", "5000 pesetas now", "الأعداء أسرع 10%", "Enemies 10% faster", { espd: 1.1 }, "FoeSpeed"],
  ["قلب الأسد", "Lionheart", "صحتك القصوى +50%", "Your max health +50%", "ضرر الأسلحة النارية -15%", "Gun damage -15%", { hp: 1.5, gun: .85 }, "Guns"],
  ["النصل الملعون", "Cursed Blade", "ضرر السكين ×2", "Knife damage ×2", "صحتك القصوى -20%", "Your max health -20%", { knife: 2, hp: .8 }, "MaxHp"],
  ["الذخيرة الثقيلة", "Heavy Rounds", "ضرر الأسلحة النارية +20%", "Gun damage +20%", "أسعار التاجر +30%", "Merchant prices +30%", { gun: 1.2, price: 1.3 }, "Price"],
  ["صفقة العمر", "Deal of a Lifetime", "أسعار التاجر -50%", "Merchant prices -50%", "صحة الأعداء +20%", "Enemy health +20%", { price: .5, ehp: 1.2 }, "FoeHp"],
  ["دماء النخبة", "Elite Blood", "مكافأة النخبة ×3", "Elite reward ×3", "عدوين نخبة إضافيين في كل غرفة", "Two more elite enemies in every room", {}, "Elites"],
  ["الطبيب الميداني", "Field Medic", "بخاخين إسعاف + عشبتين خضر", "2 first aid sprays + 2 green herbs", "الأعداء ما يطيحون ذخيرة غرفتين", "Enemies drop no ammo for 2 rooms", {}, "Ammo"],
  ["خبير المتفجرات", "Demolition Expert", "3 قنابل + قنبلة لهب + قنبلة ضوئية", "3 grenades + incendiary + flash grenade", "تخسر تخطي واحد", "Lose one skip", { skip: -1 }, "Skip"],
  ["هدنة قصيرة", "Short Truce", "علاج كامل + تخطي إضافي", "Full heal + extra skip", "3 نخبة زيادة في الغرفة الجاية", "3 more elite enemies in the next room", { skip: 1 }, "Elites"],
];
const NONE = ["بدون لعنة", "No curse"];
const RARE = [
  ["الوقفة الأخيرة", "Last Stand", "لو نزلت صحتك تحت 20% ترجع 60% (مرة وحدة)", "Below 20% health you go back to 60% (once)", ...NONE, {}],
  ["ذخيرة لا تنتهي", "Infinite Ammo", "مخزن سلاحك ما ينقص في الغرفة الجاية", "Your magazine never empties in the next room", ...NONE, {}],
  ["كنز مدفون", "Buried Treasure", "15000 بيزيتا الآن", "15000 pesetas now", ...NONE, {}],
  ["جندي خارق", "Super Soldier", "صحتك القصوى +20% وضرر الأسلحة +15%", "Your max health +20%, gun damage +15%", ...NONE, { hp: 1.2, gun: 1.15 }],
  ["حقيبة الصياد", "Hunter's Bag", "ستاك ذخيرة كامل لكل سلاح معك", "A full stack of ammo for every gun you carry", ...NONE, {}],
  ["روح المحارب", "Warrior Spirit", "علاج كامل وصحتك القصوى +30%", "Full heal, your max health +30%", ...NONE, { hp: 1.3 }],
];
const LEGEND = [
  ["غضب الجحيم", "Hell's Wrath", "ضرر الأسلحة ×1.6 وضرر السكين ×2", "Gun damage ×1.6, knife damage ×2", ...NONE, { gun: 1.6, knife: 2 }],
  ["الخلود", "Immortality", "تنجو من الموت 3 مرات وصحتك القصوى +30%", "Survive death 3 times, your max health +30%", ...NONE, { hp: 1.3 }],
  ["ملك الذهب", "King of Gold", "فلوس الغرف ×2.5 وأسعار التاجر -40%", "Room money ×2.5, merchant prices -40%", ...NONE, { money: 2.5, price: .6 }],
  ["سيد الدماء", "Blood Lord", "تتعالج 12% مع كل قتلة", "Heal 12% with every kill", ...NONE, {}],
  ["الجبار", "The Mighty", "مخزنك ما ينقص 5 غرف وضرر الأسلحة +25%", "Magazine never empties for 5 rooms, gun damage +25%", ...NONE, { gun: 1.25 }],
  ["الحاصد", "The Reaper", "الأعداء أبطأ 20% وصحتهم -25%", "Enemies 20% slower, their health -25%", ...NONE, { espd: .8, ehp: .75 }],
];
const KITS = [
  ["المقاتل: مسدس وسلاح رئيسي", "Fighter: a handgun and a main weapon"],
  ["القنّاص: بندقية وذخيرة وفيرة، خلّهم بعيد", "Sniper: a rifle and plenty of ammo, keep them far"],
  ["الجزّار: شوزن فقط، قاتل من قريب", "Butcher: only a shotgun, fight up close"],
  ["الرشّاش: TMP ورصاص لا ينتهي... تقريباً", "Gunner: a TMP and endless bullets... almost"],
  ["الماغنوم: رصاص قليل، كل طلقة تسوى ذهب", "Magnum: few rounds, each worth its weight in gold"],
  ["المفجّر: ألغام وقنابل، فجّر كل شيء", "Bomber: mines and grenades, blow everything up"],
  ["الترسانة: أربعة أسلحة ورصاص قليل لكل واحد", "Arsenal: four guns, little ammo for each"],
  ["المسدسان: مسدسان ورصاص كثير", "Two handguns: lots of bullets"],
  ["الصاروخ: شوزن وRPG بطلقة واحدة، احفظها للوقت الصح", "Rocket: a shotgun and an RPG with one shot, save it for the right moment"],
  ["الجائزة الكبرى: Handcannon!", "Jackpot: Handcannon!"],
  ["السكّين: بلا أسلحة! ضرر سكينك ×2 وقنابل وعلاج و20 ألف للتاجر", "Knife: no guns! Knife damage ×2, grenades, healing and 20,000 to spend"],
  ["الثقيل: شوزن وماغنوم، ذخيرة قليلة وضربات قاتلة", "Heavy: shotgun and magnum, little ammo, deadly shots"],
  ["الصياد: بندقية وراجمة ألغام، اصطادهم من بعيد", "Hunter: a rifle and a mine thrower, hunt from afar"],
  ["الشيكاغو: Chicago Typewriter، ورصاصه ينتهي فلا تسرف", "Chicago Typewriter: its ammo runs out, don't waste it"],
  ["المقامر: سلاحين عشوائيين وفلوس على حظك", "Gambler: two random guns, and money if you're lucky"],
  ["الثلاثي: مسدس وTMP وشوزن، شوي من كل شيء", "Trio: handgun, TMP and shotgun, a bit of everything"],
];
