import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('ModularBackend (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('/ (GET)', async () => {
    await request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('Users, Products, and Orders practicum scenarios', async () => {
    // Users
    const usersRes = await request(app.getHttpServer()).get('/users').expect(200);
    expect(usersRes.body).toHaveLength(2);
    await request(app.getHttpServer()).get('/users/1').expect(200);
    await request(app.getHttpServer()).get('/users/99').expect(404);
    await request(app.getHttpServer()).get('/users/abc').expect(400);
    const createdUser = await request(app.getHttpServer())
      .post('/users')
      .send({ name: 'Citra Lestari', email: 'citra@example.com' })
      .expect(201);
    expect((createdUser.body as { id: number }).id).toBe(3);

    // Products
    const productsRes = await request(app.getHttpServer())
      .get('/products')
      .expect(200);
    expect(productsRes.body).toHaveLength(2);
    await request(app.getHttpServer()).get('/products/2').expect(200);
    await request(app.getHttpServer()).get('/products/99').expect(404);
    const createdProduct = await request(app.getHttpServer())
      .post('/products')
      .send({ name: 'Keyboard', price: 500000, stock: 25 })
      .expect(201);
    expect((createdProduct.body as { id: number }).id).toBe(3);

    // Orders scenarios 1-6
    const order1 = await request(app.getHttpServer())
      .post('/orders')
      .send({ userId: 1, productId: 1, quantity: 2 })
      .expect(201);
    expect((order1.body as { totalPrice: number }).totalPrice).toBe(30000000);

    const ordersList = await request(app.getHttpServer())
      .get('/orders')
      .expect(200);
    expect(ordersList.body).toHaveLength(1);

    await request(app.getHttpServer())
      .post('/orders')
      .send({ userId: 99, productId: 1, quantity: 1 })
      .expect(404);

    await request(app.getHttpServer())
      .post('/orders')
      .send({ userId: 1, productId: 99, quantity: 1 })
      .expect(404);

    await request(app.getHttpServer())
      .post('/orders')
      .send({ userId: 1, productId: 2, quantity: 999 })
      .expect(400);

    await request(app.getHttpServer())
      .post('/orders')
      .send({ userId: 1, productId: 1, quantity: 0 })
      .expect(400);
  });

  it('Digital Library case study (Books, Members, Loans & bonus features)', async () => {
    // Books CRUD
    const booksRes = await request(app.getHttpServer()).get('/books').expect(200);
    expect(booksRes.body).toHaveLength(4);
    await request(app.getHttpServer()).get('/books/1').expect(200);
    await request(app.getHttpServer()).get('/books/99').expect(404);
    await request(app.getHttpServer()).get('/books/abc').expect(400);

    const createdBook = await request(app.getHttpServer())
      .post('/books')
      .send({
        title: 'Refactoring',
        author: 'Martin Fowler',
        isbn: '978-0134757599',
        stock: 2,
      })
      .expect(201);
    expect((createdBook.body as { id: number }).id).toBe(5);

    // Members CRUD
    const membersRes = await request(app.getHttpServer())
      .get('/members')
      .expect(200);
    expect(membersRes.body).toHaveLength(3);
    await request(app.getHttpServer()).get('/members/1').expect(200);
    await request(app.getHttpServer()).get('/members/99').expect(404);

    const createdMember = await request(app.getHttpServer())
      .post('/members')
      .send({
        name: 'Dewi Anggraini',
        email: 'dewi@amikom.ac.id',
        memberType: 'student',
      })
      .expect(201);
    expect((createdMember.body as { id: number }).id).toBe(4);

    // Borrow 1: Member 1 borrows Book 3 (stock 1 -> 0)
    const loan1 = await request(app.getHttpServer())
      .post('/loans')
      .send({ bookId: 3, memberId: 1 })
      .expect(201);
    expect((loan1.body as { returnDate: string | null }).returnDate).toBeNull();

    // Verify Book 3 stock is now 0, so another member cannot borrow it
    await request(app.getHttpServer())
      .post('/loans')
      .send({ bookId: 3, memberId: 2 })
      .expect(400);

    // Non-existent book or member -> 404
    await request(app.getHttpServer())
      .post('/loans')
      .send({ bookId: 99, memberId: 1 })
      .expect(404);
    await request(app.getHttpServer())
      .post('/loans')
      .send({ bookId: 1, memberId: 99 })
      .expect(404);

    // Member 1 borrows 2 more books (total 3 active)
    await request(app.getHttpServer())
      .post('/loans')
      .send({ bookId: 1, memberId: 1 })
      .expect(201);
    await request(app.getHttpServer())
      .post('/loans')
      .send({ bookId: 2, memberId: 1 })
      .expect(201);

    // Active loans for Member 1 should be 3
    const activeBefore = await request(app.getHttpServer())
      .get('/loans/member/1/active')
      .expect(200);
    expect(activeBefore.body).toHaveLength(3);

    // 4th active loan for Member 1 must fail (max 3)
    await request(app.getHttpServer())
      .post('/loans')
      .send({ bookId: 4, memberId: 1 })
      .expect(400);

    // Return Loan 1 (Book 3) -> stock increases back to 1
    const returned = await request(app.getHttpServer())
      .patch('/loans/1/return')
      .expect(200);
    expect(
      (returned.body as { returnDate: string | null }).returnDate,
    ).not.toBeNull();

    const book3AfterReturn = await request(app.getHttpServer())
      .get('/books/3')
      .expect(200);
    expect((book3AfterReturn.body as { stock: number }).stock).toBe(1);

    // Active loans for Member 1 is now 2, so Member 1 can borrow Book 4
    const activeAfter = await request(app.getHttpServer())
      .get('/loans/member/1/active')
      .expect(200);
    expect(activeAfter.body).toHaveLength(2);

    await request(app.getHttpServer())
      .post('/loans')
      .send({ bookId: 4, memberId: 1 })
      .expect(201);

    // Returning an already returned loan -> 400
    await request(app.getHttpServer())
      .patch('/loans/1/return')
      .expect(400);
  });
});
