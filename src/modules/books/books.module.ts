import { Module } from '@nestjs/common';
import { BooksController } from './books.controller.js';
import { BooksService } from './books.service.js';

/**
 * Modul fitur Books yang mengenkapsulasi pengelolaan data katalog buku.
 * Mengekspor BooksService agar dapat di-inject oleh modul lain seperti LoansModule.
 */
@Module({
  controllers: [BooksController],
  providers: [BooksService],
  exports: [BooksService],
})
export class BooksModule {}
