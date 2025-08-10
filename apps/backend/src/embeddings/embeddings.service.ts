import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import OpenAI from 'openai';

@Injectable()
export class EmbeddingsService {
  private openai: OpenAI;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {
    const apiKey = this.configService.get('OPENAI_API_KEY');
    if (apiKey) {
      this.openai = new OpenAI({ apiKey });
    }
  }

  async generateEmbedding(text: string): Promise<number[] | null> {
    if (!this.openai) {
      return null;
    }

    try {
      const response = await this.openai.embeddings.create({
        model: 'text-embedding-ada-002',
        input: text.substring(0, 8000), // Limit input length
      });

      return response.data[0]?.embedding || null;
    } catch (error) {
      console.error('OpenAI embedding error:', error);
      return null;
    }
  }

  async getOrCreateSkillEmbedding(skillName: string): Promise<number[] | null> {
    // Check if embedding already exists
    const existing = await this.prisma.skillEmbedding.findUnique({
      where: { skillName: skillName.toLowerCase() },
    });

    if (existing) {
      return existing.embedding as number[];
    }

    // Generate new embedding
    const embedding = await this.generateEmbedding(skillName);
    if (!embedding) {
      return null;
    }

    // Store in database
    await this.prisma.skillEmbedding.create({
      data: {
        skillName: skillName.toLowerCase(),
        embedding,
      },
    });

    return embedding;
  }

  async getOrCreateOfferEmbedding(offerId: string): Promise<number[] | null> {
    // Check if embedding already exists
    const existing = await this.prisma.offerEmbedding.findUnique({
      where: { offerId },
    });

    if (existing) {
      return existing.embedding as number[];
    }

    // Get offer details
    const offer = await this.prisma.offer.findUnique({
      where: { id: offerId },
    });

    if (!offer) {
      return null;
    }

    // Generate embedding from offer content
    const offerText = `${offer.title} ${offer.description} ${offer.skillOffered}`;
    const embedding = await this.generateEmbedding(offerText);
    
    if (!embedding) {
      return null;
    }

    // Store in database
    await this.prisma.offerEmbedding.create({
      data: {
        offerId,
        embedding,
      },
    });

    return embedding;
  }

  cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0;
    
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  async findSimilarSkills(skillName: string, limit: number = 10): Promise<Array<{skill: string, similarity: number}>> {
    const targetEmbedding = await this.getOrCreateSkillEmbedding(skillName);
    if (!targetEmbedding) {
      return [];
    }

    const allEmbeddings = await this.prisma.skillEmbedding.findMany();
    const similarities = allEmbeddings
      .filter(e => e.skillName !== skillName.toLowerCase())
      .map(embedding => ({
        skill: embedding.skillName,
        similarity: this.cosineSimilarity(targetEmbedding, embedding.embedding as number[])
      }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit);

    return similarities;
  }

  async findSimilarOffers(targetOfferId: string, limit: number = 10): Promise<Array<{offerId: string, similarity: number}>> {
    const targetEmbedding = await this.getOrCreateOfferEmbedding(targetOfferId);
    if (!targetEmbedding) {
      return [];
    }

    const allEmbeddings = await this.prisma.offerEmbedding.findMany({
      where: { offerId: { not: targetOfferId } },
    });

    const similarities = allEmbeddings
      .map(embedding => ({
        offerId: embedding.offerId,
        similarity: this.cosineSimilarity(targetEmbedding, embedding.embedding as number[])
      }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit);

    return similarities;
  }

  async updateOfferEmbedding(offerId: string): Promise<void> {
    // Delete existing embedding
    await this.prisma.offerEmbedding.deleteMany({
      where: { offerId },
    });

    // Generate new embedding
    await this.getOrCreateOfferEmbedding(offerId);
  }
}
