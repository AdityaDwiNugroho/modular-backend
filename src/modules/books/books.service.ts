import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';

/**
 * Kontrak data untuk entitas Buku di sistem Perpustakaan Digital.
 */
export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  stock: number;
}

/**
 * Service yang mengelola data katalog buku dan ketersediaan stok secara in-memory.
 * Diekspor oleh BooksModule agar dapat digunakan oleh LoansModule via Dependency Injection.
 */
@Injectable()
export class BooksService {
  private readonly logger = new Logger(BooksService.name);

  // Penyimpanan data buku sementara di memori (in-memory)
  private books: Book[] = [
    {
      id: 1,
      title: 'Clean Architecture',
      author: 'Robert C. Martin',
      isbn: '978-0134494166',
      stock: 5,
    },
    {
      id: 2,
      title: 'Designing Data-Intensive Applications',
      author: 'Martin Kleppmann',
      isbn: '978-1449373320',
      stock: 3,
    },
    {
      id: 3,
      title: 'NestJS: A Progressive Node.js Framework',
      author: 'Kamil Mysliwiec',
      isbn: '978-1234567890',
      stock: 1,
    },
    {
      id: 4,
      title: 'Domain-Driven Design',
      author: 'Eric Evans',
      isbn: '978-0321125217',
      stock: 4,
    },
  ];

  /**
   * Mengambil seluruh daftar buku yang tersedia di perpustakaan.
   */
  findAll(): Book[] {
    this.logger.log(`Mengambil seluruh data buku (total: ${this.books.length})`);
    return this.books;
  }

  /**
   * Mencari satu buku berdasarkan ID.
   * Melempar NotFoundException (HTTP 404) apabila buku tidak ditemukan.
   */
  findOne(id: number): Book {
    const book = this.books.find((b) => b.id === id);
    if (!book) {
      this.logger.warn(`Buku dengan id ${id} tidak ditemukan`);
      throw new NotFoundException(`Buku dengan id ${id} tidak ditemukan`);
    }
    return book;
  }

  /**
   * Menambahkan buku baru ke katalog setelah memvalidasi properti input.
   */
  create(data: Omit<Book, 'id'>): Book {
    if (!data.title?.trim() || !data.author?.trim() || !data.isbn?.trim()) {
      throw new BadRequestException(
        'Field title, author, dan isbn wajib diisi',
      );
    }
    if (!Number.isInteger(data.stock) || data.stock < 0) {
      throw new BadRequestException('Stock harus berupa bilangan bulat >= 0');
    }

    const newBook: Book = {
      id: this.books.length + 1,
      title: data.title.trim(),
      author: data.author.trim(),
      isbn: data.isbn.trim(),
      stock: data.stock,
    };
    this.books.push(newBook);
    this.logger.log(
      `Buku baru ditambahkan: [${newBook.id}] ${newBook.title} (stok: ${newBook.stock})`,
    );
    return newBook;
  }

  /**
   * Mengurangi stok buku sebanyak 1 saat buku dipinjam.
   * Melempar BadRequestException (HTTP 400) apabila stok kosong.
   */
  decreaseStock(id: number): Book {
    const book = this.findOne(id);
    if (book.stock <= 0) {
      throw new BadRequestException(
        `Stok buku "${book.title}" habis (tersedia: ${book.stock})`,
      );
    }
    book.stock -= 1;
    this.logger.log(
      `Stok buku [${book.id}] "${book.title}" berkurang menjadi ${book.stock}`,
    );
    return book;
  }

  /**
   * Menambah stok buku sebanyak 1 saat buku dikembalikan.
   */
  increaseStock(id: number): Book {
    const book = this.findOne(id);
    book.stock += 1;
    this.logger.log(
      `Stok buku [${book.id}] "${book.title}" bertambah menjadi ${book.stock}`,
    );
    return book;
  }
}
