import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { LoansService } from './loans.service.js';
import type { Loan } from './loans.service.js';

/**
 * Bentuk payload request untuk membuat transaksi peminjaman buku.
 */
interface CreateLoanDto {
  bookId: number;
  memberId: number;
}

/**
 * Controller HTTP untuk menangani transaksi peminjaman dan pengembalian buku (/loans).
 */
@Controller('loans')
export class LoansController {
  // Dependency Injection: NestJS menyuntikkan instance singleton LoansService
  constructor(private readonly loansService: LoansService) {}

  /**
   * GET /loans - Mengambil seluruh data transaksi peminjaman buku.
   */
  @Get()
  findAll(): Loan[] {
    return this.loansService.findAll();
  }

  /**
   * GET /loans/member/:memberId/active - Mengambil daftar peminjaman aktif per member.
   */
  @Get('member/:memberId/active')
  findActiveByMember(
    @Param('memberId', ParseIntPipe) memberId: number,
  ): Loan[] {
    return this.loansService.findActiveByMember(memberId);
  }

  /**
   * POST /loans - Mencatat peminjaman buku baru oleh seorang member.
   */
  @Post()
  create(@Body() dto: CreateLoanDto): Loan {
    return this.loansService.create(dto.bookId, dto.memberId);
  }

  /**
   * PATCH /loans/:id/return - Memproses pengembalian buku dan memulihkan stok.
   */
  @Patch(':id/return')
  returnBook(@Param('id', ParseIntPipe) id: number): Loan {
    return this.loansService.returnBook(id);
  }
}
