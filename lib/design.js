export const PLAT = {
  email: ["fas fa-envelope", "#EA4335", "mailto:", "Email"],
  whatsapp: ["fab fa-whatsapp", "#1FAF54", "https://wa.me/", "WhatsApp"],
  instagram: [
    "fab fa-instagram",
    "#E4405F",
    "https://instagram.com/",
    "Instagram",
  ],
  facebook: [
    "fab fa-facebook-f",
    "#1877F2",
    "https://facebook.com/",
    "Facebook",
  ],
  github: ["fab fa-github", "#181717", "https://github.com/", "GitHub"],
  snapchat: [
    "fab fa-snapchat",
    "#B89B00",
    "https://snapchat.com/add/",
    "Snapchat",
  ],
  youtube: ["fab fa-youtube", "#FF0000", "https://youtube.com/", "YouTube"],
  twitter: ["fab fa-x-twitter", "#111111", "https://twitter.com/", "Twitter"],
  linkedin: [
    "fab fa-linkedin-in",
    "#0A66C2",
    "https://linkedin.com/in/",
    "LinkedIn",
  ],
  tiktok: ["fab fa-tiktok", "#111111", "https://tiktok.com/@", "TikTok"],
  discord: [
    "fab fa-discord",
    "#5865F2",
    "https://discord.com/users/",
    "Discord",
  ],
  telegram: ["fab fa-telegram", "#1E96C8", "https://t.me/", "Telegram"],
  twitch: ["fab fa-twitch", "#9146FF", "https://twitch.tv/", "Twitch"],
  spotify: [
    "fab fa-spotify",
    "#169C46",
    "https://open.spotify.com/user/",
    "Spotify",
  ],
  pinterest: [
    "fab fa-pinterest",
    "#E60023",
    "https://pinterest.com/",
    "Pinterest",
  ],
  reddit: [
    "fab fa-reddit-alien",
    "#FF4500",
    "https://reddit.com/user/",
    "Reddit",
  ],
  medium: ["fab fa-medium", "#111111", "https://medium.com/@", "Medium"],
  codepen: ["fab fa-codepen", "#111111", "https://codepen.io/", "CodePen"],
  behance: ["fab fa-behance", "#1769FF", "https://behance.net/", "Behance"],
  dribbble: ["fab fa-dribbble", "#ea4c89", "https://dribbble.com/", "Dribbble"],
  stackoverflow: [
    "fab fa-stack-overflow",
    "#F58025",
    "https://stackoverflow.com/users/",
    "Stack Overflow",
  ],
  threads: ["fab fa-threads", "#242424", "https://threads.net/@", "Threads"],
  soundcloud: [
    "fab fa-soundcloud",
    "#dd5400",
    "https://soundcloud.com/",
    "SoundCloud",
  ],
  patreon: ["fab fa-patreon", "#222", "https://patreon.com/", "Patreon"],
  gitlab: ["fab fa-gitlab", "#e6531a", "https://gitlab.com/", "GitLab"],
  etsy: ["fab fa-etsy", "#d94d13", "https://etsy.com/shop/", "Etsy"],
  steam: ["fab fa-steam", "#14334c", "https://steamcommunity.com/id/", "Steam"],
  dev: ["fab fa-dev", "#222", "https://dev.to/", "DEV"],
  figma: ["fab fa-figma", "#9046db", "https://figma.com/@", "Figma"],
  tumblr: ["fab fa-tumblr", "#233954", "https://tumblr.com/", "Tumblr"],
  mastodon: ["fab fa-mastodon", "#595adc", "", "Mastodon"],
  vimeo: ["fab fa-vimeo", "#1586ae", "https://vimeo.com/", "Vimeo"],
  bandcamp: ["fab fa-bandcamp", "#247480", "https://bandcamp.com/", "Bandcamp"],
  unsplash: ["fab fa-unsplash", "#222", "https://unsplash.com/@", "Unsplash"],
  youtubeMusic: [
    "fab fa-youtube",
    "#e63b37",
    "https://music.youtube.com/channel/",
    "YouTube Music",
  ],
  strava: [
    "fab fa-strava",
    "#ec531e",
    "https://strava.com/athletes/",
    "Strava",
  ],
};

export const socialUrl = (key, v) => {
  if (/^https?:\/\//i.test(v.trim()) && key !== "email") return v.trim();
  const value =
    key === "whatsapp" ? v.replace(/\D/g, "") : v.trim().replace(/^@|^u\//, "");
  if (key === "mastodon") return "#";
  return (
    PLAT[key][2] +
    (key === "youtube" && v.trim().startsWith("@") ? "@" : "") +
    value
  );
};
const legacy =
  "Student,Coder,Software Dev,web_dev:Web Developer,app_dev:App Developer,data_sci:Data Scientist,ai_eng:AI Engineer,DevOps,cybersec:Cyber Security,Trader,Investor,Crypto,Banker,Accountant,fin_analyst:Fin. Analyst,Designer,ui_ux:UI/UX Designer,Creator,Artist,Photographer,Filmmaker,Musician,Writer,Blogger,Influencer,Podcaster,Streamer,Entrepreneur,Business,Manager,Consultant,Marketer,Sales,Lawyer,Architect,Engineer,Researcher,Doctor,Nurse,Pharmacist,Psychologist,Teacher,Professor,Lecturer,Scientist,Athlete,Traveler,Foodie,Chef,Farmer,Gamer,Parent,Volunteer,Model,Editor,Animator,Illustrator,Copywriter,Journalist,Actor,Dancer,Comedian,Life Coach,Nutritionist,Real Estate,event_mgr:Event Manager,Pilot,Electrician,Mechanic,Other"
    .split(",")
    .map((v) =>
      v.includes(":") ? v.split(":") : [v.toLowerCase().replace(/ /g, "_"), v],
    );

export const moods = {
  Dawn: ["#f9e5db", "#efdfff", "#803854"],
  Calm: ["#dcebf8", "#d6e5ed", "#315a80"],
  Playful: ["#ffdfed", "#ffe8c0", "#993b6b"],
  Dreamy: ["#ece3ff", "#f8dfee", "#664194"],
  Focused: ["#dde2eb", "#eaf1fa", "#394765"],
  Sunny: ["#fff2c2", "#ffddbf", "#89511c"],
  Classic: ["#f5f5f7", "#eeeeee", "#272727"],
};
export const favourites = [
  "iplTeam",
  "food",
  "movies",
  "places",
  "games",
  "books",
  "goals",
];
export const categories = [
  ...favourites,
  "hobbies",
  "sports",
  "music",
  "skills",
  "vibes",
  "passions",
];
export function visibleLink(link, date, small) {
  if (!date) return (!link.device || link.device === "all") && !link.start;
  if (
    (link.device === "mobile" && !small) ||
    (link.device === "desktop" && small)
  )
    return false;
  if (!link.start || !link.end) return true;
  const t = date.toTimeString().slice(0, 5);
  return link.start < link.end
    ? t >= link.start && t < link.end
    : t >= link.start || t < link.end;
}
const topics = {
  code: "Web development|Python|JavaScript|React|Node.js|Rust|Java|C++|TypeScript|Mobile development|Open source|CSS|Swift|Kotlin|Go|Flutter|Next.js|Ruby|Game development|PHP",
  palette:
    "Design|Illustration|Watercolour|Sketching|Typography|UI design|UX design|Painting|Digital art|Branding|Animation|Pixel art|Calligraphy|Pottery|Fashion|3D art",
  camera:
    "Photography|Film|Portrait photography|Street photography|Travel photography|Wildlife photography|Cinema|Video editing|Short films|Documentaries",
  music:
    "Music|Piano|Guitar|Drums|Violin|Jazz|Rock|Pop|Indie music|Carnatic music|Hip hop|Classical music|Flute|Singing|Songwriting|Music production",
  book: "Reading|Poetry|Writing|Literature|History|Philosophy|Psychology|Science fiction|Fantasy|Comics|Manga|Storytelling|Languages|Journalism",
  dumbbell:
    "Fitness|Weightlifting|Yoga|Gymnastics|Pilates|Running|CrossFit|Boxing|Martial arts|Karate",
  futbol: "Football|Futsal|Rugby|Football tactics",
  "table-tennis-paddle-ball": "Badminton|Table tennis|Tennis|Squash|Pickleball",
  medal:
    "Cricket|Basketball|Volleyball|Hockey|Kabaddi|Baseball|Archery|Golf|Athletics|Skating|Formula 1",
  "person-hiking":
    "Travel|Hiking|Trekking|Camping|Climbing|Backpacking|Mountaineering|Trail running|Nature|Birdwatching",
  gamepad:
    "Gaming|Esports|Board games|Retro games|Mobile games|Strategy games|Puzzle games|Racing games|Arcade games|Roleplaying games",
  flask:
    "Science|Chemistry|Physics|Biology|Astronomy|Mathematics|Robotics|Engineering|AI|Machine learning|Data science|Electronics|Space|Neuroscience",
  utensils:
    "Cooking|Baking|Coffee|Tea|Chocolate|Pizza|Street food|Desserts|Indian cuisine|Pasta|Bread making|Food photography",
  briefcase:
    "Business|Marketing|Finance|Investing|Entrepreneurship|Startups|Product design|Economics|Real estate|Personal finance|Sales|Advertising|Leadership",
  heart:
    "Volunteering|Animal welfare|Mental health|Community building|Sustainability|Education|Mindfulness|Wellness|Meditation|Conservation",
  bicycle: "Cycling|Mountain biking|Road cycling|BMX",
  water: "Swimming|Surfing|Diving|Sailing|Kayaking|Rowing",
  seedling: "Gardening|Farming|Botany|Flowers|Houseplants",
  chess: "Chess|Speed chess|Chess puzzles",
  microphone:
    "Podcasting|Public speaking|Comedy|Theatre|Acting|Voice acting|Radio|Live streaming",
};
const special = {
  "graduation-cap": "Student|Teacher|Professor|Lecturer|Researcher|Tutor",
  code: "Dev|Developer|Coder|Software Dev|Web Developer|App Developer|DevOps|Full Stack Developer|Frontend Developer|Backend Developer",
  "user-doctor": "Doctor|Nurse|Pharmacist|Psychologist|Nutritionist",
  film: "Editor|Filmmaker|Animator|Actor|Director|Video Editor",
  camera: "Photographer|Vlogger|Model|Creator|Influencer|Blogger",
  palette: "Designer|UI/UX Designer|Artist|Illustrator",
  music: "Dancer|Musician|Singer|DJ",
  plane: "Pilot|Traveler|Traveller",
  "pen-nib": "Writer|Copywriter|Journalist",
  "chart-line":
    "Trader|Investor|Crypto|Banker|Accountant|Fin. Analyst|Data Scientist",
  microchip: "Engineer|AI Engineer|Cyber Security|Scientist",
  "scale-balanced": "Lawyer",
  gamepad: "Gamer|Streamer",
  seedling: "Farmer",
  utensils: "Chef|Foodie",
  microphone: "Podcaster|Comedian",
  medal: "Athlete",
  heart: "Parent|Volunteer|Life Coach",
  wrench: "Mechanic|Electrician",
  building: "Architect|Real Estate",
  briefcase:
    "Entrepreneur|Business|Manager|Consultant|Marketer|Sales|Event Manager",
};
const icons = Object.fromEntries(
  Object.entries(special).flatMap(([icon, n]) =>
    n.split("|").map((v) => [v, icon]),
  ),
);
export const roles = legacy.map(([id, n]) => [id, n, icons[n] || "award"]);
for (const [n, icon] of Object.entries(icons))
  if (!roles.some((r) => r[1] === n))
    roles.push([n.toLowerCase().replaceAll(" ", "_"), n, icon]);
for (const suffix of [
  "enthusiast",
  "learner",
  "creator",
  "coach",
  "mentor",
  "educator",
])
  for (const [icon, labels] of Object.entries(topics))
    for (const topic of labels.split("|")) {
      const label = topic + " " + suffix;
      roles.push([label.toLowerCase().replaceAll(" ", "_"), label, icon]);
    }
export function roleInfo(id) {
  return (
    roles.find((r) => r[0] === id) || [
      id,
      String(id || "").replaceAll("_", " "),
      "award",
    ]
  );
}
