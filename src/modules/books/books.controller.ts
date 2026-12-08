import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { BooksService } from './books.service.js';
import type { Book } from './books.service.js';

/**
 * Controller HTTP untuk menangani permintaan terkait domain Buku (/books).
 */
@Controller('books')
export class BooksController {
  // Dependency Injection: NestJS menyuntikkan instance singleton BooksService
  constructor(private readonly booksService: BooksService) {}

  /**
   * GET /books - Mengambil daftar seluruh buku.
   */
  @Get()
  findAll(): Book[] {
    return this.booksService.findAll();
  }

  /**
   * GET /books/:id - Mengambil detail satu buku berdasarkan ID numerik.
   */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Book {
    return this.booksService.findOne(id);
  }

  /**
   * POST /books - Menambahkan buku baru ke katalog perpustakaan.
   */
  @Post()
  create(@Body() createBookDto: Omit<Book, 'id'>): Book {
    return this.booksService.create(createBookDto);
  }
}
