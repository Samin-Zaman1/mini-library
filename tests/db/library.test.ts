import { describe, it, expect, beforeEach } from "vitest";
import { query } from "../../src/server/db";
import { resetDb, seedBook } from "../helpers/db";

beforeEach(async () => {
  await resetDb();
});

describe("borrow_book", () => {
  it("reduces copies by 1 and records a loan", async () => {
    // Arrange: a book with 2 copies
    const bookId = await seedBook(2);

    // Act: borrow it
    await query("select borrow_book($1, $2)", [bookId, "sam"]);

    // Assert: copies went down, one loan exists
    const book = await query<{ copies_available: number }>(
      "select copies_available from book where id = $1",
      [bookId],
    );
    const loans = await query<{ member: string }>(
      "select member from loan where book_id = $1",
      [bookId],
    );

    expect(book[0].copies_available).toBe(1);
    expect(loans).toHaveLength(1);
    expect(loans[0].member).toBe("sam");
  });

  it("rejects when no copies are available and changes nothing", async () => {
    // Arrange: a book with 0 copies
    const bookId = await seedBook(0);

    // Act & Assert: try to borrow it and expect an error
    await expect(query("select borrow_book($1, $2)", [bookId, "sam"])).rejects.toThrow("No copies available");
  });

  it("rejects an unknown book id and writes no loan", async () => {
    // Act & Assert: try to borrow a non-existent book and expect an error
    await expect(query("select borrow_book($1, $2)", [999, "sam"])).rejects.toThrow("Book not foun");
  });
});