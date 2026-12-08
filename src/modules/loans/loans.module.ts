import { Module } from '@nestjs/common';
import { LoansController } from './loans.controller.js';
import { LoansService } from './loans.service.js';
import { BooksModule } from '../books/books.module.js';
import { MembersModule } from '../members/members.module.js';

/**
 * Modul fitur Loans yang mengelola peminjaman dan pengembalian buku.
 * Mengimpor BooksModule dan MembersModule untuk mengakses BooksService dan MembersService via DI.
 */
@Module({
  imports: [BooksModule, MembersModule],
  controllers: [LoansController],
  providers: [LoansService],
})
export class LoansModule {}
