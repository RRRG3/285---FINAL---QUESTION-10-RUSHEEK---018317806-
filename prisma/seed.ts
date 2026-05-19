import { PrismaClient } from "@prisma/client";
import { PlayerRole } from "../types/auction";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

const firstNames = [
  "Aarav",
  "Vivaan",
  "Kabir",
  "Ishaan",
  "Arjun",
  "Rohan",
  "Nikhil",
  "Reyansh",
  "Shaurya",
  "Dev",
  "Vihaan",
  "Kiaan",
  "Aryan",
  "Aditya",
  "Rudra",
  "Veer",
  "Kunal",
  "Yuvan",
  "Neil",
  "Darsh",
  "Theo",
  "Luca",
  "Mason",
  "Ethan",
  "Noah",
  "Leo",
  "Oscar",
  "Finn",
  "Kai",
  "Rafe"
];

const lastNames = [
  "Mehra",
  "Iyer",
  "Rathod",
  "Nair",
  "Gill",
  "Bedi",
  "Kapoor",
  "Menon",
  "Reddy",
  "Ahuja",
  "Saxena",
  "Chopra",
  "Kulkarni",
  "Prasad",
  "Shetty",
  "Malik",
  "Roy",
  "Bose",
  "Patel",
  "Dube",
  "Hayes",
  "Walsh",
  "Reed",
  "Stone",
  "Marsh",
  "Blake",
  "Carter",
  "Frost",
  "Knight",
  "Bennett"
];

const rolePlan: PlayerRole[] = [
  ...Array(28).fill(PlayerRole.BATTER),
  ...Array(18).fill(PlayerRole.WICKETKEEPER),
  ...Array(34).fill(PlayerRole.ALL_ROUNDER),
  ...Array(40).fill(PlayerRole.BOWLER)
];

const nationalities = [
  "India",
  "India",
  "India",
  "Australia",
  "England",
  "South Africa",
  "New Zealand",
  "West Indies",
  "Sri Lanka",
  "Afghanistan"
];

const previousTeams = [
  "Mumbai Comets",
  "Chennai Kingsmen",
  "Bengaluru Royals",
  "Kolkata Knights",
  "Hyderabad Suns",
  "Delhi Capitals XI",
  "Punjab Stallions",
  "Rajasthan Royals XI",
  "Lucknow Giants",
  "Gujarat Titans XI",
  "Uncapped Domestic Pool",
  "Overseas Scout List"
];

const battingStyles = ["Right-hand bat", "Left-hand bat", "Switch-hit threat"];
const bowlingStyles = [
  "Right-arm fast",
  "Left-arm fast",
  "Right-arm leg spin",
  "Left-arm orthodox",
  "Right-arm off spin",
  "Part-time medium",
  "Does not bowl"
];

const roleTags: Record<PlayerRole, string[]> = {
  BATTER: ["Powerplay enforcer", "Spin hitter", "Chase anchor", "Boundary engine"],
  WICKETKEEPER: ["Keeper-finisher", "Fast starter", "Sweep option", "Middle-overs stabilizer"],
  ALL_ROUNDER: ["Two-skill value", "Balance pick", "Death hitter", "Matchup cover"],
  BOWLER: ["Death overs specialist", "New-ball threat", "Middle-overs squeeze", "Variation bowler"]
};

const roleColors: Record<PlayerRole, [string, string, string]> = {
  BATTER: ["#ffcc4d", "#ff3fa4", "#fff1b8"],
  WICKETKEEPER: ["#29a7ff", "#6ee7ff", "#dff8ff"],
  ALL_ROUNDER: ["#28f2a6", "#ffcc4d", "#d8ffe7"],
  BOWLER: ["#a78bfa", "#29a7ff", "#eee8ff"]
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function priceFor(index: number, role: PlayerRole) {
  const base = role === PlayerRole.ALL_ROUNDER ? 90 : role === PlayerRole.BOWLER ? 70 : 55;
  return base + ((index * 37) % 230);
}

const SKIN_TONES = ["#f4c19a", "#e0a37a", "#c98a60", "#a06a4a", "#7c4e32"];
const JERSEY_PRIMARIES = ["#ff3fa4", "#29a7ff", "#ffcc4d", "#28f2a6", "#a78bfa", "#ff6b4a"];
const JERSEY_SECONDARIES = ["#101b2d", "#0b1726", "#1a0f2b", "#0f2131", "#211827"];

function svgForPlayer(name: string, role: PlayerRole, index: number) {
  const [start, end] = roleColors[role];
  const number = String(((index * 13) % 88) + 7).padStart(2, "0");
  const skin = SKIN_TONES[index % SKIN_TONES.length];
  const jersey = JERSEY_PRIMARIES[index % JERSEY_PRIMARIES.length];
  const jerseyDark = JERSEY_SECONDARIES[index % JERSEY_SECONDARIES.length];
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

  // Headwear variants by role
  const headwear =
    role === PlayerRole.WICKETKEEPER
      ? // Wicketkeeper helmet with grill
        `<path d="M232 256C232 184 290 132 360 132C430 132 488 184 488 256V304H232V256Z" fill="${jerseyDark}" />
         <path d="M232 256C232 184 290 132 360 132C430 132 488 184 488 256V268H232V256Z" fill="${jersey}" opacity="0.85" />
         <rect x="244" y="262" width="232" height="44" rx="6" fill="${jerseyDark}" />
         <path d="M256 268H464M256 282H464M256 296H464" stroke="${jersey}" stroke-width="2" opacity="0.6" />
         <path d="M228 230L208 250L228 270" stroke="${jersey}" stroke-width="6" stroke-linecap="round" fill="none" />
         <path d="M492 230L512 250L492 270" stroke="${jersey}" stroke-width="6" stroke-linecap="round" fill="none" />`
      : role === PlayerRole.BOWLER
        ? // Bowler cap
          `<path d="M212 240C212 174 280 124 360 124C440 124 508 174 508 240V258H212V240Z" fill="${jersey}" />
           <path d="M212 248H508V268C508 274 502 280 496 280H224C218 280 212 274 212 268V248Z" fill="${jerseyDark}" />
           <path d="M212 248C212 248 320 226 508 248" stroke="#ffffff" stroke-width="3" opacity="0.4" fill="none" />
           <ellipse cx="360" cy="138" rx="12" ry="8" fill="${jerseyDark}" opacity="0.5" />`
        : // Batter helmet
          `<path d="M226 252C226 178 286 122 360 122C434 122 494 178 494 252V298H226V252Z" fill="${jerseyDark}" />
           <path d="M226 252C226 178 286 122 360 122C434 122 494 178 494 252V264H226V252Z" fill="${jersey}" opacity="0.9" />
           <rect x="252" y="262" width="216" height="38" rx="6" fill="${jerseyDark}" />
           <path d="M260 268H460M260 282H460M260 296H460" stroke="${jersey}" stroke-width="2" opacity="0.55" />
           <path d="M222 232L204 252L222 272" stroke="${jersey}" stroke-width="6" stroke-linecap="round" fill="none" />
           <path d="M498 232L516 252L498 272" stroke="${jersey}" stroke-width="6" stroke-linecap="round" fill="none" />`;

  // Equipment motif (background, decorative)
  const equipment =
    role === PlayerRole.BOWLER
      ? // Cricket ball with seam
        `<g opacity="0.85" transform="translate(548 740) rotate(${(index * 17) % 90})">
           <circle r="58" fill="#a63232" />
           <circle r="58" fill="url(#ballShine-${index})" />
           <path d="M-50 -8C-30 -20 30 -20 50 -8" stroke="#ffffff" stroke-width="3" fill="none" />
           <path d="M-50 8C-30 20 30 20 50 8" stroke="#ffffff" stroke-width="3" fill="none" />
           <path d="M-45 -2L-50 -8M-30 -10L-32 -16M-15 -14L-15 -20M0 -14L0 -20M15 -14L15 -20M30 -10L32 -16M45 -2L50 -8" stroke="#ffffff" stroke-width="2" />
           <path d="M-45 2L-50 8M-30 10L-32 16M-15 14L-15 20M0 14L0 20M15 14L15 20M30 10L32 16M45 2L50 8" stroke="#ffffff" stroke-width="2" />
         </g>`
      : role === PlayerRole.ALL_ROUNDER
        ? // Crossed bat + ball
          `<g opacity="0.78" transform="translate(540 720)">
             <rect x="-12" y="-110" width="24" height="180" rx="8" fill="#f2d98b" transform="rotate(28)" />
             <rect x="-9" y="-110" width="18" height="40" rx="4" fill="#8a6a3a" transform="rotate(28)" />
             <circle cx="-42" cy="22" r="34" fill="#a63232" />
             <path d="M-72 18C-58 8 -26 8 -12 18" stroke="#ffffff" stroke-width="2" fill="none" />
             <path d="M-72 28C-58 38 -26 38 -12 28" stroke="#ffffff" stroke-width="2" fill="none" />
           </g>`
        : // Cricket bat
          `<g opacity="0.82" transform="translate(544 730) rotate(${24 + (index % 4) * 4})">
             <rect x="-14" y="-130" width="28" height="220" rx="10" fill="#f2d98b" />
             <rect x="-10" y="-130" width="20" height="48" rx="5" fill="#8a6a3a" />
             <path d="M-10 -120H10M-10 -100H10M-10 -80H10" stroke="#8a6a3a" stroke-width="1.5" opacity="0.5" />
           </g>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="720" height="900" viewBox="0 0 720 900" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="bg-${index}" x1="0" y1="0" x2="720" y2="900" gradientUnits="userSpaceOnUse">
      <stop stop-color="${start}" />
      <stop offset="0.55" stop-color="#0b1726" />
      <stop offset="1" stop-color="${end}" />
    </linearGradient>
    <radialGradient id="spot-${index}" cx="360" cy="240" r="380" gradientUnits="userSpaceOnUse">
      <stop stop-color="#ffffff" stop-opacity="0.32" />
      <stop offset="0.55" stop-color="#ffffff" stop-opacity="0.04" />
      <stop offset="1" stop-color="#ffffff" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="ballShine-${index}" cx="0" cy="0" r="58" gradientUnits="userSpaceOnUse">
      <stop stop-color="#ffffff" stop-opacity="0.45" />
      <stop offset="0.6" stop-color="#ffffff" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="floor-${index}" x1="0" y1="700" x2="0" y2="900" gradientUnits="userSpaceOnUse">
      <stop stop-color="#000000" stop-opacity="0" />
      <stop offset="1" stop-color="#000000" stop-opacity="0.6" />
    </linearGradient>
  </defs>

  <!-- Card backdrop -->
  <rect width="720" height="900" rx="0" fill="url(#bg-${index})" />

  <!-- Stadium light bloom -->
  <ellipse cx="360" cy="180" rx="420" ry="240" fill="url(#spot-${index})" />

  <!-- Diagonal accent stripes -->
  <g opacity="0.18">
    <path d="M-100 ${280 + (index % 5) * 30}L820 ${100 + (index % 5) * 30}" stroke="${jersey}" stroke-width="42" />
    <path d="M-100 ${360 + (index % 5) * 30}L820 ${180 + (index % 5) * 30}" stroke="#ffffff" stroke-width="2" />
  </g>

  <!-- Big watermark jersey number -->
  <text x="360" y="540" text-anchor="middle" fill="#ffffff" fill-opacity="0.08"
        font-size="420" font-family="Trebuchet MS, Arial, sans-serif" font-weight="900"
        letter-spacing="-12">${number}</text>

  <!-- Halo behind portrait -->
  <ellipse cx="360" cy="380" rx="240" ry="280" fill="#000000" opacity="0.25" />
  <ellipse cx="360" cy="360" rx="200" ry="240" fill="${jersey}" opacity="0.18" />

  <!-- Shoulders / jersey -->
  <path d="M120 740C172 600 256 540 360 540C464 540 548 600 600 740V900H120V740Z" fill="${jersey}" />
  <path d="M120 740C172 600 256 540 360 540C464 540 548 600 600 740V760L360 700L120 760V740Z" fill="${jerseyDark}" opacity="0.55" />

  <!-- Neckline V -->
  <path d="M310 540L360 600L410 540" stroke="${jerseyDark}" stroke-width="6" fill="none" opacity="0.6" />

  <!-- Jersey number patch -->
  <rect x="300" y="640" width="120" height="80" rx="8" fill="#ffffff" opacity="0.12" />
  <text x="360" y="704" text-anchor="middle" fill="#ffffff" font-size="64" font-family="Trebuchet MS, Arial, sans-serif" font-weight="900">${number}</text>

  <!-- Neck -->
  <rect x="324" y="430" width="72" height="120" rx="20" fill="${skin}" />
  <rect x="324" y="430" width="72" height="32" rx="16" fill="#000000" opacity="0.15" />

  <!-- Face (oval) -->
  <ellipse cx="360" cy="360" rx="108" ry="128" fill="${skin}" />
  <!-- Cheek shading -->
  <ellipse cx="318" cy="396" rx="22" ry="14" fill="#000000" opacity="0.08" />
  <ellipse cx="402" cy="396" rx="22" ry="14" fill="#000000" opacity="0.08" />
  <!-- Eyes (just shadow strips for stylized look) -->
  <rect x="298" y="356" width="42" height="6" rx="3" fill="#101b2d" opacity="0.8" />
  <rect x="380" y="356" width="42" height="6" rx="3" fill="#101b2d" opacity="0.8" />
  <!-- Brow -->
  <path d="M296 344C310 338 332 338 342 344" stroke="#101b2d" stroke-width="4" stroke-linecap="round" opacity="0.7" fill="none" />
  <path d="M378 344C390 338 412 338 424 344" stroke="#101b2d" stroke-width="4" stroke-linecap="round" opacity="0.7" fill="none" />
  <!-- Nose hint -->
  <path d="M360 380V412" stroke="#000000" stroke-width="3" stroke-linecap="round" opacity="0.18" fill="none" />
  <!-- Mouth -->
  <path d="M336 432C348 442 372 442 384 432" stroke="#5a2222" stroke-width="4" stroke-linecap="round" fill="none" />

  <!-- Headwear (helmet / cap) -->
  ${headwear}

  <!-- Equipment motif behind shoulder -->
  ${equipment}

  <!-- Card initials chip (very subtle, lower-right corner of portrait) -->
  <rect x="486" y="624" width="92" height="56" rx="12" fill="#ffffff" opacity="0.1" />
  <text x="532" y="664" text-anchor="middle" fill="#ffffff" font-size="28"
        font-family="Trebuchet MS, Arial, sans-serif" font-weight="900" opacity="0.85">${initials}</text>

  <!-- Floor fade -->
  <rect x="0" y="700" width="720" height="200" fill="url(#floor-${index})" />

  <!-- Card edge highlight -->
  <rect x="0" y="0" width="720" height="900" fill="none" stroke="#ffffff" stroke-opacity="0.06" stroke-width="2" />
</svg>`;
}

async function main() {
  const assetsDir = path.join(process.cwd(), "public", "assets", "generated");
  fs.mkdirSync(assetsDir, { recursive: true });

  await prisma.vote.deleteMany();
  await prisma.activityLog.deleteMany();
  await prisma.watchlist.deleteMany();
  await prisma.player.deleteMany();
  await prisma.user.deleteMany();

  const demoUser = await prisma.user.create({
    data: {
      name: "Demo Owner",
      email: "demo@auctionxi.local",
      passwordHash: await bcrypt.hash("demo1234", 10)
    }
  });

  await prisma.user.create({
    data: {
      name: "Market Scout",
      email: "scout@auctionxi.local",
      passwordHash: await bcrypt.hash("demo1234", 10)
    }
  });

  const createdPlayers = [];
  for (let index = 0; index < 120; index += 1) {
    const role = rolePlan[index];
    const firstIdx = index % firstNames.length;
    const lastIdx =
      (firstIdx + Math.floor(index / firstNames.length) * 7) % lastNames.length;
    const name = `${firstNames[firstIdx]} ${lastNames[lastIdx]}`;
    const id = `player-${String(index + 1).padStart(3, "0")}-${slugify(name)}`;
    const tags = [
      roleTags[role][index % roleTags[role].length],
      index % 3 === 0 ? "Uncapped upside" : index % 3 === 1 ? "Playoff temperament" : "High ceiling",
      index % 4 === 0 ? "Budget watch" : index % 4 === 1 ? "Power surge" : index % 4 === 2 ? "Matchup pick" : "Leadership edge"
    ];
    const imageSvgPath = `/assets/generated/${id}.svg`;
    fs.writeFileSync(path.join(assetsDir, `${id}.svg`), svgForPlayer(name, role, index));

    createdPlayers.push(
      await prisma.player.create({
        data: {
          id,
          name,
          role,
          nationality: nationalities[(index * 5 + (role === PlayerRole.BOWLER ? 2 : 0)) % nationalities.length],
          age: 19 + ((index * 3) % 18),
          battingStyle: battingStyles[index % battingStyles.length],
          bowlingStyle:
            role === PlayerRole.BATTER || role === PlayerRole.WICKETKEEPER
              ? bowlingStyles[6]
              : bowlingStyles[(index * 2) % 6],
          basePrice: priceFor(index, role),
          previousTeam: previousTeams[(index * 3) % previousTeams.length],
          formRating: 48 + ((index * 11) % 50),
          riskRating: 22 + ((index * 13) % 72),
          strikeRate: Number((118 + ((index * 7) % 72) + (role === PlayerRole.BOWLER ? -18 : 0)).toFixed(1)),
          economy: Number((6.2 + ((index * 5) % 34) / 10).toFixed(1)),
          wickets: role === PlayerRole.BATTER ? (index * 3) % 12 : 18 + ((index * 9) % 84),
          runs: role === PlayerRole.BOWLER ? 80 + ((index * 17) % 460) : 420 + ((index * 71) % 2200),
          tags: JSON.stringify(tags),
          scoutingBlurb: `${tags[0]} with ${tags[1].toLowerCase()} profile. Auction room sees ${tags[2].toLowerCase()} value if the price stays disciplined.`,
          imageSvgPath
        }
      })
    );
  }

  const marketUser = await prisma.user.findUniqueOrThrow({
    where: { email: "scout@auctionxi.local" }
  });

  for (const [index, player] of createdPlayers.entries()) {
    const demoDecision = index % 9 === 0 ? "PASS" : index % 5 === 0 ? "SKIP" : "BID";
    const marketDecision = player.formRating > player.riskRating || index % 6 === 0 ? "BID" : "PASS";

    await prisma.vote.create({
      data: {
        userId: marketUser.id,
        playerId: player.id,
        decision: marketDecision
      }
    });

    if (index < 18) {
      await prisma.vote.create({
        data: {
          userId: demoUser.id,
          playerId: player.id,
          decision: demoDecision
        }
      });
    }
  }

  await prisma.activityLog.create({
    data: {
      userId: demoUser.id,
      action: "SEED_COMPLETE",
      metadata: JSON.stringify({ players: 120 })
    }
  });

  console.log("Seeded Auction XI with 120 generated players and demo users.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
