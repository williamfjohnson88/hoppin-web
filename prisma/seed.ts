import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: "Music", slug: "music", icon: "music", description: "Live performances, DJ sets, studio sessions, and music production", sortOrder: 1 },
  { name: "Art", slug: "art", icon: "palette", description: "Digital art, painting, sculpting, and creative processes", sortOrder: 2 },
  { name: "Gaming", slug: "gaming", icon: "gamepad-2", description: "Live gameplay, esports, speedruns, and game development", sortOrder: 3 },
  { name: "Cooking", slug: "cooking", icon: "chef-hat", description: "Recipes, meal prep, culinary techniques, and food culture", sortOrder: 4 },
  { name: "Fitness", slug: "fitness", icon: "dumbbell", description: "Workouts, yoga, training tips, and wellness routines", sortOrder: 5 },
  { name: "Talk", slug: "talk", icon: "mic", description: "Conversations, interviews, podcasts, and live discussions", sortOrder: 6 },
];

const TAGS = [
  { name: "English", slug: "english" },
  { name: "Spanish", slug: "spanish" },
  { name: "New", slug: "new" },
  { name: "Rising", slug: "rising" },
  { name: "Chill", slug: "chill" },
  { name: "Hype", slug: "hype" },
  { name: "Educational", slug: "educational" },
  { name: "Beginner", slug: "beginner" },
  { name: "Pro", slug: "pro" },
  { name: "Collab", slug: "collab" },
  { name: "Q&A", slug: "q-and-a" },
  { name: "Late Night", slug: "late-night" },
];

async function main() {
  console.log("Seeding categories...");
  for (const cat of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
  }

  console.log("Seeding tags...");
  for (const tag of TAGS) {
    await prisma.tag.upsert({
      where: { slug: tag.slug },
      update: { name: tag.name },
      create: { ...tag, streamCount: 0 },
    });
  }

  // Seed 20 mock creators with streams for development
  const mockCreators = [
    { username: "djnova", displayName: "DJ Nova", bio: "Bay Area DJ spinning house and techno", category: "music", tags: ["english", "chill"], region: "NA", title: "Late Night House Mix", viewers: 1243, isLive: true },
    { username: "pixelqueen", displayName: "PixelQueen", bio: "Digital artist & illustrator", category: "art", tags: ["english", "educational"], region: "NA", title: "Drawing Character Designs Live", viewers: 892, isLive: true },
    { username: "chefmarco", displayName: "Chef Marco", bio: "Professional chef sharing recipes", category: "cooking", tags: ["english", "beginner"], region: "EU", title: "Italian Pasta From Scratch", viewers: 2156, isLive: true },
    { username: "fitnessjay", displayName: "Fitness Jay", bio: "Certified trainer & wellness coach", category: "fitness", tags: ["english", "hype"], region: "NA", title: "Full Body HIIT Workout", viewers: 567, isLive: true },
    { username: "gamerkid99", displayName: "GamerKid99", bio: "Competitive FPS player", category: "gaming", tags: ["english", "pro"], region: "NA", title: "Ranked Grind to Immortal", viewers: 3421, isLive: true },
    { username: "talkwithsara", displayName: "Talk with Sara", bio: "Late night conversations & interviews", category: "talk", tags: ["english", "late-night"], region: "NA", title: "Q&A: Ask Me Anything", viewers: 445, isLive: true },
    { username: "beatmaker_ro", displayName: "BeatMaker Ro", bio: "Producer making beats live on stream", category: "music", tags: ["english", "chill"], region: "NA", title: "Making Beats From Scratch", viewers: 789, isLive: true },
    { username: "watercolor_li", displayName: "Watercolor Li", bio: "Traditional watercolor artist", category: "art", tags: ["english", "beginner"], region: "ASIA", title: "Landscape Painting Session", viewers: 321, isLive: true },
    { username: "speedrun_ace", displayName: "SpeedrunAce", bio: "World record speedrunner", category: "gaming", tags: ["english", "pro", "hype"], region: "EU", title: "Any% World Record Attempts", viewers: 5678, isLive: true },
    { username: "yogawithmel", displayName: "Yoga with Mel", bio: "Certified yoga instructor", category: "fitness", tags: ["english", "chill", "beginner"], region: "NA", title: "Morning Flow Yoga", viewers: 234, isLive: true },
    { username: "sushi_master", displayName: "Sushi Master", bio: "20 years of sushi craftsmanship", category: "cooking", tags: ["english", "pro"], region: "ASIA", title: "Omakase Prep Live", viewers: 1567, isLive: true },
    { username: "indiedev_sam", displayName: "IndieDev Sam", bio: "Building games from scratch", category: "gaming", tags: ["english", "educational"], region: "NA", title: "Devlog: Pixel RPG Progress", viewers: 156, isLive: true },
    { username: "sketchdaily", displayName: "SketchDaily", bio: "Daily sketch challenges", category: "art", tags: ["english", "new"], region: "EU", title: "30-Minute Portrait Challenge", viewers: 445, isLive: false },
    { username: "bass_therapy", displayName: "Bass Therapy", bio: "Dubstep & bass music producer", category: "music", tags: ["english", "hype"], region: "NA", title: "Heavy Bass Session", viewers: 0, isLive: false },
    { username: "plantchef", displayName: "Plant Chef", bio: "Vegan & plant-based recipes", category: "cooking", tags: ["english", "beginner", "educational"], region: "NA", title: "Easy Weeknight Meals", viewers: 0, isLive: false },
    { username: "boxingcoach", displayName: "Boxing Coach", bio: "Former pro boxer, now coaching", category: "fitness", tags: ["english", "pro", "hype"], region: "EU", title: "Boxing Fundamentals", viewers: 0, isLive: false },
    { username: "debateclub", displayName: "Debate Club", bio: "Weekly debates on hot topics", category: "talk", tags: ["english", "collab", "q-and-a"], region: "NA", title: "Is AI Taking Over?", viewers: 0, isLive: false },
    { username: "lofi_luna", displayName: "Lofi Luna", bio: "Lofi beats to study to", category: "music", tags: ["english", "chill"], region: "ASIA", title: "24/7 Lofi Radio", viewers: 8234, isLive: true },
    { username: "clay_studio", displayName: "Clay Studio", bio: "Ceramic & pottery artist", category: "art", tags: ["english", "chill"], region: "EU", title: "Throwing Pottery on the Wheel", viewers: 678, isLive: true },
    { username: "retro_gaming", displayName: "RetroGaming", bio: "Classic games & nostalgia", category: "gaming", tags: ["english", "chill"], region: "NA", title: "N64 Marathon", viewers: 432, isLive: true },
  ];

  console.log("Seeding mock creators and streams...");
  for (const mock of mockCreators) {
    const category = await prisma.category.findUnique({ where: { slug: mock.category } });

    const user = await prisma.user.upsert({
      where: { username: mock.username },
      update: { displayName: mock.displayName, bio: mock.bio },
      create: {
        email: `${mock.username}@hoppin.test`,
        emailVerified: new Date(),
        username: mock.username,
        displayName: mock.displayName,
        bio: mock.bio,
        role: "CREATOR",
        image: `https://api.dicebear.com/7.x/avataaars/svg?seed=${mock.username}`,
      },
    });

    await prisma.stream.upsert({
      where: { streamKey: `mock-key-${mock.username}` },
      update: {
        title: mock.title,
        isLive: mock.isLive,
        viewerCount: mock.viewers,
        categoryId: category?.id,
        tags: mock.tags,
        region: mock.region,
      },
      create: {
        userId: user.id,
        title: mock.title,
        description: `${mock.displayName} is streaming ${mock.title}`,
        isLive: mock.isLive,
        viewerCount: mock.viewers,
        peakViewers: mock.viewers,
        categoryId: category?.id,
        tags: mock.tags,
        thumbnailUrl: `https://picsum.photos/seed/${mock.username}/640/360`,
        region: mock.region,
        streamKey: `mock-key-${mock.username}`,
        startedAt: mock.isLive ? new Date(Date.now() - Math.floor(Math.random() * 14400000)) : null,
      },
    });
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
