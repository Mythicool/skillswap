import { Test, TestingModule } from '@nestjs/testing';
import { OffersService } from './offers.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('OffersService', () => {
  let service: OffersService;
  let prisma: PrismaService;

  const mockPrismaService = {
    offer: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OffersService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<OffersService>(OffersService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of offers', async () => {
      const mockOffers = [
        {
          id: '1',
          title: 'Test Offer',
          description: 'Test Description',
          skillOffered: 'JavaScript',
          creator: { id: '1', name: 'Test User', rating: 4.5 },
        },
      ];

      mockPrismaService.offer.findMany.mockResolvedValue(mockOffers);

      const result = await service.findAll({});
      expect(result).toEqual(mockOffers);
      expect(mockPrismaService.offer.findMany).toHaveBeenCalledWith({
        where: { status: 'ACTIVE' },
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
        orderBy: { createdAt: 'desc' },
      });
    });
  });

  describe('findById', () => {
    it('should return an offer when found', async () => {
      const mockOffer = {
        id: '1',
        title: 'Test Offer',
        creator: { id: '1', name: 'Test User', rating: 4.5 },
      };

      mockPrismaService.offer.findUnique.mockResolvedValue(mockOffer);

      const result = await service.findById('1');
      expect(result).toEqual(mockOffer);
    });

    it('should throw NotFoundException when offer not found', async () => {
      mockPrismaService.offer.findUnique.mockResolvedValue(null);

      await expect(service.findById('1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update offer when user is owner', async () => {
      const mockOffer = {
        id: '1',
        creatorId: 'user1',
        title: 'Test Offer',
      };

      const updatedOffer = {
        ...mockOffer,
        title: 'Updated Offer',
      };

      mockPrismaService.offer.findUnique.mockResolvedValue(mockOffer);
      mockPrismaService.offer.update.mockResolvedValue(updatedOffer);

      const result = await service.update('1', 'user1', { title: 'Updated Offer' });
      expect(result).toEqual(updatedOffer);
    });

    it('should throw ForbiddenException when user is not owner', async () => {
      const mockOffer = {
        id: '1',
        creatorId: 'user1',
        title: 'Test Offer',
      };

      mockPrismaService.offer.findUnique.mockResolvedValue(mockOffer);

      await expect(service.update('1', 'user2', { title: 'Updated Offer' }))
        .rejects.toThrow(ForbiddenException);
    });
  });
});
