import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { UsersModule } from './modules/users/users.module.js';
import { ProductsModule } from './modules/products/products.module.js';
import { OrdersModule } from './modules/orders/orders.module.js';
import { BooksModule } from './modules/books/books.module.js';
import { MembersModule } from './modules/members/members.module.js';
import { LoansModule } from './modules/loans/loans.module.js';

/**
 * Root module aplikasi Modular Monolith NestJS.
 * Menggabungkan modul praktikum (Users, Products, Orders) dan modul studi kasus
 * Sistem Perpustakaan Digital (Books, Members, Loans).
 */
@Module({
  imports: [
    UsersModule,
    ProductsModule,
    OrdersModule,
    BooksModule,
    MembersModule,
    LoansModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
