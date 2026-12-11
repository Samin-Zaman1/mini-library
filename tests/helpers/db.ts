import { query } from "../../src/server/db";

export async function resetDb() {
  await query("truncate loan, book restart identity cascade");
}

export async function seedBook(copies: number, title = "Clean Code") {
  const rows = await query<{ id: number }>(
    "insert into book (title, copies_available) values ($1, $2) returning id",
    [title, copies],
  );
  return rows[0].id;
}