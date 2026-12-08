import { Module } from '@nestjs/common';
import { MembersController } from './members.controller.js';
import { MembersService } from './members.service.js';

/**
 * Modul fitur Members yang mengenkapsulasi pengelolaan data anggota perpustakaan.
 * Mengekspor MembersService agar dapat digunakan oleh LoansModule via DI.
 */
@Module({
  controllers: [MembersController],
  providers: [MembersService],
  exports: [MembersService],
})
export class MembersModule {}
