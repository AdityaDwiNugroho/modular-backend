import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';

/**
 * Kontrak data untuk entitas Anggota Perpustakaan (Member).
 */
export interface Member {
  id: number;
  name: string;
  email: string;
  memberType: string;
}

/**
 * Service yang mengelola data anggota perpustakaan secara in-memory.
 * Diekspor oleh MembersModule agar dapat diakses oleh LoansModule via DI.
 */
@Injectable()
export class MembersService {
  private readonly logger = new Logger(MembersService.name);

  // Penyimpanan data anggota sementara di memori (in-memory)
  private members: Member[] = [
    {
      id: 1,
      name: 'Aditya Dwi Nugroho',
      email: 'aditya@amikom.ac.id',
      memberType: 'student',
    },
    {
      id: 2,
      name: 'Siti Rahmawati',
      email: 'siti@amikom.ac.id',
      memberType: 'lecturer',
    },
    {
      id: 3,
      name: 'Budi Pratama',
      email: 'budi@example.com',
      memberType: 'public',
    },
  ];

  /**
   * Mengambil seluruh daftar anggota perpustakaan yang terdaftar.
   */
  findAll(): Member[] {
    this.logger.log(
      `Mengambil seluruh data anggota (total: ${this.members.length})`,
    );
    return this.members;
  }

  /**
   * Mencari satu anggota berdasarkan ID.
   * Melempar NotFoundException (HTTP 404) apabila anggota tidak ditemukan.
   */
  findOne(id: number): Member {
    const member = this.members.find((m) => m.id === id);
    if (!member) {
      this.logger.warn(`Member dengan id ${id} tidak ditemukan`);
      throw new NotFoundException(`Member dengan id ${id} tidak ditemukan`);
    }
    return member;
  }

  /**
   * Mendaftarkan anggota baru setelah memvalidasi kelengkapan data.
   */
  create(data: Omit<Member, 'id'>): Member {
    if (
      !data.name?.trim() ||
      !data.email?.trim() ||
      !data.memberType?.trim()
    ) {
      throw new BadRequestException(
        'Field name, email, dan memberType wajib diisi',
      );
    }
    if (!data.email.includes('@')) {
      throw new BadRequestException('Format email tidak valid');
    }

    const newMember: Member = {
      id: this.members.length + 1,
      name: data.name.trim(),
      email: data.email.trim(),
      memberType: data.memberType.trim(),
    };
    this.members.push(newMember);
    this.logger.log(
      `Member baru terdaftar: [${newMember.id}] ${newMember.name} (${newMember.memberType})`,
    );
    return newMember;
  }
}
