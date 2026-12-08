import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { MembersService } from './members.service.js';
import type { Member } from './members.service.js';

/**
 * Controller HTTP untuk menangani permintaan terkait domain Anggota (/members).
 */
@Controller('members')
export class MembersController {
  // Dependency Injection: NestJS menyuntikkan instance singleton MembersService
  constructor(private readonly membersService: MembersService) {}

  /**
   * GET /members - Mengambil daftar seluruh anggota perpustakaan.
   */
  @Get()
  findAll(): Member[] {
    return this.membersService.findAll();
  }

  /**
   * GET /members/:id - Mengambil detail satu anggota berdasarkan ID numerik.
   */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Member {
    return this.membersService.findOne(id);
  }

  /**
   * POST /members - Mendaftarkan anggota perpustakaan baru.
   */
  @Post()
  create(@Body() createMemberDto: Omit<Member, 'id'>): Member {
    return this.membersService.create(createMemberDto);
  }
}
