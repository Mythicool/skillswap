import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create sample users
  const user1 = await prisma.user.create({
    data: {
      firebaseUid: 'sample-uid-1',
      email: 'john@example.com',
      name: 'John Developer',
      bio: 'Full-stack developer with 5 years of experience. Love teaching and learning new technologies.',
      location: 'San Francisco, CA',
      credits: 50,
      skills: {
        create: [
          {
            name: 'JavaScript',
            level: 'EXPERT',
            description: 'Frontend and backend development',
          },
          {
            name: 'React',
            level: 'ADVANCED',
            description: 'Building modern web applications',
          },
        ],
      },
    },
  });

  const user2 = await prisma.user.create({
    data: {
      firebaseUid: 'sample-uid-2',
      email: 'sarah@example.com',
      name: 'Sarah Designer',
      bio: 'UI/UX designer passionate about creating beautiful and functional interfaces.',
      location: 'New York, NY',
      credits: 30,
      skills: {
        create: [
          {
            name: 'UI/UX Design',
            level: 'EXPERT',
            description: 'User interface and experience design',
          },
          {
            name: 'Figma',
            level: 'ADVANCED',
            description: 'Design tool proficiency',
          },
        ],
      },
    },
  });

  const user3 = await prisma.user.create({
    data: {
      firebaseUid: 'sample-uid-3',
      email: 'mike@example.com',
      name: 'Mike Musician',
      bio: 'Professional guitar instructor and music producer.',
      location: 'Austin, TX',
      credits: 25,
      skills: {
        create: [
          {
            name: 'Guitar',
            level: 'EXPERT',
            description: 'Acoustic and electric guitar instruction',
          },
          {
            name: 'Music Production',
            level: 'INTERMEDIATE',
            description: 'Digital audio workstation expertise',
          },
        ],
      },
    },
  });

  // Create sample offers
  const offer1 = await prisma.offer.create({
    data: {
      creatorId: user1.id,
      title: 'Learn React Development',
      description: 'I can teach you React from basics to advanced concepts including hooks, context, and state management.',
      skillOffered: 'React Development',
      skillWanted: 'UI/UX Design',
      credits: 0,
      location: 'San Francisco, CA',
      isRemote: true,
    },
  });

  const offer2 = await prisma.offer.create({
    data: {
      creatorId: user2.id,
      title: 'UI/UX Design Consultation',
      description: 'I can help you design beautiful and user-friendly interfaces for your web or mobile app.',
      skillOffered: 'UI/UX Design',
      skillWanted: 'JavaScript',
      credits: 0,
      location: 'New York, NY',
      isRemote: true,
    },
  });

  const offer3 = await prisma.offer.create({
    data: {
      creatorId: user3.id,
      title: 'Guitar Lessons',
      description: 'Learn to play guitar! I offer lessons for beginners to intermediate players.',
      skillOffered: 'Guitar',
      skillWanted: null,
      credits: 15,
      location: 'Austin, TX',
      isRemote: false,
    },
  });

  // Create a sample transaction
  const transaction1 = await prisma.transaction.create({
    data: {
      senderId: user1.id,
      receiverId: user2.id,
      offerId: offer2.id,
      status: 'COMPLETED',
      creditsAmount: 0,
      escrowReleased: true,
      completedAt: new Date(),
    },
  });

  // Create a sample review
  await prisma.review.create({
    data: {
      transactionId: transaction1.id,
      giverId: user1.id,
      receiverId: user2.id,
      rating: 5,
      comment: 'Excellent design consultation! Sarah helped me create a much better user experience.',
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log(`Created ${await prisma.user.count()} users`);
  console.log(`Created ${await prisma.offer.count()} offers`);
  console.log(`Created ${await prisma.transaction.count()} transactions`);
  console.log(`Created ${await prisma.review.count()} reviews`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
