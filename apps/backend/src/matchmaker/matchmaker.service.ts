import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { EmbeddingsService } from '../embeddings/embeddings.service';
import OpenAI from 'openai';

@Injectable()
export class MatchmakerService {
  private openai: OpenAI;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
    private embeddingsService: EmbeddingsService,
  ) {
    const apiKey = this.configService.get('OPENAI_API_KEY');
    if (apiKey) {
      this.openai = new OpenAI({ apiKey });
    }
  }

  async extractSkillTags(description: string): Promise<string[]> {
    if (!this.openai) {
      // Fallback to simple keyword extraction
      const commonSkills = [
        'javascript', 'python', 'react', 'node.js', 'typescript', 'html', 'css',
        'design', 'ui/ux', 'figma', 'photoshop', 'guitar', 'piano', 'singing',
        'cooking', 'photography', 'writing', 'marketing', 'sales', 'accounting'
      ];

      return commonSkills.filter(skill =>
        description.toLowerCase().includes(skill.toLowerCase())
      );
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'Extract skill tags from the given text. Return only a JSON array of skill names, maximum 5 skills. Focus on concrete, teachable skills.'
          },
          {
            role: 'user',
            content: description
          }
        ],
        max_tokens: 100,
        temperature: 0.3,
      });

      const content = response.choices[0]?.message?.content;
      if (content) {
        try {
          return JSON.parse(content);
        } catch {
          // Fallback if JSON parsing fails
          return content.split(',').map(s => s.trim().replace(/['"]/g, '')).slice(0, 5);
        }
      }
    } catch (error) {
      console.error('OpenAI skill extraction error:', error);
    }

    return [];
  }



  async findMatches(userId: string, skillWanted: string) {
    // Get user preferences and skills
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { skills: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Basic text-based matching
    const basicMatches = await this.prisma.offer.findMany({
      where: {
        skillOffered: {
          contains: skillWanted,
          mode: 'insensitive',
        },
        creatorId: {
          not: userId,
        },
        status: 'ACTIVE',
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            avatar: true,
            rating: true,
            location: true,
          },
        },
      },
      take: 20,
    });

    // Enhanced matching with AI embeddings
    if (this.embeddingsService) {
      const skillEmbedding = await this.embeddingsService.getOrCreateSkillEmbedding(skillWanted);

      if (skillEmbedding) {
        // Get all active offers for semantic matching
        const allOffers = await this.prisma.offer.findMany({
          where: {
            creatorId: { not: userId },
            status: 'ACTIVE',
          },
          include: {
            creator: {
              select: {
                id: true,
                name: true,
                avatar: true,
                rating: true,
                location: true,
              },
            },
          },
        });

        // Calculate semantic similarity for each offer
        const semanticMatches = [];
        for (const offer of allOffers) {
          const offerEmbedding = await this.embeddingsService.getOrCreateOfferEmbedding(offer.id);

          if (offerEmbedding) {
            const similarity = this.embeddingsService.cosineSimilarity(skillEmbedding, offerEmbedding);
            if (similarity > 0.7) { // Threshold for good matches
              semanticMatches.push({
                ...offer,
                similarity,
                matchReason: `${Math.round(similarity * 100)}% semantic match`
              });
            }
          }
        }

        // Combine and deduplicate matches
        const combinedMatches = [...basicMatches];
        semanticMatches.forEach(semanticMatch => {
          if (!basicMatches.find(basic => basic.id === semanticMatch.id)) {
            combinedMatches.push(semanticMatch);
          }
        });

        // Sort by similarity score (if available) and rating
        return combinedMatches
          .sort((a, b) => {
            const aScore = (a as any).similarity || 0;
            const bScore = (b as any).similarity || 0;
            if (aScore !== bScore) return bScore - aScore;
            return b.creator.rating - a.creator.rating;
          })
          .slice(0, 10);
      }
    }

    // Fallback to basic matches sorted by rating
    return basicMatches
      .sort((a, b) => b.creator.rating - a.creator.rating)
      .slice(0, 10);
  }

  async getPersonalizedRecommendations(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        skills: true,
        offersCreated: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Get offers that complement user's skills
    const userSkillNames = user.skills.map(skill => skill.name);
    const recommendations = [];

    // Find offers where user can teach their skills
    for (const skill of user.skills) {
      const matches = await this.prisma.offer.findMany({
        where: {
          skillWanted: {
            contains: skill.name,
            mode: 'insensitive',
          },
          creatorId: { not: userId },
          status: 'ACTIVE',
        },
        include: {
          creator: {
            select: {
              id: true,
              name: true,
              avatar: true,
              rating: true,
            },
          },
        },
        take: 3,
      });

      matches.forEach(match => {
        recommendations.push({
          ...match,
          recommendationReason: `You can teach ${skill.name}`,
          type: 'skill_match'
        });
      });
    }

    // Find popular offers in user's location
    if (user.location) {
      const locationMatches = await this.prisma.offer.findMany({
        where: {
          location: {
            contains: user.location,
            mode: 'insensitive',
          },
          creatorId: { not: userId },
          status: 'ACTIVE',
        },
        include: {
          creator: {
            select: {
              id: true,
              name: true,
              avatar: true,
              rating: true,
            },
          },
        },
        take: 5,
      });

      locationMatches.forEach(match => {
        if (!recommendations.find(r => r.id === match.id)) {
          recommendations.push({
            ...match,
            recommendationReason: `Available in your area: ${user.location}`,
            type: 'location_match'
          });
        }
      });
    }

    // Remove duplicates and limit results
    const uniqueRecommendations = recommendations
      .filter((rec, index, self) =>
        index === self.findIndex(r => r.id === rec.id)
      )
      .sort((a, b) => b.creator.rating - a.creator.rating)
      .slice(0, 10);

    return uniqueRecommendations;
  }
}
