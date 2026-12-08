import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { BooksService } from '../books/books.service.js';
import { MembersService } from '../members/members.service.js';

/**
 * Kontrak data untuk entitas Peminjaman Buku (Loan).
 */
export interface Loan {
  id: number;
  bookId: number;
  memberId: number;
  loanDate: string;
  returnDate: string | null;
}

/**
 * Service yang mengelola transaksi peminjaman dan pengembalian buku.
 * Berkomunikasi dengan BooksService dan MembersService lintas modul via Dependency Injection.
 */
@Injectable()
export class LoansService {
  private readonly logger = new Logger(LoansService.name);
  private readonly maxActiveLoansPerMember = 3;
  private loans: Loan[] = [];

  // DI lintas modul: menerima instance singleton BooksService & MembersService
  constructor(
    private readonly booksService: BooksService,
    private readonly membersService: MembersService,
  ) {}

  /**
   * Mengambil seluruh riwayat transaksi peminjaman buku.
   */
  findAll(): Loan[] {
    return this.loans;
  }

  /**
   * Mengambil daftar peminjaman yang masih aktif (belum dikembalikan) milik member tertentu.
   * Memvalidasi keberadaan member terlebih dahulu via MembersService.
   */
  findActiveByMember(memberId: number): Loan[] {
    this.membersService.findOne(memberId);
    const activeLoans = this.loans.filter(
      (loan) => loan.memberId === memberId && loan.returnDate === null,
    );
    this.logger.log(
      `Cek peminjaman aktif member [${memberId}]: ${activeLoans.length} buku aktif`,
    );
    return activeLoans;
  }

  /**
   * Membuat transaksi peminjaman baru dengan validasi:
   * 1. bookId dan memberId harus bilangan bulat positif.
   * 2. Member dan Buku harus terdaftar (NotFoundException 404 jika tidak ada).
   * 3. Stok buku harus > 0 (BadRequestException 400 jika habis).
   * 4. Member maksimal memiliki 3 peminjaman aktif sekaligus (BadRequestException 400 jika penuh).
   */
  create(bookId: number, memberId: number): Loan {
    if (!Number.isInteger(bookId) || bookId <= 0) {
      throw new BadRequestException('bookId harus berupa bilangan bulat > 0');
    }
    if (!Number.isInteger(memberId) || memberId <= 0) {
      throw new BadRequestException(
        'memberId harus berupa bilangan bulat > 0',
      );
    }

    // Validasi lintas modul melalui DI (melempar 404 bila tidak ditemukan)
    const member = this.membersService.findOne(memberId);
    const book = this.booksService.findOne(bookId);

    // Validasi ketersediaan stok buku
    if (book.stock <= 0) {
      this.logger.warn(
        `Gagal pinjam: stok buku [${bookId}] "${book.title}" habis`,
      );
      throw new BadRequestException(
        `Stok buku "${book.title}" tidak tersedia (stock: ${book.stock})`,
      );
    }

    // Validasi batas maksimal 3 peminjaman aktif per member
    const activeLoans = this.loans.filter(
      (loan) => loan.memberId === memberId && loan.returnDate === null,
    );
    if (activeLoans.length >= this.maxActiveLoansPerMember) {
      this.logger.warn(
        `Gagal pinjam: member [${memberId}] ${member.name} mencapai batas ${this.maxActiveLoansPerMember} buku aktif`,
      );
      throw new BadRequestException(
        `Member "${member.name}" sudah mencapai batas maksimal ${this.maxActiveLoansPerMember} peminjaman aktif`,
      );
    }

    // Kurangi stok buku melalui BooksService sebelum mencatat peminjaman
    this.booksService.decreaseStock(bookId);

    const newLoan: Loan = {
      id: this.loans.length + 1,
      bookId,
      memberId,
      loanDate: new Date().toISOString(),
      returnDate: null,
    };
    this.loans.push(newLoan);

    this.logger.log(
      `Peminjaman #${newLoan.id} berhasil: Member [${memberId}] "${member.name}" meminjam Buku [${bookId}] "${book.title}"`,
    );
    return newLoan;
  }

  /**
   * Memproses pengembalian buku untuk transaksi peminjaman tertentu.
   * Mengisi returnDate dan menambah kembali stok buku melalui BooksService.
   */
  returnBook(loanId: number): Loan {
    const loan = this.loans.find((l) => l.id === loanId);
    if (!loan) {
      this.logger.warn(`Peminjaman dengan id ${loanId} tidak ditemukan`);
      throw new NotFoundException(
        `Peminjaman dengan id ${loanId} tidak ditemukan`,
      );
    }
    if (loan.returnDate !== null) {
      throw new BadRequestException(
        `Peminjaman dengan id ${loanId} sudah dikembalikan pada ${loan.returnDate}`,
      );
    }

    loan.returnDate = new Date().toISOString();
    const updatedBook = this.booksService.increaseStock(loan.bookId);

    this.logger.log(
      `Pengembalian #${loan.id} berhasil: Buku [${loan.bookId}] "${updatedBook.title}" dikembalikan (stok sekarang: ${updatedBook.stock})`,
    );
    return loan;
  }
}
