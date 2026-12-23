/**
 * Error dasar untuk lapisan domain & application.
 * Store/presentasi bertanggung jawab menerjemahkan error ini ke bentuk
 * respons yang diharapkan UI (throw, `{ error }`, atau `{ success, error }`).
 */
export class AppError extends Error {
  readonly code: string;

  constructor(message: string, code = "APP_ERROR") {
    super(message);
    this.name = "AppError";
    this.code = code;
  }
}
